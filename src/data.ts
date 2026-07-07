/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Agent {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  badge: string;
  badgeColor: string;
  glowColor: string;
  memory: string;
  speed: string;
  status: "ACTIVE" | "SLEEP";
  liveLogs: string[];
  systemPrompts: string;
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  module: string;
  message: string;
  type: "info" | "success" | "warn" | "error";
}

export interface PresetPrompt {
  id: string;
  title: string;
  category: string;
  promptText: string;
  responseJSON: any;
}

export interface Blueprint {
  id: string;
  title: string;
  category: string;
  description: string;
  promptText: string;
}

export const INITIAL_AGENTS: Agent[] = [
  {
    id: "agent-1",
    name: "Customer Care Sync",
    tagline: "Instant omni-channel customer resolution agent",
    description: "Intelligent autonomous support assistant specialized in live ticketing, automated query triage, invoice resolution, and database logging.",
    stack: ["OpenAI", "FastAPI", "React", "Python"],
    badge: "Support Engine",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
    glowColor: "bg-indigo-500",
    memory: "Redis Cluster Active Cache (12.4 GB SLA Allocation)",
    speed: "120ms avg latency",
    status: "ACTIVE",
    liveLogs: [
      "[02:14:55] [SYSTEM] Connection established with Zendesk Webhook Tunnel",
      "[02:15:02] [AGENT] Prompting OpenAI model (gpt-4o) with token payload: 1,280",
      "[02:15:03] [PARSER] Extracted target action: 'REPLACE_LOCKOUT_KEY' -> Success",
      "[02:15:04] [SYSTEM] Synchronization completed. Slack operator alert dispatched."
    ],
    systemPrompts: "System Instructions:\nYou are a Customer Care Agent. Retrieve client state metrics from the API gateway, match with previous user contexts in Redis Cache, and produce direct, clean JSON actions."
  },
  {
    id: "agent-2",
    name: "LeadScout Autonomous Pipeline",
    tagline: "High-intent B2B prospect research & qualification agent",
    description: "Scours firmographic directories, crawls domain authority vectors, validates physical contact endpoints, and populates marketing pipelines.",
    stack: ["LangChain", "Python", "FastAPI", "OpenAI"],
    badge: "B2B Outreach",
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200/60",
    glowColor: "bg-cyan-500",
    memory: "Pinecone Enterprise Vector Index: lead-vectors-v4",
    speed: "450ms avg latency",
    status: "ACTIVE",
    liveLogs: [
      "[13:22:11] [CRAWLER] Initiated scan of target firmographic metadata directories",
      "[13:22:14] [VECTOR] Mapping text embeddings using text-embedding-3-small",
      "[13:22:15] [SCORE] Lead 'Acme Corp' scored as TIER_1_VIP (Intent score: 0.98)",
      "[13:22:16] [CRM] Automated prospect insertion into Hubspot pipeline succeeded"
    ],
    systemPrompts: "System Instructions:\nYou are a Lead Scouter. Search web directories, parse unstructured HTML elements, calculate corporate intent scores based on technology tags, and emit CRM injection codes."
  },
  {
    id: "agent-3",
    name: "DocuParse Advanced Agent",
    tagline: "Cognitive PDF audit and structured schema parsing",
    description: "Converts raw invoices, regulatory compliance files, and tax matrices into strict schema compliance arrays under legal SLAs.",
    stack: ["OpenAI", "Python", "LangChain"],
    badge: "Data Processing",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    glowColor: "bg-emerald-500",
    memory: "AWS S3 Vault + PostgreSQL Structured Cache (FIPS-140 Compliant)",
    speed: "850ms avg latency",
    status: "ACTIVE",
    liveLogs: [
      "[08:44:01] [STANDBY] Listening on secure storage gateway s3://modestick-invoices-us",
      "[08:44:03] [PARSER] File detected: doc_invoice_88291.pdf -> Processing OCR layout",
      "[08:44:05] [COMPLIANCE] Tax validation algorithm matches calculated totals exactly"
    ],
    systemPrompts: "System Instructions:\nYou are an Auditing parser. Receive raw base64 document attachments, compute compliance hashes, compare line items against accounting matrices, and output error margins."
  },
  {
    id: "agent-4",
    name: "NeuroFlow Scheduler",
    tagline: "Intelligent corporate workflow conflict resolver",
    description: "Orchestrates multi-member availability calendars, balances compute constraints, and dynamically dispatches meeting hooks.",
    stack: ["FastAPI", "React", "Python"],
    badge: "Operations Node",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200/60",
    glowColor: "bg-amber-500",
    memory: "PostgreSQL Event Queue Cluster (Table: dynamic_schedules_v1)",
    speed: "95ms avg latency",
    status: "ACTIVE",
    liveLogs: [
      "[12:10:02] [QUEUE] Polling active calendar queues. 0 conflicts identified",
      "[12:15:00] [RESOLVER] Triggered optimization routine across 42 enterprise calendars",
      "[12:15:01] [DB] Committed updated timeline arrays in 12ms successfully"
    ],
    systemPrompts: "System Instructions:\nYou are an Operations scheduler. Access Google Workspace Calendar feeds, detect overlap windows, apply strict priority scoring, and trigger reschedule emails."
  },
  {
    id: "agent-5",
    name: "SentiSift Brand Monitor",
    tagline: "Real-time brand analysis and alert router",
    description: "Passively audits social media APIs and public feeds to identify user friction spikes, triggering instant customer team escalations.",
    stack: ["OpenAI", "Python", "React"],
    badge: "Brand Monitor",
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200/60",
    glowColor: "bg-rose-500",
    memory: "In-Memory Temporary Redis Queue (Sized: 4,096 items)",
    speed: "310ms avg latency",
    status: "SLEEP",
    liveLogs: [
      "[11:30:15] [SLEEP] Sentiment metrics within nominal baseline (No complaints registered)",
      "[11:35:00] [DAEMON] Standby audit run completed. All nodes quiet"
    ],
    systemPrompts: "System Instructions:\nYou are SentiSift. Scan webhook inputs, evaluate sentiment vectors using cosine similarity, and filter for extreme deviations to trigger SMS notifications."
  },
  {
    id: "agent-6",
    name: "DataMesh Synthesizer",
    tagline: "Autonomous multi-database aggregator & reporter",
    description: "Pulls distributed transactions from Firestore, SQL, and MongoDB, synthesizing high-density PDF performance reviews for leadership.",
    stack: ["Python", "LangChain", "FastAPI"],
    badge: "Database Synth",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200/60",
    glowColor: "bg-blue-500",
    memory: "Temporary Data Buffer Cache (Volatile RAM Allocation)",
    speed: "1,100ms avg latency",
    status: "ACTIVE",
    liveLogs: [
      "[06:00:00] [CRON] Initiated system-wide database report aggregation",
      "[06:00:05] [SQL] Ingested 14,204 transactions from Cloud SQL Primary Server",
      "[06:00:08] [REPORTER] Rendered complete executive summary output to cloud bucket"
    ],
    systemPrompts: "System Instructions:\nYou are a Report Synthesizer. Perform aggregate analysis on transactional databases, compute standard deviations, format output in clean markdown, and post to Slack webhook."
  }
];

