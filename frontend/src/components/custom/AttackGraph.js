import { useCallback } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { ShieldAlert, Server, Lock, Ghost, Activity, Terminal } from 'lucide-react';

const tacticIcons = {
  "Initial Access": Ghost,
  "Credential Access": Lock,
  "Persistence": Server,
  "Lateral Movement": Activity,
  "Privilege Escalation": ShieldAlert,
  "Discovery": Terminal,
  "Exfiltration": Activity,
  "Execution": Terminal,
  "Defense Evasion": Ghost,
  "Collection": Server,
  "Resource Hijacking": Activity,
  "C2": Terminal,
  "Impact": ShieldAlert,
  "Valid Accounts": Lock,
};

const statusColors = {
  compromised: { bg: '#1a0000', border: '#FF3333', text: '#FF3333' },
  active: { bg: '#1a1a00', border: '#FFD60A', text: '#FFD60A' },
  blocked: { bg: '#001a0d', border: '#00FF94', text: '#00FF94' },
};

function CustomNode({ data }) {
  const Icon = tacticIcons[data.tactic] || ShieldAlert;
  const colors = statusColors[data.status] || statusColors.compromised;

  return (
    <div
      data-testid={`attack-node-${data.technique}`}
      className="relative group"
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: '2px',
        padding: '12px 16px',
        minWidth: '160px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }}
    >
      <div className="absolute -top-1 -left-1 w-2 h-2" style={{ borderTop: `2px solid ${colors.border}`, borderLeft: `2px solid ${colors.border}` }} />
      <div className="absolute -bottom-1 -right-1 w-2 h-2" style={{ borderBottom: `2px solid ${colors.border}`, borderRight: `2px solid ${colors.border}` }} />

      <div className="flex items-center gap-2 mb-1.5">
        <Icon size={14} style={{ color: colors.text }} />
        <span className="font-heading text-xs uppercase tracking-wider" style={{ color: colors.text }}>
          {data.tactic}
        </span>
      </div>
      <div className="font-mono text-xs text-[#E0E0E0] mb-1">{data.label}</div>
      <div className="font-mono text-[10px]" style={{ color: colors.border, opacity: 0.7 }}>
        {data.technique}
      </div>

      <div
        className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full"
        style={{
          backgroundColor: colors.border,
          animation: data.status === 'active' ? 'sentinel-pulse 2s ease-in-out infinite' : 'none',
        }}
      />
    </div>
  );
}

const nodeTypes = { custom: CustomNode };

export default function AttackGraph({ playbook }) {
  const [nodes, , onNodesChange] = useNodesState(playbook.attackGraph.nodes);
  const [edges, , onEdgesChange] = useEdgesState(playbook.attackGraph.edges);

  const onInit = useCallback((reactFlowInstance) => {
    reactFlowInstance.fitView({ padding: 0.2 });
  }, []);

  return (
    <div data-testid="attack-graph-container" className="w-full h-[400px] border border-border/40 rounded-sm bg-sentinel-void">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onInit={onInit}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
        proOptions={{ hideAttribution: true }}
        style={{ background: '#050505' }}
      >
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const status = node.data?.status;
            if (status === 'compromised') return '#FF3333';
            if (status === 'active') return '#FFD60A';
            if (status === 'blocked') return '#00FF94';
            return '#888';
          }}
          maskColor="rgba(0,0,0,0.8)"
        />
        <Background variant="dots" gap={20} size={1} color="#222" />
      </ReactFlow>
    </div>
  );
}
