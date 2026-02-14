export const PLAYBOOKS = [
  // REAL PLAYBOOK from Titan Unified Framework document
  {
    id: "PB-AWS-S3-DATA-01",
    version: "2.0",
    framework: "Titan Unified",
    name: "S3 Data Exfiltration & Compromise Response",
    aptGroup: "Unknown / Multi-Actor",
    severity: "CRITICAL",
    status: "containment",
    sla: "Contain within 15 minutes",
    lastUpdated: "2026-02-14T10:00:00Z",
    scope: ["S3 Buckets (PII/Financial)", "IAM Users & Roles", "CloudTrail Logs", "GuardDuty Findings"],
    stakeholders: ["CISO", "Legal", "Cloud Ops", "Data Protection Officer"],
    prerequisites: ["IncidentResponseRole", "EmergencyResponseUser", "CloudTrail (S3 Data Events)", "S3 Server Access Logs", "GuardDuty enabled", "AWS CLI", "Athena", "Macie (optional)"],
    mitre: {
      tactic: "Exfiltration",
      techniqueId: "T1537",
      techniqueName: "Cloud Data Transfer",
      subTechniques: ["T1098"],
    },
    detection: {
      primaryTrigger: "GuardDuty Findings (e.g., S3:CompromisedData), Spike in GetObject API calls, or User Report",
      correlatedEvents: [
        "Public Bucket detected with PII/Financial data identified via Macie",
        "Confirmed exfiltration volume > 10GB from internal/VPN source",
        "Suspicious API calls with no confirmed data movement",
      ],
      falsePositiveChecks: [
        "Is Source_IP a Known_Vendor AND Volume < 1GB? -> Mark False Positive & Close",
        "Is the user dev-ops-admin accessing during normal business hours?",
        "Is public access status a misconfiguration from recent deployment?",
      ],
      truePositiveIndicators: [
        "PublicAccess == True AND Data == Sensitive -> IMMEDIATE Containment Level 2",
        "GuardDuty finding AND User == Anomalous -> Proceed to Investigation",
        "IP flagged as malicious by GreyNoise/VirusTotal threat intel",
      ],
      enrichment: [
        { type: "Public Access Check", source: "aws s3api get-public-access-block", status: "exposed", confidence: 95 },
        { type: "IP Reputation", source: "GreyNoise / VirusTotal", status: "malicious", confidence: 88 },
        { type: "User Context", source: "IAM Activity Analysis", status: "anomalous", confidence: 82 },
      ],
      decisionGate: {
        rules: [
          { condition: "PublicAccess == True AND Data == Sensitive", action: "Go to Containment Level 2 (IMMEDIATE)" },
          { condition: "Source_IP == Known_Vendor AND Volume < 1GB", action: "Mark False Positive & Close" },
          { condition: "Finding == GuardDuty AND User == Anomalous", action: "Go to Investigation" },
        ],
      },
    },
    containment: {
      guardrails: [
        { id: "GR-S3-001", name: "S3 Public Access Block", status: "active" },
        { id: "GR-IAM-002", name: "MFA Delete on Buckets", status: "inactive" },
        { id: "GR-SCP-003", name: "Global Public Bucket Deny SCP", status: "active" },
      ],
      levels: [
        {
          level: 1,
          impact: "Low",
          label: "L1 - Soft Block (Suspicious IP)",
          condition: "Suspicious IP, Low Volume",
          actions: [
            "Block IP via S3 Bucket Policy: Apply bucket-policy-ip.json restricting specific Source IPs",
            "aws s3api put-bucket-policy --bucket <name> --policy file://bucket-policy-ip.json",
          ],
          rollback: "aws s3api delete-bucket-policy --bucket <name>",
        },
        {
          level: 2,
          impact: "Medium",
          label: "L2 - Hard Lockdown (Confirmed Exfil)",
          condition: "Confirmed Data Exfiltration",
          actions: [
            "Apply IR Lockdown Policy: Deny All except IR Role",
            "aws s3api put-bucket-policy --bucket <name> --policy file://bucket-policy-ir.json",
            "This denies ALL access except from the IncidentResponseRole",
          ],
          rollback: "aws s3api delete-bucket-policy --bucket <name>",
        },
        {
          level: 3,
          impact: "High",
          label: "L3 - Credential Revocation",
          condition: "Compromised Credentials / Role",
          actions: [
            "Deactivate compromised Access Keys: aws iam update-access-key --access-key-id <key> --status Inactive --user-name <user>",
            "Attach Inline Deny-All Policy to compromised Role/User: aws iam put-user-policy --policy-name EmergencyDenyAll --policy-document file://deny-all.json --user-name <user>",
            "Revoke all active sessions for the compromised identity",
          ],
          rollback: "aws iam update-access-key --status Active (keys) | aws iam delete-user-policy --policy-name EmergencyDenyAll (policy)",
        },
      ],
      persistenceChecks: [
        "Check for newly created IAM Users or AccessKeys in last 72 hours",
        "Verify no new S3 bucket policies were added by the compromised principal",
        "Audit CloudTrail for AssumeRole events from compromised identity",
        "Check if the compromised user accessed other buckets (lateral movement)",
      ],
    },
    investigation: {
      forensics: [
        "List affected objects: aws s3 ls s3://<bucket>/ --recursive",
        "Check lateral movement: Query CloudTrail to see if same User accessed other buckets",
        "Volume analysis: Count GET requests by IP to quantify data loss",
        "grep 'REST.GET.OBJECT' ./s3-logs/* | awk '{print $8}' | sort | uniq -c",
        "Create Forensic Bucket: aws s3 mb s3://forensic-evidence-<id>",
        "Secure forensic bucket: Enable Encryption & Block Public Access immediately",
        "Copy CloudTrail/S3 Logs to forensic bucket for preservation",
      ],
      rootCause: [
        "Run Athena timeline query against CloudTrail logs",
        "SELECT eventtime, eventsource, eventname, sourceipaddress, useragent FROM cloudtrail_logs WHERE eventsource = 's3.amazonaws.com' AND eventname IN ('GetObject', 'PutObject', 'DeleteObject') ORDER BY eventtime DESC",
        "Map attack timeline: Initial access vector -> Credential compromise -> Data access pattern",
        "Identify if public exposure was due to misconfiguration or deliberate modification",
      ],
      remediation: [
        "Sanitize Credentials: Rotate all keys for the affected user, delete old keys",
        "Restore Data: If data was deleted/ransomwared, restore from S3 Versioning",
        "Enable MFA Delete on critical buckets",
        "Implement S3 Object Lock for compliance data",
        "Verify fix: Attempt to access bucket from non-whitelisted IP (expect Access Denied)",
      ],
    },
    recovery: {
      criteria: [
        "All compromised credentials rotated and old keys deleted",
        "S3 bucket policies restored with MFA Delete enabled",
        "Forensic evidence preserved in isolated forensic bucket",
        "Access verification: Non-whitelisted IP returns Access Denied",
        "Data integrity verified via checksums if restoration was needed",
      ],
      postIncident: [
        { question: "Detection Time vs. Containment Time - was our SLA met?", category: "Timeline Analysis" },
        { question: "Did GuardDuty detect this? If not, why? Do we need custom findings?", category: "Detection Gap" },
        { question: "Do we need a new SCP (Service Control Policy) to prevent public buckets globally?", category: "Policy Gap" },
        { question: "Should we enable Macie for continuous sensitive data discovery?", category: "Architecture Gap" },
      ],
    },
    attackGraph: {
      nodes: [
        { id: "n1", type: "custom", position: { x: 50, y: 200 }, data: { label: "GuardDuty Alert", technique: "T1190", tactic: "Initial Access", status: "compromised" } },
        { id: "n2", type: "custom", position: { x: 300, y: 100 }, data: { label: "Public Bucket Exposure", technique: "T1530", tactic: "Collection", status: "compromised" } },
        { id: "n3", type: "custom", position: { x: 300, y: 300 }, data: { label: "Credential Compromise", technique: "T1098", tactic: "Persistence", status: "compromised" } },
        { id: "n4", type: "custom", position: { x: 550, y: 100 }, data: { label: "Mass GetObject Calls", technique: "T1537", tactic: "Exfiltration", status: "active" } },
        { id: "n5", type: "custom", position: { x: 550, y: 300 }, data: { label: "Lateral Bucket Access", technique: "T1619", tactic: "Discovery", status: "active" } },
        { id: "n6", type: "custom", position: { x: 800, y: 200 }, data: { label: "Data Exfiltration", technique: "T1537", tactic: "Exfiltration", status: "active" } },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", animated: true, style: { stroke: "#FF3333" } },
        { id: "e1-3", source: "n1", target: "n3", animated: true, style: { stroke: "#FF3333" } },
        { id: "e2-4", source: "n2", target: "n4", animated: true, style: { stroke: "#FF3333" } },
        { id: "e3-5", source: "n3", target: "n5", animated: true, style: { stroke: "#FFD60A" } },
        { id: "e4-6", source: "n4", target: "n6", animated: true, style: { stroke: "#FF3333" } },
        { id: "e5-6", source: "n5", target: "n6", animated: true, style: { stroke: "#FFD60A" } },
      ],
    },
  },
  {
    id: "PB-APT41-CLOUD-02",
    version: "1.7",
    name: "Azure AD Privilege Escalation via Service Principal",
    aptGroup: "APT41 (Double Dragon)",
    severity: "HIGH",
    status: "detection",
    sla: "Contain within 30 minutes",
    lastUpdated: "2026-01-25T09:15:00Z",
    scope: ["Azure AD Tenant", "Key Vault Secrets", "Service Principals", "Management Groups"],
    stakeholders: ["CISO", "Identity Team", "Azure Ops"],
    prerequisites: ["Azure AD Global Reader", "Microsoft Sentinel Access", "Key Vault Auditor"],
    mitre: {
      tactic: "Privilege Escalation",
      techniqueId: "T1078.004",
      techniqueName: "Valid Accounts: Cloud Accounts",
      subTechniques: ["T1098.003", "T1136.003"],
    },
    detection: {
      primaryTrigger: "Microsoft Sentinel: Service Principal granted Global Administrator role outside change window",
      correlatedEvents: [
        "New OAuth app registration from unfamiliar IP",
        "Key Vault secret access spike (>50 reads in 10 minutes)",
        "Conditional Access Policy modification",
      ],
      falsePositiveChecks: [
        "Is this a scheduled Azure DevOps pipeline using managed identity?",
        "Was there a planned Entra ID role assignment in the change calendar?",
      ],
      truePositiveIndicators: [
        "Service Principal created and granted admin role within same session",
        "OAuth consent grant to unknown multi-tenant application",
        "Key Vault access from TOR exit node IP address",
      ],
      enrichment: [
        { type: "IP Reputation", source: "Microsoft TI", status: "tor_exit", confidence: 97 },
        { type: "Identity Risk", source: "Entra ID Protection", status: "high_risk", confidence: 90 },
      ],
    },
    containment: {
      guardrails: [
        { id: "GR-101", name: "Block External OAuth Apps", status: "active" },
        { id: "GR-102", name: "PIM Activation Required", status: "active" },
        { id: "GR-103", name: "Conditional Access MFA", status: "bypassed" },
      ],
      levels: [
        {
          level: 1,
          impact: "Low",
          label: "Identity Lockdown",
          actions: [
            "Disable compromised Service Principal immediately",
            "Revoke all refresh tokens for associated user accounts",
            "Block the malicious OAuth application tenant-wide",
          ],
        },
        {
          level: 2,
          impact: "Medium",
          label: "Tenant Hardening",
          actions: [
            "Enable PIM (Privileged Identity Management) for all admin roles",
            "Rotate all Key Vault secrets accessed in the last 48 hours",
            "Deploy Conditional Access policy blocking all non-compliant devices",
          ],
        },
        {
          level: 3,
          impact: "High",
          label: "Full Isolation",
          actions: [
            "Revoke all active sessions across the entire tenant",
            "Disable all Service Principals pending security review",
            "Engage Microsoft DART (Detection and Response Team)",
          ],
        },
      ],
      persistenceChecks: [
        "Audit all Service Principal credential additions in the last 30 days",
        "Check for new federated identity credentials on existing apps",
        "Review Azure AD audit logs for role assignment modifications",
        "Scan for hidden OAuth app registrations with delegated permissions",
      ],
    },
    investigation: {
      forensics: [
        "Export Azure AD Sign-in logs (last 30 days) to Log Analytics",
        "Capture Azure AD Audit logs for role and app modifications",
        "Export Key Vault diagnostic logs to isolated storage account",
      ],
      rootCause: [
        "Identify how attacker obtained initial Service Principal credentials",
        "Check for exposed credentials in Azure DevOps repositories",
        "Audit OAuth consent grants for overly permissive scopes",
      ],
      remediation: [
        "Implement workload identity federation instead of client secrets",
        "Enable Azure AD Privileged Access Management",
        "Deploy Conditional Access policies requiring compliant devices",
        "Configure Key Vault firewall to restrict access by VNET",
      ],
    },
    recovery: {
      criteria: [
        "All compromised Service Principals rotated with new credentials",
        "PIM enabled and tested for all Global Administrator roles",
        "Key Vault access policies restored to least-privilege",
        "Conditional Access policies verified and enforced",
      ],
      postIncident: [
        { question: "Can we implement managed identities instead of Service Principal secrets?", category: "Architecture Gap" },
        { question: "Should we enable Continuous Access Evaluation (CAE)?", category: "Detection Gap" },
      ],
    },
    attackGraph: {
      nodes: [
        { id: "n1", type: "custom", position: { x: 50, y: 200 }, data: { label: "Leaked SP Creds", technique: "T1552.001", tactic: "Credential Access", status: "compromised" } },
        { id: "n2", type: "custom", position: { x: 300, y: 150 }, data: { label: "OAuth App Registration", technique: "T1098.003", tactic: "Persistence", status: "compromised" } },
        { id: "n3", type: "custom", position: { x: 300, y: 300 }, data: { label: "Role Escalation", technique: "T1078.004", tactic: "Privilege Escalation", status: "active" } },
        { id: "n4", type: "custom", position: { x: 550, y: 200 }, data: { label: "Key Vault Access", technique: "T1552.004", tactic: "Credential Access", status: "compromised" } },
        { id: "n5", type: "custom", position: { x: 800, y: 200 }, data: { label: "Tenant Takeover", technique: "T1098", tactic: "Impact", status: "blocked" } },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", animated: true, style: { stroke: "#FF3333" } },
        { id: "e1-3", source: "n1", target: "n3", animated: true, style: { stroke: "#FF3333" } },
        { id: "e2-4", source: "n2", target: "n4", animated: true, style: { stroke: "#FFD60A" } },
        { id: "e3-4", source: "n3", target: "n4", animated: true, style: { stroke: "#FF3333" } },
        { id: "e4-5", source: "n4", target: "n5", animated: false, style: { stroke: "#00FF94" } },
      ],
    },
  },
  {
    id: "PB-LAZARUS-GCP-03",
    version: "1.2",
    name: "GCP Compute Cryptojacking via Stolen Service Account",
    aptGroup: "Lazarus Group",
    severity: "HIGH",
    status: "investigation",
    sla: "Contain within 20 minutes",
    lastUpdated: "2026-01-20T18:45:00Z",
    scope: ["GCP Compute Instances", "Service Accounts", "Billing Accounts", "Container Registry"],
    stakeholders: ["CISO", "Finance", "GCP Ops", "Legal"],
    prerequisites: ["GCP IAM Security Admin", "Cloud Audit Logs Viewer", "Compute Admin"],
    mitre: {
      tactic: "Resource Hijacking",
      techniqueId: "T1496",
      techniqueName: "Resource Hijacking",
      subTechniques: ["T1078.004"],
    },
    detection: {
      primaryTrigger: "GCP Alert: Unusual spike in Compute Engine API calls and new n2-highcpu instances in non-standard regions",
      correlatedEvents: [
        "Service Account key downloaded from unfamiliar IP",
        "New firewall rule allowing all inbound traffic on port 3333 (Stratum mining)",
        "Billing alert: 500% cost increase in Compute Engine",
      ],
      falsePositiveChecks: [
        "Is this a planned capacity scaling event by the DevOps team?",
        "Are the new instances in an approved region for disaster recovery?",
      ],
      truePositiveIndicators: [
        "Instances running custom Docker images from unknown registry",
        "Outbound connections to known mining pool IPs",
        "Service Account key created and used from different country within minutes",
      ],
      enrichment: [
        { type: "IP Reputation", source: "AbuseIPDB", status: "mining_pool", confidence: 98 },
        { type: "Container Analysis", source: "GCR Scanning", status: "cryptominer", confidence: 96 },
      ],
    },
    containment: {
      guardrails: [
        { id: "GR-200", name: "Region Restriction Policy", status: "active" },
        { id: "GR-201", name: "Budget Alert Threshold", status: "triggered" },
        { id: "GR-202", name: "SA Key Creation Disabled", status: "inactive" },
      ],
      levels: [
        {
          level: 1,
          impact: "Low",
          label: "Key Revocation",
          actions: [
            "Delete all Service Account keys for the compromised SA",
            "Disable the Service Account immediately",
            "Remove IAM bindings for the compromised SA",
          ],
        },
        {
          level: 2,
          impact: "Medium",
          label: "Instance Isolation",
          actions: [
            "Stop all Compute instances launched in the last 48 hours in non-standard regions",
            "Apply VPC firewall rule blocking all egress to known mining pool CIDRs",
            "Enable VPC Flow Logs on all affected subnets",
          ],
        },
        {
          level: 3,
          impact: "High",
          label: "Project Lockdown",
          actions: [
            "Shut down the entire GCP project via Organization Policy",
            "Contact Google Cloud Incident Response",
            "Freeze billing account to prevent further charges",
          ],
        },
      ],
      persistenceChecks: [
        "Audit all Service Account keys created in the last 30 days",
        "Check for startup scripts on Compute instances (metadata server)",
        "Review Container Registry for unauthorized image pushes",
        "Scan Cloud Functions for unauthorized deployments",
      ],
    },
    investigation: {
      forensics: [
        "Export Cloud Audit Logs to BigQuery for analysis",
        "Capture disk snapshots of mining instances before deletion",
        "Download Docker images from unauthorized containers for analysis",
      ],
      rootCause: [
        "Trace Service Account key exposure (GitHub commit, phishing, insider threat)",
        "Audit IAM policies for overly permissive Service Account roles",
        "Review Organization policies for missing constraints",
      ],
      remediation: [
        "Implement Workload Identity Federation for all external access",
        "Deploy Organization Policy: constraints/iam.disableServiceAccountKeyCreation",
        "Configure Budget Alerts with automated shutdown at threshold",
        "Enable Security Command Center Premium for real-time threat detection",
      ],
    },
    recovery: {
      criteria: [
        "All unauthorized Compute instances terminated and billed cost attributed",
        "Compromised Service Account replaced with Workload Identity",
        "Organization policies updated to prevent SA key creation",
        "Finance team notified of unexpected billing charges",
      ],
      postIncident: [
        { question: "Can we eliminate all SA keys and move to Workload Identity?", category: "Architecture Gap" },
        { question: "Should we implement Organization-level budget controls?", category: "Guardrail Gap" },
      ],
    },
    attackGraph: {
      nodes: [
        { id: "n1", type: "custom", position: { x: 50, y: 200 }, data: { label: "SA Key Leak", technique: "T1552.001", tactic: "Credential Access", status: "compromised" } },
        { id: "n2", type: "custom", position: { x: 300, y: 200 }, data: { label: "Compute API Calls", technique: "T1106", tactic: "Execution", status: "compromised" } },
        { id: "n3", type: "custom", position: { x: 550, y: 100 }, data: { label: "Miner Deployment", technique: "T1496", tactic: "Resource Hijacking", status: "active" } },
        { id: "n4", type: "custom", position: { x: 550, y: 300 }, data: { label: "Firewall Mod", technique: "T1562.007", tactic: "Defense Evasion", status: "compromised" } },
        { id: "n5", type: "custom", position: { x: 800, y: 200 }, data: { label: "Mining Pool Conn", technique: "T1071.001", tactic: "C2", status: "active" } },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", animated: true, style: { stroke: "#FF3333" } },
        { id: "e2-3", source: "n2", target: "n3", animated: true, style: { stroke: "#FF3333" } },
        { id: "e2-4", source: "n2", target: "n4", animated: true, style: { stroke: "#FFD60A" } },
        { id: "e3-5", source: "n3", target: "n5", animated: true, style: { stroke: "#FF3333" } },
        { id: "e4-5", source: "n4", target: "n5", animated: true, style: { stroke: "#FF3333" } },
      ],
    },
  },
  {
    id: "PB-FIN7-CLOUD-04",
    version: "3.1",
    name: "Multi-Cloud Lateral Movement via Federated Identity",
    aptGroup: "FIN7 (Carbanak)",
    severity: "CRITICAL",
    status: "recovery",
    sla: "Contain within 10 minutes",
    lastUpdated: "2026-01-15T06:00:00Z",
    scope: ["AWS IAM Federation", "Azure AD B2B", "GCP Workload Identity", "SSO Provider"],
    stakeholders: ["CISO", "CTO", "All Cloud Ops Teams", "Legal", "Board"],
    prerequisites: ["Multi-Cloud Admin Access", "SSO Provider Admin", "Network Forensics"],
    mitre: {
      tactic: "Lateral Movement",
      techniqueId: "T1550.001",
      techniqueName: "Use Alternate Auth Material: Application Access Token",
      subTechniques: ["T1078.004", "T1199"],
    },
    detection: {
      primaryTrigger: "SIEM correlation: Same identity token used across AWS, Azure, and GCP within 3-minute window from different source IPs",
      correlatedEvents: [
        "SAML assertion replay detected by IdP anomaly engine",
        "Cross-cloud resource enumeration pattern (AWS ListBuckets -> Azure ListBlobs -> GCP ListBuckets)",
        "SSO provider admin console access from unrecognized device",
      ],
      falsePositiveChecks: [
        "Is this a multi-cloud management tool (Terraform, Pulumi) executing planned IaC?",
        "Is the identity a cloud architect with legitimate multi-cloud access?",
      ],
      truePositiveIndicators: [
        "SAML token replayed after session should have expired",
        "Golden SAML attack indicators: modified federation metadata",
        "Simultaneous admin actions across all three cloud providers",
      ],
      enrichment: [
        { type: "Token Analysis", source: "IdP Logs", status: "replayed", confidence: 99 },
        { type: "Cross-Cloud Correlation", source: "Custom SIEM", status: "confirmed_lateral", confidence: 94 },
      ],
    },
    containment: {
      guardrails: [
        { id: "GR-300", name: "Federation Metadata Lock", status: "compromised" },
        { id: "GR-301", name: "Cross-Cloud Session Binding", status: "active" },
        { id: "GR-302", name: "Break-Glass Account Ready", status: "active" },
      ],
      levels: [
        {
          level: 1,
          impact: "Low",
          label: "Token Invalidation",
          actions: [
            "Invalidate all SAML tokens issued in the last 24 hours",
            "Rotate SSO provider signing certificate immediately",
            "Force re-authentication for all federated users across all clouds",
          ],
        },
        {
          level: 2,
          impact: "Medium",
          label: "Federation Severance",
          actions: [
            "Temporarily disable SAML federation to all cloud providers",
            "Switch to break-glass local admin accounts for emergency access",
            "Enable maximum audit logging on all three cloud platforms",
          ],
        },
        {
          level: 3,
          impact: "High",
          label: "Complete Lockdown",
          actions: [
            "Shut down all internet-facing services across all cloud accounts",
            "Engage all three cloud provider incident response teams simultaneously",
            "Activate business continuity plan (BCP) for offline operations",
          ],
        },
      ],
      persistenceChecks: [
        "Verify federation metadata has not been tampered with (Golden SAML check)",
        "Audit all cross-cloud role trust relationships",
        "Check for unauthorized OIDC identity providers in each cloud",
        "Review SSO provider for shadow admin accounts",
      ],
    },
    investigation: {
      forensics: [
        "Correlate authentication logs across AWS CloudTrail, Azure Sign-In, and GCP Audit Logs",
        "Export SSO provider admin audit trail for the past 90 days",
        "Capture network traffic from SSO provider infrastructure",
      ],
      rootCause: [
        "Determine if this is a Golden SAML attack (compromised IdP signing key)",
        "Audit SSO provider infrastructure for unauthorized access",
        "Check for SAML response manipulation in transit (MitM)",
      ],
      remediation: [
        "Regenerate IdP signing certificates and update all federation trusts",
        "Implement phishing-resistant FIDO2 keys for all admin accounts",
        "Deploy Continuous Access Evaluation across all cloud providers",
        "Segment SSO infrastructure into isolated high-security zone",
      ],
    },
    recovery: {
      criteria: [
        "New IdP signing certificates deployed and verified across all clouds",
        "All admin accounts migrated to FIDO2 hardware keys",
        "Federation trust relationships rebuilt with enhanced monitoring",
        "Board briefing completed on incident scope and remediation",
      ],
      postIncident: [
        { question: "Should we adopt a zero-trust architecture for cross-cloud access?", category: "Architecture Gap" },
        { question: "Do we need a dedicated multi-cloud SOC team?", category: "Process Gap" },
        { question: "Can we implement real-time SAML token validation across providers?", category: "Detection Gap" },
      ],
    },
    attackGraph: {
      nodes: [
        { id: "n1", type: "custom", position: { x: 50, y: 200 }, data: { label: "SSO Compromise", technique: "T1199", tactic: "Initial Access", status: "compromised" } },
        { id: "n2", type: "custom", position: { x: 300, y: 80 }, data: { label: "AWS Federation", technique: "T1550.001", tactic: "Lateral Movement", status: "compromised" } },
        { id: "n3", type: "custom", position: { x: 300, y: 200 }, data: { label: "Azure AD Access", technique: "T1078.004", tactic: "Lateral Movement", status: "compromised" } },
        { id: "n4", type: "custom", position: { x: 300, y: 320 }, data: { label: "GCP WIF Access", technique: "T1550.001", tactic: "Lateral Movement", status: "compromised" } },
        { id: "n5", type: "custom", position: { x: 600, y: 200 }, data: { label: "Cross-Cloud Enum", technique: "T1580", tactic: "Discovery", status: "active" } },
        { id: "n6", type: "custom", position: { x: 850, y: 200 }, data: { label: "Data Staging", technique: "T1074.002", tactic: "Collection", status: "blocked" } },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", animated: true, style: { stroke: "#FF3333" } },
        { id: "e1-3", source: "n1", target: "n3", animated: true, style: { stroke: "#FF3333" } },
        { id: "e1-4", source: "n1", target: "n4", animated: true, style: { stroke: "#FF3333" } },
        { id: "e2-5", source: "n2", target: "n5", animated: true, style: { stroke: "#FFD60A" } },
        { id: "e3-5", source: "n3", target: "n5", animated: true, style: { stroke: "#FFD60A" } },
        { id: "e4-5", source: "n4", target: "n5", animated: true, style: { stroke: "#FFD60A" } },
        { id: "e5-6", source: "n5", target: "n6", animated: false, style: { stroke: "#00FF94" } },
      ],
    },
  },
];

