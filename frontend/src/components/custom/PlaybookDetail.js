import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PLAYBOOKS, SEVERITY_CONFIG } from '../../data/mockData';
import StatusTracker from './StatusTracker';
import AttackGraph from './AttackGraph';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import {
  ArrowLeft,
  ShieldAlert,
  AlertTriangle,
  Search,
  Lock,
  RefreshCcw,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Server,
  Activity,
  Eye,
  Terminal,
} from 'lucide-react';

export default function PlaybookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const playbook = PLAYBOOKS.find((pb) => pb.id === id);

  const [checkedItems, setCheckedItems] = useState({});

  if (!playbook) {
    return (
      <div className="min-h-screen bg-sentinel-void flex items-center justify-center">
        <div className="text-center">
          <ShieldAlert size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="font-heading text-lg text-foreground/60 uppercase tracking-widest">MayaBook not found</p>
          <button
            data-testid="back-to-dashboard-btn"
            onClick={() => navigate('/')}
            className="mt-4 font-mono text-xs text-primary hover:underline"
          >
            Return to Mayatrail
          </button>
        </div>
      </div>
    );
  }

  const sevConfig = SEVERITY_CONFIG[playbook.severity] || SEVERITY_CONFIG.HIGH;

  const toggleCheck = (key) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <TooltipProvider>
      <div data-testid="playbook-detail" className="min-h-screen bg-sentinel-void">
        {/* Top Nav */}
        <div className="border-b border-border/30 bg-sentinel-obsidian/50">
          <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between">
            <button
              data-testid="back-button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-mono text-xs"
            >
              <ArrowLeft size={14} />
              Back to Mayatrail
            </button>
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
                <rect x="1" y="1" width="38" height="38" rx="2" stroke="#00FF94" strokeWidth="1.5" fill="#0A0A0A"/>
                <path d="M8 28V14L15 22L20 16L25 22L32 14V28" stroke="#00FF94" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 32H32" stroke="#00FF94" strokeWidth="1" strokeLinecap="round" strokeDasharray="2 3" opacity="0.5"/>
              </svg>
              <span className="font-mono text-xs text-muted-foreground">
                {playbook.id} | v{playbook.version}
              </span>
              <Badge
                variant="outline"
                className={`${sevConfig.textColor} border-current font-heading text-[10px] uppercase tracking-wider px-2 py-0`}
              >
                {playbook.severity}
              </Badge>
            </div>
          </div>
        </div>

        {/* Status Tracker */}
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <StatusTracker currentStatus={playbook.status} />
        </div>

        {/* Main Content */}
        <div className="max-w-[1400px] mx-auto px-6 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Column */}
            <div className="lg:col-span-9 space-y-6">
              {/* Block 1: Metadata */}
              <section data-testid="block-metadata" className="animate-fade-up bg-sentinel-obsidian border border-border/30">
                <div className="border-b border-border/20 px-6 py-3 flex items-center gap-2">
                  <FileText size={14} className="text-primary" />
                  <h2 className="font-heading text-xs uppercase tracking-widest text-primary">
                    Block 1: Metadata & Governance
                  </h2>
                </div>
                <div className="p-6">
                  <h1 className="font-heading text-lg sm:text-xl uppercase tracking-wide text-foreground/90 mb-4">
                    {playbook.name}
                  </h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InfoRow icon={ShieldAlert} label="APT Group" value={playbook.aptGroup} />
                    <InfoRow icon={Activity} label="MITRE Tactic" value={playbook.mitre.tactic} />
                    <InfoRow icon={Terminal} label="Technique" value={`${playbook.mitre.techniqueId} - ${playbook.mitre.techniqueName}`} mono />
                    <InfoRow icon={Clock} label="SLA" value={playbook.sla} />
                  </div>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                        <Server size={10} className="inline mr-1.5" />
                        Scope of Impact
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {playbook.scope.map((s) => (
                          <Badge key={s} variant="outline" className="text-sentinel-cyan border-sentinel-cyan/20 font-mono text-[10px] py-0">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                        <Users size={10} className="inline mr-1.5" />
                        Stakeholders
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {playbook.stakeholders.map((s) => (
                          <Badge key={s} variant="outline" className="text-foreground/60 border-border/40 font-mono text-[10px] py-0">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                      Prerequisites
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {playbook.prerequisites.map((p) => (
                        <span key={p} className="font-mono text-[10px] bg-sentinel-void px-2 py-1 border border-border/20 text-foreground/60">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Block 2: Detection & Triage */}
              <section data-testid="block-detection" className="animate-fade-up bg-sentinel-obsidian border border-border/30" style={{ animationDelay: '100ms' }}>
                <div className="border-b border-border/20 px-6 py-3 flex items-center gap-2">
                  <Search size={14} className="text-sentinel-cyan" />
                  <h2 className="font-heading text-xs uppercase tracking-widest text-sentinel-cyan">
                    Block 2: Detection & Triage
                  </h2>
                </div>
                <div className="p-6">
                  <Tabs defaultValue="trigger">
                    <TabsList className="bg-sentinel-void border border-border/20 rounded-sm h-8 mb-4">
                      <TabsTrigger value="trigger" className="font-heading text-[10px] uppercase tracking-widest data-[state=active]:bg-sentinel-cyan/10 data-[state=active]:text-sentinel-cyan rounded-sm px-3 h-7">
                        Trigger
                      </TabsTrigger>
                      <TabsTrigger value="validation" className="font-heading text-[10px] uppercase tracking-widest data-[state=active]:bg-sentinel-cyan/10 data-[state=active]:text-sentinel-cyan rounded-sm px-3 h-7">
                        Validation
                      </TabsTrigger>
                      <TabsTrigger value="enrichment" className="font-heading text-[10px] uppercase tracking-widest data-[state=active]:bg-sentinel-cyan/10 data-[state=active]:text-sentinel-cyan rounded-sm px-3 h-7">
                        Enrichment
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="trigger">
                      <div className="bg-sentinel-void/50 border border-sentinel-cyan/20 p-4 rounded-sm mb-4">
                        <div className="font-heading text-[10px] uppercase tracking-widest text-sentinel-cyan mb-2">Primary Trigger</div>
                        <p className="font-mono text-xs text-foreground/80 leading-relaxed">{playbook.detection.primaryTrigger}</p>
                      </div>
                      <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Correlated Events</div>
                      <ul className="space-y-2">
                        {playbook.detection.correlatedEvents.map((evt, i) => (
                          <li key={i} className="flex items-start gap-2 font-mono text-xs text-foreground/70">
                            <AlertTriangle size={12} className="text-sentinel-yellow flex-shrink-0 mt-0.5" />
                            {evt}
                          </li>
                        ))}
                      </ul>
                      {/* Decision Gate */}
                      {playbook.detection.decisionGate && (
                        <div className="mt-4 bg-sentinel-void/50 border border-sentinel-yellow/20 p-4 rounded-sm">
                          <div className="font-heading text-[10px] uppercase tracking-widest text-sentinel-yellow mb-3 flex items-center gap-1.5">
                            <Activity size={10} />
                            Decision Gate Logic
                          </div>
                          <div className="space-y-2">
                            {playbook.detection.decisionGate.rules.map((rule, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <span className="font-mono text-[10px] text-sentinel-yellow flex-shrink-0 mt-0.5">IF</span>
                                <div className="flex-1">
                                  <code className="font-mono text-[10px] bg-black/50 border border-sentinel-yellow/15 px-2 py-0.5 text-foreground/70">
                                    {rule.condition}
                                  </code>
                                  <span className="font-mono text-[10px] text-sentinel-green ml-2">
                                    -&gt; {rule.action}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="validation">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="font-heading text-[10px] uppercase tracking-widest text-sentinel-green mb-2">
                            <CheckCircle2 size={10} className="inline mr-1" />
                            False Positive Checks
                          </div>
                          <ul className="space-y-2">
                            {playbook.detection.falsePositiveChecks.map((check, i) => (
                              <li key={i} className="font-mono text-xs text-foreground/60 pl-3 border-l-2 border-sentinel-green/20">
                                {check}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-heading text-[10px] uppercase tracking-widest text-sentinel-red mb-2">
                            <XCircle size={10} className="inline mr-1" />
                            True Positive Indicators
                          </div>
                          <ul className="space-y-2">
                            {playbook.detection.truePositiveIndicators.map((ind, i) => (
                              <li key={i} className="font-mono text-xs text-foreground/60 pl-3 border-l-2 border-sentinel-red/30">
                                {ind}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="enrichment">
                      <div className="space-y-2">
                        {playbook.detection.enrichment.map((item, i) => (
                          <div key={i} className="flex items-center justify-between bg-sentinel-void/50 border border-border/20 p-3 rounded-sm">
                            <div className="flex items-center gap-3">
                              <Eye size={12} className="text-muted-foreground" />
                              <div>
                                <div className="font-heading text-[10px] uppercase tracking-wider text-foreground/80">{item.type}</div>
                                <div className="font-mono text-[10px] text-muted-foreground">{item.source}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={`font-mono text-[10px] py-0 ${
                                  item.status === 'malicious' || item.status === 'tor_exit' || item.status === 'replayed'
                                    ? 'text-sentinel-red border-sentinel-red/30'
                                    : item.status === 'anomalous' || item.status === 'high_risk' || item.status === 'confirmed_lateral'
                                    ? 'text-sentinel-yellow border-sentinel-yellow/30'
                                    : 'text-sentinel-cyan border-sentinel-cyan/30'
                                }`}
                              >
                                {item.status.replace('_', ' ')}
                              </Badge>
                              <Tooltip>
                                <TooltipTrigger>
                                  <div className="font-mono text-xs text-foreground/80">
                                    {item.confidence}%
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent className="bg-sentinel-obsidian border-border/40 text-xs">
                                  Confidence Score
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </section>

              {/* Block 3: Containment */}
              <section data-testid="block-containment" className="animate-fade-up bg-sentinel-obsidian border border-border/30" style={{ animationDelay: '200ms' }}>
                <div className="border-b border-border/20 px-6 py-3 flex items-center gap-2">
                  <Lock size={14} className="text-sentinel-red" />
                  <h2 className="font-heading text-xs uppercase tracking-widest text-sentinel-red">
                    Block 3: Containment Strategy
                  </h2>
                </div>
                <div className="p-6">
                  {/* Guardrails */}
                  <div className="mb-6">
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Automated Guardrails
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {playbook.containment.guardrails.map((gr) => (
                        <div
                          key={gr.id}
                          data-testid={`guardrail-${gr.id}`}
                          className={`flex items-center gap-2 px-3 py-2 border rounded-sm font-mono text-xs ${
                            gr.status === 'active'
                              ? 'bg-sentinel-green/5 border-sentinel-green/30 text-sentinel-green'
                              : gr.status === 'failed' || gr.status === 'compromised'
                              ? 'bg-sentinel-red/5 border-sentinel-red/30 text-sentinel-red'
                              : gr.status === 'triggered'
                              ? 'bg-sentinel-yellow/5 border-sentinel-yellow/30 text-sentinel-yellow'
                              : 'bg-muted/20 border-border/30 text-muted-foreground'
                          }`}
                        >
                          {gr.status === 'active' ? (
                            <CheckCircle2 size={12} />
                          ) : gr.status === 'failed' || gr.status === 'compromised' ? (
                            <XCircle size={12} />
                          ) : gr.status === 'triggered' ? (
                            <AlertTriangle size={12} />
                          ) : (
                            <div className="w-3 h-3 rounded-full border border-current" />
                          )}
                          <span className="text-[10px]">{gr.id}</span>
                          <span>{gr.name}</span>
                          <Badge
                            variant="outline"
                            className="border-current text-[9px] uppercase py-0 px-1"
                          >
                            {gr.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Containment Levels */}
                  <div className="mb-6">
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Graduated Response Levels
                    </div>
                    <div className="space-y-3">
                      {playbook.containment.levels.map((level) => (
                        <ContainmentLevel key={level.level} level={level} checkedItems={checkedItems} toggleCheck={toggleCheck} />
                      ))}
                    </div>
                  </div>

                  {/* Persistence Checks */}
                  <div>
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Persistence Checks
                    </div>
                    <div className="space-y-2">
                      {playbook.containment.persistenceChecks.map((check, i) => (
                        <label key={i} className="flex items-start gap-3 cursor-pointer group">
                          <Checkbox
                            data-testid={`persistence-check-${i}`}
                            checked={!!checkedItems[`persist-${i}`]}
                            onCheckedChange={() => toggleCheck(`persist-${i}`)}
                            className="mt-0.5 border-border/60 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                          />
                          <span className={`font-mono text-xs transition-all ${checkedItems[`persist-${i}`] ? 'text-primary line-through opacity-60' : 'text-foreground/70 group-hover:text-foreground/90'}`}>
                            {check}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Block 4: Investigation & Attack Graph */}
              <section data-testid="block-investigation" className="animate-fade-up bg-sentinel-obsidian border border-border/30" style={{ animationDelay: '300ms' }}>
                <div className="border-b border-border/20 px-6 py-3 flex items-center gap-2">
                  <Eye size={14} className="text-sentinel-yellow" />
                  <h2 className="font-heading text-xs uppercase tracking-widest text-sentinel-yellow">
                    Block 4: Investigation & Eradication
                  </h2>
                </div>
                <div className="p-6">
                  {/* Attack Graph */}
                  <div className="mb-6">
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Attack Path Visualization
                    </div>
                    <AttackGraph playbook={playbook} />
                    <div className="flex items-center gap-6 mt-3">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-sentinel-red/20 border border-sentinel-red rounded-sm" />
                        <span className="font-mono text-[10px] text-muted-foreground">Compromised</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-sentinel-yellow/20 border border-sentinel-yellow rounded-sm" />
                        <span className="font-mono text-[10px] text-muted-foreground">Active Threat</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-sentinel-green/20 border border-sentinel-green rounded-sm" />
                        <span className="font-mono text-[10px] text-muted-foreground">Blocked</span>
                      </div>
                    </div>
                  </div>

                  <Tabs defaultValue="forensics">
                    <TabsList className="bg-sentinel-void border border-border/20 rounded-sm h-8 mb-4">
                      <TabsTrigger value="forensics" className="font-heading text-[10px] uppercase tracking-widest data-[state=active]:bg-sentinel-yellow/10 data-[state=active]:text-sentinel-yellow rounded-sm px-3 h-7">
                        Forensics
                      </TabsTrigger>
                      <TabsTrigger value="rootcause" className="font-heading text-[10px] uppercase tracking-widest data-[state=active]:bg-sentinel-yellow/10 data-[state=active]:text-sentinel-yellow rounded-sm px-3 h-7">
                        Root Cause
                      </TabsTrigger>
                      <TabsTrigger value="remediation" className="font-heading text-[10px] uppercase tracking-widest data-[state=active]:bg-sentinel-yellow/10 data-[state=active]:text-sentinel-yellow rounded-sm px-3 h-7">
                        Remediation
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="forensics">
                      <ChecklistSection items={playbook.investigation.forensics} prefix="forensics" checkedItems={checkedItems} toggleCheck={toggleCheck} />
                    </TabsContent>
                    <TabsContent value="rootcause">
                      <ChecklistSection items={playbook.investigation.rootCause} prefix="rootcause" checkedItems={checkedItems} toggleCheck={toggleCheck} />
                    </TabsContent>
                    <TabsContent value="remediation">
                      <ChecklistSection items={playbook.investigation.remediation} prefix="remediation" checkedItems={checkedItems} toggleCheck={toggleCheck} />
                    </TabsContent>
                  </Tabs>
                </div>
              </section>

              {/* Block 5: Recovery */}
              <section data-testid="block-recovery" className="animate-fade-up bg-sentinel-obsidian border border-border/30" style={{ animationDelay: '400ms' }}>
                <div className="border-b border-border/20 px-6 py-3 flex items-center gap-2">
                  <RefreshCcw size={14} className="text-sentinel-green" />
                  <h2 className="font-heading text-xs uppercase tracking-widest text-sentinel-green">
                    Block 5: Recovery & Lessons Learned
                  </h2>
                </div>
                <div className="p-6">
                  <div className="mb-6">
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Recovery Criteria
                    </div>
                    <ChecklistSection items={playbook.recovery.criteria} prefix="recovery" checkedItems={checkedItems} toggleCheck={toggleCheck} />
                  </div>

                  <div>
                    <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                      Post-Incident Review Questions
                    </div>
                    <div className="space-y-3">
                      {playbook.recovery.postIncident.map((item, i) => (
                        <div key={i} className="bg-sentinel-void/50 border border-border/20 p-4 rounded-sm">
                          <Badge
                            variant="outline"
                            className="text-sentinel-cyan border-sentinel-cyan/20 font-heading text-[9px] uppercase tracking-wider mb-2 py-0"
                          >
                            {item.category}
                          </Badge>
                          <p className="font-mono text-xs text-foreground/70 leading-relaxed">
                            {item.question}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Sticky Sidebar */}
            <div className="lg:col-span-3">
              <div className="sticky top-4 space-y-4">
                {/* Quick Nav */}
                <nav className="bg-sentinel-obsidian border border-border/30 p-4">
                  <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                    Navigation
                  </div>
                  <div className="space-y-1">
                    {[
                      { id: 'block-metadata', label: 'Metadata & Governance', icon: FileText, color: 'text-primary' },
                      { id: 'block-detection', label: 'Detection & Triage', icon: Search, color: 'text-sentinel-cyan' },
                      { id: 'block-containment', label: 'Containment Strategy', icon: Lock, color: 'text-sentinel-red' },
                      { id: 'block-investigation', label: 'Investigation', icon: Eye, color: 'text-sentinel-yellow' },
                      { id: 'block-recovery', label: 'Recovery', icon: RefreshCcw, color: 'text-sentinel-green' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        data-testid={`nav-${item.id}`}
                        onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-sentinel-void/50 transition-colors rounded-sm group`}
                      >
                        <item.icon size={12} className={`${item.color} opacity-60 group-hover:opacity-100 transition-opacity`} />
                        <span className="font-mono text-[10px] text-muted-foreground group-hover:text-foreground/80 transition-colors">
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </nav>

                {/* MITRE Reference */}
                <div className="bg-sentinel-obsidian border border-border/30 p-4">
                  <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                    MITRE Reference
                  </div>
                  <div className="space-y-2">
                    <div className="bg-sentinel-void/50 border border-sentinel-red/20 p-2 rounded-sm">
                      <div className="font-mono text-[10px] text-sentinel-red">{playbook.mitre.techniqueId}</div>
                      <div className="font-mono text-[10px] text-foreground/60">{playbook.mitre.techniqueName}</div>
                    </div>
                    {playbook.mitre.subTechniques.map((sub) => (
                      <div key={sub} className="bg-sentinel-void/50 border border-border/20 p-2 rounded-sm">
                        <div className="font-mono text-[10px] text-sentinel-yellow">{sub}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progress */}
                <div className="bg-sentinel-obsidian border border-border/30 p-4">
                  <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                    Checklist Progress
                  </div>
                  <div className="font-mono text-xs text-foreground/80">
                    {Object.values(checkedItems).filter(Boolean).length} items completed
                  </div>
                  <div className="w-full h-1 bg-sentinel-void mt-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          (Object.values(checkedItems).filter(Boolean).length /
                            Math.max(1, getTotalChecklistItems(playbook))) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground mt-1">
                    of {getTotalChecklistItems(playbook)} total items
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

function InfoRow({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={14} className="text-muted-foreground flex-shrink-0 mt-0.5" />
      <div>
        <div className="font-heading text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
        <div className={`text-xs text-foreground/80 ${mono ? 'font-mono' : ''}`}>{value}</div>
      </div>
    </div>
  );
}

function ContainmentLevel({ level, checkedItems, toggleCheck }) {
  const impactColors = {
    Low: 'border-sentinel-green/30 bg-sentinel-green/5',
    Medium: 'border-sentinel-yellow/30 bg-sentinel-yellow/5',
    High: 'border-sentinel-red/30 bg-sentinel-red/5',
  };
  const impactTextColors = {
    Low: 'text-sentinel-green',
    Medium: 'text-sentinel-yellow',
    High: 'text-sentinel-red',
  };

  return (
    <div className={`border rounded-sm p-4 ${impactColors[level.impact]}`}>
      <div className="flex items-center gap-3 mb-2">
        <div className={`font-heading text-xs uppercase tracking-wider ${impactTextColors[level.impact]}`}>
          Level {level.level}: {level.label}
        </div>
        <Badge variant="outline" className={`${impactTextColors[level.impact]} border-current font-heading text-[9px] uppercase py-0`}>
          {level.impact} Impact
        </Badge>
      </div>
      {level.condition && (
        <div className="font-mono text-[10px] text-muted-foreground mb-3 pl-1">
          Condition: {level.condition}
        </div>
      )}
      <div className="space-y-2">
        {level.actions.map((action, i) => {
          const isCommand = action.startsWith('aws ') || action.startsWith('grep ') || action.startsWith('SELECT ');
          return (
            <label key={i} className="flex items-start gap-3 cursor-pointer group">
              <Checkbox
                data-testid={`containment-${level.level}-action-${i}`}
                checked={!!checkedItems[`contain-${level.level}-${i}`]}
                onCheckedChange={() => toggleCheck(`contain-${level.level}-${i}`)}
                className="mt-0.5 border-border/60 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className={`text-xs transition-all ${isCommand ? 'font-mono bg-black/50 border border-primary/20 px-2 py-1 rounded-none text-primary/80' : 'font-mono'} ${checkedItems[`contain-${level.level}-${i}`] ? 'text-primary line-through opacity-60' : 'text-foreground/70 group-hover:text-foreground/90'}`}>
                {action}
              </span>
            </label>
          );
        })}
      </div>
      {level.rollback && (
        <div className="mt-3 pt-3 border-t border-border/20">
          <div className="font-heading text-[9px] uppercase tracking-widest text-sentinel-yellow mb-1.5 flex items-center gap-1.5">
            <RefreshCcw size={10} />
            Rollback Command
          </div>
          <code className="font-mono text-[10px] bg-black/50 border border-sentinel-yellow/20 px-2 py-1 text-sentinel-yellow/80 block">
            {level.rollback}
          </code>
        </div>
      )}
    </div>
  );
}

function ChecklistSection({ items, prefix, checkedItems, toggleCheck }) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <label key={i} className="flex items-start gap-3 cursor-pointer group">
          <Checkbox
            data-testid={`${prefix}-check-${i}`}
            checked={!!checkedItems[`${prefix}-${i}`]}
            onCheckedChange={() => toggleCheck(`${prefix}-${i}`)}
            className="mt-0.5 border-border/60 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
          <span className={`font-mono text-xs transition-all ${checkedItems[`${prefix}-${i}`] ? 'text-primary line-through opacity-60' : 'text-foreground/70 group-hover:text-foreground/90'}`}>
            {item}
          </span>
        </label>
      ))}
    </div>
  );
}

function getTotalChecklistItems(playbook) {
  let count = 0;
  count += playbook.containment.persistenceChecks.length;
  playbook.containment.levels.forEach((l) => (count += l.actions.length));
  count += playbook.investigation.forensics.length;
  count += playbook.investigation.rootCause.length;
  count += playbook.investigation.remediation.length;
  count += playbook.recovery.criteria.length;
  return count;
}
