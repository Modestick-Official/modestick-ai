"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BarChart3,
  BadgeCheck,
  Brain,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Cpu,
  Copy,
  Database,
  DollarSign,
  Eye,
  EyeOff,
  Globe,
  Info,
  Layers3,
  Lock,
  LogOut,
  Menu,
  PlayCircle,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  UserRound,
  Workflow,
  X,
} from "lucide-react";

type ViewState = "landing" | "login" | "dashboard";
type DashboardTab = "overview" | "factory" | "workflows" | "playground" | "keys" | "vectors" | "health" | "billing";
type ShowcaseTab = "agents" | "ingestion" | "api";
type FactoryView = "directory" | "blueprints";
type TelemetryFilter = "all" | "success" | "warn" | "error";

type AgentCard = {
  id: string;
  name: string;
  role: string;
  region: string;
  status: "active" | "sleeping";
  health: string;
  stack: string[];
};

type TelemetryLog = {
  id: string;
  timestamp: string;
  module: string;
  message: string;
  type: "info" | "success" | "warn" | "error";
};

type PromptPreset = {
  id: string;
  title: string;
  promptText: string;
  responseJSON: string;
};

type ApiKeyEntry = {
  id: string;
  name: string;
  token: string;
  scope: string;
  created: string;
};

type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

const initialAgents: AgentCard[] = [
  { id: "a1", name: "Ops Orchestrator", role: "Routing intelligence", region: "us-east", status: "active", health: "98.7% healthy", stack: ["OpenAI", "FastAPI", "Python"] },
  { id: "a2", name: "Insight Synth", role: "Research synthesis", region: "eu-west", status: "active", health: "94.1% healthy", stack: ["LangChain", "React", "Python"] },
  { id: "a3", name: "Finance Relay", role: "Ledger reconciliation", region: "ap-south", status: "sleeping", health: "90.3% healthy", stack: ["FastAPI", "Python", "OpenAI"] },
  { id: "a4", name: "Support Copilot", role: "Case triage", region: "us-west", status: "active", health: "97.0% healthy", stack: ["React", "LangChain", "OpenAI"] },
  { id: "a5", name: "Compliance Sentinel", role: "Policy drift monitor", region: "global", status: "active", health: "96.6% healthy", stack: ["Python", "FastAPI", "OpenAI"] },
  { id: "a6", name: "Revenue Pulse", role: "Opportunity scoring", region: "na-central", status: "sleeping", health: "95.2% healthy", stack: ["React", "LangChain", "FastAPI"] },
];

const presetPrompts: PromptPreset[] = [
  {
    id: "p1",
    title: "Forecast Mix",
    promptText: "Summarize the strongest growth risks for the next operating quarter and place the highest-priority actions at the top.",
    responseJSON: `{
  "status": "complete",
  "confidence": 0.93,
  "signals": ["expansion", "latency", "governance"],
  "nextAction": "Rebalance routing"
}`,
  },
  {
    id: "p2",
    title: "Runbook Audit",
    promptText: "Audit the latest workflow runbook and identify every manual checkpoint that should be automated.",
    responseJSON: `{
  "status": "complete",
  "confidence": 0.89,
  "signals": ["approval", "auditing", "review"],
  "nextAction": "Open fallback review"
}`,
  },
  {
    id: "p3",
    title: "Client Pulse",
    promptText: "Craft a concise executive summary for the latest client health snapshot and highlight the most urgent actions.",
    responseJSON: `{
  "status": "complete",
  "confidence": 0.95,
  "signals": ["renewal", "readiness", "retention"],
  "nextAction": "Publish readiness brief"
}`,
  },
  {
    id: "p4",
    title: "Launch Brief",
    promptText: "Compose a crisp leadership brief for the upcoming launch with the top risks, wins, and next moves.",
    responseJSON: `{
  "status": "complete",
  "confidence": 0.97,
  "signals": ["launch", "timing", "confidence"],
  "nextAction": "Prepare rollout checklist"
}`,
  },
];

const telemetrySeed: TelemetryLog[] = [
  { id: "t1", timestamp: "15:08:42", module: "SYSTEM_KERN", message: "Modestick AI executive shell initialized with secure context handoff.", type: "success" },
  { id: "t2", timestamp: "15:09:01", module: "FASTAPI_GW", message: "REST endpoint /v2/agent-sync connected with 8.4ms heartbeat latency.", type: "info" },
  { id: "t3", timestamp: "15:09:18", module: "WORKFLOW_ORC", message: "Three orchestrations promoted into production with zero policy deviation.", type: "success" },
  { id: "t4", timestamp: "15:09:42", module: "WATCHTOWER", message: "Anomaly threshold remains below the safe operating range.", type: "warn" },
  { id: "t5", timestamp: "15:10:05", module: "NODE_ROUTE", message: "Vector node load climbed in the APAC cluster.", type: "info" },
];

const productShowcase: Record<ShowcaseTab, { title: string; subtitle: string; bullets: string[]; icon: typeof Brain }> = {
  agents: { title: "Autonomous Core Agents", subtitle: "Delegate intent, approvals, and handoffs to governed operator units.", bullets: ["Adaptive routing", "Policy-safe actions", "Multi-model collaboration"], icon: Brain },
  ingestion: { title: "Document Ingestion Framework", subtitle: "Ingest every source into a single living graph with observability.", bullets: ["Structured and unstructured parsing", "Auto-enrichment", "Live observability"], icon: Database },
  api: { title: "Enterprise API Bridges", subtitle: "Connect systems and applications with secure typed integrations.", bullets: ["Typed endpoints", "Real-time webhooks", "Role-aware access"], icon: Globe },
};

const stackHighlights = [
  { name: "OpenAI", blurb: "High-signal reasoning for strategic decisions." },
  { name: "LangChain", blurb: "Flexible orchestration across complex data sources." },
  { name: "FastAPI", blurb: "Typed APIs for dependable enterprise integrations." },
  { name: "React", blurb: "Immersive operator surfaces and collaboration." },
  { name: "Python", blurb: "Trusted runtime for automation and analysis." },
];

const faqItems: FaqItem[] = [
  { id: "faq1", question: "How does the orchestration runtime secure every action?", answer: "The runtime combines policy gates, signed token scopes, and live observability so each action is interpreted through a zero-trust workflow." },
  { id: "faq2", question: "Can I connect this to existing enterprise systems?", answer: "Yes. Modestick AI ships with typed API bridges, webhooks, and connector modules for modern operations stacks." },
  { id: "faq3", question: "What is the performance profile under pressure?", answer: "The system stays resilient with adaptive routing, failover lanes, and live monitoring for every active node and workflow." },
];

const pricingTiers = [
  { key: "starter", name: "Starter", price: 29, description: "Ideal for lean teams that need strong operational control.", features: ["3 workspaces", "Core analytics", "Email support"] },
  { key: "professional", name: "Professional", price: 89, description: "For operators who need secure automation at scale.", features: ["Unlimited workspaces", "Advanced governance", "24/7 concierge"] },
  { key: "enterprise", name: "Enterprise", price: 199, description: "For global organizations that require deep control and resilience.", features: ["Dedicated controls", "Private networking", "SLA-backed support"] },
];