export const MITRE_TACTICS = [
  "Initial Access",
  "Execution",
  "Persistence",
  "Privilege Escalation",
  "Defense Evasion",
  "Credential Access",
  "Discovery",
  "Lateral Movement",
  "Collection",
  "Exfiltration",
  "Command & Control",
  "Impact",
];

export const MITRE_TECHNIQUES_MAP = {
  "Initial Access": [
    { id: "T1566.001", name: "Phishing: Spearphishing Link", active: true },
    { id: "T1199", name: "Trusted Relationship", active: true },
    { id: "T1190", name: "Exploit Public-Facing App", active: false },
    { id: "T1195.002", name: "Supply Chain Compromise", active: false },
  ],
  "Execution": [
    { id: "T1106", name: "Native API", active: true },
    { id: "T1059.004", name: "Unix Shell", active: false },
    { id: "T1204.001", name: "User Execution: Link", active: false },
  ],
  "Persistence": [
    { id: "T1098.001", name: "Account Manipulation: SSH Keys", active: true },
    { id: "T1098.003", name: "Account Manipulation: Cloud Roles", active: true },
    { id: "T1136.003", name: "Create Account: Cloud", active: true },
    { id: "T1053.007", name: "Container Orchestration Job", active: false },
  ],
  "Privilege Escalation": [
    { id: "T1078.004", name: "Valid Accounts: Cloud", active: true },
    { id: "T1548.002", name: "Abuse Elevation Control", active: false },
    { id: "T1068", name: "Exploitation for Priv Esc", active: false },
  ],
  "Defense Evasion": [
    { id: "T1562.007", name: "Disable Cloud Logs", active: true },
    { id: "T1550.001", name: "Application Access Token", active: true },
    { id: "T1070.004", name: "File Deletion", active: false },
  ],
  "Credential Access": [
    { id: "T1552.001", name: "Unsecured Credentials: Files", active: true },
    { id: "T1552.004", name: "Private Keys", active: true },
    { id: "T1528", name: "Steal Application Access Token", active: false },
  ],
  "Discovery": [
    { id: "T1619", name: "Cloud Storage Object Discovery", active: true },
    { id: "T1580", name: "Cloud Infrastructure Discovery", active: true },
    { id: "T1526", name: "Cloud Service Discovery", active: false },
  ],
  "Lateral Movement": [
    { id: "T1550.001", name: "Use Alternate Auth Material", active: true },
    { id: "T1021.004", name: "Remote Services: SSH", active: false },
  ],
  "Collection": [
    { id: "T1530", name: "Data from Cloud Storage", active: true },
    { id: "T1074.002", name: "Remote Data Staging", active: true },
  ],
  "Exfiltration": [
    { id: "T1537", name: "Transfer to Cloud Account", active: true },
    { id: "T1048.003", name: "Exfil Over Unencrypted", active: false },
  ],
  "Command & Control": [
    { id: "T1071.001", name: "Web Protocols", active: true },
    { id: "T1105", name: "Ingress Tool Transfer", active: false },
  ],
  "Impact": [
    { id: "T1496", name: "Resource Hijacking", active: true },
    { id: "T1485", name: "Data Destruction", active: false },
    { id: "T1498", name: "Network Denial of Service", active: false },
  ],
};

