import React from 'react';
import { cn } from '../lib/utils';

interface ProgressBarProps {
  progress: number;
  className?: string;
  showLabel?: boolean;
}

export function ProgressBar({ progress, className, showLabel = false }: ProgressBarProps) {
  const getProgressColor = (p: number) => {
    if (p < 30) return 'bg-rose-500';
    if (p < 100) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {showLabel && (
        <div className="flex justify-between text-xs font-medium">
          <span className="text-muted-foreground">Progress</span>
          <span className={cn(
            progress === 100 ? "text-emerald-500" : "text-foreground"
          )}>
            {Math.round(progress)}%
          </span>
        </div>
      )}
      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-500 ease-out rounded-full",
            getProgressColor(progress)
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
