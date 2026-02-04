import { useReadContract, useReadContracts, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACTS, ABIS, Task, TaskStatus } from '@/lib/contracts';
import { useMemo } from 'react';

/**
 * Get the total number of tasks
 */
export function useTaskCounter() {
  return useReadContract({
    address: CONTRACTS.taskMarketplace,
    abi: ABIS.taskMarketplace,
    functionName: 'taskCounter',
  });
}

/**
 * Get details for a specific task
 */
export function useTask(taskId: bigint | undefined) {
  return useReadContract({
    address: CONTRACTS.taskMarketplace,
    abi: ABIS.taskMarketplace,
    functionName: 'tasks',
    args: taskId !== undefined ? [taskId] : undefined,
    query: {
      enabled: taskId !== undefined,
    },
  });
}

/**
 * Get all tasks from the marketplace
 */
export function useAllTasks() {
  const { data: taskCounter, isLoading: counterLoading } = useTaskCounter();
  
  const taskIds = useMemo(() => {
    if (!taskCounter) return [];
    const count = Number(taskCounter);
    return Array.from({ length: count }, (_, i) => BigInt(i + 1));
  }, [taskCounter]);

  const { data: tasksData, isLoading: tasksLoading, refetch } = useReadContracts({
    contracts: taskIds.map((id) => ({
      address: CONTRACTS.taskMarketplace,
      abi: ABIS.taskMarketplace,
      functionName: 'tasks',
      args: [id],
    })),
    query: {
      enabled: taskIds.length > 0,
    },
  });

  const tasks = useMemo(() => {
    if (!tasksData) return [];
    
    return tasksData
      .map((result, index) => {
        if (result.status === 'success' && result.result) {
          const taskData = result.result as any;
          return {
            id: taskIds[index],
            company: taskData[1],
            companyAgent: taskData[2],
            description: taskData[3],
            budgetMin: taskData[4],
            budgetMax: taskData[5],
            deadline: taskData[6],
            requiredCredentials: taskData[7],
            bondPercentage: taskData[8],
            status: taskData[9],
            worker: taskData[10],
            workerAgent: taskData[11],
            agreedRate: taskData[12],
            bondAmount: taskData[13],
            ipfsHash: taskData[14],
            rating: taskData[15],
            createdAt: taskData[16],
            completedAt: taskData[17],
          } as Task;
        }
        return null;
      })
      .filter((task): task is Task => task !== null);
  }, [tasksData, taskIds]);

  return {
    data: tasks,
    isLoading: counterLoading || tasksLoading,
    refetch,
  };
}

/**
 * Get tasks for a specific worker
 */
export function useWorkerTasks(workerAddress: `0x${string}` | undefined) {
  const { data: taskIds, isLoading: idsLoading } = useReadContract({
    address: CONTRACTS.taskMarketplace,
    abi: ABIS.taskMarketplace,
    functionName: 'workerTasks',
    args: workerAddress ? [workerAddress] : undefined,
    query: {
      enabled: !!workerAddress,
    },
  });

  const { data: tasksData, isLoading: tasksLoading } = useReadContracts({
    contracts: (taskIds as bigint[] || []).map((id) => ({
      address: CONTRACTS.taskMarketplace,
      abi: ABIS.taskMarketplace,
      functionName: 'tasks',
      args: [id],
    })),
    query: {
      enabled: !!taskIds && (taskIds as bigint[]).length > 0,
    },
  });

  const tasks = useMemo(() => {
    if (!tasksData || !taskIds) return [];
    
    return tasksData
      .map((result, index) => {
        if (result.status === 'success' && result.result) {
          const taskData = result.result as any;
          return {
            id: (taskIds as bigint[])[index],
            company: taskData[1],
            companyAgent: taskData[2],
            description: taskData[3],
            budgetMin: taskData[4],
            budgetMax: taskData[5],
            deadline: taskData[6],
            requiredCredentials: taskData[7],
            bondPercentage: taskData[8],
            status: taskData[9],
            worker: taskData[10],
            workerAgent: taskData[11],
            agreedRate: taskData[12],
            bondAmount: taskData[13],
            ipfsHash: taskData[14],
            rating: taskData[15],
            createdAt: taskData[16],
            completedAt: taskData[17],
          } as Task;
        }
        return null;
      })
      .filter((task): task is Task => task !== null);
  }, [tasksData, taskIds]);

  return {
    data: tasks,
    isLoading: idsLoading || tasksLoading,
  };
}

