import { STATUS_PHASES } from '../../data/mockData';
import { Check } from 'lucide-react';

export default function StatusTracker({ currentStatus }) {
  const currentIndex = STATUS_PHASES.indexOf(currentStatus);

  return (
    <div data-testid="status-tracker" className="flex items-center w-full">
      {STATUS_PHASES.map((phase, index) => {
        const isComplete = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <div key={phase} className="flex items-center flex-1">
            <div
              data-testid={`status-phase-${phase}`}
              className={`
                relative flex items-center justify-center gap-2 flex-1 py-2.5 px-3
                font-heading text-xs uppercase tracking-widest
                transition-all duration-300 border
                ${isComplete
                  ? 'bg-sentinel-green/10 border-sentinel-green/30 text-sentinel-green'
                  : isCurrent
                    ? 'bg-sentinel-cyan/10 border-sentinel-cyan/40 text-sentinel-cyan animate-sentinel-pulse'
                    : 'bg-sentinel-obsidian border-border/20 text-muted-foreground/40'
                }
                ${index === 0 ? 'rounded-l-sm' : ''}
                ${index === STATUS_PHASES.length - 1 ? 'rounded-r-sm' : ''}
              `}
            >
              {isComplete && <Check size={12} className="text-sentinel-green" />}
              {isCurrent && <div className="w-2 h-2 rounded-full bg-sentinel-cyan" />}
              {isPending && <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />}
              <span className="hidden sm:inline">{phase}</span>
            </div>
            {index < STATUS_PHASES.length - 1 && (
              <div
                className={`w-1 h-4 flex-shrink-0 ${
                  isComplete ? 'bg-sentinel-green/40' : 'bg-border/20'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
