import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACTS, ABIS } from '@/lib/contracts';

/**
 * Get agent permissions for a specific agent
 * Note: This reads the public mapping which returns basic permission data
 */
export function useAgentPermissions(
  accountAddress: `0x${string}` | undefined,
  agentAddress: `0x${string}` | undefined
) {
  return useReadContract({
    address: accountAddress,
    abi: ABIS.agentAccount,
    functionName: 'agentPermissions',
    args: agentAddress ? [agentAddress] : undefined,
    query: {
      enabled: !!accountAddress && !!agentAddress,
    },
  });
}

/**
 * Get the owner of an agent account
 */
export function useAgentAccountOwner(accountAddress: `0x${string}` | undefined) {
  return useReadContract({
    address: accountAddress,
    abi: ABIS.agentAccount,
    functionName: 'owner',
    query: {
      enabled: !!accountAddress,
    },
  });
}

/**
 * Hook to authorize an agent
 */
export function useAuthorizeAgent(accountAddress: `0x${string}` | undefined) {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const authorizeAgent = (
    agentAddress: `0x${string}`,
    maxSpendPerTx: bigint,
    dailySpendLimit: bigint
  ) => {
    if (!accountAddress) return;
    
    writeContract({
      address: accountAddress,
      abi: ABIS.agentAccount,
      functionName: 'authorizeAgent',
      args: [agentAddress, maxSpendPerTx, dailySpendLimit],
    });
  };

  return {
    authorizeAgent,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}

/**
 * Hook to revoke an agent
 */
export function useRevokeAgent(accountAddress: `0x${string}` | undefined) {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const revokeAgent = (agentAddress: `0x${string}`) => {
    if (!accountAddress) return;
    
    writeContract({
      address: accountAddress,
      abi: ABIS.agentAccount,
      functionName: 'revokeAgent',
      args: [agentAddress],
    });
  };

  return {
    revokeAgent,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}

/**
 * Hook to allow agent to interact with a contract
 */
export function useAllowContract(accountAddress: `0x${string}` | undefined) {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const allowContract = (agentAddress: `0x${string}`, contractAddress: `0x${string}`) => {
    if (!accountAddress) return;
    
    writeContract({
      address: accountAddress,
      abi: ABIS.agentAccount,
      functionName: 'allowContract',
      args: [agentAddress, contractAddress],
    });
  };

  return {
    allowContract,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}

/**
 * Hook to deposit funds into agent account
 */
export function useDepositFunds(accountAddress: `0x${string}` | undefined) {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const deposit = (amount: bigint) => {
    if (!accountAddress) return;
    
    writeContract({
      address: accountAddress,
      abi: ABIS.agentAccount,
      functionName: 'deposit',
      value: amount,
    });
  };

  return {
    deposit,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}

/**
 * Combined hook for agent configuration with local state management
 * Since the contract doesn't store all config in one place, we'll manage it client-side
 */
export function useAgentConfig(workerAddress: `0x${string}` | undefined) {
  // For now, we'll return a simplified version
  // In a full implementation, you'd deploy an AgentAccount per user via the factory
  
  return {
    data: {
      enabled: false,
      maxSpendPerTx: 0n,
      dailySpendLimit: 0n,
      dailySpent: 0n,
    },
    isLoading: false,
  };
}
