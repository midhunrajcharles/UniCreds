import { useReadContract, useReadContracts } from 'wagmi';
import { CONTRACTS, ABIS, Credential } from '@/lib/contracts';
import { useMemo } from 'react';

/**
 * Get credential IDs for a specific worker
 */
export function useWorkerCredentialIds(workerAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: CONTRACTS.ensCredentialRegistry,
    abi: ABIS.ensCredentialRegistry,
    functionName: 'workerCredentialIds',
    args: workerAddress ? [workerAddress] : undefined,
    query: {
      enabled: !!workerAddress,
    },
  });
}

/**
 * Get a specific credential by ID
 */
export function useCredential(credentialId: bigint | undefined) {
  return useReadContract({
    address: CONTRACTS.ensCredentialRegistry,
    abi: ABIS.ensCredentialRegistry,
    functionName: 'credentials',
    args: credentialId !== undefined ? [credentialId] : undefined,
    query: {
      enabled: credentialId !== undefined,
    },
  });
}

/**
 * Get all credentials for a worker
 */
export function useWorkerCredentials(workerAddress: `0x${string}` | undefined) {
  const { data: credentialIds, isLoading: idsLoading } = useWorkerCredentialIds(workerAddress);

  const { data: credentialsData, isLoading: credsLoading } = useReadContracts({
    contracts: (credentialIds as bigint[] || []).map((id) => ({
      address: CONTRACTS.ensCredentialRegistry,
      abi: ABIS.ensCredentialRegistry,
      functionName: 'credentials',
      args: [id],
    })),
    query: {
      enabled: !!credentialIds && (credentialIds as bigint[]).length > 0,
    },
  });

  const credentials = useMemo(() => {
    if (!credentialsData || !credentialIds) return [];
    
    return credentialsData
      .map((result, index) => {
        if (result.status === 'success' && result.result) {
          const credData = result.result as any;
          return {
            id: (credentialIds as bigint[])[index],
            worker: credData[1],
            taskId: credData[2],
            skillTag: credData[3],
            rating: credData[4],
            paymentRange: credData[5],
            timestamp: credData[6],
            verified: credData[7],
          } as Credential;
        }
        return null;
      })
      .filter((cred): cred is Credential => cred !== null);
  }, [credentialsData, credentialIds]);

  return {
    data: credentials,
    isLoading: idsLoading || credsLoading,
  };
}

/**
 * Get credential count for a worker
 */
export function useCredentialCount(workerAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: CONTRACTS.ensCredentialRegistry,
    abi: ABIS.ensCredentialRegistry,
    functionName: 'getCredentialCount',
    args: workerAddress ? [workerAddress] : undefined,
    query: {
      enabled: !!workerAddress,
    },
  });
}

/**
 * Get average rating for a worker
 */
export function useAverageRating(workerAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: CONTRACTS.ensCredentialRegistry,
    abi: ABIS.ensCredentialRegistry,
    functionName: 'getAverageRating',
    args: workerAddress ? [workerAddress] : undefined,
    query: {
      enabled: !!workerAddress,
    },
  });
}

/**
 * Get skill-specific credentials for a worker
 */
export function useSkillCredentials(
  workerAddress: `0x${string}` | undefined,
  skillTag: string | undefined
) {
  return useReadContract({
    address: CONTRACTS.ensCredentialRegistry,
    abi: ABIS.ensCredentialRegistry,
    functionName: 'getSkillCredentials',
    args: workerAddress && skillTag ? [workerAddress, skillTag] : undefined,
    query: {
      enabled: !!workerAddress && !!skillTag,
    },
  });
}

/**
 * Get comprehensive credential stats for a worker
 */
export function useCredentialStats(workerAddress: `0x${string}` | undefined) {
  const { data: count, isLoading: countLoading } = useCredentialCount(workerAddress);
  const { data: avgRating, isLoading: ratingLoading } = useAverageRating(workerAddress);
  const { data: credentials, isLoading: credsLoading } = useWorkerCredentials(workerAddress);

  // Group credentials by skill
  const skillBreakdown = useMemo(() => {
    if (!credentials) return {};
    
    const breakdown: Record<string, { count: number; totalRating: bigint; avgRating: number }> = {};
    
    credentials.forEach((cred) => {
      if (!breakdown[cred.skillTag]) {
        breakdown[cred.skillTag] = {
          count: 0,
          totalRating: 0n,
          avgRating: 0,
        };
      }
      breakdown[cred.skillTag].count++;
      breakdown[cred.skillTag].totalRating += cred.rating;
    });
    
    // Calculate average ratings
    Object.keys(breakdown).forEach((skill) => {
      const data = breakdown[skill];
      if (data.count > 0) {
        data.avgRating = Number(data.totalRating) / data.count / 100; // Convert from basis points
      }
    });
    
    return breakdown;
  }, [credentials]);

  return {
    data: {
      totalCredentials: count ? Number(count) : 0,
      averageRating: avgRating ? Number(avgRating) / 100 : 0, // Convert from basis points (e.g., 450 -> 4.5)
      credentials: credentials || [],
      skillBreakdown,
    },
    isLoading: countLoading || ratingLoading || credsLoading,
  };
}