/**
 * Get tasks for a specific company
 */
export function useCompanyTasks(companyAddress: `0x${string}` | undefined) {
  const { data: taskIds, isLoading: idsLoading } = useReadContract({
    address: CONTRACTS.taskMarketplace,
    abi: ABIS.taskMarketplace,
    functionName: 'companyTasks',
    args: companyAddress ? [companyAddress] : undefined,
    query: {
      enabled: !!companyAddress,
    },
  });

  const { data: tasksData, isLoading: tasksLoading } = useReadContracts({
    contracts: (taskIds as bigint[] || []).map((id) => ({
      address: CONTRACTS.taskMarketplace,
      abi: ABIS.taskMarketplace,
      functionName: 'tasks',
      args: [id],
    })),
    query: {
      enabled: !!taskIds && (taskIds as bigint[]).length > 0,
    },
  });

  const tasks = useMemo(() => {
    if (!tasksData || !taskIds) return [];
    
    return tasksData
      .map((result, index) => {
        if (result.status === 'success' && result.result) {
          const taskData = result.result as any;
          return {
            id: (taskIds as bigint[])[index],
            company: taskData[1],
            companyAgent: taskData[2],
            description: taskData[3],
            budgetMin: taskData[4],
            budgetMax: taskData[5],
            deadline: taskData[6],
            requiredCredentials: taskData[7],
            bondPercentage: taskData[8],
            status: taskData[9],
            worker: taskData[10],
            workerAgent: taskData[11],
            agreedRate: taskData[12],
            bondAmount: taskData[13],
            ipfsHash: taskData[14],
            rating: taskData[15],
            createdAt: taskData[16],
            completedAt: taskData[17],
          } as Task;
        }
        return null;
      })
      .filter((task): task is Task => task !== null);
  }, [tasksData, taskIds]);

  return {
    data: tasks,
    isLoading: idsLoading || tasksLoading,
  };
}

/**
 * Hook to place a bid on a task
 */
export function usePlaceBid() {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const placeBid = (
    taskId: bigint,
    proposedRate: bigint,
    proposedBond: bigint,
    proposedDeliveryTime: bigint
  ) => {
    writeContract({
      address: CONTRACTS.taskMarketplace,
      abi: ABIS.taskMarketplace,
      functionName: 'placeBid',
      args: [taskId, proposedRate, proposedBond, proposedDeliveryTime],
    });
  };

  return {
    placeBid,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}

/**
 * Hook to submit work for a task
 */
export function useSubmitWork() {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const submitWork = (taskId: bigint, ipfsHash: string) => {
    writeContract({
      address: CONTRACTS.taskMarketplace,
      abi: ABIS.taskMarketplace,
      functionName: 'submitWork',
      args: [taskId, ipfsHash],
    });
  };

  return {
    submitWork,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}

/**
 * Hook to accept a bid
 */
export function useAcceptBid() {
  const { data: hash, writeContract, isPending, isError, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const acceptBid = (taskId: bigint, bidId: bigint) => {
    writeContract({
      address: CONTRACTS.taskMarketplace,
      abi: ABIS.taskMarketplace,
      functionName: 'acceptBid',
      args: [taskId, bidId],
    });
  };

  return {
    acceptBid,
    isPending: isPending || isConfirming,
    isSuccess,
    isError,
    error,
    hash,
  };
}
