'use client';

import { useState, useMemo } from 'react';
import { useAccount } from 'wagmi';
import { Search, Filter, Clock, DollarSign, Award, Wallet } from 'lucide-react';
import { useAllTasks, usePlaceBid } from '@/hooks/useTaskMarketplace';
import { useCredentialStats } from '@/hooks/useCredentials';
import { LoadingState, SkeletonCard } from '@/components/LoadingState';
import { EmptyState } from '@/components/ErrorState';
import { formatUSDC, formatDeadline, formatAddress, calculateMatchScore, bpsToPercent } from '@/lib/utils';
import { TaskStatus, Task } from '@/lib/contracts';

export function TaskBrowser() {
  const { address, isConnected } = useAccount();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSkill, setFilterSkill] = useState('all');

  const { data: allTasks, isLoading: tasksLoading, refetch } = useAllTasks();
  const { data: credStats } = useCredentialStats(address);

  // Filter tasks to only show Posted tasks
  const availableTasks = useMemo(() => {
    if (!allTasks) return [];
    
    return allTasks
      .filter((task) => task.status === TaskStatus.Posted)
      .filter((task) => {
        // Search filter
        if (searchTerm && !task.description.toLowerCase().includes(searchTerm.toLowerCase())) {
          return false;
        }
        return true;
      })
      .map((task) => {
        // Calculate match score
        const userCreds = credStats?.totalCredentials || 0;
        const matchScore = calculateMatchScore(userCreds, task.requiredCredentials);
        
        return {
          ...task,
          matchScore,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore); // Sort by match score
  }, [allTasks, searchTerm, credStats]);

  if (!isConnected) {
    return (
      <EmptyState
        title="Connect Your Wallet"
        message="Please connect your wallet to browse and bid on available tasks."
        icon={<Wallet className="h-16 w-16 text-gray-500" />}
      />
    );
  }

  if (tasksLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-white">Browse Tasks</h1>
          <p className="text-gray-400 mt-2">Loading available tasks...</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-white">Browse Tasks</h1>
        <p className="text-gray-400 mt-2">Your agent will automatically bid on high-match tasks</p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
          />
        </div>

        <div className="flex items-center space-x-4">
          <select
            value={filterSkill}
            onChange={(e) => setFilterSkill(e.target.value)}
            className="px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
          >
            <option value="all">All Skills</option>
            <option value="react">React</option>
            <option value="solidity">Solidity</option>
            <option value="typescript">TypeScript</option>
          </select>

          <button
            onClick={() => refetch()}
            className="flex items-center space-x-2 px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white hover:border-primary-500 transition"
          >
            <Filter className="h-5 w-5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Task List */}
      {availableTasks.length === 0 ? (
        <EmptyState
          title="No Tasks Available"
          message="There are currently no tasks matching your criteria. Check back later or adjust your filters."
          action={{
            label: 'Refresh Tasks',
            onClick: () => refetch(),
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {availableTasks.map((task) => (
            <TaskCardComponent key={task.id.toString()} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}

function TaskCardComponent({ task }: { task: Task & { matchScore?: number } }) {
  const [showBidModal, setShowBidModal] = useState(false);
  
  const matchScoreColor = 
    task.matchScore && task.matchScore >= 80 ? 'text-green-400' :
    task.matchScore && task.matchScore >= 60 ? 'text-yellow-400' :
    'text-gray-400';

  return (
    <>
      <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6 hover:border-primary-500 transition">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-gray-500 text-sm">Task #{task.id.toString()}</span>
              {task.matchScore !== undefined && (
                <span className={`text-sm font-semibold ${matchScoreColor}`}>
                  {task.matchScore}% Match
                </span>
              )}
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{task.description}</h3>
            <p className="text-gray-400 text-sm">Company: {formatAddress(task.company)}</p>
          </div>

          <span className="px-3 py-1 bg-green-900/50 text-green-300 text-sm rounded-full">
            Posted
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-primary-400" />
            <div>
              <p className="text-gray-500 text-xs">Budget</p>
              <p className="text-white font-semibold">
                ${formatUSDC(task.budgetMin)} - ${formatUSDC(task.budgetMax)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-primary-400" />
            <div>
              <p className="text-gray-500 text-xs">Deadline</p>
              <p className="text-white font-semibold">{formatDeadline(task.deadline)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Award className="h-4 w-4 text-gray-400" />
              <span className="text-gray-400">
                {task.requiredCredentials.toString()} credentials
              </span>
            </div>
            <div className="text-gray-400">{bpsToPercent(task.bondPercentage)}% bond</div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowBidModal(true)}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition text-sm"
            >
              Place Bid
            </button>
          </div>
        </div>
      </div>

      {showBidModal && (
        <BidModal
          task={task}
          onClose={() => setShowBidModal(false)}
        />
      )}
    </>
  );
}

function BidModal({ task, onClose }: { task: Task; onClose: () => void }) {
  const [proposedRate, setProposedRate] = useState(formatUSDC(task.budgetMin));
  const [bondPercentage, setBondPercentage] = useState(bpsToPercent(task.bondPercentage).toString());
  const [deliveryDays, setDeliveryDays] = useState('7');

  const { placeBid, isPending, isSuccess, isError } = usePlaceBid();

  const handleSubmit = () => {
    const rateInUSDC = BigInt(Math.floor(parseFloat(proposedRate) * 1_000_000)); // Convert to 6 decimals
    const bondBps = BigInt(Math.floor(parseFloat(bondPercentage) * 100)); // Convert to basis points
    const deliveryTime = BigInt(parseInt(deliveryDays) * 24 * 60 * 60); // Convert days to seconds

    placeBid(task.id, rateInUSDC, bondBps, deliveryTime);
  };

  if (isSuccess) {
    setTimeout(onClose, 2000);
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-white mb-6">Place Bid on Task #{task.id.toString()}</h2>

        {isSuccess ? (
          <div className="text-center py-8">
            <div className="text-green-400 text-lg font-semibold mb-4">Bid Placed Successfully!</div>
            <p className="text-gray-400">Your bid has been submitted to the blockchain.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-300 mb-2">Proposed Rate (USDC)</label>
                <input
                  type="number"
                  value={proposedRate}
                  onChange={(e) => setProposedRate(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  placeholder="100"
                />
                <p className="text-gray-500 text-sm mt-1">
                  Budget range: ${formatUSDC(task.budgetMin)} - ${formatUSDC(task.budgetMax)}
                </p>
              </div>

              <div>
                <label className="block text-gray-300 mb-2">Bond Percentage (%)</label>
                <input
                  type="number"
                  value={bondPercentage}
                  onChange={(e) => setBondPercentage(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  placeholder="5"
                />
                <p className="text-gray-500 text-sm mt-1">
                  Minimum: {bpsToPercent(task.bondPercentage)}%
                </p>
              </div>

              <div>
                <label className="block text-gray-300 mb-2">Delivery Time (days)</label>
                <input
                  type="number"
                  value={deliveryDays}
                  onChange={(e) => setDeliveryDays(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  placeholder="7"
                />
              </div>
            </div>

            {isError && (
              <div className="mb-4 p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-400 text-sm">
                Failed to place bid. Please check your wallet and try again.
              </div>
            )}

            <div className="flex items-center space-x-4">
              <button
                onClick={onClose}
                disabled={isPending}
                className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isPending}
                className="flex-1 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition disabled:opacity-50"
              >
                {isPending ? 'Submitting...' : 'Submit Bid'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
