import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="h-12 w-12 text-primary-400 animate-spin" />
      <p className="mt-4 text-gray-400">{message}</p>
    </div>
  );
}

interface SkeletonCardProps {
  className?: string;
}

export function SkeletonCard({ className = '' }: SkeletonCardProps) {
  return (
    <div className={`bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6 animate-pulse ${className}`}>
      <div className="space-y-4">
        <div className="h-4 bg-gray-700 rounded w-3/4"></div>
        <div className="h-4 bg-gray-700 rounded w-1/2"></div>
        <div className="h-4 bg-gray-700 rounded w-2/3"></div>
      </div>
    </div>
  );
}

interface SkeletonStatProps {
  className?: string;
}

export function SkeletonStat({ className = '' }: SkeletonStatProps) {
  return (
    <div className={`bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6 animate-pulse ${className}`}>
      <div className="space-y-3">
        <div className="h-8 w-8 bg-gray-700 rounded"></div>
        <div className="h-3 bg-gray-700 rounded w-1/2"></div>
        <div className="h-6 bg-gray-700 rounded w-3/4"></div>
      </div>
    </div>
  );
}