const footerColumns = [
  { title: "Product", links: ["Platform", "Integrations", "Security"] },
  { title: "Solutions", links: ["Operations", "Finance", "Customer Success"] },
  { title: "Resources", links: ["Docs", "Guides", "API"] },
  { title: "Company", links: ["About", "Careers", "Contact"] },
  { title: "Legal", links: ["Terms", "Privacy", "Status"] },
];

const workflowSteps = ["Webhook", "Cognitive Sync", "Database", "Response"];
const workflowModes = ["Standard Execution Pipeline", "Failover Sandbox Mode"];
const vectorInstances = [
  { name: "fips-cluster-east-02", speed: "12ms", status: "Healthy" },
  { name: "backup-failover-west-04", speed: "18ms", status: "Warm" },
  { name: "edge-node-ny-01", speed: "9ms", status: "Healthy" },
];
const healthBars = [
  { label: "Gateway", value: 84 },
  { label: "Inference", value: 71 },
  { label: "Database", value: 93 },
  { label: "Cache", value: 67 },
  { label: "Router", value: 88 },
  { label: "Policy", value: 77 },
  { label: "Storage", value: 90 },
  { label: "Auth", value: 95 },
  { label: "Audit", value: 81 },
  { label: "Alerts", value: 73 },
  { label: "Latency", value: 76 },
  { label: "Sync", value: 86 },
  { label: "Queue", value: 79 },
  { label: "Compute", value: 92 },
  { label: "Memory", value: 68 },
  { label: "Mesh", value: 87 },
  { label: "Worker", value: 74 },
  { label: "Backup", value: 83 },
  { label: "Search", value: 91 },
  { label: "Ops", value: 70 },
];