export const TICKER_ITEMS = [
  { text: "ACTIVE THREAT: S3 exfiltration attempt on bucket prod-customer-data | MayaBook PB-AWS-S3-DATA-01 engaged", severity: "critical" },
  { text: "GUARDRAIL: GR-IAM-002 MFA Delete NOT ENABLED on critical buckets", severity: "critical" },
  { text: "INTEL: New IoC hash linked to Lazarus Group mining operation in ap-southeast-1", severity: "high" },
  { text: "STATUS: MayaBook PB-FIN7-CLOUD-04 moved to RECOVERY phase | All federation trusts being rebuilt", severity: "info" },
  { text: "MAYATRAIL: Detection engines nominal | Log ingestion: 847 eps | Active rules: 847 | Latency: 12ms", severity: "ok" },
  { text: "ANOMALY: Service Principal sp-prod-automation excessive Key Vault reads (127 in 5 min)", severity: "high" },
];

export const STATUS_PHASES = ["detection", "analysis", "containment", "eradication", "recovery"];

export const SEVERITY_CONFIG = {
  CRITICAL: { color: "bg-sentinel-red", textColor: "text-sentinel-red", borderColor: "border-l-sentinel-red" },
  HIGH: { color: "bg-sentinel-yellow", textColor: "text-sentinel-yellow", borderColor: "border-l-sentinel-yellow" },
  MEDIUM: { color: "bg-sentinel-cyan", textColor: "text-sentinel-cyan", borderColor: "border-l-sentinel-cyan" },
  LOW: { color: "bg-sentinel-green", textColor: "text-sentinel-green", borderColor: "border-l-sentinel-green" },
};
