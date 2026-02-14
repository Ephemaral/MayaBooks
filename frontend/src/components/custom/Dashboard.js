import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLAYBOOKS, TICKER_ITEMS, SEVERITY_CONFIG, MITRE_TECHNIQUES_MAP } from '../../data/mockData';
import PlaybookCard from './PlaybookCard';
import MitreMatrix from './MitreMatrix';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '../ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  ShieldAlert,
  Terminal,
  Activity,
  Network,
  Search,
  Filter,
  ChevronDown,
  Users,
  Cpu,
  Wifi,
  Eye,
} from 'lucide-react';

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const navigate = useNavigate();

  const filteredPlaybooks = PLAYBOOKS.filter((pb) => {
    const matchesSearch =
      pb.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pb.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pb.aptGroup.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === 'ALL' || pb.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const criticalCount = PLAYBOOKS.filter((p) => p.severity === 'CRITICAL').length;
  const highCount = PLAYBOOKS.filter((p) => p.severity === 'HIGH').length;
  const activeCount = PLAYBOOKS.filter((p) => p.status !== 'recovery').length;

  return (
    <div data-testid="dashboard" className="min-h-screen bg-sentinel-void">
      {/* Ticker Bar */}
      <div data-testid="stats-ticker" className="w-full bg-sentinel-obsidian border-b border-border/30 overflow-hidden h-10 flex items-center">
        <div className="animate-ticker flex items-center gap-12 whitespace-nowrap">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-2 font-mono text-xs">
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  item.severity === 'critical'
                    ? 'bg-sentinel-red animate-sentinel-pulse'
                    : item.severity === 'high'
                    ? 'bg-sentinel-yellow'
                    : item.severity === 'ok'
                    ? 'bg-sentinel-green'
                    : 'bg-sentinel-cyan'
                }`}
              />
              <span
                className={
                  item.severity === 'critical'
                    ? 'text-sentinel-red'
                    : item.severity === 'high'
                    ? 'text-sentinel-yellow'
                    : item.severity === 'ok'
                    ? 'text-sentinel-green'
                    : 'text-sentinel-cyan'
                }
              >
                {item.text}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="border-b border-border/30 bg-sentinel-obsidian/50">
        <div className="max-w-[1600px] mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Mayatrail Logo */}
              <div className="w-10 h-10 relative">
                <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                  <rect x="1" y="1" width="38" height="38" rx="2" stroke="#00FF94" strokeWidth="1.5" fill="#0A0A0A"/>
                  <path d="M8 28V14L15 22L20 16L25 22L32 14V28" stroke="#00FF94" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8 32H32" stroke="#00FF94" strokeWidth="1" strokeLinecap="round" strokeDasharray="2 3" opacity="0.5"/>
                  <circle cx="8" cy="14" r="1.5" fill="#00FF94"/>
                  <circle cx="32" cy="14" r="1.5" fill="#00FF94"/>
                  <circle cx="20" cy="16" r="1.5" fill="#00F0FF"/>
                </svg>
              </div>
              <div>
                <h1 data-testid="dashboard-title" className="font-heading text-xl uppercase tracking-widest text-foreground/90">
                  Mayatrail
                </h1>
                <p className="font-mono text-xs text-muted-foreground mt-0.5">
                  MayaBook Engine v4.2 | {PLAYBOOKS.length} Active MayaBooks
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-sentinel-red/10 border border-sentinel-red/30 rounded-sm">
                <div className="w-2 h-2 rounded-full bg-sentinel-red animate-sentinel-pulse" />
                <span className="font-heading text-xs uppercase tracking-wider text-sentinel-red">
                  {criticalCount} Critical
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-sentinel-yellow/10 border border-sentinel-yellow/30 rounded-sm">
                <div className="w-2 h-2 rounded-full bg-sentinel-yellow" />
                <span className="font-heading text-xs uppercase tracking-wider text-sentinel-yellow">
                  {highCount} High
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-sentinel-cyan/10 border border-sentinel-cyan/30 rounded-sm">
                <Activity size={12} className="text-sentinel-cyan" />
                <span className="font-heading text-xs uppercase tracking-wider text-sentinel-cyan">
                  {activeCount} Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1600px] mx-auto px-6 py-6">
        <Tabs defaultValue="playbooks" className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-sentinel-obsidian border border-border/30 rounded-sm h-9">
              <TabsTrigger
                value="playbooks"
                data-testid="tab-playbooks"
                className="font-heading text-xs uppercase tracking-widest data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-sm px-4"
              >
                <Terminal size={14} className="mr-2" />
                MayaBooks
              </TabsTrigger>
              <TabsTrigger
                value="mitre"
                data-testid="tab-mitre"
                className="font-heading text-xs uppercase tracking-widest data-[state=active]:bg-sentinel-red/10 data-[state=active]:text-sentinel-red rounded-sm px-4"
              >
                <Network size={14} className="mr-2" />
                MITRE Matrix
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  data-testid="search-input"
                  placeholder="Search MayaBooks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64 bg-sentinel-obsidian border-border/40 font-mono text-xs h-9 rounded-sm focus:border-primary/50"
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger data-testid="severity-filter" className="flex items-center gap-2 px-3 h-9 bg-sentinel-obsidian border border-border/40 rounded-sm font-heading text-xs uppercase tracking-wider text-muted-foreground hover:border-primary/50 transition-colors">
                  <Filter size={12} />
                  {severityFilter === 'ALL' ? 'All Severities' : severityFilter}
                  <ChevronDown size={12} />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-sentinel-obsidian border-border/40 rounded-sm">
                  {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                    <DropdownMenuItem
                      key={sev}
                      data-testid={`filter-${sev.toLowerCase()}`}
                      onClick={() => setSeverityFilter(sev)}
                      className="font-heading text-xs uppercase tracking-wider cursor-pointer"
                    >
                      {sev === 'ALL' ? (
                        'All Severities'
                      ) : (
                        <span className={SEVERITY_CONFIG[sev]?.textColor}>{sev}</span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <TabsContent value="playbooks">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Playbook List */}
              <div className="col-span-12 lg:col-span-8 space-y-3">
                {filteredPlaybooks.length > 0 ? (
                  filteredPlaybooks.map((pb, index) => (
                    <PlaybookCard key={pb.id} playbook={pb} index={index} />
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground font-mono text-sm">
                    No MayaBooks match your search criteria.
                  </div>
                )}
              </div>

              {/* Right Sidebar */}
              <div className="col-span-12 lg:col-span-4 space-y-4">
                {/* Threat Map Card */}
                <div className="corner-brackets bg-sentinel-obsidian border border-border/30 overflow-hidden">
                  <div className="relative h-44">
                    <img
                      src="https://images.unsplash.com/photo-1640697687394-d02650d7ecc6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzR8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwd29ybGQlMjBtYXAlMjBkYXJrJTIwYmFja2dyb3VuZHxlbnwwfHx8fDE3NzExMDg0OTV8MA&ixlib=rb-4.1.0&q=85"
                      alt="Threat map"
                      className="w-full h-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-sentinel-obsidian to-transparent" />
                    <div className="absolute bottom-3 left-4">
                      <div className="font-heading text-xs uppercase tracking-widest text-sentinel-cyan mb-1">
                        Global Threat Activity
                      </div>
                      <div className="font-mono text-[10px] text-muted-foreground">
                        3 active regions | 12 monitored endpoints
                      </div>
                    </div>
                  </div>
                </div>

                {/* System Status */}
                <div className="bg-sentinel-obsidian border border-border/30 p-4">
                  <div className="font-heading text-xs uppercase tracking-widest text-muted-foreground mb-3">
                    System Status
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <StatusIndicator icon={Cpu} label="Detection Engine" value="Nominal" status="ok" />
                    <StatusIndicator icon={Wifi} label="Log Ingestion" value="847 eps" status="ok" />
                    <StatusIndicator icon={Eye} label="Active Rules" value="847" status="ok" />
                    <StatusIndicator icon={Activity} label="Avg Latency" value="12ms" status="ok" />
                  </div>
                </div>

                {/* Team Status */}
                <div className="bg-sentinel-obsidian border border-border/30 p-4">
                  <div className="font-heading text-xs uppercase tracking-widest text-muted-foreground mb-3">
                    <Users size={12} className="inline mr-2" />
                    Mayatrail Team
                  </div>
                  <div className="space-y-2">
                    <TeamMember name="Ayush Pathak" role="Founder" status="online" />
                    <TeamMember name="Himanshu Bhatnagar" role="Founding Engineer" status="online" />
                    <TeamMember name="Abhishek Lal" role="Co-Founder" status="online" />
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="mitre">
            <div className="bg-sentinel-obsidian border border-border/30 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Network size={16} className="text-sentinel-red" />
                <h2 className="font-heading text-sm uppercase tracking-widest text-foreground/90">
                  MITRE ATT&CK Coverage Matrix
                </h2>
                <Badge variant="outline" className="text-sentinel-red border-sentinel-red/30 font-mono text-[10px]">
                  {Object.values(MITRE_TECHNIQUES_MAP || {}).flat().filter(t => t.active).length} Active Techniques
                </Badge>
              </div>
              <p className="font-mono text-xs text-muted-foreground mb-6">
                Red cells indicate techniques actively emulated by current MayaBooks. Click any cell for details.
              </p>
              <MitreMatrix />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function StatusIndicator({ icon: Icon, label, value, status }) {
  return (
    <div className="bg-sentinel-void/50 border border-border/20 p-2.5 rounded-sm">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon size={10} className="text-muted-foreground" />
        <span className="font-mono text-[10px] text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className={`w-1.5 h-1.5 rounded-full ${status === 'ok' ? 'bg-sentinel-green' : 'bg-sentinel-red'}`} />
        <span className="font-mono text-xs text-foreground/80">{value}</span>
      </div>
    </div>
  );
}

function TeamMember({ name, role, status }) {
  const statusColors = {
    online: 'bg-sentinel-green',
    away: 'bg-sentinel-yellow',
    offline: 'bg-muted-foreground/30',
  };
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-border/10 last:border-0">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
        <span className="text-xs text-foreground/80">{name}</span>
      </div>
      <span className="font-mono text-[10px] text-muted-foreground">{role}</span>
    </div>
  );
}