export default function App() {
  const [view, setView] = useState<ViewState>("landing");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>("agents");
  const [isAnnualBilling, setIsAnnualBilling] = useState(true);
  const [selectedTier, setSelectedTier] = useState("professional");
  const [profileOpen, setProfileOpen] = useState(false);
  const [faqOpenId, setFaqOpenId] = useState("faq1");
  const [workflowMode, setWorkflowMode] = useState("Standard Execution Pipeline");
  const [loginForm, setLoginForm] = useState({ email: "admin@modestick.ai", password: "••••••••••••", domain: "modestick.ai" });
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [agents, setAgents] = useState<AgentCard[]>(initialAgents);
  const [searchQuery, setSearchQuery] = useState("");
  const [playgroundInput, setPlaygroundInput] = useState(presetPrompts[0].promptText);
  const [playgroundOutput, setPlaygroundOutput] = useState(presetPrompts[0].responseJSON);
  const [playgroundLoading, setPlaygroundLoading] = useState(false);
  const [activePresetId, setActivePresetId] = useState("p1");
  const [telemetryLogs, setTelemetryLogs] = useState<TelemetryLog[]>(telemetrySeed);
  const [telemetryFilter, setTelemetryFilter] = useState<TelemetryFilter>("all");
  const [factoryView, setFactoryView] = useState<FactoryView>("directory");
  const [tokenUsage, setTokenUsage] = useState(8420110);
  const [roiAgents, setRoiAgents] = useState(8);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [apiKeys, setApiKeys] = useState<ApiKeyEntry[]>([
    { id: "key-1", name: "Operations API", token: "sk_modestick_ops_7f9a", scope: "Write + Read", created: "2 hours ago" },
    { id: "key-2", name: "Client Sync", token: "sk_modestick_sync_2c41", scope: "Read-only", created: "Yesterday" },
  ]);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [activeWorkflowNode, setActiveWorkflowNode] = useState("cognitive");
  const [isReindexing, setIsReindexing] = useState(false);
  const [isCreatingKey, setIsCreatingKey] = useState(false);

  useEffect(() => {
    if (!isLoggedIn && view === "dashboard") {
      setView("login");
    }
  }, [isLoggedIn, view]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTokenUsage((prev) => prev + 3500 + Math.floor(Math.random() * 1800));
      setTelemetryLogs((prev) => {
        const nextLog: TelemetryLog = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          timestamp: new Date().toTimeString().split(" ")[0],
          module: "LIVE_STREAM",
          message: "Telemetry heartbeat refreshed and forwarded to the executive command center.",
          type: Math.random() > 0.8 ? "warn" : "info",
        };
        return [nextLog, ...prev].slice(0, 40);
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  const calculatedHoursSaved = useMemo(() => 6 + roiAgents * 4, [roiAgents]);
  const calculatedMonthlySavings = useMemo(() => Math.round(calculatedHoursSaved * 82 * 4.33), [calculatedHoursSaved]);
  const calculatedAnnualROI = useMemo(() => Math.round(calculatedMonthlySavings * 12 * 1.38), [calculatedMonthlySavings]);

  const filteredAgents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return agents.filter((agent) => `${agent.name} ${agent.role} ${agent.region} ${agent.health} ${agent.stack.join(" ")}`.toLowerCase().includes(query));
  }, [agents, searchQuery]);

  const visibleTelemetryLogs = useMemo(() => {
    return telemetryLogs.filter((log) => telemetryFilter === "all" || log.type === telemetryFilter);
  }, [telemetryLogs, telemetryFilter]);

  const showcase = productShowcase[showcaseTab];

  const handleGoHome = () => {
    setView("landing");
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    if (!loginForm.email.trim() || !loginForm.password.trim() || !loginForm.domain.trim()) {
      setLoginError("Complete domain, email, and password fields to unlock the console.");
      return;
    }
    if (loginForm.domain.trim().toLowerCase() !== "modestick.ai") {
      setLoginError("This gateway only accepts the sovereign domain key 'modestick.ai'.");
      return;
    }
    setLoginError(null);
    setIsSigningIn(true);
    window.setTimeout(() => {
      setIsSigningIn(false);
      setIsLoggedIn(true);
      setView("dashboard");
      setProfileOpen(false);
      window.history.pushState({}, "", "/dashboard");
    }, 900);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setView("login");
    setProfileOpen(false);
    setActiveTab("overview");
    setIsSidebarCollapsed(false);
    setIsMobileMenuOpen(false);
    setSearchQuery("");
    window.history.replaceState({}, "", "/");
  };

  const toggleAgentStatus = (id: string) => {
    setAgents((prev) => prev.map((agent) => (agent.id === id ? { ...agent, status: agent.status === "active" ? "sleeping" : "active" } : agent)));
  };

  const handlePresetSelect = (preset: PromptPreset) => {
    setActivePresetId(preset.id);
    setPlaygroundInput(preset.promptText);
    setPlaygroundOutput(preset.responseJSON);
    setActiveTab("playground");
  };

  const handleRunSandbox = () => {
    setPlaygroundLoading(true);
    window.setTimeout(() => {
      const safePrompt = playgroundInput.replace(/\n/g, " ").slice(0, 90);
      const lines = [
        "{",
        '  "status": "complete",',
        '  "latencyMs": 124,',
        `  "prompt": "${safePrompt}",`,
        '  "confidence": 0.93,',
        '  "routes": ["gateway", "router", "cache"],',
        '  "alerts": 0,',
        '  "snapshot": "stable",',
        '  "metadata": {',
        '    "model": "gpt-4.1",',
        '    "policy": true,',
        '    "cost": true',
        '  }',
        "}",
      ];
      setPlaygroundOutput(lines.join("\n"));
      setPlaygroundLoading(false);
    }, 1500);
  };

  const createApiKey = () => {
    setIsCreatingKey(true);
    window.setTimeout(() => {
      const nextId = `key-${Date.now()}`;
      const nextEntry: ApiKeyEntry = {
        id: nextId,
        name: `Service Key ${apiKeys.length + 1}`,
        token: `sk_modestick_${Math.random().toString(36).slice(2, 10)}`,
        scope: "Write + Read",
        created: "Just now",
      };
      setApiKeys((prev) => [nextEntry, ...prev]);
      setRevealedKeys((prev) => ({ ...prev, [nextId]: true }));
      setIsCreatingKey(false);
    }, 700);
  };

  const toggleApiKeyReveal = (id: string) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyApiKey = async (token: string, id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(token);
    }
    setCopiedKeyId(id);
    window.setTimeout(() => setCopiedKeyId(null), 1100);
  };

  const handleForceReindex = () => {
    setIsReindexing(true);
    window.setTimeout(() => setIsReindexing(false), 1400);
  };

  const renderLandingPage = () => (
    <div className="min-h-screen h-auto w-full overflow-y-auto overflow-x-hidden scroll-smooth bg-gradient-to-tr from-[#f8fafc] via-[#eff6ff] to-[#f1f5f9] text-[#0f172a] scrollbar-none">
      <style>{`
        html { scroll-behavior: smooth; }
        body { margin: 0; padding: 0; background: #f8fafc; }
        * { scrollbar-width: none; -ms-overflow-style: none; }
        *::-webkit-scrollbar { display: none; }
        @keyframes driftA { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(24px,-18px,0) scale(1.05); } }
        @keyframes driftB { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(-20px,20px,0) scale(1.08); } }
        @keyframes driftC { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(16px,8px,0) scale(1.04); } }
      `}</style>
      <div className="relative overflow-hidden">
        <div className="absolute left-[-8%] top-[-10%] h-72 w-72 animate-[driftA_14s_ease-in-out_infinite] rounded-full bg-[#4f46e5]/10 blur-3xl" />
        <div className="absolute bottom-[-5%] right-[-5%] h-80 w-80 animate-[driftB_18s_ease-in-out_infinite] rounded-full bg-[#06b6d4]/10 blur-3xl" />
        <div className="absolute left-[30%] top-[35%] h-56 w-56 animate-[driftC_16s_ease-in-out_infinite] rounded-full bg-[#818cf8]/10 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <div className="flex items-center gap-3 rounded-full border border-white/40 bg-white/75 px-4 py-3 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-white shadow-[0_12px_40px_rgba(79,70,229,0.2)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#475569]">Modestick AI</p>
            <p className="text-xs text-[#64748b]">Executive automation control tower</p>
          </div>
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <button onClick={handleGoHome} className="rounded-full border border-white/40 bg-white/75 px-4 py-2 text-sm font-semibold text-[#334155] shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
            Home
          </button>
          <a href="#framework" className="rounded-full px-4 py-2 text-sm font-semibold text-[#334155] transition hover:text-[#4f46e5]">Framework</a>
          <a href="#pricing" className="rounded-full px-4 py-2 text-sm font-semibold text-[#334155] transition hover:text-[#4f46e5]">Pricing</a>
          <a href="#faq" className="rounded-full px-4 py-2 text-sm font-semibold text-[#334155] transition hover:text-[#4f46e5]">FAQ</a>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-100/70 bg-emerald-50/70 px-3 py-2 text-sm font-medium text-emerald-700 sm:flex">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
            System nominal
          </div>
          <button onClick={() => setView("login")} className="rounded-full bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_40px_rgba(79,70,229,0.2)] transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
            Launch workstation
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 pb-16 lg:px-10">
        <section className="grid gap-8 rounded-[2rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100/70 bg-indigo-50/70 px-3 py-2 text-sm font-medium text-[#4f46e5]">
              <BadgeCheck className="h-4 w-4" />
              Secure, intelligent workflow execution
            </div>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl">
                Automate every mission-critical workflow with a premium operating layer.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-[#475569]">
                Modestick AI unifies agent operations, ingestion pipelines, and executive visibility into a single, highly controlled experience.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setView("login")} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] px-5 py-3 text-sm font-semibold text-white shadow-[0_20px_50px_rgba(79,70,229,0.22)] transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
                Open secure workspace
                <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={() => setView("dashboard")} className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/75 px-5 py-3 text-sm font-semibold text-[#334155] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
                <PlayCircle className="h-4 w-4" />
                View live workstation
              </button>
            </div>
            <div className="flex flex-wrap gap-6 pt-2 text-sm text-[#64748b]">
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" /> SOC 2 aligned</span>
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" /> 99.98% uptime</span>
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" /> 24/7 support</span>
            </div>
          </div>

          <div className="rounded-[1.6rem] border border-white/40 bg-slate-50/70 p-6 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#0f172a]">ROI value calculator</p>
                <p className="text-sm text-[#64748b]">See how much time and cost your workflows recover.</p>
              </div>
              <div className="rounded-full bg-white/80 p-2 text-[#4f46e5] shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <BarChart3 className="h-5 w-5" />
              </div>
            </div>
            <label className="block text-sm font-medium text-[#334155]">
              Autonomous agents in play
              <input type="range" min="3" max="18" value={roiAgents} onChange={(event) => setRoiAgents(Number(event.target.value))} className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-[#4f46e5]" />
            </label>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <p className="text-sm text-[#64748b]">Hours saved per week</p>
                <p className="mt-2 text-2xl font-semibold text-[#0f172a]">{calculatedHoursSaved} hrs</p>
              </div>
              <div className="rounded-2xl border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <p className="text-sm text-[#64748b]">Monthly overhead reduced</p>
                <p className="mt-2 text-2xl font-semibold text-[#0f172a]">${calculatedMonthlySavings.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-3 rounded-2xl border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
              <p className="text-sm text-[#64748b]">Annual ROI outlook</p>
              <p className="mt-2 text-3xl font-semibold text-[#0f172a]">${calculatedAnnualROI.toLocaleString()}</p>
              <p className="mt-2 text-sm text-[#64748b]">Driver: {roiAgents} sensitive agents, 82% faster routing, executive-grade governance.</p>
            </div>
          </div>
        </section>

        <section id="framework" className="rounded-[2rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] lg:p-10">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Core framework matrix</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">A premium stack that stays elegantly connected.</h2>
            </div>
            <div className="flex gap-2 rounded-full border border-white/40 bg-slate-50/70 p-1 backdrop-blur-xl">
              {(["agents", "ingestion", "api"] as ShowcaseTab[]).map((tab) => (
                <button key={tab} onClick={() => setShowcaseTab(tab)} className={`rounded-full px-3 py-2 text-sm font-medium capitalize transition-all duration-300 ease-out ${showcaseTab === tab ? "bg-white/80 text-[#0f172a] shadow-sm" : "text-[#64748b] hover:text-[#0f172a]"}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[1.5rem] border border-white/40 bg-slate-50/70 p-6 backdrop-blur-xl">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-2xl bg-white/80 p-3 text-[#4f46e5] shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                  {(() => {
                    const ShowcaseIcon = showcase.icon;
                    return <ShowcaseIcon className="h-5 w-5" />;
                  })()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0f172a]">{showcase.title}</p>
                  <p className="text-sm text-[#64748b]">{showcase.subtitle}</p>
                </div>
              </div>
              <div className="space-y-3">
                {showcase.bullets.map((bullet) => (
                  <div key={bullet} className="flex items-center justify-between rounded-2xl border border-white/40 bg-white/75 px-4 py-3 text-sm text-[#475569] backdrop-blur-xl">
                    <span>{bullet}</span>
                    <Info className="h-4 w-4 text-[#06b6d4]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {stackHighlights.map((item) => (
                <div key={item.name} className="group relative rounded-[1.4rem] border border-white/40 bg-white/75 p-5 shadow-[0_8px_32px_rgba(148,163,184,0.08)] transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
                  <div className="mb-3 flex items-center gap-2 text-[#0f172a]">
                    <Brain className="h-4 w-4 text-[#06b6d4]" />
                    <p className="font-semibold">{item.name}</p>
                  </div>
                  <p className="text-sm leading-7 text-[#475569]">{item.blurb}</p>
                  <div className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-full rounded-full border border-white/40 bg-white/80 px-3 py-1 text-xs font-medium text-[#4f46e5] opacity-0 shadow-[0_12px_40px_rgba(79,70,229,0.1)] transition group-hover:opacity-100">
                    Premium stack layer
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] lg:p-10">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Live ingestion architecture</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">A routed topology with elegant synchronization points.</h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[1.6rem] border border-white/40 bg-slate-50/70 p-6">
              <div className="rounded-2xl border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <p className="text-sm font-semibold text-[#0f172a]">Webhook Layer</p>
                <p className="mt-2 text-sm text-[#64748b]">Ingress validation and anti-spam protections.</p>
              </div>
              <div className="mt-4 rounded-2xl border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <p className="text-sm font-semibold text-[#0f172a]">Cognitive Process Sync</p>
                <p className="mt-2 text-sm text-[#64748b]">Intent classification and policy-aware routing.</p>
              </div>
              <div className="mt-4 rounded-2xl border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <p className="text-sm font-semibold text-[#0f172a]">Target Database Synced</p>
                <p className="mt-2 text-sm text-[#64748b]">Durable write-through replication and audit trails.</p>
              </div>
            </div>
            <div className="rounded-[1.6rem] border border-white/40 bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] p-8 text-white shadow-[0_20px_60px_rgba(79,70,229,0.18)]">
              <div className="flex items-center justify-between rounded-[1.3rem] border border-white/20 bg-white/10 p-4 backdrop-blur-xl">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-indigo-100">Direction</p>
                  <p className="mt-2 text-xl font-semibold">Webhook Layer → Cognitive Process Sync → Target Database Synced</p>
                </div>
                <div className="rounded-full bg-white/10 p-3">
                  <Workflow className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {['Ingress', 'Reasoning', 'Persistence'].map((item) => (
                  <div key={item} className="rounded-[1.3rem] border border-white/20 bg-white/10 p-4 text-center backdrop-blur-xl">
                    <p className="text-sm font-semibold">{item}</p>
                    <p className="mt-2 text-sm text-indigo-100">Live and synced</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "8.4M+ Transactions", value: "8.4M+", accent: "from-[#4f46e5] to-[#06b6d4]" },
            { label: "32ms Latency", value: "32ms", accent: "from-[#06b6d4] to-emerald-500" },
            { label: "$19,500 Saved", value: "$19.5k", accent: "from-emerald-500 to-cyan-500" },
            { label: "18/20 Webhooks Active", value: "18/20", accent: "from-slate-700 to-slate-500" },
          ].map((card) => (
            <div key={card.label} className="rounded-[1.5rem] border border-white/40 bg-white/75 p-6 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
              <div className={`mb-4 h-2 rounded-full bg-gradient-to-r ${card.accent}`} />
              <p className="text-2xl font-semibold text-[#0f172a]">{card.value}</p>
              <p className="mt-2 text-sm text-[#64748b]">{card.label}</p>
            </div>
          ))}
        </section>

        <section id="pricing" className="rounded-[2rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] lg:p-10">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Pricing</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Choose the operational cadence that fits your team.</h2>
            </div>
            <div className="inline-flex items-center rounded-full border border-white/40 bg-slate-50/70 p-1 backdrop-blur-xl">
              <button onClick={() => setIsAnnualBilling(true)} className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ease-out ${isAnnualBilling ? "bg-white/80 text-[#0f172a] shadow-sm" : "text-[#64748b]"}`}>
                Annual
              </button>
              <button onClick={() => setIsAnnualBilling(false)} className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ease-out ${!isAnnualBilling ? "bg-white/80 text-[#0f172a] shadow-sm" : "text-[#64748b]"}`}>
                Monthly
              </button>
            </div>
          </div>
          <div className="grid gap-6 xl:grid-cols-3">
            {pricingTiers.map((tier) => {
              const selected = selectedTier === tier.key;
              const displayPrice = isAnnualBilling ? Math.round(tier.price * 0.8) : tier.price;
              return (
                <button key={tier.key} onClick={() => setSelectedTier(tier.key)} className={`rounded-[1.5rem] border p-6 text-left shadow-[0_8px_32px_rgba(148,163,184,0.08)] transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg ${selected ? "border-indigo-200/70 bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-white" : "border-white/40 bg-white/75 text-[#0f172a]"}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">{tier.name}</p>
                      <p className={`mt-2 text-sm ${selected ? "text-indigo-100" : "text-[#64748b]"}`}>{tier.description}</p>
                    </div>
                    {selected ? <Check className="h-5 w-5" /> : null}
                  </div>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="text-4xl font-semibold">${displayPrice}</span>
                    <span className={`${selected ? "text-indigo-100" : "text-[#64748b]"}`}>/month</span>
                  </div>
                  <p className={`mt-2 text-sm ${selected ? "text-indigo-100" : "text-[#64748b]"}`}>{isAnnualBilling ? "Save 20% with annual billing" : "Flexible monthly cadence"}</p>
                  <ul className={`mt-6 space-y-3 text-sm ${selected ? "text-indigo-100" : "text-[#475569]"}`}>
                    {tier.features.map((feature) => (
                      <li key={`${tier.key}-${feature}`} className="flex items-center gap-2"><Check className="h-4 w-4" />{feature}</li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </section>

        <section id="faq" className="rounded-[2rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.01] lg:p-10">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Technical documentation</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">A premium FAQ system for technical teams.</h2>
          </div>
          <div className="space-y-3">
            {faqItems.map((item) => {
              const open = faqOpenId === item.id;
              return (
                <div key={item.id} className="rounded-[1.4rem] border border-white/40 bg-slate-50/70 p-4 backdrop-blur-xl">
                  <button onClick={() => setFaqOpenId(open ? "" : item.id)} className="flex w-full items-center justify-between text-left">
                    <span className="font-semibold text-[#0f172a]">{item.question}</span>
                    <ChevronRight className={`h-5 w-5 transition ${open ? "rotate-90" : "rotate-0"}`} />
                  </button>
                  {open ? <p className="mt-3 text-sm leading-7 text-[#475569]">{item.answer}</p> : null}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/40 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-5 lg:px-10">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold text-[#0f172a]">{column.title}</p>
              <ul className="mt-4 space-y-3 text-sm text-[#64748b]">
                {column.links.map((link) => (
                  <li key={link}><a href="#" className="transition hover:text-[#4f46e5]">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );

  const renderLoginView = () => (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-tr from-[#f8fafc] via-[#eff6ff] to-[#f1f5f9] px-4 py-8">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/40 bg-white/75 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl lg:grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] p-8 text-white lg:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-indigo-100">Secure access</p>
              <p className="text-lg font-semibold">Console authentication</p>
            </div>
          </div>
          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
              <p className="text-sm font-semibold">Zero trust session</p>
              <p className="mt-2 text-sm text-indigo-100">This gateway enforces MFA and policy-based routing for every operator action.</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
              <p className="text-sm font-semibold">Compliance posture</p>
              <p className="mt-2 text-sm text-indigo-100">All actions are logged to immutable audit trails with live anomaly alerts.</p>
            </div>
          </div>
        </div>
        <div className="p-8 lg:p-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Welcome back</p>
              <h2 className="mt-2 text-3xl font-semibold text-[#0f172a]">Sign in to continue</h2>
            </div>
            <button onClick={() => setView("landing")} className="rounded-full border border-white/40 bg-white/75 p-2 text-[#64748b] transition hover:border-slate-300 hover:text-[#0f172a]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <label className="block text-sm font-medium text-[#334155]">
              Domain key
              <input value={loginForm.domain} onChange={(event) => setLoginForm((prev) => ({ ...prev, domain: event.target.value }))} className="mt-2 w-full rounded-2xl border border-white/40 bg-slate-50/70 px-4 py-3 text-[#0f172a] outline-none transition focus:border-[#4f46e5]" />
            </label>
            <label className="block text-sm font-medium text-[#334155]">
              Email
              <input type="email" value={loginForm.email} onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))} className="mt-2 w-full rounded-2xl border border-white/40 bg-slate-50/70 px-4 py-3 text-[#0f172a] outline-none transition focus:border-[#4f46e5]" />
            </label>
            <label className="block text-sm font-medium text-[#334155]">
              Password
              <input type="password" value={loginForm.password} onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))} className="mt-2 w-full rounded-2xl border border-white/40 bg-slate-50/70 px-4 py-3 text-[#0f172a] outline-none transition focus:border-[#4f46e5]" />
            </label>
            {loginError ? <p className="rounded-2xl border border-rose-200/80 bg-rose-50/80 px-4 py-3 text-sm text-rose-600">{loginError}</p> : null}
            <button type="submit" disabled={isSigningIn} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70">
              {isSigningIn ? <RefreshCw className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {isSigningIn ? "Authenticating" : "Unlock console"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="relative h-screen w-screen overflow-hidden bg-gradient-to-tr from-[#f8fafc] via-[#eff6ff] to-[#f1f5f9]">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-[-8%] top-[-10%] h-72 w-72 rounded-full bg-[#4f46e5]/10 blur-3xl" />
        <div className="absolute bottom-[-5%] right-[-5%] h-80 w-80 rounded-full bg-[#06b6d4]/10 blur-3xl" />
      </div>

      <div className="relative flex h-full w-full overflow-hidden">
        <aside className={`relative hidden h-full flex-col justify-between overflow-visible border-r border-white/40 bg-white/70 p-6 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl transition-all duration-300 ease-in-out lg:flex ${isSidebarCollapsed ? "w-20" : "w-80"}`}>
          <button type="button" className="absolute top-6 -right-4 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-slate-700 shadow-[0_12px_40px_rgba(15,23,42,0.16)] backdrop-blur-xl transition-all duration-300 ease-out hover:scale-110 hover:text-indigo-600 active:scale-95" onClick={() => setIsSidebarCollapsed((prev) => !prev)} aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-white shadow-[0_12px_40px_rgba(79,70,229,0.2)]">
                <Sparkles className="h-5 w-5" />
              </div>
              {!isSidebarCollapsed ? (
                <div>
                  <p className="text-sm font-semibold text-[#0f172a]">Modestick AI</p>
                  <p className="text-sm text-[#64748b]">Console suite</p>
                </div>
              ) : null}
            </div>

            <div className="mt-8 space-y-2">
              {[
                { key: "overview", label: "Overview Logistics", icon: BarChart3 },
                { key: "factory", label: "Agent Factory", icon: Cpu },
                { key: "workflows", label: "Workflows Mapper", icon: Workflow },
                { key: "playground", label: "Playground Console", icon: PlayCircle },
                { key: "keys", label: "Credentials Vault", icon: Lock },
                { key: "vectors", label: "Vector Admin", icon: Database },
                { key: "health", label: "System Health", icon: ShieldCheck },
                { key: "billing", label: "Billing", icon: DollarSign },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key;
                return (
                  <button key={item.key} onClick={() => { setActiveTab(item.key as DashboardTab); setIsMobileMenuOpen(false); }} className={`group relative flex w-full items-center ${isSidebarCollapsed ? "justify-center" : "justify-between"} rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all duration-300 ease-out ${isActive ? "border-indigo-200/70 bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] text-white" : "border-white/40 bg-white/75 text-[#334155] hover:border-slate-300 hover:text-[#0f172a]"}`} title={isSidebarCollapsed ? item.label : undefined}>
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {!isSidebarCollapsed ? item.label : null}
                    </span>
                    {!isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : null}
                    {isSidebarCollapsed ? <span className="pointer-events-none absolute left-full top-1/2 ml-2 -translate-y-1/2 rounded-full border border-white/40 bg-white/80 px-2 py-1 text-xs text-[#334155] opacity-0 shadow-md transition group-hover:opacity-100">{item.label}</span> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <button onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/40 bg-white/75 px-4 py-3 text-sm font-semibold text-[#334155] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:text-[#0f172a]">
              <LogOut className="h-4 w-4" />
              {!isSidebarCollapsed ? "Log out console" : null}
            </button>
          </div>
        </aside>

        {isMobileMenuOpen ? (
          <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="h-full w-80 max-w-[85vw] border-r border-white/40 bg-white/80 p-6 backdrop-blur-xl" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0f172a]">Modestick AI</p>
                    <p className="text-sm text-[#64748b]">Console suite</p>
                  </div>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="rounded-full border border-white/40 bg-white/75 p-2 text-[#64748b]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-8 space-y-2">
                {[
                  { key: "overview", label: "Overview Logistics", icon: BarChart3 },
                  { key: "factory", label: "Agent Factory", icon: Cpu },
                  { key: "workflows", label: "Workflows Mapper", icon: Workflow },
                  { key: "playground", label: "Playground Console", icon: PlayCircle },
                  { key: "keys", label: "Credentials Vault", icon: Lock },
                  { key: "vectors", label: "Vector Admin", icon: Database },
                  { key: "health", label: "System Health", icon: ShieldCheck },
                  { key: "billing", label: "Billing", icon: DollarSign },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;
                  return (
                    <button key={item.key} onClick={() => { setActiveTab(item.key as DashboardTab); setIsMobileMenuOpen(false); }} className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all duration-300 ease-out ${isActive ? "border-indigo-200/70 bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] text-white" : "border-white/40 bg-white/75 text-[#334155]"}`}>
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
              <button onClick={handleLogout} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/40 bg-white/75 px-4 py-3 text-sm font-semibold text-[#334155]">
                <LogOut className="h-4 w-4" />
                Log out console
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex h-full flex-1 flex-col overflow-hidden">
          <header className="flex h-20 w-full items-center justify-between border-b border-white/40 bg-white/60 px-4 backdrop-blur-xl sm:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsMobileMenuOpen(true)} className="rounded-full border border-white/40 bg-white/75 p-2 text-[#64748b] lg:hidden">
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Workspace</p>
                <div className="mt-1 flex items-center gap-2 text-sm text-[#475569]">
                  <span>Operations</span>
                  <ChevronRight className="h-4 w-4" />
                  <span className="font-semibold text-[#0f172a]">{activeTab === "overview" ? "Overview Logistics" : activeTab === "factory" ? "Professional Agent Factory" : activeTab === "workflows" ? "Automation Workflows Mapper" : activeTab === "playground" ? "Playground Console Simulator" : activeTab === "keys" ? "API Credentials Key Manager" : activeTab === "vectors" ? "Vector Admin & Sync" : activeTab === "health" ? "System Health Monitor" : "Billing & Subscriptions"}</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <button onClick={() => setProfileOpen((prev) => !prev)} className="flex items-center gap-3 rounded-full border border-white/40 bg-slate-50/70 px-3 py-2 text-sm font-medium text-[#334155] shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-white">
                  <UserRound className="h-4 w-4" />
                </div>
                <span className="hidden sm:inline">Alex Chen</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {profileOpen ? (
                <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-white/40 bg-white/80 p-3 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-xl">
                  <div className="rounded-2xl bg-slate-50/80 p-3">
                    <p className="text-sm font-semibold text-[#0f172a]">alex@modestick.ai</p>
                    <p className="mt-1 text-sm text-[#64748b]">Admin · Secure session</p>
                  </div>
                  <button onClick={() => setProfileOpen(false)} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-white/40 bg-white/75 px-3 py-2 text-sm text-[#334155]">
                    <span>Profile</span>
                    <Settings className="h-4 w-4" />
                  </button>
                  <button onClick={handleLogout} className="mt-2 flex w-full items-center justify-between rounded-2xl border border-white/40 bg-white/75 px-3 py-2 text-sm text-[#334155]">
                    <span>Sign out</span>
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          </header>

          <main className="flex-1 space-y-8 overflow-y-auto overflow-x-hidden p-6 md:p-10">
            {activeTab === "overview" ? (
              <>
                <section className="rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Overview logistics</p>
                      <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Hyper-dense performance metrics with operational context.</h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <select className="rounded-full border border-white/40 bg-slate-50/70 px-3 py-2 text-sm text-[#475569] outline-none">
                        <option>North America</option>
                        <option>EMEA</option>
                        <option>APAC</option>
                      </select>
                      <div className="rounded-full border border-emerald-100/70 bg-emerald-50/70 px-3 py-2 text-sm font-semibold text-emerald-600">+11.4% uplift</div>
                    </div>
                  </div>
                  <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {[
                      { label: "Token Ingestion Ratio", value: "84:16", detail: "High-confidence inbound processing" },
                      { label: "Cross-Region Latency", value: "32ms", detail: "Below target threshold" },
                      { label: "Automation Coverage", value: "92%", detail: "Scope expanded by 4.8%" },
                      { label: "Active Workflows", value: "128", detail: "Steady throughput" },
                      { label: "Approval SLA", value: "6m", detail: "Fastest response lane" },
                      { label: "Compliance Holds", value: "3", detail: "Escalation-ready" },
                    ].map((card) => (
                      <div key={card.label} className="rounded-[1.25rem] border border-white/40 bg-slate-50/70 p-5 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                        <p className="text-sm text-[#64748b]">{card.label}</p>
                        <p className="mt-4 text-2xl font-semibold text-[#0f172a]">{card.value}</p>
                        <p className="mt-2 text-sm text-[#475569]">{card.detail}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 h-80 overflow-hidden rounded-[1.4rem] border border-slate-800 bg-[#0f172a] shadow-inner">
                    <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-3 text-[11px] uppercase tracking-[0.24em] text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      <span className="ml-2">exec-console</span>
                    </div>
                    <div className="h-[calc(100%-2.75rem)] overflow-y-auto p-4 font-mono text-sm text-slate-200">
                      {visibleTelemetryLogs.map((entry) => (
                        <div key={entry.id} className="mb-2 flex gap-3 whitespace-nowrap">
                          <span className="text-slate-500">[{entry.timestamp}]</span>
                          <span className={entry.type === "success" ? "text-emerald-400" : entry.type === "warn" ? "text-amber-400" : entry.type === "error" ? "text-rose-400" : "text-cyan-400"}>{entry.module}</span>
                          <span className="text-slate-300">{entry.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            ) : null}

            {activeTab === "factory" ? (
              <section className="rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Professional agent factory</p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Dual workspace for operators and blueprints.</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setFactoryView("directory")} className={`rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 ease-out ${factoryView === "directory" ? "bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] text-white" : "bg-slate-50/70 text-[#475569]"}`}>Active Directory</button>
                    <button onClick={() => setFactoryView("blueprints")} className={`rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 ease-out ${factoryView === "blueprints" ? "bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] text-white" : "bg-slate-50/70 text-[#475569]"}`}>Prompt Blueprints</button>
                  </div>
                </div>
                {factoryView === "directory" ? (
                  <>
                    <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <label className="flex items-center gap-2 rounded-full border border-white/40 bg-slate-50/70 px-4 py-3 text-sm text-[#64748b]">
                        <Search className="h-4 w-4" />
                        <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search agents" className="w-44 bg-transparent outline-none" />
                      </label>
                      <div className="text-sm text-[#64748b]">{filteredAgents.length} active profiles</div>
                    </div>
                    <div className="mt-8 grid gap-6 lg:grid-cols-2">
                      {filteredAgents.map((agent) => (
                        <div key={agent.id} className="rounded-[1.6rem] border border-white/40 bg-white/75 p-6 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <Brain className="h-4 w-4 text-[#06b6d4]" />
                                <p className="text-lg font-semibold text-[#0f172a]">{agent.name}</p>
                              </div>
                              <p className="mt-1 text-sm text-[#64748b]">{agent.role}</p>
                            </div>
                            <div className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${agent.status === "active" ? "bg-emerald-50/70 text-emerald-600" : "bg-amber-50/70 text-amber-600"}`}>
                              {agent.status}
                            </div>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {agent.stack.map((stackItem) => (
                              <span key={stackItem} className="rounded-full border border-white/40 bg-slate-50/70 px-2.5 py-1 text-xs font-medium text-[#475569]">{stackItem}</span>
                            ))}
                          </div>
                          <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/40 bg-slate-50/70 px-4 py-3 text-sm text-[#475569]">
                            <div>
                              <p className="font-semibold text-[#0f172a]">{agent.health}</p>
                              <p className="mt-1">Region · {agent.region}</p>
                            </div>
                            <button onClick={() => toggleAgentStatus(agent.id)} className="rounded-full border border-white/40 bg-white/75 p-2 text-[#334155] shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                              {agent.status === "active" ? <ToggleRight className="h-5 w-5 text-[#4f46e5]" /> : <ToggleLeft className="h-5 w-5 text-[#64748b]" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : null}
                {factoryView === "blueprints" ? (
                  <div className="mt-8 grid gap-6 lg:grid-cols-2">
                    {presetPrompts.map((preset) => (
                      <div key={preset.id} className="rounded-[1.4rem] border border-white/40 bg-slate-50/70 p-5">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-[#0f172a]">{preset.title}</p>
                          <div className="rounded-full border border-white/40 bg-white/75 px-3 py-1 text-xs text-[#64748b]">Blueprint</div>
                        </div>
                        <p className="mt-4 text-sm leading-7 text-[#475569]">{preset.promptText}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {activeTab === "workflows" ? (
              <section className="rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Automation workflows mapper</p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">A multi-tiered connection pipeline with selective node focus.</h2>
                  </div>
                  <select value={workflowMode} onChange={(event) => setWorkflowMode(event.target.value)} className="rounded-full border border-white/40 bg-slate-50/70 px-3 py-2 text-sm text-[#475569] outline-none">
                    {workflowModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
                  </select>
                </div>
                <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
                  <div className="rounded-[1.6rem] border border-white/40 bg-slate-50/70 p-6">
                    <p className="text-sm font-semibold text-[#0f172a]">Execution path</p>
                    <div className="mt-6 space-y-3">
                      {[
                        { key: "webhook", label: "Webhook Layer", detail: "Secure ingress" },
                        { key: "cognitive", label: "Cognitive Sync", detail: "Intent and routing" },
                        { key: "database", label: "Database Sync", detail: "Durable persistence" },
                        { key: "response", label: "Response Layer", detail: "Operations output" },
                      ].map((node) => (
                        <button key={node.key} onClick={() => setActiveWorkflowNode(node.key)} className={`w-full rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-all duration-300 ease-out ${activeWorkflowNode === node.key ? "border-indigo-200/70 bg-white/80 text-[#0f172a] shadow-[0_12px_40px_rgba(79,70,229,0.05)]" : "border-white/40 bg-transparent text-[#475569]"}`}>
                          <div>{node.label}</div>
                          <div className="mt-1 text-xs text-[#64748b]">{node.detail}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-[1.6rem] border border-white/40 bg-white/75 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#0f172a]">Pipeline status</p>
                        <p className="mt-1 text-sm text-[#64748b]">Selected node path execution is highlighted in the executive view.</p>
                      </div>
                      <div className="rounded-full border border-indigo-100/70 bg-indigo-50/70 px-3 py-2 text-sm font-semibold text-[#4f46e5]">Live</div>
                    </div>
                    <div className="mt-8 grid gap-4 md:grid-cols-4">
                      {workflowSteps.map((step, index) => {
                        const active = index === 0 || index === 1 || index === 2 || index === 3;
                        const activeState = activeWorkflowNode === "cognitive" ? index >= 1 : activeWorkflowNode === "database" ? index >= 2 : activeWorkflowNode === "response" ? index >= 3 : index === 0;
                        return (
                          <div key={step} className={`rounded-[1.3rem] border p-4 text-center shadow-[0_8px_32px_rgba(148,163,184,0.08)] ${activeState ? "border-indigo-200/70 bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-white" : "border-white/40 bg-white/75 text-[#334155]"}`}>
                            <div className={`mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full ${activeState ? "bg-white/10" : "bg-slate-100/70"}`}>
                              <Workflow className="h-4 w-4" />
                            </div>
                            <p className="font-semibold">{step}</p>
                            <p className={`mt-2 text-sm ${activeState ? "text-indigo-100" : "text-[#64748b]"}`}>{activeState ? "Active" : "Ready"}</p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-6 rounded-2xl border border-white/40 bg-slate-50/70 p-4 text-sm text-[#475569]">
                      Current mode: {workflowMode}. The selected execution lane is highlighted with an executive-grade glow.
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {activeTab === "playground" ? (
              <section className="space-y-6 rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Playground console simulator</p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Interactive prompts with instant JSON output.</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {presetPrompts.map((preset) => (
                      <button key={preset.id} onClick={() => handlePresetSelect(preset)} className={`rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 ease-out ${activePresetId === preset.id ? "bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] text-white" : "bg-slate-50/70 text-[#475569]"}`}>
                        {preset.title}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                  <div className="rounded-[1.6rem] border border-white/40 bg-slate-50/70 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#0f172a]">Prompt editor</p>
                        <p className="mt-1 text-sm text-[#64748b]">Compose an intent and run the sandbox.</p>
                      </div>
                      <div className="rounded-full bg-white/70 p-2 text-[#4f46e5] shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                        <Code2 className="h-4 w-4" />
                      </div>
                    </div>
                    <textarea value={playgroundInput} onChange={(event) => setPlaygroundInput(event.target.value)} className="mt-6 h-48 w-full rounded-[1.3rem] border border-white/40 bg-white/75 p-4 text-sm text-[#334155] outline-none" />
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button onClick={handleRunSandbox} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] px-4 py-3 text-sm font-semibold text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg">
                        {playgroundLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
                        {playgroundLoading ? "Generating" : "Run prompt"}
                      </button>
                      <button onClick={() => handlePresetSelect(presetPrompts[0])} className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/75 px-4 py-3 text-sm font-semibold text-[#334155] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:text-[#4f46e5]">
                        <Copy className="h-4 w-4" />
                        Load starter
                      </button>
                    </div>
                    {playgroundLoading ? (
                      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-indigo-100/70 bg-indigo-50/70 px-3 py-3 text-sm text-[#4f46e5]">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Processing autonomous workflow output...
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded-[1.6rem] border border-slate-800 bg-[#0f172a] p-6 text-slate-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">Mock output</p>
                        <p className="mt-1 text-sm text-slate-500">Generated from the active prompt.</p>
                      </div>
                      <div className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300">JSON</div>
                    </div>
                    <pre className="mt-6 h-72 overflow-auto whitespace-pre-wrap rounded-[1.2rem] border border-slate-800 bg-slate-950/70 p-4 font-mono text-sm leading-7 text-slate-200">{playgroundLoading ? "Generating response..." : playgroundOutput}</pre>
                  </div>
                </div>
              </section>
            ) : null}

            {activeTab === "keys" ? (
              <section className="space-y-6 rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">API credentials key manager</p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Manage API secrets with mask/unmask and copy controls.</h2>
                  </div>
                  <button onClick={createApiKey} className="rounded-full bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_40px_rgba(79,70,229,0.16)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg">
                    {isCreatingKey ? "Generating..." : "Generate New Secret Token"}
                  </button>
                </div>
                <div className="overflow-x-auto rounded-[1.5rem] border border-white/40">
                  <table className="min-w-full text-left text-sm text-[#475569]">
                    <thead className="bg-slate-50/70 text-[#0f172a]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Secret</th>
                        <th className="px-4 py-3 font-semibold">Scope</th>
                        <th className="px-4 py-3 font-semibold">Created</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apiKeys.map((entry) => {
                        const isVisible = Boolean(revealedKeys[entry.id]);
                        const isCopied = copiedKeyId === entry.id;
                        return (
                          <tr key={entry.id} className="border-t border-white/40">
                            <td className="px-4 py-3 font-medium text-[#0f172a]">{entry.name}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[#334155]">{isVisible ? entry.token : "••••••••••••••"}</span>
                                <button onClick={() => toggleApiKeyReveal(entry.id)} className="rounded-full border border-white/40 bg-white/75 p-2 text-[#64748b]">
                                  {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3">{entry.scope}</td>
                            <td className="px-4 py-3">{entry.created}</td>
                            <td className="px-4 py-3">
                              <button onClick={() => copyApiKey(entry.token, entry.id)} className="rounded-full border border-white/40 bg-white/75 px-3 py-2 text-sm font-semibold text-[#334155] transition-all duration-300 ease-out hover:text-[#4f46e5]">
                                {isCopied ? "Copied!" : "Copy"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            {activeTab === "vectors" ? (
              <section className="rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Vector admin & sync</p>
                    <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Live vector database instances with fast failover paths.</h2>
                  </div>
                  <button onClick={handleForceReindex} className="rounded-full bg-gradient-to-r from-[#4f46e5] to-[#06b6d4] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_40px_rgba(79,70,229,0.16)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg">
                    {isReindexing ? "Re-indexing..." : "Force Vector Re-indexing"}
                  </button>
                </div>
                <div className="mt-8 grid gap-6 lg:grid-cols-3">
                  {vectorInstances.map((instance) => (
                    <div key={instance.name} className="rounded-[1.5rem] border border-white/40 bg-slate-50/70 p-5 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                      <p className="text-sm font-semibold text-[#0f172a]">{instance.name}</p>
                      <p className="mt-2 text-sm text-[#64748b]">Connection speed · {instance.speed}</p>
                      <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/40 bg-white/75 px-4 py-3 text-sm text-[#475569]">
                        <span>{instance.status}</span>
                        <span className="rounded-full bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-emerald-600">Synced</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {activeTab === "health" ? (
              <section className="rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="mb-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">System health monitor</p>
                  <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Raw computational tracking modules and live node telemetry.</h2>
                </div>
                <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-[1.5rem] border border-white/40 bg-slate-50/70 p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        { label: "Memory Threshold", value: "72%" },
                        { label: "Compute Load", value: "81%" },
                        { label: "Active API Nodes", value: "26" },
                        { label: "Queue Pressure", value: "Low" },
                      ].map((stat) => (
                        <div key={stat.label} className="rounded-[1.25rem] border border-white/40 bg-white/75 p-4 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                          <p className="text-sm text-[#64748b]">{stat.label}</p>
                          <p className="mt-4 text-2xl font-semibold text-[#0f172a]">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/40 bg-white/75 p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#0f172a]">Active node telemetry trends</p>
                      <div className="rounded-full bg-emerald-50/70 px-3 py-2 text-sm font-semibold text-emerald-600">Stable</div>
                    </div>
                    <div className="mt-6 space-y-3">
                      {healthBars.map((bar) => (
                        <div key={bar.label}>
                          <div className="mb-2 flex items-center justify-between text-sm text-[#475569]">
                            <span>{bar.label}</span>
                            <span>{bar.value}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200">
                            <div className="h-2 rounded-full bg-gradient-to-r from-[#4f46e5] to-[#06b6d4]" style={{ width: `${bar.value}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {activeTab === "billing" ? (
              <section className="rounded-[1.8rem] border border-white/40 bg-white/75 p-8 shadow-[0_8px_32px_rgba(148,163,184,0.06)] backdrop-blur-xl">
                <div className="mb-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#64748b]">Billing & subscriptions</p>
                  <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Premium tier invoice management and corporate payment summary.</h2>
                </div>
                <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                  <div className="rounded-[1.5rem] border border-white/40 bg-slate-50/70 p-6">
                    <p className="text-sm font-semibold text-[#0f172a]">Active Professional Cluster Node</p>
                    <div className="mt-6 rounded-[1.3rem] border border-white/40 bg-white/75 p-5 shadow-[0_8px_32px_rgba(148,163,184,0.08)]">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-semibold text-[#0f172a]">Professional Cluster Node</p>
                          <p className="mt-2 text-sm text-[#64748b]">Renews on 24 Jul 2026</p>
                        </div>
                        <div className="rounded-full bg-emerald-50/70 px-3 py-2 text-sm font-semibold text-emerald-600">Active</div>
                      </div>
                      <div className="mt-6 flex items-end gap-2">
                        <span className="text-3xl font-semibold text-[#0f172a]">$89</span>
                        <span className="text-[#64748b]">per month</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/40 bg-white/75 p-6">
                    <p className="text-sm font-semibold text-[#0f172a]">Payment method</p>
                    <div className="mt-6 rounded-[1.3rem] border border-white/40 bg-slate-50/70 p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-[#0f172a]">VISA ending 4242</p>
                          <p className="mt-1 text-sm text-[#64748b]">Corporate expense program</p>
                        </div>
                        <div className="rounded-full border border-white/40 bg-white/75 px-3 py-2 text-sm font-semibold text-[#334155]">Primary</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );

  if (view === "dashboard" && isLoggedIn) {
    return renderDashboard();
  }
  if (view === "login") {
    return renderLoginView();
  }
  return renderLandingPage();
}
