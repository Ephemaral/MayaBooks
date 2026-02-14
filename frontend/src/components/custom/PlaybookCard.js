import { useNavigate } from 'react-router-dom';
import { Badge } from '../ui/badge';
import { SEVERITY_CONFIG } from '../../data/mockData';
import { ChevronRight, Clock, ShieldAlert } from 'lucide-react';

export default function PlaybookCard({ playbook, index }) {
  const navigate = useNavigate();
  const sevConfig = SEVERITY_CONFIG[playbook.severity] || SEVERITY_CONFIG.HIGH;
  const timeAgo = getTimeAgo(playbook.lastUpdated);

  return (
    <div
      data-testid={`playbook-card-${playbook.id}`}
      onClick={() => navigate(`/playbook/${playbook.id}`)}
      className={`
        group cursor-pointer border-l-4 ${sevConfig.borderColor}
        bg-sentinel-obsidian border border-border/30 hover:border-border/60
        transition-all duration-300 glow-hover
        animate-fade-up
      `}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs text-muted-foreground">{playbook.id}</span>
              <Badge
                data-testid={`severity-badge-${playbook.id}`}
                variant="outline"
                className={`${sevConfig.textColor} border-current text-[10px] uppercase tracking-wider font-heading px-2 py-0`}
              >
                {playbook.severity}
              </Badge>
              <Badge
                variant="outline"
                className="text-sentinel-cyan border-sentinel-cyan/30 text-[10px] uppercase tracking-wider font-heading px-2 py-0"
              >
                {playbook.status}
              </Badge>
            </div>
            <h3 className="font-heading text-sm uppercase tracking-wide text-foreground/90 group-hover:text-primary transition-colors mb-1.5">
              {playbook.name}
            </h3>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-sentinel-cyan/80">{playbook.aptGroup}</span>
              <span className="text-border">|</span>
              <span className="font-mono text-xs text-muted-foreground">{playbook.mitre.techniqueId}</span>
            </div>
          </div>
          <ChevronRight
            size={18}
            className="text-muted-foreground/30 group-hover:text-primary transition-colors flex-shrink-0 mt-1"
          />
        </div>

        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/20">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock size={11} />
            <span className="font-mono text-[10px]">{timeAgo}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <ShieldAlert size={11} />
            <span className="font-mono text-[10px]">{playbook.mitre.tactic}</span>
          </div>
          <div className="ml-auto font-mono text-[10px] text-muted-foreground">
            SLA: {playbook.sla}
          </div>
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  return 'Just now';
}