export const REUSABLE_BLUEPRINTS: Blueprint[] = [
  {
    id: "blue-1",
    title: "TIER-1 CRM Qualification",
    category: "Lead Acquisition",
    description: "Evaluates corporate lead details against SaaS tier criteria and formats prospect contact tables.",
    promptText: "Classify this enterprise lead: 'Acme Corp, 450 employees, looking for complete workflow automation in 30 days. Budget is $50,000. Priority support and absolute security are strict requirements.'"
  },
  {
    id: "blue-2",
    title: "OCR Tax Compliance Parse",
    category: "Financial Audit",
    description: "Ingests base64 payload strings, parses total tax margins, and cross-checks line item totals.",
    promptText: "Extract purchase lines, merchant names, tax lines, and billing compliance flags from doc_invoice_88291.pdf. Bill total is $12,490.50. Vendor is AWS Cloud Services."
  },
  {
    id: "blue-3",
    title: "SLA Account Lockout Response",
    category: "Priority Support",
    description: "Scans ticket urgency level and generates rapid recovery instructions and service credits.",
    promptText: "Analyze ticket text: 'My production workstation has been locked out for 3 hours! Our company is losing thousands of dollars every hour! Resolve this immediately or we will cancel our contract!'"
  },
  {
    id: "blue-4",
    title: "Multi-Agent System Comparison",
    category: "System Operations",
    description: "Aggregates performance analytics reports across isolated nodes to recommend buffer shifts.",
    promptText: "Synthesize operational report of active systems. Compare 'Customer Care Sync' and 'NeuroFlow Scheduler' throughput efficiency data metrics."
  }
];

