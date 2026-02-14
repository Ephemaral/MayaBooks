import { MITRE_TACTICS, MITRE_TECHNIQUES_MAP } from '../../data/mockData';

export default function MitreMatrix() {
  return (
    <div data-testid="mitre-matrix" className="w-full overflow-x-auto">
      <div className="min-w-[1200px]">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${MITRE_TACTICS.length}, minmax(100px, 1fr))` }}>
          {MITRE_TACTICS.map((tactic) => (
            <div key={tactic} className="text-center">
              <div className="bg-sentinel-obsidian border border-border/40 p-2 mb-1">
                <span className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground">
                  {tactic}
                </span>
              </div>
              <div className="space-y-1">
                {(MITRE_TECHNIQUES_MAP[tactic] || []).map((tech) => (
                  <div
                    key={tech.id}
                    data-testid={`mitre-cell-${tech.id}`}
                    className={`
                      border p-2 transition-all duration-300 cursor-pointer group
                      ${tech.active
                        ? 'bg-sentinel-red/10 border-sentinel-red/40 hover:border-sentinel-red hover:shadow-[0_0_10px_rgba(255,51,51,0.3)]'
                        : 'bg-sentinel-obsidian/50 border-border/20 hover:border-border/60'
                      }
                    `}
                  >
                    <div className={`font-mono text-[10px] mb-0.5 ${tech.active ? 'text-sentinel-red' : 'text-muted-foreground/50'}`}>
                      {tech.id}
                    </div>
                    <div className={`text-[9px] leading-tight ${tech.active ? 'text-foreground/80' : 'text-muted-foreground/30'}`}>
                      {tech.name}
                    </div>
                    {tech.active && (
                      <div className="mt-1 w-full h-0.5 bg-sentinel-red/60 rounded-full" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
