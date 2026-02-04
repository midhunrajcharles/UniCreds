import TaskMarketplaceABI from './abis/TaskMarketplace.json';
import ENSCredentialRegistryABI from './abis/ENSCredentialRegistry.json';
import AgentAccountABI from './abis/AgentAccount.json';
import ERC20ABI from './abis/ERC20.json';

// Contract addresses on Sepolia testnet
export const CONTRACTS = {
  taskMarketplace: '0xdcDba81f1bd3A78608A4E6d3Aaf3Eb74DBfd815F' as `0x${string}`,
  ensCredentialRegistry: '0xdbF20910f92E6c8279cDBfa1214473957BC1a4E2' as `0x${string}`,
  agentAccountFactory: '0x261575e46dD0Bd9964730Fb5Df6A40052951E931' as `0x${string}`,
  usdc: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238' as `0x${string}`,
} as const;

// Contract ABIs
export const ABIS = {
  taskMarketplace: TaskMarketplaceABI,
  ensCredentialRegistry: ENSCredentialRegistryABI,
  agentAccount: AgentAccountABI,
  erc20: ERC20ABI,
} as const;

// Task Status enum matching Solidity
export enum TaskStatus {
  Posted = 0,
  InProgress = 1,
  Submitted = 2,
  Completed = 3,
  Disputed = 4,
  Cancelled = 5,
}

// Type definitions for contract data
export interface Task {
  id: bigint;
  company: `0x${string}`;
  companyAgent: `0x${string}`;
  description: string;
  budgetMin: bigint;
  budgetMax: bigint;
  deadline: bigint;
  requiredCredentials: bigint;
  bondPercentage: bigint;
  status: TaskStatus;
  worker: `0x${string}`;
  workerAgent: `0x${string}`;
  agreedRate: bigint;
  bondAmount: bigint;
  ipfsHash: string;
  rating: bigint;
  createdAt: bigint;
  completedAt: bigint;
}

export interface Credential {
  id: bigint;
  worker: `0x${string}`;
  taskId: bigint;
  skillTag: string;
  rating: bigint;
  paymentRange: bigint;
  timestamp: bigint;
  verified: boolean;
}

export interface Bid {
  id: bigint;
  taskId: bigint;
  worker: `0x${string}`;
  workerAgent: `0x${string}`;
  proposedRate: bigint;
  proposedBond: bigint;
  proposedDeliveryTime: bigint;
  accepted: boolean;
  withdrawn: boolean;
  createdAt: bigint;
}
