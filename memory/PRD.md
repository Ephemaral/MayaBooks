# Sentinel Command - IR Playbook Engine

## Original Problem Statement
Build a security tool UI for Incident Response (IR) Playbooks based on a Gemini-generated blueprint. Features include: APT Emulation, attack path graphs, detection engineering rules, MITRE ATT&CK mappings, guardrails, and interactive playbook execution. User provided a real playbook document (PB-AWS-S3-DATA-01.docx) to incorporate.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + shadcn/ui + ReactFlow
- **Backend**: Not used (static demo data)
- **Database**: Not used
- **Key Libraries**: reactflow (attack graph), lucide-react (icons)

## User Personas
- SOC Analysts (primary)
- Incident Responders
- CISOs (executive view)
- Detection Engineers

## Core Requirements (Static)
1. Dashboard with playbook listing, severity/status indicators
2. Detailed playbook view with 5 blocks (Metadata, Detection, Containment, Investigation, Recovery)
3. Interactive attack path graph (ReactFlow)
4. MITRE ATT&CK coverage matrix (heatmap)
5. Interactive execution checklists with progress tracking
6. Guardrail status monitoring
7. Graduated containment response with rollback commands

## What's Been Implemented (Feb 14, 2026)
- [x] Full dashboard with bento grid layout, stats ticker, search, severity filter
- [x] 4 playbooks including real PB-AWS-S3-DATA-01 from Titan Unified Framework
- [x] Detailed playbook view with all 5 blocks and tabbed sub-sections
- [x] ReactFlow attack graph with custom themed nodes (compromised/active/blocked)
- [x] MITRE ATT&CK heatmap matrix (12 tactics, 19 active techniques)
- [x] Status tracker with chevron progress bar
- [x] Interactive checklists with progress tracking sidebar
- [x] Decision gate logic display for real playbook
- [x] AWS CLI commands with rollback procedures
- [x] Guardrail status indicators (active/failed/inactive/triggered)
- [x] Sticky sidebar navigation + MITRE reference + checklist progress
- [x] Threat map, system status, SOC team widgets
- [x] "Sentinel Command" dark cybersecurity theme (Chakra Petch + JetBrains Mono fonts)

## Prioritized Backlog
### P0 (Done)
- Dashboard, playbook detail, attack graph, MITRE matrix

### P1 (Next)
- CISO executive summary view (non-technical timeline/impact)
- Playbook editor (create/edit playbooks)
- Export playbook to PDF/Markdown
- Role-based views (Analyst vs CISO)

### P2
- Real-time log streaming integration
- Sigma rule generator from emulated attacks
- Multi-tenant support
- API integration for live GuardDuty/Sentinel alerts
- Notification system for SLA breaches

## Next Tasks
1. Add playbook creation/editing capability
2. Implement CISO executive summary view
3. Add PDF/Markdown export for playbooks
4. Build Sigma/detection rule generator tied to MITRE techniques
5. Add real-time notification for guardrail failures
