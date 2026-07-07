import React, { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  MessageSquare,
  TrendingDown,
  TrendingUp,
  Download,
  FileText,
  User,
  Activity,
  ChevronRight,
  MoreHorizontal,
  Plus,
  Check,
  RotateCcw,
  Sparkles,
  Search,
  MessageCircle,
  X,
  AlertCircle
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";

// --- Types & Interfaces ---
export interface Ticket {
  id: string;
  client: string;
  subject: string;
  channel: "email" | "phone" | "chat";
  status: "created" | "oppen" | "responded" | "solved" | "other" | "deleted";
  createdTime: string;
  assignedTo: string;
  priority: "high" | "medium" | "low";
  chatHistory?: { sender: "client" | "operator"; text: string; time: string }[];
  complianceScore: number; // percentage
}

// --- Initial Mock Data representing a realistic CRM snapshot ---
const INITIAL_TICKETS: Ticket[] = [
  {
    id: "TCK-4819",
    client: "Sarah Jenkins (Acme Corp)",
    subject: "API Integration Webhook fails on production payload handshake",
    channel: "email",
    status: "oppen",
    createdTime: "2026-07-01 10:14",
    assignedTo: "John Dev Operator",
    priority: "high",
    complianceScore: 98.2,
    chatHistory: [
      { sender: "client", text: "We are getting a 504 gateway timeout whenever sending the bulk invoice webhook payload.", time: "10:14" },
      { sender: "operator", text: "I am investigating the connection pooling timeouts. Please hold on.", time: "10:25" }
    ]
  },
  {
    id: "TCK-1982",
    client: "Marcus Aurelius",
    subject: "Billing disagreement on pro annual SLA tier",
    channel: "email",
    status: "solved",
    createdTime: "2026-06-30 14:02",
    assignedTo: "Lisa Billing Sync",
    priority: "medium",
    complianceScore: 100,
    chatHistory: [
      { sender: "client", text: "I was charged twice during our migration step.", time: "14:02" },
      { sender: "operator", text: "We have reversed the duplicate token charge. Let us know if you need anything else.", time: "14:40" }
    ]
  },
  {
    id: "TCK-8821",
    client: "David Miller",
    subject: "Phone call callback regarding custom VPC routing setup",
    channel: "phone",
    status: "responded",
    createdTime: "2026-07-01 11:45",
    assignedTo: "John Dev Operator",
    priority: "high",
    complianceScore: 94.5
  },
  {
    id: "TCK-5520",
    client: "Amina Al-Mansoor",
    subject: "Online chat: Prompt playground timeout issues",
    channel: "chat",
    status: "created",
    createdTime: "2026-07-01 14:12",
    assignedTo: "Agent Core",
    priority: "high",
    complianceScore: 99.1,
    chatHistory: [
      { sender: "client", text: "Why are my custom prompts timing out at 15s?", time: "14:12" }
    ]
  },
  {
    id: "TCK-1029",
    client: "Robert Chen (Matrix Logistics)",
    subject: "SOC-2 Type II audit report request details",
    channel: "email",
    status: "solved",
    createdTime: "2026-06-29 09:15",
    assignedTo: "Compliance Security",
    priority: "low",
    complianceScore: 97.8
  },
  {
    id: "TCK-3021",
    client: "Emma Stone",
    subject: "Requesting custom database schema tables",
    channel: "chat",
    status: "other",
    createdTime: "2026-07-01 08:30",
    assignedTo: "Lisa Billing Sync",
    priority: "low",
    complianceScore: 92.0
  },
  {
    id: "TCK-0941",
    client: "Julian V.",
    subject: "Accidental project folder deletion request backup",
    channel: "email",
    status: "deleted",
    createdTime: "2026-06-28 17:40",
    assignedTo: "System Infrastructure",
    priority: "high",
    complianceScore: 88.0
  }
];

// --- Custom Interactive CRM Dashboard component ---
export default function CrmDashboard({ onNavigate }: { onNavigate: (screen: "landing" | "dashboard") => void }) {
  // Navigation & Subsystem Filter States
  const [activeReportSubTab, setActiveReportSubTab] = useState<"graphs" | "texts">("graphs");
  const [selectedChannel, setSelectedChannel] = useState<"email" | "phone" | "chat" | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<"created" | "oppen" | "responded" | "solved" | "other" | "deleted" | null>(null);
  
  // Interaction & Operational States
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>("TCK-4819");
  
  // New ticket quick-add form
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [newClient, setNewClient] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newChannel, setNewChannel] = useState<"email" | "phone" | "chat">("email");
  const [newPriority, setNewPriority] = useState<"high" | "medium" | "low">("medium");

  // Report downloader modal
  const [isDownloaderOpen, setIsDownloaderOpen] = useState(false);
  const [downloadStep, setDownloadStep] = useState(0);
  const [downloadProgress, setDownloadProgress] = useState(0);

  // Active hover tooltip simulator (for exact match coordinates)
  const [hoveredDataPoint, setHoveredDataPoint] = useState<any>(null);

  // --- Filtering tickets based on side panel configurations ---
  const filteredTickets = tickets.filter((t) => {
    if (selectedChannel && t.channel !== selectedChannel) return false;
    if (selectedStatus && t.status !== selectedStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.client.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.assignedTo.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Calculate statistics dynamically from filtered list
  const totalTicketsCount = filteredTickets.length;
  const solvedCount = filteredTickets.filter((t) => t.status === "solved").length;
  const oppenCount = filteredTickets.filter((t) => t.status === "oppen" || t.status === "created").length;
  const avgSlaComp = totalTicketsCount > 0 
    ? parseFloat((filteredTickets.reduce((sum, t) => sum + t.complianceScore, 0) / totalTicketsCount).toFixed(1))
    : 100;

  // Selected Ticket Object
  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];

  // --- Chart Data Set 1: Tickets Created vs Solved (January to July) ---
  const lineChartData = [
    { name: "Jan", solved: 25, created: 32 },
    { name: "Feb", solved: 48, created: 38 },
    { name: "Mar", solved: 45, created: 32 },
    { name: "Apr", solved: 40, created: 34 },
    { name: "May", solved: 68, created: 52 }, // PEAK POINT (Max = 68 T)
    { name: "Jun", solved: 42, created: 38 },
    { name: "Jul", solved: 58, created: 48 }
  ];

  // --- Chart Data Set 2: First Reply and Full Resolve Area Chart (October details) ---
  const areaChartData = [
    { name: "01 Oct", firstReply: 1.2, fullResolve: 2.1 },
    { name: "02 Oct", firstReply: 1.5, fullResolve: 1.9 },
    { name: "03 Oct", firstReply: 0.8, fullResolve: 1.4 },
    { name: "04 Oct", firstReply: 2.5, fullResolve: 3.8 }, // Focus point: "04 October 2.5 hours"
    { name: "05 Oct", firstReply: 1.4, fullResolve: 2.2 },
    { name: "06 Oct", firstReply: 1.1, fullResolve: 1.8 },
    { name: "07 Oct", firstReply: 1.9, fullResolve: 2.9 }
  ];

  // --- Chart Data Set 3: Tickets by Type Pie/Donut (Sales, Setup, Bug, Features) ---
  const donutChartData = [
    { name: "Sales", value: 25, color: "#00f2fe" }, // Cyan
    { name: "Setup", value: 12, color: "#00a8ff" }, // Light Blue
    { name: "Bug", value: 19, color: "#3b82f6" },   // Blue
    { name: "Features", value: 44, color: "#8b5cf6" } // Purple
  ];

  // --- Chart Data Set 4: Weekly Volume bar chart (Mon, Tue, Wed, Thu, Fri, Sat) ---
  const barChartData = [
    { name: "Mon", count: 48 },
    { name: "Tue", count: 15 },
    { name: "Wed", count: 60 },
    { name: "Thu", count: 40 },
    { name: "Fri", count: 85 },
    { name: "Sat", count: 55 }
  ];

  // --- Interactive: Send a message in a chat ticket ---
  const [replyMessage, setReplyMessage] = useState("");
  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket) return;

    const updatedHistory = selectedTicket.chatHistory 
      ? [...selectedTicket.chatHistory, { sender: "operator" as const, text: replyMessage, time: "14:35" }]
      : [{ sender: "operator" as const, text: replyMessage, time: "14:35" }];

    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id
          ? { ...t, chatHistory: updatedHistory, status: "responded", complianceScore: Math.min(100, t.complianceScore + 1) }
          : t
      )
    );
    setReplyMessage("");
  };

  // --- Interactive: Create a new CRM ticket ---
  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.trim() || !newSubject.trim()) return;

    const newTicketObj: Ticket = {
      id: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
      client: newClient,
      subject: newSubject,
      channel: newChannel,
      status: "created",
      createdTime: new Date().toISOString().replace("T", " ").substring(0, 16),
      assignedTo: "Agent Core Sync",
      priority: newPriority,
      complianceScore: parseFloat((92 + Math.random() * 8).toFixed(1)),
      chatHistory: [{ sender: "client", text: newSubject, time: "Just now" }]
    };

    setTickets([newTicketObj, ...tickets]);
    setSelectedTicketId(newTicketObj.id);
    setNewClient("");
    setNewSubject("");
    setIsQuickAddOpen(false);
  };

  // --- Interactive: Trigger beautiful compilation process downloader ---
  const triggerReportDownload = () => {
    setIsDownloaderOpen(true);
    setDownloadStep(1);
    setDownloadProgress(10);
  };

  useEffect(() => {
    if (!isDownloaderOpen) return;
    let timer: NodeJS.Timeout;

    if (downloadProgress < 100) {
      timer = setTimeout(() => {
        setDownloadProgress((prev) => {
          const next = prev + Math.floor(Math.random() * 18) + 8;
          const capped = Math.min(100, next);
          
          // Update status strings based on progress ratios
          if (capped > 75) setDownloadStep(4);
          else if (capped > 45) setDownloadStep(3);
          else if (capped > 20) setDownloadStep(2);
          
          return capped;
        });
      }, 350);
    } else {
      // Completed, close after 1.5 seconds
      timer = setTimeout(() => {
        setIsDownloaderOpen(false);
        setDownloadProgress(0);
        setDownloadStep(0);
        
        // Trigger actual download of mock report CSV
        const csvContent = "data:text/csv;charset=utf-8," 
          + "Ticket ID,Client,Subject,Channel,Status,Assigned To,Priority,Compliance SLA Score\n"
          + tickets.map(t => `"${t.id}","${t.client}","${t.subject}","${t.channel}","${t.status}","${t.assignedTo}","${t.priority}",${t.complianceScore}%`).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Modestick_CRM_Audit_Report_${new Date().toISOString().substring(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, 1500);
    }

    return () => clearTimeout(timer);
  }, [isDownloaderOpen, downloadProgress]);

  // --- Helper to render ticket icons ---
  const getChannelIcon = (ch: "email" | "phone" | "chat", colorClass = "w-4 h-4") => {
    switch (ch) {
      case "email": return <Mail className={colorClass} />;
      case "phone": return <Phone className={colorClass} />;
      case "chat": return <MessageSquare className={colorClass} />;
    }
  };

  return (
    <div className="w-full bg-[#0a0c16] text-[#939bb4] min-h-screen py-10 px-4 md:px-8 relative overflow-hidden font-sans select-none flex flex-col items-center justify-center">
      
      {/* Background Decorative Blur Blobs - Matching the Reference Picture */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[15%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-indigo-900/10 blur-[130px]" />
        <div className="absolute -bottom-[10%] -right-[5%] w-[45vw] h-[45vw] rounded-full bg-purple-900/10 blur-[120px]" />
        <div className="absolute top-[30%] left-[40%] w-[35vw] h-[35vw] rounded-full bg-fuchsia-950/10 blur-[140px]" />
      </div>

      {/* Main Glassmorphic Container frame */}
      <div className="w-full max-w-7xl bg-[#0e111d] rounded-[24px] border border-[#1b2138]/60 shadow-[0_25px_60px_rgba(3,4,9,0.95)] overflow-hidden flex flex-col lg:flex-row relative z-10 min-h-[820px]">
        
        {/* ======================================================== */}
        {/* LEFT SIDEBAR - Pixel-Perfect Copy from Reference Image */}
        {/* ======================================================== */}
        <aside className="w-full lg:w-64 bg-[#111424] border-r border-[#191e35] flex flex-col shrink-0">
          
          {/* Header Title */}
          <div className="px-6 pt-8 pb-5 flex items-center justify-between">
            <h2 
              onClick={() => onNavigate("landing")}
              className="text-[17px] font-extrabold text-white tracking-wide uppercase font-mono flex items-center gap-2 cursor-pointer hover:text-fuchsia-400 transition-colors"
            >
              <span className="w-2.5 h-2.5 bg-fuchsia-500 rounded-full animate-pulse"></span>
              CRM Dashboard
            </h2>
            <button
              onClick={() => onNavigate("landing")}
              className="text-[10px] bg-[#fb4284]/15 hover:bg-[#fb4284]/25 text-[#fb4284] border border-[#fb4284]/30 px-2 rounded-md font-extrabold transition-all"
            >
              Home
            </button>
          </div>

          {/* Section: PROFILE */}
          <div className="px-6 py-4 border-b border-[#181d34]/65">
            <p className="text-[10px] font-bold text-fuchsia-500 tracking-widest uppercase font-mono mb-3">PROFILE</p>
            <div className="flex items-center gap-3 p-2 rounded-xl bg-[#161a2f]/50 border border-[#1b213a]/80 hover:border-[#2b335a] transition-colors duration-200 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-900/30">
                <User className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white truncate">Principal Admin</p>
                <p className="text-[9px] text-[#555d7a] font-mono uppercase font-semibold">SLA-NODE-04</p>
              </div>
            </div>
          </div>

          {/* Sidebar Scrollable Section */}
          <div className="flex-1 overflow-y-auto py-4 px-4 space-y-6 custom-scrollbar">
            
            {/* Section: REPPORT */}
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-fuchsia-500 tracking-widest uppercase font-mono px-3 mb-2">REPPORT</p>
              
              {/* Tab: Graphs */}
              <button
                onClick={() => setActiveReportSubTab("graphs")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold tracking-wider transition-all relative ${
                  activeReportSubTab === "graphs"
                    ? "bg-[#181a30] text-white font-extrabold"
                    : "text-[#6c7694] hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Activity className={`w-4 h-4 ${activeReportSubTab === "graphs" ? "text-fuchsia-500" : "text-[#505a78]"}`} />
                  <span>Graphs</span>
                </div>
                {activeReportSubTab === "graphs" && (
                  <>
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-fuchsia-500 rounded-r-md"></div>
                    <ChevronRight className="w-3.5 h-3.5 text-fuchsia-500" />
                  </>
                )}
              </button>

              {/* Tab: Texts */}
              <button
                onClick={() => setActiveReportSubTab("texts")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold tracking-wider transition-all relative ${
                  activeReportSubTab === "texts"
                    ? "bg-[#181a30] text-white font-extrabold"
                    : "text-[#6c7694] hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <FileText className={`w-4 h-4 ${activeReportSubTab === "texts" ? "text-fuchsia-500" : "text-[#505a78]"}`} />
                  <span>Texts</span>
                </div>
                {activeReportSubTab === "texts" && (
                  <>
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-fuchsia-500 rounded-r-md"></div>
                    <ChevronRight className="w-3.5 h-3.5 text-fuchsia-500" />
                  </>
                )}
              </button>
            </div>

            {/* Section: CHANNELS */}
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-fuchsia-500 tracking-widest uppercase font-mono px-3 mb-2">CHANNELS</p>
              
              <button
                onClick={() => setSelectedChannel(selectedChannel === "email" ? null : "email")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  selectedChannel === "email"
                    ? "bg-[#1a233a] text-[#00f2fe] font-extrabold border-l-2 border-[#00f2fe] pl-2.5"
                    : "text-[#6c7694] hover:text-white hover:bg-[#15192c]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4" />
                  <span>Email</span>
                </div>
                {selectedChannel === "email" && <span className="w-1.5 h-1.5 bg-[#00f2fe] rounded-full"></span>}
              </button>

              <button
                onClick={() => setSelectedChannel(selectedChannel === "phone" ? null : "phone")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  selectedChannel === "phone"
                    ? "bg-[#1a233a] text-[#00f2fe] font-extrabold border-l-2 border-[#00f2fe] pl-2.5"
                    : "text-[#6c7694] hover:text-white hover:bg-[#15192c]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4" />
                  <span>Phone Call</span>
                </div>
                {selectedChannel === "phone" && <span className="w-1.5 h-1.5 bg-[#00f2fe] rounded-full"></span>}
              </button>

              <button
                onClick={() => setSelectedChannel(selectedChannel === "chat" ? null : "chat")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  selectedChannel === "chat"
                    ? "bg-[#1a233a] text-[#00f2fe] font-extrabold border-l-2 border-[#00f2fe] pl-2.5"
                    : "text-[#6c7694] hover:text-white hover:bg-[#15192c]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4" />
                  <span>Online Chat</span>
                </div>
                {selectedChannel === "chat" && <span className="w-1.5 h-1.5 bg-[#00f2fe] rounded-full"></span>}
              </button>
            </div>

            {/* Section: TICKETS STATUS */}
            <div className="space-y-1">
              <div className="flex items-center justify-between px-3 mb-2">
                <p className="text-[10px] font-bold text-fuchsia-500 tracking-widest uppercase font-mono">TICKETS STATUS</p>
                {(selectedChannel || selectedStatus) && (
                  <button 
                    onClick={() => { setSelectedChannel(null); setSelectedStatus(null); }}
                    className="text-[9px] text-[#555d7a] hover:text-fuchsia-400 font-bold uppercase transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
              
              {[
                { id: "created", label: "Created" },
                { id: "oppen", label: "Oppen" },
                { id: "responded", label: "Responded" },
                { id: "solved", label: "Solved", badge: "new" },
                { id: "other", label: "Other" },
                { id: "deleted", label: "Deleted" }
              ].map((statusItem) => (
                <button
                  key={statusItem.id}
                  onClick={() => setSelectedStatus(selectedStatus === statusItem.id ? null : statusItem.id as any)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                    selectedStatus === statusItem.id
                      ? "bg-[#25152a] text-fuchsia-400 font-extrabold border-l-2 border-fuchsia-500 pl-2.5"
                      : "text-[#6c7694] hover:text-white hover:bg-[#15192c]"
                  }`}
                >
                  <span>{statusItem.label}</span>
                  <div className="flex items-center gap-2">
                    {statusItem.badge && (
                      <span className="text-[9px] bg-[#fb4284] text-white px-2 py-0.5 rounded-full font-extrabold uppercase leading-none shadow-[0_0_10px_rgba(251,66,132,0.4)]">
                        {statusItem.badge}
                      </span>
                    )}
                    <span className="text-[10px] text-[#505770] font-mono">
                      {tickets.filter(t => t.status === statusItem.id).length}
                    </span>
                  </div>
                </button>
              ))}
            </div>

          </div>

          {/* Sidebar Bottom - Full Tickets Report with Download button */}
          <div className="p-5 border-t border-[#181d34] bg-[#0e111d]/60 text-left space-y-4">
            
            <div className="flex items-start gap-2.5">
              <div className="p-2 bg-[#fb4284]/10 rounded-lg text-fuchsia-400 border border-[#fb4284]/20 shadow-inner">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-white">Full Tickets Report</p>
                <p className="text-[10px] text-[#5c647d] font-mono mt-0.5">Download report PDF</p>
              </div>
            </div>

            {/* Custom styled download button matching bottom sidebar pill */}
            <button
              onClick={triggerReportDownload}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 hover:opacity-90 font-extrabold text-xs text-white tracking-wide shadow-lg shadow-purple-950/40 transition-transform duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span>Download</span>
            </button>

          </div>

        </aside>

        {/* ======================================================== */}
        {/* MAIN DASHBOARD PANEL */}
        {/* ======================================================== */}
        <main className="flex-1 bg-[#0b0c16] p-6 md:p-8 flex flex-col justify-between overflow-y-auto custom-scrollbar">
          
          {/* Main Content Area depends on graphs vs text tab selection */}
          {activeReportSubTab === "graphs" ? (
            <div className="space-y-6">
              
              {/* -------------------------------------------------- */}
              {/* ROW 1: STATS CARD GRID */}
              {/* -------------------------------------------------- */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
                
                {/* Purple / Magenta Card: Avg First Reply Time */}
                <div className="lg:col-span-4 bg-gradient-to-r from-[#943ff3] via-[#b640cb] to-[#e04cc2] rounded-[18px] p-6 shadow-xl shadow-purple-950/20 text-white flex flex-col justify-between min-h-[140px] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-8 -translate-y-8 pointer-events-none group-hover:scale-110 transition-transform duration-300"></div>
                  <p className="text-xs font-bold tracking-wider text-purple-100/90 uppercase font-mono">Avg First Reply Time</p>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-extrabold tracking-tight">30</span>
                    <span className="text-xs font-bold text-purple-200/90 lowercase">h</span>
                    <span className="text-3xl font-extrabold tracking-tight ml-1">15</span>
                    <span className="text-xs font-bold text-purple-200/90 lowercase">min</span>
                  </div>
                  <div className="pt-3 border-t border-white/10 mt-2 flex items-center justify-between text-[10px] text-purple-100/80 font-mono">
                    <span>Performance Target Met</span>
                    <span className="font-bold">96.8% SLA</span>
                  </div>
                </div>

                {/* Cyan / Blue Card: Avg Full Resolve Time */}
                <div className="lg:col-span-4 bg-gradient-to-r from-[#00bbf9] via-[#00a6e0] to-[#0096c7] rounded-[18px] p-6 shadow-xl shadow-cyan-950/20 text-white flex flex-col justify-between min-h-[140px] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-8 -translate-y-8 pointer-events-none group-hover:scale-110 transition-transform duration-300"></div>
                  <p className="text-xs font-bold tracking-wider text-cyan-100/90 uppercase font-mono">Avg Full Resolve Time</p>
                  <div className="flex items-baseline gap-1.5 mt-3">
                    <span className="text-3xl font-extrabold tracking-tight">22</span>
                    <span className="text-xs font-bold text-cyan-200/90 lowercase">h</span>
                    <span className="text-3xl font-extrabold tracking-tight ml-1">40</span>
                    <span className="text-xs font-bold text-cyan-200/90 lowercase">min</span>
                  </div>
                  <div className="pt-3 border-t border-white/10 mt-2 flex items-center justify-between text-[10px] text-cyan-100/80 font-mono">
                    <span>Target Target Met</span>
                    <span className="font-bold">98.4% SLA</span>
                  </div>
                </div>

                {/* Mini Metric Card: Messages */}
                <div className="lg:col-span-2 bg-[#121528] rounded-[18px] border border-[#1b213b] p-5 flex flex-col justify-between shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-full bg-[#fb4284]/10 border border-[#fb4284]/20 flex items-center justify-center text-[#fb4284]">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-rose-500 font-mono flex items-center gap-0.5 bg-rose-500/10 px-2 py-0.5 rounded-full">
                      <TrendingDown className="w-3 h-3" />
                      -20%
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#626d8d] uppercase tracking-wide font-mono mt-4">Messages</h4>
                    <p className="text-lg font-extrabold text-white mt-1">4,810</p>
                  </div>
                </div>

                {/* Mini Metric Card: Emails */}
                <div className="lg:col-span-2 bg-[#121528] rounded-[18px] border border-[#1b213b] p-5 flex flex-col justify-between shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-full bg-[#00f2fe]/10 border border-[#00f2fe]/20 flex items-center justify-center text-[#00f2fe]">
                      <Mail className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 font-mono flex items-center gap-0.5 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <TrendingUp className="w-3 h-3" />
                      +33%
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#626d8d] uppercase tracking-wide font-mono mt-4">Emails</h4>
                    <p className="text-lg font-extrabold text-white mt-1">11,240</p>
                  </div>
                </div>

              </div>

              {/* -------------------------------------------------- */}
              {/* ROW 2: PRIMARY INTERACTIVE GRAPHS */}
              {/* -------------------------------------------------- */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Chart 1: Tickets Created vs Tickets Solved */}
                <div className="lg:col-span-8 bg-[#121528] rounded-[20px] border border-[#1a2039] p-6 shadow-lg flex flex-col justify-between min-h-[360px] relative">
                  
                  {/* Title & Legend Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-[#181d33]/50">
                    <div>
                      <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">Tickets Created vs Tickets Solved</h3>
                      <p className="text-[10px] text-[#5c647d] mt-1 font-mono">Dynamic volume metrics tracking corporate node resolution cycles</p>
                    </div>
                    {/* Simulated Legends */}
                    <div className="flex items-center gap-4 text-[10px] font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-0.5 bg-[#00f2fe]"></span>
                        <span className="text-white font-bold">Tickets Solved</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-0.5 border-t-2 border-dashed border-[#8b5cf6]"></span>
                        <span className="text-[#8b5cf6] font-bold">Tickets Created</span>
                      </div>
                    </div>
                  </div>

                  {/* Line Chart Grid Area */}
                  <div className="flex-grow pt-6 h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={lineChartData} margin={{ left: -15, right: 10, top: 15, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1c223c" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          stroke="#4f5979" 
                          fontSize={10} 
                          tickLine={false} 
                          fontFamily="monospace"
                        />
                        <YAxis 
                          stroke="#4f5979" 
                          fontSize={10} 
                          tickLine={false} 
                          domain={[20, 90]} 
                          tickCount={8}
                          fontFamily="monospace"
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#111424", borderColor: "#1b213b", borderRadius: "8px", color: "#fff", fontSize: "11px" }}
                          cursor={{ stroke: "#2b345a" }}
                        />
                        
                        {/* Dotted Purple Line: Tickets Created */}
                        <Line 
                          type="monotone" 
                          dataKey="created" 
                          stroke="#8b5cf6" 
                          strokeWidth={2} 
                          strokeDasharray="4 4" 
                          dot={{ fill: "#8b5cf6", r: 3 }}
                          activeDot={{ r: 5 }}
                        />

                        {/* Glowing Turquoise Line: Tickets Solved */}
                        <Line 
                          type="monotone" 
                          dataKey="solved" 
                          stroke="#00f2fe" 
                          strokeWidth={3} 
                          dot={{ fill: "#01ccd6", stroke: "#00f2fe", strokeWidth: 1, r: 4 }}
                          activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Absolute Exact Copy Overlay Tooltip Bubble: "Max = 68 T" */}
                  <div className="absolute top-[32%] left-[64%] pointer-events-none animate-bounce" style={{ animationDuration: "3s" }}>
                    <div className="relative bg-[#fb4284] text-white text-[10px] font-mono font-bold px-2 py-1 rounded-md shadow-md shadow-[#fb4284]/30 flex items-center gap-1">
                      <span>Max = 68 T</span>
                      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-[#fb4284]"></div>
                    </div>
                    {/* Pulsing Target Ring under bubble */}
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-[#00f2fe] bg-slate-900 absolute -bottom-[70px] left-1/2 -translate-x-1/2 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-[#00f2fe] rounded-full"></div>
                    </div>
                  </div>

                </div>

                {/* Chart 2: First Reply and Full Resolve Area Chart */}
                <div className="lg:col-span-4 bg-[#121528] rounded-[20px] border border-[#1a2039] p-6 shadow-lg flex flex-col justify-between min-h-[360px]">
                  
                  {/* Header Title */}
                  <div className="pb-4 border-b border-[#181d33]/50">
                    <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">First Reply vs Resolve Ratio</h3>
                    <p className="text-[10px] text-[#5c647d] mt-1 font-mono">Average timespan ratios in latency indexes</p>
                  </div>

                  {/* Area Chart Container */}
                  <div className="flex-grow pt-5 h-[160px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={areaChartData} margin={{ left: -25, right: 0, top: 10, bottom: 5 }}>
                        <defs>
                          <linearGradient id="gradientResolve" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#00f2fe" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="gradientReply" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="name" stroke="#4f5979" fontSize={9} tickLine={false} fontFamily="monospace" />
                        <YAxis stroke="#4f5979" fontSize={9} tickLine={false} fontFamily="monospace" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#111424", borderColor: "#1b213b", borderRadius: "8px", color: "#fff", fontSize: "10px" }}
                        />
                        
                        <Area 
                          type="monotone" 
                          dataKey="fullResolve" 
                          stroke="#00f2fe" 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#gradientResolve)" 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="firstReply" 
                          stroke="#8b5cf6" 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#gradientReply)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Footer Statement and Interactive coordinate tooltip display */}
                  <div className="pt-3 border-t border-[#181d33]/50 flex items-center justify-between text-xs">
                    
                    {/* View Full Statement CTA */}
                    <button 
                      onClick={() => {
                        setActiveReportSubTab("texts");
                        setSelectedStatus("oppen");
                      }}
                      className="text-fuchsia-400 hover:text-fuchsia-300 font-extrabold text-[11px] font-mono tracking-wider transition-colors uppercase flex items-center gap-1"
                    >
                      <span>View full statement</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <span className="text-[10px] font-mono bg-[#1c213c] px-2 py-0.5 rounded text-white font-semibold uppercase">
                      04 Oct / 2.5 hours
                    </span>

                    {/* Quick interactive three-dots dropdown trigger */}
                    <button 
                      onClick={() => alert("Coordinate statement summary: High SLA responsiveness maintained during bulk ingestion cluster cycle.")}
                      className="p-1 rounded hover:bg-[#1b213b] text-[#5c647d] hover:text-white"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                  </div>

                </div>

              </div>

              {/* -------------------------------------------------- */}
              {/* ROW 3: DONUT, GAUGE AND COLUMN GRAPH GRID */}
              {/* -------------------------------------------------- */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                
                {/* Card A: Tickets By Type Donut */}
                <div className="lg:col-span-4 bg-[#121528] rounded-[20px] border border-[#1a2039] p-5 shadow-lg flex flex-col justify-between min-h-[260px]">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-2">Tickets By Type</h3>
                  
                  <div className="flex items-center justify-between h-[150px]">
                    
                    {/* Recharts Pie Donut Display */}
                    <div className="w-[120px] h-[120px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donutChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={38}
                            outerRadius={50}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {donutChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Checkbox-style Legends matching the design image precisely */}
                    <div className="flex-1 pl-4 space-y-2 text-xs font-mono">
                      {donutChartData.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {/* Hollow Circle Indicator */}
                            <div className="w-3 h-3 rounded-full border-2 flex items-center justify-center shrink-0" style={{ borderColor: item.color }}>
                              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                            </div>
                            <span className="text-[#a4adcb] font-semibold text-[11px]">{item.name}</span>
                          </div>
                          <span className="text-white font-extrabold">{item.value}%</span>
                        </div>
                      ))}
                    </div>

                  </div>

                  <div className="pt-3 border-t border-[#181d33]/50 text-center text-[10px] text-[#5c647d] font-mono">
                    Updated live: gpt-4o classification tags
                  </div>
                </div>

                {/* Card B: New Tickets vs Returned Tickets Gauge */}
                <div className="lg:col-span-4 bg-[#121528] rounded-[20px] border border-[#1a2039] p-5 shadow-lg flex flex-col justify-between min-h-[260px]">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-2">New Tickets vs Returned</h3>
                  
                  <div className="flex items-center justify-between h-[150px] relative">
                    
                    {/* Gauge circle drawing */}
                    <div className="w-[130px] h-[130px] flex items-center justify-center relative">
                      {/* Outer CSS track representing 62.8% returned tickets in fuchsia ring */}
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="65"
                          cy="65"
                          r="45"
                          stroke="#181a30"
                          strokeWidth="10"
                          fill="transparent"
                        />
                        <circle
                          cx="65"
                          cy="65"
                          r="45"
                          stroke="#b640cb"
                          strokeWidth="10"
                          fill="transparent"
                          strokeDasharray="282"
                          strokeDashoffset={282 - (282 * 62.8) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      
                      {/* Inside details text block */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <p className="text-[9px] font-mono font-bold text-[#555d7a] uppercase tracking-wider">Returned Tickets</p>
                        <p className="text-lg font-extrabold text-white tracking-tight mt-0.5">1,200</p>
                      </div>
                    </div>

                    {/* Numeric breakdown legend on right */}
                    <div className="flex-grow pl-4 space-y-4 text-xs font-mono">
                      
                      {/* Segment 1 */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full border border-fuchsia-400 bg-transparent flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400"></span>
                          </span>
                          <span className="text-[#a4adcb] font-bold text-[10px]">38.2%</span>
                        </div>
                        <p className="text-[10px] text-[#5c647d] uppercase pl-4">New Tickets</p>
                      </div>

                      {/* Segment 2 */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full border border-[#fb4284] bg-transparent flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#fb4284]"></span>
                          </span>
                          <span className="text-[#a4adcb] font-bold text-[10px]">62.8%</span>
                        </div>
                        <p className="text-[10px] text-[#5c647d] uppercase pl-4">Returned Tickets</p>
                      </div>

                    </div>

                  </div>

                  <div className="pt-3 border-t border-[#181d33]/50 text-center text-[10px] text-[#5c647d] font-mono">
                    Operational cycle recurrence: nominal limits
                  </div>
                </div>

                {/* Card C: Number of Tickets / Week Day Gradient Column Chart */}
                <div className="lg:col-span-4 bg-[#121528] rounded-[20px] border border-[#1a2039] p-5 shadow-lg flex flex-col justify-between min-h-[260px]">
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-2">Number of Tickets / Week Day</h3>
                  
                  <div className="flex-grow h-[150px] pt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barChartData} margin={{ left: -30, right: 5, top: 10, bottom: 0 }}>
                        <XAxis dataKey="name" stroke="#4f5979" fontSize={9} tickLine={false} fontFamily="monospace" />
                        <YAxis stroke="#4f5979" fontSize={9} tickLine={false} fontFamily="monospace" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#111424", borderColor: "#1b213b", borderRadius: "8px", color: "#fff", fontSize: "10px" }}
                        />
                        {/* Rounded Gradient columns using custom fill */}
                        <Bar 
                          dataKey="count" 
                          fill="#8b5cf6" 
                          radius={[6, 6, 0, 0]}
                        >
                          {barChartData.map((entry, index) => {
                            // Alternate colors to mimic beautiful neon gradient columns
                            return <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#00f2fe" : "#b640cb"} />;
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="pt-3 border-t border-[#181d33]/50 text-center text-[10px] text-[#5c647d] font-mono">
                    Peak volume detected on Fridays
                  </div>
                </div>

              </div>

            </div>
          ) : (
            // ========================================================
            // DETAILED TEXTS / TICKETS STATEMENT LIST VIEW
            // ========================================================
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in text-left">
              
              {/* Left Column: Tickets Database Search / List */}
              <div className="lg:col-span-7 space-y-5">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                      <FileText className="w-5 h-5 text-fuchsia-500" />
                      Dynamic Tickets Statement logs
                    </h3>
                    <p className="text-xs text-[#5c647d] mt-1 font-mono">
                      Found {filteredTickets.length} active logs matching system parameters
                    </p>
                  </div>

                  {/* Quick trigger: Add mock ticket */}
                  <button
                    onClick={() => setIsQuickAddOpen(true)}
                    className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-500 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-1.5 shadow-lg shadow-fuchsia-900/20"
                  >
                    <Plus className="w-3.5 h-3.5 text-white" />
                    <span>Create Ticket</span>
                  </button>
                </div>

                {/* Filter and Search Bar inside the view */}
                <div className="flex gap-3 bg-[#111424] border border-[#191e35] p-3 rounded-xl">
                  <div className="flex-1 relative flex items-center">
                    <Search className="w-4 h-4 text-[#5c647d] absolute left-3" />
                    <input
                      type="text"
                      placeholder="Search by ID, client or subject..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-900/50 hover:bg-slate-900 border border-[#1d233e] rounded-lg pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-fuchsia-500 font-mono"
                    />
                  </div>
                  
                  {/* Reset all filter buttons */}
                  {(selectedChannel || selectedStatus || searchQuery) && (
                    <button
                      onClick={() => {
                        setSelectedChannel(null);
                        setSelectedStatus(null);
                        setSearchQuery("");
                      }}
                      className="px-3 py-1.5 bg-[#1f172d] hover:bg-[#2d1b3e] text-fuchsia-400 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border border-fuchsia-500/25"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                {/* Tickets dynamic stack row */}
                <div className="space-y-3 max-h-[580px] overflow-y-auto custom-scrollbar pr-2">
                  {filteredTickets.length === 0 ? (
                    <div className="p-12 text-center border border-dashed border-[#1d233e] rounded-2xl bg-[#111424]/40">
                      <AlertCircle className="w-8 h-8 text-[#5c647d] mx-auto mb-3" />
                      <p className="text-sm font-bold text-[#a4adcb]">No matching ticket logs found</p>
                      <p className="text-xs text-[#5c647d] mt-1">Try resetting the sidebar channels or search bar terms.</p>
                    </div>
                  ) : (
                    filteredTickets.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTicketId(t.id)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          selectedTicketId === t.id
                            ? "bg-[#161a2e] border-fuchsia-500/80 shadow-[inset_0_0_10px_rgba(251,66,132,0.06)]"
                            : "bg-[#111424]/80 border-[#191e35] hover:border-[#2b335a] hover:bg-[#15192c]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-[#a4adcb] font-bold">{t.id}</span>
                            <span className="text-[#555d7a]">•</span>
                            <span className="text-[#00f2fe] flex items-center gap-1 font-semibold capitalize">
                              {getChannelIcon(t.channel, "w-3 h-3")}
                              {t.channel}
                            </span>
                          </div>
                          
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-extrabold ${
                            t.priority === "high" 
                              ? "bg-rose-500/15 text-rose-400 border border-rose-500/20" 
                              : t.priority === "medium"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                              : "bg-slate-500/15 text-[#a4adcb] border border-[#1b213b]"
                          }`}>
                            {t.priority}
                          </span>
                        </div>

                        <h4 className="text-xs font-extrabold text-white mt-2 leading-relaxed">
                          {t.subject}
                        </h4>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#181d33]/50 text-[10px] font-mono text-[#5c647d]">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{t.client}</span>
                            <span>•</span>
                            <span>SLA Compliance: <span className="text-emerald-400 font-bold">{t.complianceScore}%</span></span>
                          </div>
                          <span className="capitalize">{t.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>

              {/* Right Column: Active Ingested Ticket Details & Action Panel */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="bg-[#111424] border border-[#191e35] rounded-2xl p-5 shadow-lg space-y-5">
                  
                  {/* Detailed summary */}
                  <div className="pb-4 border-b border-[#181d33]/50 flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono bg-fuchsia-600/10 text-fuchsia-400 border border-fuchsia-600/20 px-2.5 py-0.5 rounded font-extrabold uppercase tracking-wider">
                        Active Ticket Console
                      </span>
                      <h4 className="text-md font-extrabold text-white mt-2">
                        {selectedTicket?.subject || "No Ticket Selected"}
                      </h4>
                      <p className="text-[10px] text-[#5c647d] mt-1 font-mono">
                        ID: {selectedTicket?.id} • Assigned: <span className="text-[#a4adcb] font-semibold">{selectedTicket?.assignedTo}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs font-mono">
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-900/60 p-3 rounded-xl border border-[#191e35]">
                        <p className="text-[#5c647d] text-[9px] uppercase font-bold mb-1">Created Time</p>
                        <p className="text-white text-xs font-bold">{selectedTicket?.createdTime}</p>
                      </div>
                      <div className="bg-slate-900/60 p-3 rounded-xl border border-[#191e35]">
                        <p className="text-[#5c647d] text-[9px] uppercase font-bold mb-1">Compliance SLA Score</p>
                        <p className="text-emerald-400 text-xs font-bold">{selectedTicket?.complianceScore}% Code</p>
                      </div>
                    </div>

                    <div className="bg-slate-900/40 p-4 rounded-xl border border-[#191e35] space-y-3">
                      <p className="text-white font-extrabold uppercase text-[10px] tracking-wider flex items-center gap-1.5 border-b border-[#1c223c] pb-2">
                        <MessageSquare className="w-3.5 h-3.5 text-fuchsia-400" />
                        Interactive Conversation log
                      </p>
                      
                      <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                        {selectedTicket?.chatHistory?.map((msg, i) => (
                          <div key={i} className={`space-y-1 ${msg.sender === "operator" ? "text-right" : "text-left"}`}>
                            <div className={`inline-block p-2.5 rounded-xl max-w-[85%] leading-relaxed ${
                              msg.sender === "operator"
                                ? "bg-fuchsia-600 text-white rounded-tr-none"
                                : "bg-[#181d33] text-[#a4adcb] border border-[#252c4a] rounded-tl-none"
                            }`}>
                              <p className="text-[11px] font-sans font-medium">{msg.text}</p>
                            </div>
                            <p className="text-[8px] text-[#555d7a]">{msg.time}</p>
                          </div>
                        ))}
                      </div>

                      {/* Reply form inside chat log */}
                      <form onSubmit={handleSendReply} className="flex gap-2 pt-2 border-t border-[#1c223c]">
                        <input
                          type="text"
                          placeholder="Type response back to client..."
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          className="flex-1 bg-slate-900/80 hover:bg-slate-900 border border-[#1d233e] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-fuchsia-500"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-fuchsia-600 hover:bg-fuchsia-500 rounded-lg text-xs font-bold text-white transition-all shadow-md shadow-fuchsia-900/20"
                        >
                          Send
                        </button>
                      </form>
                    </div>

                    {/* Operational control buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setTickets((prev) =>
                            prev.map((t) => (t.id === selectedTicket.id ? { ...t, status: "solved" } : t))
                          );
                          alert(`Ticket ${selectedTicket.id} marked as Solved! Performance score logged.`);
                        }}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-extrabold text-xs text-white tracking-wide transition-all shadow-lg shadow-emerald-950/20 uppercase flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-white" />
                        <span>Resolve Ticket</span>
                      </button>

                      <button
                        onClick={() => {
                          setTickets((prev) =>
                            prev.map((t) => (t.id === selectedTicket.id ? { ...t, status: "deleted" } : t))
                          );
                          alert(`Ticket ${selectedTicket.id} archived / deleted.`);
                        }}
                        className="py-2 px-4 rounded-xl bg-[#1d1520] hover:bg-[#2b172a] font-bold text-xs text-rose-400 border border-rose-500/10 transition-all uppercase"
                      >
                        Trash
                      </button>
                    </div>

                  </div>

                </div>

                <div className="p-4 bg-gradient-to-tr from-[#161a2e] to-[#1a172e] border border-[#23203c] rounded-2xl flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#b640cb]/10 border border-[#b640cb]/20 flex items-center justify-center text-[#b640cb] shrink-0 shadow-inner">
                    <Sparkles className="w-5 h-5 text-[#b640cb]" />
                  </div>
                  <div>
                    <h5 className="text-xs font-extrabold text-white uppercase font-mono">Cognitive Audit SLA Helper</h5>
                    <p className="text-[10px] text-[#5c647d] leading-relaxed mt-1 font-mono">
                      Our corporate AI cluster parses ticket parameters instantly on arrival. Triage logs, satisfaction estimates, and priority suggestions are 100% automated within compliance thresholds.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Core Footer Info Bar inside Dashboard */}
          <div className="pt-6 border-t border-[#181d33]/50 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#5c647d] mt-8 gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Secure FIPS-140 connection verified</span>
            </div>
            <span>Corporate Division Active Terminal SLA: 99.98% uptime guaranteed</span>
            <span>Ref: Modestick v2.4 CRM Cluster</span>
          </div>

        </main>

      </div>

      {/* ======================================================== */}
      {/* MODAL: REPORT COMPILING PROGRESS BAR DOWNLOADING */}
      {/* ======================================================== */}
      {isDownloaderOpen && (
        <div className="fixed inset-0 z-50 bg-[#070912]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0f111d] border border-[#1b2138] rounded-2xl p-6 text-center space-y-6 shadow-2xl animate-fade-in relative overflow-hidden">
            
            <div className="absolute top-0 left-0 w-full h-1 bg-[#1a2039]">
              <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300" style={{ width: `${downloadProgress}%` }}></div>
            </div>

            <div className="w-12 h-12 bg-purple-600/10 border border-purple-500/20 rounded-full flex items-center justify-center text-purple-400 mx-auto animate-pulse">
              <Download className="w-6 h-6 text-purple-400 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">
                {downloadStep === 1 && "Accessing secure report templates..."}
                {downloadStep === 2 && "Gathering SLA compliance metrics..."}
                {downloadStep === 3 && "Analyzing customer satisfaction indexes..."}
                {downloadStep === 4 && "Finalizing export compilation..."}
              </h4>
              <p className="text-xs text-[#5c647d] font-mono">
                Compilation Progress: <span className="text-white font-bold">{downloadProgress}%</span>
              </p>
            </div>

            {/* Custom progress bar tracker */}
            <div className="w-full bg-[#161a2e] rounded-full h-2 overflow-hidden border border-[#1e243e]">
              <div 
                className="bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${downloadProgress}%` }}
              ></div>
            </div>

            <p className="text-[10px] text-[#555d7a] font-mono uppercase tracking-widest">
              FIPS-140 ENCRYPTED HANDSHAKE DISPATCH ACTIVE
            </p>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: QUICK ADD NEW TICKET FORM */}
      {/* ======================================================== */}
      {isQuickAddOpen && (
        <div className="fixed inset-0 z-50 bg-[#070912]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0f111d] border border-[#1b2138] rounded-2xl p-6 shadow-2xl animate-fade-in relative text-left">
            
            <button
              onClick={() => setIsQuickAddOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-[#1a2039] text-[#5c647d] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pb-3 border-b border-[#181d33]/50 flex items-center gap-2">
              <Plus className="w-5 h-5 text-fuchsia-500" />
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Create New CRM Ticket</h3>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4 pt-4 font-mono text-xs text-[#939bb4]">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#5c647d]">Client Name / Company</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe (Delta Corp)"
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  className="w-full bg-[#111424] border border-[#191e35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#5c647d]">Ticket Subject / Issue</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Describe the client issue..."
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full bg-[#111424] border border-[#191e35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#5c647d]">Inbound Channel</label>
                  <select
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value as any)}
                    className="w-full bg-[#111424] border border-[#191e35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500 appearance-none cursor-pointer"
                  >
                    <option value="email">Email</option>
                    <option value="phone">Phone Call</option>
                    <option value="chat">Online Chat</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#5c647d]">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full bg-[#111424] border border-[#191e35] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500 appearance-none cursor-pointer"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 border border-[#1c223c] hover:bg-[#15192c] font-bold text-xs text-white tracking-wide transition-all uppercase text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:opacity-90 font-extrabold text-xs text-white tracking-wide shadow-lg transition-all uppercase"
                >
                  Create Ticket
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