export const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: "prompt-1",
    title: "Lead Qualification Logic",
    category: "B2B Outreach",
    promptText: "Classify this enterprise lead: 'Acme Corp, 450 employees, looking for complete workflow automation in 30 days. Budget is $50,000. Priority support and absolute security are strict requirements.'",
    responseJSON: {
      lead_status: "HIGH_PRIORITY_CONVERT",
      firmographics: {
        company_name: "Acme Corp",
        size_class: "Enterprise Tier-1",
        employee_count: 450,
        registered_jurisdiction: "Delaware, US",
        domain_authority: 89
      },
      intent_analysis: {
        urgency_level: "CRITICAL (30 Day Deployment Requested)",
        estimated_budget: 50000,
        currency: "USD",
        security_requirement: "FIPS-140-3 COMPLIANT",
        governance_factors: ["HIPAA-Compliant Transport", "Data Sovereignty US-East"]
      },
      recommendations: {
        assigned_bot: "LeadScout Autonomous Pipeline",
        immediate_action: "Dispatch instant executive reservation calendar link with priority hook",
        custom_intro_response: "Hello Acme procurement team, our LeadScout agent has reserved an accelerated technical deployment session with Principal Admin..."
      },
      execution_telemetry: {
        tokens_processed: 382,
        model_version: "gpt-4o-mini",
        latency_ms: 410,
        gateway_integrity: "SECURE_GATEWAY_V2",
        token_cost_usd: 0.00042,
        system_temperature: 0.15,
        vector_embeddings_matched: 12
      }
    }
  },
  {
    id: "prompt-2",
    title: "Invoice PDF Data Extraction",
    category: "Financial Data",
    promptText: "Extract purchase lines, merchant names, tax lines, and billing compliance flags from doc_invoice_88291.pdf. Bill total is $12,490.50. Vendor is AWS Cloud Services.",
    responseJSON: {
      extraction_status: "SUCCESSFUL_PARSED",
      document_type: "Operational_Invoice",
      metadata: {
        document_id: "doc_invoice_88291.pdf",
        vendor: "AWS Cloud Services",
        billing_total: 12490.50,
        currency: "USD",
        vendor_tax_id: "XX-XXXXXXX",
        parsed_tax_lines: [
          {
            tax_name: "State VAT",
            percentage: 20.0,
            calculated_charge: 2081.75
          }
        ]
      },
      line_items: [
        {
          sku: "aws-ec2-reserved-compute-4",
          description: "EC2 Reserved Instances - Compute Optimised C6g.4xlarge (Region: us-east-1)",
          quantity: 1,
          line_price: 10408.75
        }
      ],
      compliance_integrity: {
        sum_check_variance: 0.0,
        verification_passed: true,
        audit_tag: "COMPLIANCE_SECURE",
        regulatory_stamps: ["SOC2-Type-II-Verified", "ISO-27001-Compliant"]
      },
      execution_telemetry: {
        tokens_processed: 1420,
        model_version: "gpt-4o",
        latency_ms: 1180,
        gateway_integrity: "SECURE_GATEWAY_V2",
        token_cost_usd: 0.00426,
        system_temperature: 0.0,
        vector_embeddings_matched: 48
      }
    }
  },
  {
    id: "prompt-3",
    title: "Customer Escalation Router",
    category: "Operations Support",
    promptText: "Analyze ticket text: 'My production workstation has been locked out for 3 hours! Our company is losing thousands of dollars every hour! Resolve this immediately or we will cancel our contract!'",
    responseJSON: {
      sentiment_classification: "CRITICAL_ESCALATION",
      sentiment_score: -0.96,
      customer_tier: "TIER_1_VIP",
      incident_type: "Account_Lockout_Billing",
      routing: {
        assigned_queue: "Priority Executive Resolution & Tier-3 Support Oncall",
        sla_seconds_remaining: 600,
        alert_dispatched: true,
        incident_owner: "Lead Engineer & Cluster Admin"
      },
      compensations: {
        suggested_remedy: "Issue 1 month free enterprise platform credit ($499)",
        automated_apology_intro: "Dear valued partner, our operations system has flagged this lockout. Our lead Tier-3 administrator is working on restoring access manually..."
      },
      execution_telemetry: {
        tokens_processed: 256,
        model_version: "gpt-4o-mini",
        latency_ms: 320,
        gateway_integrity: "SECURE_GATEWAY_V2",
        token_cost_usd: 0.00028,
        system_temperature: 0.2,
        vector_embeddings_matched: 8
      }
    }
  },
  {
    id: "prompt-4",
    title: "Multi-Agent System Reporter",
    category: "Infrastructure Matrix",
    promptText: "Synthesize operational report of active systems. Compare 'Customer Care Sync' and 'NeuroFlow Scheduler' throughput efficiency data metrics.",
    responseJSON: {
      report_generation: "SUCCESS",
      target_nodes: ["agent-1", "agent-4"],
      comparative_matrix: {
        care_sync_efficiency: "94.2% resolving power",
        scheduler_efficiency: "99.8% conflict-free routing",
        cumulative_latency_diff_ms: 25.0
      },
      bottlenecks_identified: {
        care_sync: "Slight webhook queuing on Peak Monday workloads",
        scheduler: "None. Running well under buffer capacity limit"
      },
      recommendations: {
        allocation_shift: "Shift 10% RAM buffer cache from SLEEP SentiSift agent to Customer Care Sync node"
      },
      execution_telemetry: {
        tokens_processed: 890,
        model_version: "gpt-4o",
        latency_ms: 910,
        gateway_integrity: "SECURE_GATEWAY_V2",
        token_cost_usd: 0.00267,
        system_temperature: 0.3,
        vector_embeddings_matched: 32
      }
    }
  }
];

export const LOG_MESSAGES_TEMPLATES = [
  { module: "LANGCHAIN_CORE", msg: "Mapping dynamic context arrays -> Resolving FastAPI endpoints" },
  { module: "OPENAI_INF", msg: "Processing prompt token array (temp=0.15) -> Generating JSON metadata" },
  { module: "FASTAPI_GW", msg: "Received inbound operational JSON payload from Modestick API Node" },
  { module: "FIRESTORE_DB", msg: "Syncing document pipeline: written 1,289 bytes to collection /sessions" },
  { module: "LEADSCOUT_BOT", msg: "Executing prospect verification scoring algorithm -> 98% intent match" },
  { module: "DOCUPARSE_AI", msg: "Cognitive parsing engine completed invoice audit -> Compliance validation passed" },
  { module: "WORKFLOW_EXEC", msg: "Connection path trigger received -> Advancing task block sequence to database sync" },
  { module: "SYSTEM_MONITOR", msg: "Heartbeat check passed -> System health normal, CPU usage 12.4%, memory steady" }
];
