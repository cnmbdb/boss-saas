"use client";

import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  FileCheck2,
  FileText,
  Files,
  Factory,
  Gauge,
  GraduationCap,
  Headset,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MoreHorizontal,
  Network,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  UsersRound,
  WalletCards,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  BUSINESS_MODULES,
  COURSES,
  DEPARTMENTS,
  DEMO_APPROVALS,
  DEMO_DOCUMENTS,
  ISSUE_STATUS_LABELS,
  ROLE_LABELS,
  ROLE_PROFILES,
  TEMPLATES,
  type CorrectiveIssue,
  type DemoRole,
  type DemoState,
  type IssueAction,
  type Organization,
} from "@/lib/demo-data";
import {
  applyIssueAction,
  browserDemoRepository,
  canPerformIssueAction,
  getDemoServerSnapshot,
  getDemoState,
  subscribeDemoState,
  updateDemoState,
  withActivity,
} from "@/lib/demo-store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ThemeControl } from "@/components/theme-control";
import { cn } from "@/lib/utils";

type NavItem = { id: string; label: string; icon: React.ReactNode; badge?: string };
type NavGroup = { label: string; items: NavItem[] };

const PAGE_META: Record<string, { title: string; description: string }> = {
  consultant: { title: "顾问工作台", description: "管理服务企业，跟进体系建设进展。" },
  "consultant-tasks": { title: "服务进度", description: "跟进各企业的体系建设事项。" },
  "platform-settings": { title: "平台配置", description: "维护平台顾问的工作方式与演示能力状态。" },
  dashboard: { title: "工作台", description: "宁波精工机械 · ISO 9001 质量管理体系" },
  organization: { title: "组织架构总览", description: "岗位职责、过程责任人与体系运行状态。" },
  philosophy: { title: "经营哲学", description: "把企业理念与质量管理体系中的责任、过程和证据连接起来。" },
  sharing: { title: "哲学共有", description: "查看员工学习、理解和实践企业理念的进展。" },
  amoeba: { title: "经营核算", description: "按部门查看收入、费用和改善收益的演示数据。" },
  university: { title: "企业大学", description: "课程、学习地图与岗位能力的演示中心。" },
  market: { title: "模板市场", description: "浏览行业模板包；安装动作仅保存到本地演示数据。" },
  approvals: { title: "审批中心", description: "集中查看待我审批、我发起和已处理的事项。" },
  settings: { title: "体系设置", description: "组织、角色、流程和外部服务配置预览。" },
  documents: { title: "体系文件", description: "受控文件、版本状态及 ISO 条款关联。" },
  nonconformities: { title: "不符合项整改", description: "从问题发现到原因分析、措施审批和效果验证的完整闭环。" },
};

const ROLE_KEYS: DemoRole[] = ["consultant", "enterprise_admin", "manager", "employee"];
const MODULE_ICON_NODES: Record<string, React.ReactNode> = {
  hr: <UsersRound size={16} strokeWidth={1.75} />,
  rd: <Lightbulb size={16} strokeWidth={1.75} />,
  pur: <ShoppingCart size={16} strokeWidth={1.75} />,
  sales: <Activity size={16} strokeWidth={1.75} />,
  prod: <Factory size={16} strokeWidth={1.75} />,
  qc: <ShieldCheck size={16} strokeWidth={1.75} />,
  svc: <Headset size={16} strokeWidth={1.75} />,
  cal: <Gauge size={16} strokeWidth={1.75} />,
  sys: <Files size={16} strokeWidth={1.75} />,
};

function subscribePage(listener: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
}

function getPage() {
  if (typeof window === "undefined") return "consultant";
  const role = getDemoState().role;
  const requestedPage = new URLSearchParams(window.location.search).get("page");
  if (role === "consultant") {
    const consultantPages = ["consultant", "consultant-tasks", "market", "platform-settings"];
    return requestedPage && consultantPages.includes(requestedPage) ? requestedPage : "consultant";
  }
  return !requestedPage || requestedPage === "consultant" ? "dashboard" : requestedPage;
}

function getServerPage() {
  return "consultant";
}

function getNavGroups(role: DemoRole): NavGroup[] {
  if (role === "consultant") {
    return [
      { label: "平台管理", items: [{ id: "consultant", label: "客户企业", icon: <Building2 size={16} strokeWidth={1.75} /> }] },
      { label: "交付协同", items: [{ id: "consultant-tasks", label: "服务进度", icon: <ClipboardCheck size={16} strokeWidth={1.75} />, badge: "3" }, { id: "market", label: "模板库", icon: <Files size={16} strokeWidth={1.75} /> }] },
      { label: "平台设置", items: [{ id: "platform-settings", label: "平台配置", icon: <Settings2 size={16} strokeWidth={1.75} /> }] },
    ];
  }

  if (role === "employee") {
    return [
      { label: "我的工作", items: [{ id: "dashboard", label: "工作台", icon: <LayoutDashboard size={16} strokeWidth={1.75} /> }, { id: "prod", label: "生产任务", icon: MODULE_ICON_NODES.prod }, { id: "nonconformities", label: "问题与整改", icon: <CircleAlert size={16} strokeWidth={1.75} /> }] },
      { label: "文件与学习", items: [{ id: "documents", label: "受控文件", icon: <FileText size={16} strokeWidth={1.75} /> }, { id: "university", label: "我的学习", icon: <GraduationCap size={16} strokeWidth={1.75} /> }] },
    ];
  }

  if (role === "manager") {
    return [
      { label: "部门工作", items: [{ id: "dashboard", label: "工作台", icon: <LayoutDashboard size={16} strokeWidth={1.75} /> }, { id: "organization", label: "组织架构", icon: <Network size={16} strokeWidth={1.75} /> }, { id: "prod", label: "生产运行", icon: MODULE_ICON_NODES.prod }, { id: "qc", label: "品质管理", icon: MODULE_ICON_NODES.qc }] },
      { label: "审批与改进", items: [{ id: "nonconformities", label: "不符合项整改", icon: <CircleAlert size={16} strokeWidth={1.75} /> }, { id: "approvals", label: "审批中心", icon: <ClipboardCheck size={16} strokeWidth={1.75} /> }, { id: "documents", label: "体系文件", icon: <FileText size={16} strokeWidth={1.75} /> }] },
    ];
  }

  return [
    { label: "体系总览", items: [{ id: "dashboard", label: "工作台", icon: <LayoutDashboard size={16} strokeWidth={1.75} /> }, { id: "organization", label: "组织架构", icon: <Network size={16} strokeWidth={1.75} /> }] },
    { label: "经营理念", items: [{ id: "philosophy", label: "哲学手册", icon: <Lightbulb size={16} strokeWidth={1.75} /> }, { id: "sharing", label: "哲学共有", icon: <UsersRound size={16} strokeWidth={1.75} /> }, { id: "amoeba", label: "经营核算", icon: <WalletCards size={16} strokeWidth={1.75} /> }] },
    { label: "业务版块", items: BUSINESS_MODULES.map((module) => ({ id: module.id, label: module.short, icon: MODULE_ICON_NODES[module.id] })) },
    { label: "文件与改进", items: [{ id: "documents", label: "体系文件", icon: <FileText size={16} strokeWidth={1.75} /> }, { id: "nonconformities", label: "不符合项整改", icon: <CircleAlert size={16} strokeWidth={1.75} />, badge: "3" }] },
    { label: "赋能与配置", items: [{ id: "university", label: "企业大学", icon: <GraduationCap size={16} strokeWidth={1.75} /> }, { id: "market", label: "模板市场", icon: <Files size={16} strokeWidth={1.75} /> }, { id: "approvals", label: "审批中心", icon: <ClipboardCheck size={16} strokeWidth={1.75} />, badge: "6" }, { id: "settings", label: "设置", icon: <Settings2 size={16} strokeWidth={1.75} /> }] },
  ];
}

function StatusBadge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "blue" }) {
  return <Badge variant="outline" className={cn("status-badge", `status-${tone}`)}>{children}</Badge>;
}

function PageHeading({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="page-heading">
      <div className="min-w-0">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </div>
  );
}

type MetricTone = "good" | "medium" | "bad";

function qualityTone(score: number): MetricTone {
  if (score >= 85) return "good";
  if (score >= 70) return "medium";
  return "bad";
}

function countdownTone(days: number): MetricTone {
  if (days > 30) return "good";
  if (days > 7) return "medium";
  return "bad";
}

function metricClass(tone: MetricTone) {
  return `metric-${tone}`;
}

function metricColor(tone: MetricTone) {
  return tone === "good" ? "#16a34a" : tone === "medium" ? "#2563eb" : "#dc2626";
}

const HEALTH_TREND_DAY_MS = 24 * 60 * 60 * 1000;
const HEALTH_TREND_START_UTC = Date.UTC(2025, 11, 1);
const HEALTH_TREND_TODAY_INDEX = Math.floor((Date.UTC(2026, 10, 28) - HEALTH_TREND_START_UTC) / HEALTH_TREND_DAY_MS);
const HEALTH_TREND_DAYS = Array.from({ length: 364 }, (_, index) => {
  const date = new Date(HEALTH_TREND_START_UTC + index * HEALTH_TREND_DAY_MS);
  return {
    index,
    date: date.toISOString().slice(0, 10),
    month: date.getUTCMonth(),
    dayOfMonth: date.getUTCDate(),
    label: new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(date),
  };
});

const HEALTH_TREND_MONTHS = HEALTH_TREND_DAYS
  .filter((day) => day.dayOfMonth === 1)
  .map((day) => ({
    label: `${day.month + 1}月`,
    week: Math.floor(day.index / 7),
  }));

function getHealthTrend(organization: Pick<Organization, "id" | "score">) {
  const seed = Array.from(organization.id).reduce((total, character) => total + character.charCodeAt(0), 0);

  return HEALTH_TREND_DAYS.map((day) => {
    if (organization.score <= 0 || day.index > HEALTH_TREND_TODAY_INDEX) return { ...day, score: 0, level: 0 };

    const seasonalChange = Math.sin((day.index + seed) / 43) * 3 + Math.cos((day.index + seed) / 71) * 2;
    const score = day.index === HEALTH_TREND_TODAY_INDEX
      ? organization.score
      : Math.max(0, Math.min(100, Math.round(organization.score + seasonalChange)));
    const activity = (seed * 37 + day.index * 41 + Math.floor(day.index / 7) * 19) % 100;
    const level = activity < 13 ? 0 : Math.min(4, Math.floor(activity / 25) + 1);

    return { ...day, score, level };
  });
}

function HealthHeatmap({ organization, compact = false }: { organization: Pick<Organization, "id" | "shortName" | "score">; compact?: boolean }) {
  const days = getHealthTrend(organization);
  const weeks = Array.from({ length: 52 }, (_, week) => days.slice(week * 7, week * 7 + 7));

  return (
    <div
      className={cn("health-heatmap", compact && "health-heatmap-compact")}
      role="img"
      aria-label={`${organization.shortName}近12个月体系健康分热力图，当前健康分${organization.score || "待启动"}，颜色按每日健康分级，深浅表示演示运行记录活跃度。`}
    >
      <div className="health-heatmap-heading">
        <div>
          <b>{compact ? "近 12 个月体系状态" : "体系健康趋势"}</b>
          {!compact && <span>{organization.shortName} · 2025.12—2026.11 · 演示数据</span>}
        </div>
        <strong className={organization.score ? metricClass(qualityTone(organization.score)) : "heatmap-score-pending"}>
          {organization.score ? `${organization.score} 分` : "待启动"}
        </strong>
      </div>
      <div className={cn("heatmap-months", !compact && "heatmap-months-labeled")} aria-hidden="true">
        {HEALTH_TREND_MONTHS.map((month, index) => {
          const nextWeek = HEALTH_TREND_MONTHS[index + 1]?.week ?? 52;
          return <span key={month.label} style={{ gridColumn: `${month.week + 1} / span ${nextWeek - month.week}` }}>{month.label}</span>;
        })}
      </div>
      <div className={cn("heatmap-body", !compact && "heatmap-body-labeled")}>
        {!compact && <div className="heatmap-weekdays" aria-hidden="true"><span>周一</span><span /><span>周三</span><span /><span>周五</span><span /><span /></div>}
        <div className="heatmap-weeks" aria-hidden="true">
          {weeks.map((week, weekIndex) => (
            <div className="heatmap-week" key={weekIndex}>
              {week.map((day) => (
                <span
                  className="heatmap-cell"
                  data-tone={day.score ? qualityTone(day.score) : "empty"}
                  data-level={day.level}
                  key={day.date}
                  title={day.score ? `${day.label} · 体系健康分 ${day.score} · ${day.level ? `运行活跃度 ${day.level}/4` : "暂无运行记录"} · 演示数据` : `${day.label} · 暂无健康数据`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      {compact ? (
        <div className="heatmap-mini-note">颜色对应体系健康分 · 演示数据</div>
      ) : (
        <div className="heatmap-legend">
          <span>格子深浅表示当日运行记录活跃度</span>
          <div><span><i className="heatmap-legend-good" />良好 ≥85</span><span><i className="heatmap-legend-medium" />关注 70–84</span><span><i className="heatmap-legend-bad" />风险 &lt;70</span><span><i className="heatmap-legend-empty" />暂无记录</span></div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, detail, icon: Icon, accent, tone }: { label: string; value: string | number; detail?: string; icon: LucideIcon; accent?: string; tone?: MetricTone }) {
  return (
    <Card className="stat-card">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="stat-label">{label}</div>
            <div className={cn("stat-value", tone && `metric-${tone}`)}>{value}</div>
            {detail && <div className="stat-detail">{detail}</div>}
          </div>
          <span className={cn("stat-icon", accent)}><Icon size={17} /></span>
        </div>
      </CardContent>
    </Card>
  );
}

function Panel({ title, description, action, children, className }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("panel-card", className)}>
      <CardHeader className="panel-header">
        <div className="min-w-0">
          <CardTitle className="panel-title">{title}</CardTitle>
          {description && <CardDescription className="mt-1 text-xs">{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent className="panel-content">{children}</CardContent>
    </Card>
  );
}

function WorkspaceSidebar({ role, page, tenant, onNavigate, onSwitch, onClose }: {
  role: DemoRole;
  page: string;
  tenant?: Organization;
  onNavigate: (id: string) => void;
  onSwitch: () => void;
  onClose?: () => void;
}) {
  const groups = getNavGroups(role);
  return (
    <aside className="sidebar-inner">
      <div className="brand-block">
        <div className="brand-mark">搜</div>
        <div className="min-w-0">
          <div className="brand-name">搜会策 <span>SaaS</span></div>
          <div className="brand-caption">体系运行与顾问协同平台</div>
        </div>
      </div>
      {role !== "consultant" && tenant && (
        <div className="tenant-chip">
          <span className="tenant-dot" />
          <div className="min-w-0 flex-1">
            <div className="tenant-name truncate">{tenant.shortName}</div>
            <div className="tenant-sub">{tenant.industry}</div>
          </div>
          <ChevronDown size={14} className="text-muted-foreground" />
        </div>
      )}
      <div className="sidebar-scroll">
        {groups.map((group) => (
          <div className="nav-group" key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            {group.items.map((item) => {
              const active = page === item.id || (page === "consultant" && item.id === "consultant") || (BUSINESS_MODULES.some((module) => module.id === page) && page === item.id);
              return (
                <button
                  className={cn("nav-item", active && "nav-item-active")}
                  key={item.id}
                  onClick={() => { onNavigate(item.id); onClose?.(); }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="sidebar-bottom">
        <div className="sidebar-demo-note"><span className="demo-pulse" />演示环境 · 数据保存在本浏览器</div>
        <Button variant="outline" className="workspace-switch" onClick={onSwitch}>
          {role === "consultant" ? <Building2 size={15} /> : <UsersRound size={15} />}
          {role === "consultant" ? "进入企业工作台" : "顾问工作台"}
          <ArrowRight size={14} className="ml-auto" />
        </Button>
        <div className="sidebar-footer-row">
          <span>搜会策 · 预览版</span>
          <CircleHelp size={15} />
        </div>
      </div>
    </aside>
  );
}

export function AppShell() {
  const state = useSyncExternalStore(subscribeDemoState, getDemoState, getDemoServerSnapshot);
  const setState = useCallback((updater: DemoState | ((previous: DemoState) => DemoState)) => {
    updateDemoState((previous) => typeof updater === "function" ? updater(previous) : updater);
  }, []);
  const page = useSyncExternalStore(subscribePage, getPage, getServerPage);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [newIssueOpen, setNewIssueOpen] = useState(false);
  const [newOrgOpen, setNewOrgOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentTenant = state.organizations.find((organization) => organization.id === state.tenantId) ?? state.organizations[0];
  const profile = ROLE_PROFILES[state.role];
  const tenantIssues = state.issues.filter((issue) => issue.tenantId === state.tenantId);

  const navigate = useCallback((nextPage: string) => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (nextPage === "consultant") url.searchParams.delete("page");
      else url.searchParams.set("page", nextPage);
      window.history.pushState({}, "", url);
      window.dispatchEvent(new Event("popstate"));
    }
  }, []);

  const notify = (message: string) => setToast(message);
  const switchRole = (role: DemoRole) => {
    setState((previous) => ({ ...previous, role }));
    navigate(role === "consultant" ? "consultant" : "dashboard");
    notify(`已切换为${ROLE_LABELS[role]}演示视角`);
  };
  const enterTenant = (tenantId: string) => {
    setState((previous) => ({ ...previous, tenantId, role: "enterprise_admin" }));
    navigate("dashboard");
    notify("已进入企业工作台；当前为模拟身份");
  };
  const returnToConsultant = () => {
    setState((previous) => ({ ...previous, role: "consultant" }));
    navigate("consultant");
  };

  const handleIssueAction = (issueId: string, action: IssueAction, note: string, rootCause?: string, correctiveAction?: string) => {
    const actor = profile.name;
    setState((previous) => {
      const issue = previous.issues.find((entry) => entry.id === issueId);
      if (!issue) return previous;
      const updated = applyIssueAction({ ...issue, rootCause: rootCause ?? issue.rootCause, correctiveAction: correctiveAction ?? issue.correctiveAction }, action, actor, note);
      const next = { ...previous, issues: previous.issues.map((entry) => entry.id === issueId ? updated : entry) };
      return withActivity(next, `${issueId}：${updated.logs[updated.logs.length - 1]?.action}`, actor, issue.tenantId);
    });
    notify("流程状态已更新，操作已写入演示记录");
  };

  const addIssue = (input: { title: string; department: string; source: string; severity: CorrectiveIssue["severity"]; description: string }) => {
    const n = String(state.issues.filter((issue) => issue.tenantId === state.tenantId).length + 41).padStart(3, "0");
    const issue: CorrectiveIssue = {
      id: `NCR-2026-${n}`,
      tenantId: state.tenantId,
      title: input.title,
      source: input.source,
      clause: "10.2",
      department: input.department,
      owner: state.role === "employee" ? profile.name : "待分派",
      approver: "李敏",
      dueDate: "2026-12-05",
      severity: input.severity,
      status: "reported",
      description: input.description,
      rootCause: "",
      correctiveAction: "",
      verification: "",
      logs: [{ id: `log-${Date.now()}`, at: "刚刚", actor: profile.name, action: "开立不符合项", note: "记录已提交，等待责任人分析。" }],
    };
    setState((previous) => withActivity({ ...previous, issues: [issue, ...previous.issues] }, `${issue.id} 已提交，等待原因分析`, profile.name));
    setNewIssueOpen(false);
    navigate("nonconformities");
    notify(`${issue.id} 已创建`);
  };

  const addOrganization = (input: { name: string; industry: string; location: string }) => {
    const organization: Organization = {
      id: `org-${Date.now()}`,
      name: input.name,
      shortName: input.name.replace(/有限公司|有限责任公司/g, ""),
      industry: input.industry,
      location: input.location,
      status: "待开通",
      score: 0,
      departments: 0,
      employees: 0,
      openIssues: 0,
      certificateDays: 0,
      owner: "待指定",
      stage: "待启动需求访谈",
      installedTemplates: [],
    };
    setState((previous) => withActivity({ ...previous, organizations: [...previous.organizations, organization] }, `已创建企业：${organization.shortName}`, profile.name, organization.id));
    setNewOrgOpen(false);
    notify("企业已添加到本地演示列表");
  };

  const changeApproval = (id: string, decision: "已通过" | "已退回") => {
    setState((previous) => withActivity({ ...previous, approvalState: { ...previous.approvalState, [id]: decision } }, `${id} 已${decision}`, profile.name));
    notify(`审批${decision}`);
  };

  const resetDemo = () => {
    setState(browserDemoRepository.reset());
    setSearch("");
    navigate("consultant");
    notify("演示数据已恢复为初始状态");
  };

  const pageInfo = PAGE_META[page] ?? (BUSINESS_MODULES.find((module) => module.id === page)
    ? { title: BUSINESS_MODULES.find((module) => module.id === page)!.name, description: BUSINESS_MODULES.find((module) => module.id === page)!.description }
    : { title: "服务进度", description: "跟进各企业的体系建设事项。" });

  const content = page === "consultant" ? (
    <ConsultantDashboard organizations={state.organizations} issues={state.issues} onEnter={enterTenant} onAdd={() => setNewOrgOpen(true)} />
  ) : page === "dashboard" ? (
    <EnterpriseDashboard tenant={currentTenant} role={state.role} issues={tenantIssues} activity={state.activity.filter((item) => item.tenantId === state.tenantId)} onNavigate={navigate} onOpenIssue={() => navigate("nonconformities")} />
  ) : page === "organization" ? (
    <OrganizationView tenant={currentTenant} role={state.role} onNotify={notify} />
  ) : page === "nonconformities" ? (
    <NonconformityView issues={tenantIssues} role={state.role} onAdd={() => setNewIssueOpen(true)} onAction={handleIssueAction} />
  ) : page === "approvals" ? (
    <ApprovalsView state={state} role={state.role} onDecision={changeApproval} onNavigate={navigate} />
  ) : page === "documents" ? (
    <DocumentsView search={search} onOpenIssue={() => navigate("nonconformities")} />
  ) : page === "university" ? (
    <UniversityView state={state} onComplete={(courseId) => {
      setState((previous) => {
        const completed = previous.completedCourses.includes(courseId)
          ? previous.completedCourses.filter((id) => id !== courseId)
          : [...previous.completedCourses, courseId];
        return withActivity({ ...previous, completedCourses: completed }, "学习进度已更新", profile.name);
      });
      notify("课程学习进度已保存");
    }} />
  ) : page === "market" ? (
    <MarketView tenant={currentTenant} role={state.role} onInstall={(templateId) => {
      setState((previous) => ({ ...previous, organizations: previous.organizations.map((organization) => organization.id === state.tenantId && !organization.installedTemplates.includes(templateId) ? { ...organization, installedTemplates: [...organization.installedTemplates, templateId] } : organization) }));
      notify("模板包已加入本地演示企业");
    }} />
  ) : page === "settings" || page === "platform-settings" ? (
    <SettingsView role={state.role} />
  ) : page === "philosophy" || page === "sharing" || page === "amoeba" ? (
    <PhilosophyView page={page} onNavigate={navigate} />
  ) : page === "consultant-tasks" ? (
    <ServiceProgressView organizations={state.organizations} onEnter={enterTenant} />
  ) : BUSINESS_MODULES.some((module) => module.id === page) ? (
    <BusinessModuleView moduleId={page} issues={tenantIssues} onNavigate={navigate} />
  ) : (
    <ConsultantDashboard organizations={state.organizations} issues={state.issues} onEnter={enterTenant} onAdd={() => setNewOrgOpen(true)} />
  );

  return (
    <div className="app-frame">
      <div className="desktop-sidebar">
        <WorkspaceSidebar role={state.role} page={page} tenant={currentTenant} onNavigate={navigate} onSwitch={state.role === "consultant" ? () => enterTenant(currentTenant?.id ?? "ningbo") : returnToConsultant} />
      </div>
      <div className="workspace-stage">
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <Button variant="ghost" size="icon" className="mobile-menu" aria-label="打开导航" onClick={() => setMobileNavOpen(true)}><Menu size={18} /></Button>
            <div className="breadcrumb"><span>{state.role === "consultant" ? "平台管理" : currentTenant?.shortName}</span><ChevronRight size={14} /><strong>{pageInfo.title}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="demo-badge"><span />预览版</div>
            {state.role !== "consultant" && (
              <Select value={state.tenantId} onValueChange={(value) => value && setState((previous) => ({ ...previous, tenantId: value }))}>
            <SelectTrigger className="tenant-select"><Building2 size={15} /><SelectValue>{currentTenant?.shortName}</SelectValue></SelectTrigger>
                <SelectContent>{state.organizations.map((organization) => <SelectItem key={organization.id} value={organization.id}>{organization.shortName}</SelectItem>)}</SelectContent>
              </Select>
            )}
            <Select value={state.role} onValueChange={(value) => value && switchRole(value as DemoRole)}>
              <SelectTrigger className="role-select"><Avatar className="role-avatar"><AvatarFallback>{profile.initials}</AvatarFallback></Avatar><SelectValue>{ROLE_LABELS[state.role]}</SelectValue></SelectTrigger>
              <SelectContent>{ROLE_KEYS.map((role) => <SelectItem key={role} value={role}>{ROLE_LABELS[role]}</SelectItem>)}</SelectContent>
            </Select>
            <ThemeControl />
            <Button variant="ghost" size="icon" className="top-icon" aria-label="通知" onClick={() => notify("当前是演示环境，没有真实通知服务")}><Bell size={17} /><span className="notification-dot" /></Button>
            <Separator orientation="vertical" className="top-divider" />
            <Button variant="outline" size="sm" className="reset-button" aria-label="重置演示数据" title="重置演示数据" onClick={resetDemo}><RefreshCw size={14} /><span>重置演示</span></Button>
          </div>
        </header>

        <main className="content-scroll">
          {page !== "consultant" && <PageHeading title={pageInfo.title} description={pageInfo.description} actions={page === "nonconformities" ? <Button onClick={() => setNewIssueOpen(true)}><Plus size={16} />新建不符合项</Button> : page === "documents" ? <div className="search-control"><Search size={15} /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索文件、编号或条款" /></div> : undefined} />}
          {content}
        </main>
        <footer className="app-foot"><span>搜会策 SaaS 预览版</span><span>所有数据均为演示内容 · 不用于真实业务决策</span></footer>
      </div>
      <aside className="desktop-workbench">
        <RightWorkbench key={`${page}-${state.role}-${state.tenantId}`} page={page} role={state.role} tenant={currentTenant} state={state} onNavigate={navigate} />
      </aside>
      </div>

      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogContent className="mobile-nav-dialog translate-x-0 translate-y-0"><WorkspaceSidebar role={state.role} page={page} tenant={currentTenant} onNavigate={navigate} onSwitch={state.role === "consultant" ? () => enterTenant(currentTenant?.id ?? "ningbo") : returnToConsultant} onClose={() => setMobileNavOpen(false)} /></DialogContent>
      </Dialog>
      <NewIssueDialog open={newIssueOpen} onOpenChange={setNewIssueOpen} onCreate={addIssue} />
      <NewOrganizationDialog open={newOrgOpen} onOpenChange={setNewOrgOpen} onCreate={addOrganization} />
      {toast && <div className="toast-message" role="status"><CircleCheck size={16} />{toast}</div>}
    </div>
  );
}

function ConsultantDashboard({ organizations, issues, onEnter, onAdd }: { organizations: Organization[]; issues: CorrectiveIssue[]; onEnter: (id: string) => void; onAdd: () => void }) {
  const active = organizations.filter((organization) => organization.status === "服务中").length;
  const risk = organizations.filter((organization) => organization.status !== "待开通" && organization.score < 75).length;
  const openIssues = issues.filter((issue) => issue.status !== "closed").length;
  return (
    <div className="view-stack">
      <div className="consultant-welcome">
        <div>
          <Badge variant="outline" className="eyebrow-badge"><Sparkles size={13} />顾问工作区</Badge>
          <h2>把每一家企业的体系建设，<span>变成清晰的进度。</span></h2>
          <p>这里是平台顾问的管理入口。你可以查看客户企业、跟进服务事项，或进入企业工作区协助配置。</p>
        </div>
        <Button onClick={onAdd}><Plus size={16} />添加企业</Button>
      </div>
      <div className="stat-grid four">
        <StatCard label="客户企业" value={organizations.length} detail="覆盖服务中、试点和待启动企业" icon={Building2} />
        <StatCard label="服务中" value={active} detail="体系运行与持续改进" icon={BadgeCheck} accent="icon-green" />
        <StatCard label="需关注企业" value={risk} detail="健康分低于 75 的演示客户" icon={CircleAlert} accent="icon-amber" />
        <StatCard label="未关闭事项" value={openIssues} detail="跨企业不符合项演示数据" icon={ClipboardList} accent="icon-blue" />
      </div>

      <Panel title="客户企业" description="顾问可在授权企业之间切换；进入后会打开该企业的工作区。" action={<Button variant="outline" size="sm" onClick={onAdd}><Plus size={14} />新增企业</Button>}>
        <div className="enterprise-grid">
          {organizations.map((organization) => (
            <Card key={organization.id} className="enterprise-card">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="enterprise-logo">{organization.shortName.slice(0, 1)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="enterprise-name">{organization.shortName}</h3>
                      <StatusBadge tone={organization.status === "服务中" ? "success" : organization.status === "试点中" ? "blue" : "neutral"}>{organization.status}</StatusBadge>
                    </div>
                    <p className="enterprise-industry">{organization.industry} <span>·</span> {organization.location}</p>
                  </div>
                  <Button variant="ghost" size="icon" aria-label={`${organization.shortName}更多操作`} onClick={() => onEnter(organization.id)}><MoreHorizontal size={17} /></Button>
                </div>
                <div className="enterprise-metrics">
                  <div><span>体系健康分</span><strong className={organization.score ? metricClass(qualityTone(organization.score)) : ""}>{organization.score || "—"}</strong></div>
                  <div><span>部门</span><strong>{organization.departments}</strong></div>
                  <div><span>员工</span><strong>{organization.employees}</strong></div>
                  <div><span>未关闭问题</span><strong>{organization.openIssues}</strong></div>
                </div>
                <HealthHeatmap organization={organization} compact />
                <div className="enterprise-progress">
                  <div className="flex justify-between text-xs"><span>{organization.stage}</span><span>{organization.status === "待开通" ? "待启动" : `${organization.score}%`}</span></div>
                  <div className="progress-track"><span style={{ width: `${organization.score}%` }} /></div>
                </div>
                <Separator className="my-4" />
                <div className="flex items-center justify-between gap-3">
                  <div className="enterprise-owner"><Avatar><AvatarFallback>{organization.owner.slice(0, 1)}</AvatarFallback></Avatar><span>企业联系人 <b>{organization.owner}</b></span></div>
                  <Button size="sm" variant="outline" onClick={() => onEnter(organization.id)}>进入企业 <ArrowRight size={14} /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Panel>

      <div className="two-col-grid">
        <Panel title="本周服务事项" description="来自演示企业的顾问待跟进事项" action={<Button variant="ghost" size="sm">查看全部 <ArrowRight size={14} /></Button>}>
          <div className="task-list">
            {[
              { tenant: "宁波精工机械", title: "确认年度管理评审输入清单", date: "今天", tone: "warning" as const },
              { tenant: "苏州锐虎机电", title: "复核试点流程与岗位责任", date: "明天", tone: "blue" as const },
              { tenant: "宁波精工机械", title: "跟进供应商问题纠正措施", date: "11 月 29 日", tone: "danger" as const },
            ].map((task) => <div className="task-row" key={task.title}><span className={`task-indicator ${task.tone}`} /><div className="min-w-0 flex-1"><div className="task-name">{task.title}</div><div className="task-meta">{task.tenant}</div></div><span className="task-date">{task.date}</span></div>)}
          </div>
        </Panel>
        <Panel title="客户概况" description="服务组合 · 演示统计">
          <div className="client-summary">
            <div className="summary-ring"><div><strong className={metricClass(qualityTone(Math.round(organizations.reduce((sum, organization) => sum + organization.score, 0) / Math.max(organizations.length, 1))))}>{Math.round(organizations.reduce((sum, organization) => sum + organization.score, 0) / Math.max(organizations.length, 1))}</strong><span>平均健康分</span></div></div>
            <div className="summary-legend"><div><i className="dot dot-green" /><span>服务中</span><b>{active}</b></div><div><i className="dot dot-blue" /><span>试点中</span><b>{organizations.filter((o) => o.status === "试点中").length}</b></div><div><i className="dot dot-gray" /><span>待开通</span><b>{organizations.filter((o) => o.status === "待开通").length}</b></div></div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function EnterpriseDashboard({ tenant, role, issues, activity, onNavigate, onOpenIssue }: { tenant?: Organization; role: DemoRole; issues: CorrectiveIssue[]; activity: DemoState["activity"]; onNavigate: (page: string) => void; onOpenIssue: () => void }) {
  const visibleIssues = role === "employee"
    ? issues.filter((issue) => issue.owner === ROLE_PROFILES.employee.name)
    : role === "manager"
      ? issues.filter((issue) => issue.department === "生产部" || issue.approver === ROLE_PROFILES.manager.name)
      : issues;
  const openIssues = visibleIssues.filter((issue) => issue.status !== "closed");
  const visibleActivity = role === "employee"
    ? activity.filter((item) => item.actor === ROLE_PROFILES.employee.name)
    : role === "manager"
      ? activity.filter((item) => item.actor === ROLE_PROFILES.manager.name || item.text.includes("生產") || item.text.includes("生产"))
      : activity;
  const todoCount = role === "employee" ? 3 : role === "manager" ? 4 : 6;
  return (
    <div className="view-stack">
      <div className="welcome-banner">
        <div className="welcome-copy">
          <div className="welcome-kicker"><span className="welcome-dot" />{tenant?.stage ?? "体系运行"} <span className="welcome-separator">/</span> {new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(new Date())}</div>
          <h2>上午好，{ROLE_PROFILES[role].name}<span className="welcome-wave">。</span></h2>
          <p>{role === "employee" ? "今天有 3 项任务等待你完成，记得及时填写并提交记录。" : "体系运行状态平稳，以下是今天需要关注的工作。"}</p>
          <div className="welcome-actions"><Button onClick={onOpenIssue}><Plus size={15} />发起不符合项</Button><Button variant="outline" onClick={() => onNavigate("approvals")}>查看我的待办 <ArrowRight size={14} /></Button></div>
        </div>
        {role === "employee" ? <div className="employee-work-card"><div className="health-label"><ClipboardCheck size={14} />我的岗位任务</div><div className="employee-task-count">3 <span>项待处理</span></div><p>完成生产点检、首件记录与岗位学习。</p><Button variant="outline" size="sm" onClick={() => onNavigate("prod")}>查看我的任务 <ArrowRight size={13} /></Button></div> : <div className="health-card">
          <div className="health-label">体系健康分 <CircleHelp size={14} /></div>
          <div className={cn("health-number", metricClass(qualityTone(tenant?.score ?? 79)))}>{tenant?.score ?? 79}<span>/ 100</span></div>
          <div className="health-trend"><ArrowUpRight size={14} />较上月提升 3 分</div>
          <div className="health-bars"><i style={{ height: "48%" }} /><i style={{ height: "62%" }} /><i style={{ height: "54%" }} /><i style={{ height: "68%" }} /><i style={{ height: "64%" }} /><i style={{ height: "78%" }} /><i style={{ height: "70%" }} /><i style={{ height: "84%" }} /><i style={{ height: "74%" }} /><i style={{ height: "88%" }} /><i style={{ height: "82%" }} /><i className="health-bar-current" style={{ height: "94%" }} /></div>
          <div className="health-months"><span>12 个月趋势</span><span>演示数据</span></div>
          <div className="quality-legend"><span><i className="legend-good" />良好 ≥85</span><span><i className="legend-medium" />关注 70–84</span><span><i className="legend-bad" />风险 &lt;70</span></div>
        </div>}
      </div>

      {tenant && <Panel title="体系健康运行热力图" description="按日回看近 12 个月的体系健康状态；颜色对应健康分，格子深浅表示演示运行记录活跃度。">
        <HealthHeatmap organization={tenant} />
      </Panel>}

      <div className="stat-grid four">
        {role === "employee" ? <><StatCard label="我的待办" value={todoCount} detail="分配给本人的岗位任务" icon={ClipboardCheck} accent="icon-blue" /><StatCard label="待提交记录" value="2" detail="点检与首件检验" icon={FileText} accent="icon-amber" /><StatCard label="学习完成" value="1 / 3" detail="岗位必修课程" icon={BookOpen} accent="icon-green" /><StatCard label="本周已完成" value="8" detail="个人任务记录 · 演示" icon={CircleCheck} accent="icon-purple" /></> : role === "manager" ? <><StatCard label="本部门待办" value={todoCount} detail="生产任务、审批与整改" icon={ClipboardCheck} accent="icon-blue" /><StatCard label="本部门待整改" value={openIssues.length} detail="仅限生产部门相关事项" icon={CircleAlert} accent="icon-amber" tone={openIssues.length ? "bad" : "good"} /><StatCard label="本周归档记录" value="42" detail="生产过程 · 演示统计" icon={FileCheck2} accent="icon-green" /><StatCard label="生产部门健康度" value="86" detail="岗位与过程综合状态" icon={Gauge} accent="icon-purple" tone={qualityTone(86)} /></> : <><StatCard label="待我处理" value={todoCount} detail="审批、整改与日常任务" icon={ClipboardCheck} accent="icon-blue" /><StatCard label="逾期未闭环" value={openIssues.filter((issue) => issue.dueDate < "2026-11-27").length + 2} detail="需责任部门说明并重新排期" icon={Clock3} accent="icon-amber" tone="bad" /><StatCard label="本月归档记录" value="384" detail="表单记录 · 演示统计" icon={FileCheck2} accent="icon-green" /><StatCard label="证书换证倒计时" value={`${tenant?.certificateDays ?? 38} 天`} detail="建议按计划启动管理评审" icon={CalendarDays} accent="icon-purple" tone={countdownTone(tenant?.certificateDays ?? 38)} /></>}
      </div>

      <div className="two-col-grid dashboard-lower">
        <Panel title={role === "employee" ? "我的问题与任务" : role === "manager" ? "本部门待办" : "待办与风险"} description={role === "employee" ? "仅展示分配给当前演示员工的事项" : role === "manager" ? "生产部门相关事项 · 点击查看处理记录" : "按处理时限排序 · 点击事项查看整改闭环"} action={<Button variant="ghost" size="sm" onClick={() => onNavigate("nonconformities")}>查看全部 <ArrowRight size={14} /></Button>}>
          <div className="table-wrap">
            <Table>
              <TableHeader><TableRow><TableHead>事项</TableHead><TableHead>责任部门</TableHead><TableHead>截止时间</TableHead><TableHead>状态</TableHead></TableRow></TableHeader>
              <TableBody>
                {openIssues.slice(0, 4).map((issue) => <TableRow key={issue.id} className="clickable-row" onClick={onOpenIssue}><TableCell><div className="table-primary">{issue.title}</div><div className="table-secondary">{issue.id} · {issue.clause}</div></TableCell><TableCell>{issue.department}</TableCell><TableCell>{issue.dueDate.slice(5)}</TableCell><TableCell><IssueStatusBadge status={issue.status} /></TableCell></TableRow>)}
              </TableBody>
            </Table>
          </div>
        </Panel>
        <Panel title={role === "employee" ? "我的最近动态" : role === "manager" ? "生产部门动态" : "体系运行动态"} description={role === "employee" ? "本人提交、学习和完成的记录" : role === "manager" ? "本部门相关操作记录" : "最近的提交、审批与归档记录"}>
          <div className="activity-list">
            {visibleActivity.slice(0, 5).map((item) => <div className="activity-row" key={item.id}><span className="activity-node"><i /></span><div className="min-w-0 flex-1"><div className="activity-text">{item.text}</div><div className="activity-meta">{item.actor}</div></div><span className="activity-time">{item.at}</span></div>)}
            {visibleActivity.length === 0 && <EmptyState icon={Activity} title="还没有个人动态" description="完成任务后，这里会出现你的最新记录。" />}
          </div>
        </Panel>
      </div>

      {role === "employee" ? <Panel title="岗位学习与受控文件" description="建议先查看当前有效作业指导书，再完成岗位学习任务" action={<Button variant="ghost" size="sm" onClick={() => onNavigate("university")}>我的学习 <ArrowRight size={14} /></Button>}><div className="learning-work-list"><div><BookOpen size={16} /><span><b>质量方针与体系入门</b><small>必修课程 · 45 分钟</small></span><StatusBadge tone="success">已完成</StatusBadge></div><div><FileCheck2 size={16} /><span><b>冲压过程作业指导书</b><small>WI-PR-02 · 当前有效版本 B/1</small></span><Button variant="outline" size="sm" onClick={() => onNavigate("documents")}>查看文件</Button></div></div></Panel> : <Panel title={role === "manager" ? "生产部门运行情况" : "部门体系健康度"} description={role === "manager" ? "查看本部门的过程状态与待改进项" : "按部门查看条款覆盖、记录归档和待改进情况"} action={<Button variant="ghost" size="sm" onClick={() => onNavigate("organization")}>组织总览 <ArrowRight size={14} /></Button>}><div className="department-health-grid">{(role === "manager" ? DEPARTMENTS.filter((department) => department.name === "生产部") : DEPARTMENTS.slice(1, 7)).map((department) => <button className="department-health-card" key={department.name} onClick={() => onNavigate("organization")}><div className="flex items-center justify-between gap-2"><span className="department-color" style={{ background: department.color }} /><b>{department.name}</b><span className={cn("department-score", metricClass(qualityTone(department.score)))}>{department.score}</span></div><div className="department-health-track"><span style={{ width: `${department.score}%`, background: metricColor(qualityTone(department.score)) }} /></div><div className="department-health-meta"><span>{department.owner} · {department.people} 人</span><span>{department.clauses} 条款</span></div></button>)}</div></Panel>}
    </div>
  );
}

function IssueStatusBadge({ status }: { status: CorrectiveIssue["status"] }) {
  const tone = status === "closed" ? "success" : status === "measure_approval" || status === "verification" ? "warning" : status === "implementing" ? "blue" : "neutral";
  return <StatusBadge tone={tone}>{ISSUE_STATUS_LABELS[status]}</StatusBadge>;
}

function RightWorkbench({ page, role, tenant, state, onNavigate }: { page: string; role: DemoRole; tenant?: Organization; state: DemoState; onNavigate: (page: string) => void }) {
  const [tab, setTab] = useState(0);
  const moduleInfo = BUSINESS_MODULES.find((module) => module.id === page);
  const allTenantIssues = state.issues.filter((issue) => issue.tenantId === state.tenantId);
  const issues = role === "employee"
    ? allTenantIssues.filter((issue) => issue.owner === ROLE_PROFILES.employee.name)
    : role === "manager"
      ? allTenantIssues.filter((issue) => issue.department === "生产部" || issue.approver === ROLE_PROFILES.manager.name)
      : allTenantIssues;
  const openIssues = issues.filter((issue) => issue.status !== "closed");
  const profile = ROLE_PROFILES[role];
  const activity = state.activity.filter((item) => item.tenantId === state.tenantId);

  const tabs = page === "consultant"
    ? ["客户摘要", "风险事项", "服务提醒"]
    : page === "organization"
      ? ["架构总览", "部门职责", "关键记录", "运行日志"]
      : moduleInfo
        ? ["版块总览", "岗位职责", "必留记录", "运行日志", "条款映射"]
        : page === "nonconformities"
          ? ["整改步骤", "处理记录", "相关证据"]
          : page === "documents"
            ? ["版本记录", "条款映射", "签收提醒"]
            : page === "approvals"
              ? ["待我审批", "流程规则", "已处理"]
              : role === "employee"
                ? ["我的待办", "岗位提醒", "运行动态"]
                : ["今日待办", "体系提醒", "运行动态"];

  const heading = page === "consultant"
    ? "客户概览"
    : moduleInfo
      ? moduleInfo.name
      : page === "dashboard"
        ? role === "employee" ? "我的工作台" : "今日概要"
        : page === "organization" ? "体系总览"
          : page === "nonconformities" ? "整改闭环"
            : page === "documents" ? "文件概览"
              : page === "approvals" ? "审批工作台"
                : PAGE_META[page]?.title ?? "工作台";
  const eyebrow = page === "consultant" ? "顾问工作台" : tenant?.shortName ?? "平台预览";
  const subline = page === "consultant"
    ? "企业服务状态与顾问待办"
    : moduleInfo
      ? `${moduleInfo.clauses.join(" · ")} · 条款映射与运行记录`
      : page === "dashboard"
        ? `${profile.name} · ${profile.title}`
        : PAGE_META[page]?.description ?? `${profile.name} · ${profile.title}`;

  const metrics: [string, string][] = page === "consultant"
    ? [["企业", String(state.organizations.length)], ["服务中", String(state.organizations.filter((org) => org.status === "服务中").length)], ["风险", String(state.organizations.filter((org) => org.status !== "待开通" && org.score < 75).length)], ["待办", "7"]]
    : moduleInfo
      ? [["程序", "2"], ["三级文件", "4"], ["表单", String(moduleInfo.forms)], ["待办", String(moduleInfo.pending)]]
      : page === "organization"
        ? [["部门", String(tenant?.departments ?? 8)], ["岗位", "41"], ["员工", String(tenant?.employees ?? 126)], ["覆盖率", "96%"]]
        : page === "documents"
          ? [["受控文件", "248"], ["待审批", "6"], ["待签收", "12"], ["覆盖率", "96%"]]
          : page === "approvals"
            ? [["待我审批", String(DEMO_APPROVALS.filter((item) => !state.approvalState[item.id]).length)], ["今日到期", "2"], ["本周已批", "14"], ["平均时长", "3.2h"]]
            : page === "nonconformities"
              ? [["未关闭", String(openIssues.length)], ["待审批", String(openIssues.filter((issue) => issue.status === "measure_approval").length)], ["待验证", String(openIssues.filter((issue) => issue.status === "verification").length)], ["已关闭", String(issues.filter((issue) => issue.status === "closed").length + 8)]]
              : role === "manager" && page === "dashboard"
                ? [["本部门待办", "4"], ["本部门问题", String(openIssues.length)], ["部门健康分", "86"], ["本周记录", "42"]]
              : role === "employee"
                ? [["我的任务", "3"], ["待提交", "2"], ["学习", `${state.completedCourses.length}/4`], ["本周完成", "8"]]
                : [["待审批", String(role === "manager" ? 4 : 6)], ["逾期", String(openIssues.filter((issue) => issue.dueDate < "2026-11-27").length + 2)], ["本月记录", "384"], ["换证倒计时", `${tenant?.certificateDays ?? 38}d`]];

  const headerScore = role === "employee" ? undefined : role === "manager" && page === "dashboard" ? 86 : moduleInfo?.score ?? tenant?.score ?? (page === "consultant" ? 84 : 79);
  const rightMetricTone = (label: string, value: string): MetricTone | undefined => {
    if (label.includes("健康") || label.includes("覆盖率")) return qualityTone(Number.parseFloat(value) || 0);
    if (label.includes("换证倒计时")) return countdownTone(Number.parseInt(value, 10) || 0);
    if (label.includes("逾期") || label === "风险") return Number.parseInt(value, 10) > 0 ? "bad" : "good";
    return undefined;
  };
  const stepCount = role === "employee" ? 75 : page === "nonconformities" && openIssues[0]
    ? Math.round(((["reported", "analysis", "measure_approval", "implementing", "verification", "closed"] as const).indexOf(openIssues[0].status) / 5) * 100)
    : moduleInfo ? moduleInfo.score : tenant?.score ?? 84;

  return (
    <div className="workbench-panel">
      <div className="workbench-head">
        <div className="workbench-crumb">{eyebrow}</div>
        <div className="workbench-title-row"><div><h2>{heading}</h2><p>{subline}</p></div><div className="workbench-score"><b className={headerScore === undefined ? "" : metricClass(qualityTone(headerScore))}>{headerScore ?? "员工"}</b><span>{role === "employee" ? "岗位角色" : page === "consultant" ? "服务健康" : moduleInfo || role === "manager" ? "健康分" : "体系健康分"}</span></div></div>
        <div className="workbench-metrics">{metrics.map(([label, value]) => { const tone = rightMetricTone(label, value); return <div key={label}><b className={tone ? metricClass(tone) : undefined}>{value}</b><span>{label}</span></div>; })}</div>
      </div>
      <div className="workbench-tabs" role="tablist" aria-label="侧边工作台内容">{tabs.map((label, index) => <button role="tab" aria-selected={tab === index} className={cn(tab === index && "workbench-tab-active")} key={label} onClick={() => setTab(index)}>{label}</button>)}</div>
      <div className="workbench-scroll">
        {page === "consultant" ? <ConsultantWorkbenchBody tab={tab} organizations={state.organizations} issues={state.issues} onNavigate={onNavigate} />
          : page === "organization" ? <OrganizationWorkbenchBody tab={tab} onNavigate={onNavigate} />
            : moduleInfo ? <ModuleWorkbenchBody tab={tab} module={moduleInfo} issues={issues} onNavigate={onNavigate} />
              : page === "nonconformities" ? <IssueWorkbenchBody tab={tab} issues={issues} onNavigate={onNavigate} />
                : page === "documents" ? <DocumentsWorkbenchBody tab={tab} onNavigate={onNavigate} />
                  : page === "approvals" ? <ApprovalsWorkbenchBody tab={tab} state={state} onNavigate={onNavigate} />
                    : <DashboardWorkbenchBody tab={tab} role={role} issues={issues} activity={activity} onNavigate={onNavigate} />}
      </div>
      <div className="workbench-foot"><div className="workbench-footline"><span>{role === "employee" ? "个人任务进度" : page === "nonconformities" ? "流程完成度" : page === "consultant" ? "服务进度概览" : "体系运行健康度"}</span><b>{stepCount}%</b></div><div className="workbench-progress"><span style={{ width: `${stepCount}%` }} /></div><div className="workbench-footnote"><span>本地演示数据</span><span>更新时间：今天</span></div></div>
    </div>
  );
}

function WorkbenchRow({ title, meta, status, onClick }: { title: string; meta: string; status?: string; onClick?: () => void }) {
  return <button className="workbench-row" onClick={onClick}><span className="workbench-row-dot" /><span className="workbench-row-copy"><b>{title}</b><small>{meta}</small></span>{status && <StatusBadge tone={status.includes("完成") || status.includes("通过") ? "success" : status.includes("逾期") ? "danger" : "neutral"}>{status}</StatusBadge>}<ChevronRight size={13} /></button>;
}

function DashboardWorkbenchBody({ tab, role, issues, activity, onNavigate }: { tab: number; role: DemoRole; issues: CorrectiveIssue[]; activity: DemoState["activity"]; onNavigate: (page: string) => void }) {
  const openIssues = issues.filter((issue) => issue.status !== "closed");
  if (tab === 1) return <><div className="workbench-section-label">需要关注</div><div className="workbench-time-legend"><span>剩余时间</span><b className="metric-good">&gt;30 天 · 充足</b><b className="metric-medium">8–30 天 · 临近</b><b className="metric-bad">≤7 天 · 紧急</b></div><WorkbenchRow title="纠正措施须记录原因与验证结果" meta="ISO 9001 · 10.2 · 不符合项整改" onClick={() => onNavigate("nonconformities")} /><WorkbenchRow title="文件换版后检查关联岗位培训" meta="受控文件 · 7.5.3 · 企业大学" onClick={() => onNavigate("documents")} /><WorkbenchRow title="下次换证审核前完成管理评审" meta="证书周期 · 9.3 · 体系文控" onClick={() => onNavigate("sys")} /><div className="workbench-note"><CircleHelp size={14} /><span><b>说明</b>质量评分越高代表运行越好；剩余时间越短，风险越高。</span></div></>;
  if (tab === 2) return <><div className="workbench-section-label">最近动态</div>{activity.slice(0, 8).map((item) => <div className="workbench-log" key={item.id}><span className="workbench-log-mark" /><div><b>{item.text}</b><small>{item.actor} · {item.at}</small></div></div>)}{activity.length === 0 && <WorkbenchEmpty title="还没有动态" detail="完成任务后会出现在这里。" />}</>;
  return <><div className="workbench-section-heading"><span>{role === "employee" ? "分配给我的事项" : role === "manager" ? "本部门待办" : "优先处理"}</span><button onClick={() => onNavigate("nonconformities")}>全部 <ArrowRight size={12} /></button></div>{openIssues.slice(0, 6).map((issue) => <WorkbenchRow key={issue.id} title={issue.title} meta={`${issue.id} · ${issue.department} · 截止 ${issue.dueDate.slice(5)}`} status={ISSUE_STATUS_LABELS[issue.status]} onClick={() => onNavigate("nonconformities")} />)}{role !== "employee" && DEMO_APPROVALS.slice(0, 2).map((approval) => <WorkbenchRow key={approval.id} title={approval.title} meta={`${approval.kind} · ${approval.submitter} 提交`} status="待审批" onClick={() => onNavigate("approvals")} />)}{openIssues.length === 0 && <WorkbenchEmpty title="当前没有待办" detail="新任务会显示在这个工作台。" />}</>;
}

function ConsultantWorkbenchBody({ tab, organizations, issues, onNavigate }: { tab: number; organizations: Organization[]; issues: CorrectiveIssue[]; onNavigate: (page: string) => void }) {
  if (tab === 1) return <><div className="workbench-section-label">风险与待跟进</div>{organizations.filter((org) => org.status !== "待开通" && org.score < 75).map((org) => <WorkbenchRow key={org.id} title={`${org.shortName} · 体系健康分 ${org.score}`} meta={`${org.openIssues} 项问题待跟进 · ${org.stage}`} status="需关注" />)}{issues.filter((issue) => issue.status !== "closed").slice(0, 5).map((issue) => <WorkbenchRow key={issue.id} title={issue.title} meta={`${issue.id} · ${issue.department}`} status={ISSUE_STATUS_LABELS[issue.status]} onClick={() => onNavigate("nonconformities")} />)}</>;
  if (tab === 2) return <><div className="workbench-section-label">顾问服务提醒</div>{[["年度管理评审输入清单待确认", "宁波精工机械 · 今天"], ["试点流程与岗位职责待复核", "苏州锐虎机电 · 明天"], ["新客户首次访谈待安排", "杭州星澜新材 · 待排期"]].map((item) => <WorkbenchRow key={item[0]} title={item[0]} meta={item[1]} status="待处理" onClick={() => onNavigate("consultant-tasks")} />)}</>;
  return <><div className="workbench-section-label">企业服务状态</div>{organizations.map((org) => <WorkbenchRow key={org.id} title={org.shortName} meta={`${org.industry} · ${org.stage}`} status={org.status} />)}<div className="workbench-note"><Building2 size={14} /><span>从客户列表打开企业后，可协助配置其体系并查看运行进展。</span></div></>;
}

function OrganizationWorkbenchBody({ tab, onNavigate }: { tab: number; onNavigate: (page: string) => void }) {
  if (tab === 1) return <><div className="workbench-section-label">管理职责链</div>{DEPARTMENTS.map((department) => <WorkbenchRow key={department.name} title={department.name} meta={`${department.owner} · ${department.title} · ${department.clauses} 项职责`} status={`${department.score} 分`} onClick={() => onNavigate(department.name === "生产部" ? "prod" : department.name === "品质部" ? "qc" : "organization")} />)}</>;
  if (tab === 2) return <><div className="workbench-section-label">审核重点记录</div>{DEMO_DOCUMENTS.slice(0, 6).map((document) => <WorkbenchRow key={document.code} title={document.title} meta={`${document.code} · ${document.clause}`} status={document.status} onClick={() => onNavigate("documents")} />)}</>;
  if (tab === 3) return <><div className="workbench-section-label">最近组织与体系动态</div>{DEPARTMENTS.slice(1, 6).map((department) => <WorkbenchRow key={department.name} title={`${department.name}职责已确认`} meta={`${department.owner} · 关联 ${department.clauses} 项条款 · 本周`} status="已更新" />)}</>;
  return <><div className="workbench-section-label">组织结构</div><div className="workbench-org-root"><b>宁波精工机械</b><span>最高管理层 · 周建国</span></div>{DEPARTMENTS.slice(1).map((department) => <div className="workbench-department" key={department.name}><i style={{ background: "#71717a" }} /><div><b>{department.name}</b><small>{department.owner} · {department.title}</small></div><span>{department.people} 人</span></div>)}<div className="workbench-note"><Network size={14} /><span>组织单位不是权限本身；角色和部门范围需要在正式版本中进一步配置。</span></div></>;
}

function ModuleWorkbenchBody({ tab, module, issues, onNavigate }: { tab: number; module: (typeof BUSINESS_MODULES)[number]; issues: CorrectiveIssue[]; onNavigate: (page: string) => void }) {
  const related = issues.filter((issue) => issue.department.includes(module.short) || issue.clause.includes(module.clauses[0].slice(0, 1)));
  if (tab === 1) return <><div className="workbench-section-label">关键岗位责任</div>{[[module.owner, "版块负责人 · 过程绩效与资源"], ["责任岗位", "按频次完成表单与记录"], ["审批人", "检查必填字段、附件和条款关联"], ["管理者代表", "跨部门协调与体系风险升级"]].map((item) => <WorkbenchRow key={item[0]} title={item[0]} meta={item[1]} status="岗位职责" />)}<div className="workbench-note"><UsersRound size={14} /><span>岗位与审批人是演示配置，尚未绑定真实用户账号。</span></div></>;
  if (tab === 2) return <><div className="workbench-section-label">本版块必留记录</div>{[module.example, "过程绩效月报", "文件评审与变更记录", "异常问题纠正措施"].map((record, index) => <WorkbenchRow key={record} title={record} meta={`QR-${module.id.toUpperCase()}-${String(index + 1).padStart(2, "0")} · ${index === 1 ? "每月" : "按事件"} · 保存期限待确认`} status="记录样例" onClick={() => onNavigate("documents")} />)}</>;
  if (tab === 3) return <><div className="workbench-section-label">近期运行事件</div>{related.map((issue) => <WorkbenchRow key={issue.id} title={issue.title} meta={`${issue.id} · ${issue.owner} · ${issue.dueDate}`} status={ISSUE_STATUS_LABELS[issue.status]} onClick={() => onNavigate("nonconformities")} />)}{DEMO_APPROVALS.slice(0, 3).map((approval) => <WorkbenchRow key={approval.id} title={approval.title} meta={`${approval.id} · ${approval.department}`} status={approval.status} onClick={() => onNavigate("approvals")} />)}</>;
  if (tab === 4) return <><div className="workbench-section-label">过程依据链</div>{[["适用条款", module.clauses.join(" · ")], ["程序文件", `QP-${module.id.toUpperCase()} · ${module.name}控制程序`], ["岗位文件", `WI-${module.id.toUpperCase()} · 作业指导书`], ["输出证据", module.example]].map((item) => <div className="workbench-kv" key={item[0]}><span>{item[0]}</span><b>{item[1]}</b></div>)}<div className="workbench-note"><FileCheck2 size={14} /><span>条款适用性和标准文本来源须由客户审核确认。</span></div></>;
  return <><div className="workbench-section-label">版块运行情况</div><div className="workbench-highlight"><div><span>健康分</span><b>{module.score}</b></div><div><span>待处理表单</span><b>{module.pending}</b></div><div><span>关联条款</span><b>{module.clauses.length}</b></div></div><div className="workbench-section-label mt-4">优先事项</div><WorkbenchRow title={module.example} meta={`${module.owner} · 今天到期`} status="待处理" onClick={() => onNavigate("approvals")} />{related.slice(0, 3).map((issue) => <WorkbenchRow key={issue.id} title={issue.title} meta={`${issue.id} · ${issue.department}`} status={ISSUE_STATUS_LABELS[issue.status]} onClick={() => onNavigate("nonconformities")} />)}<div className="workbench-note"><CircleHelp size={14} /><span>{module.description}。表单字段与流程以客户确认的样表为准。</span></div></>;
}

function IssueWorkbenchBody({ tab, issues, onNavigate }: { tab: number; issues: CorrectiveIssue[]; onNavigate: (page: string) => void }) {
  const issue = issues.find((entry) => entry.status !== "closed") ?? issues[0];
  if (tab === 1) return <><div className="workbench-section-label">处理与审批日志</div>{issue?.logs.map((log) => <div className="workbench-log" key={log.id}><span className="workbench-log-mark" /><div><b>{log.action}</b><small>{log.actor} · {log.at} · {log.note}</small></div></div>)}{!issue && <WorkbenchEmpty title="没有处理记录" detail="新建问题后会在这里显示流程节点。" />}</>;
  if (tab === 2) return <><div className="workbench-section-label">整改证据清单</div>{[["现场问题描述", "已记录"], ["原因分析与 5Why", issue?.rootCause ? "已记录" : "待补充"], ["纠正措施与责任人", issue?.correctiveAction ? "已记录" : "待补充"], ["效果验证数据", issue?.verification ? "已记录" : "待验证"]].map((item) => <WorkbenchRow key={item[0]} title={item[0]} meta="关联 10.2 · 记录和附件作为审核证据" status={item[1]} />)}<div className="workbench-note"><FileCheck2 size={14} /><span>正式系统需要记录附件版本、上传人和时间戳。</span></div></>;
  if (!issue) return <WorkbenchEmpty title="当前没有问题记录" detail="开立一条演示不符合项后，可在这里查看完整整改步骤。" />;
  const steps = [["问题提交", "reported"], ["原因分析", "analysis"], ["措施审批", "measure_approval"], ["整改执行", "implementing"], ["效果验证", "verification"], ["关闭归档", "closed"]] as const;
  const currentIndex = steps.findIndex((step) => step[1] === issue.status);
  return <><div className="workbench-section-label">当前事项</div><div className="workbench-focus"><div className="workbench-focus-code">{issue.id} <IssueStatusBadge status={issue.status} /></div><b>{issue.title}</b><small>{issue.department} · 责任人 {issue.owner} · 截止 {issue.dueDate}</small></div><div className="workbench-section-label mt-4">流程节点</div>{steps.map(([label, status], index) => <div className={cn("workbench-flow-row", index <= currentIndex && "workbench-flow-complete")} key={status}><span>{index < currentIndex ? <Check size={11} /> : index + 1}</span><b>{label}</b><small>{index === currentIndex ? "当前步骤" : index < currentIndex ? "已完成" : "待处理"}</small></div>)}<Button className="w-full mt-3" variant="outline" size="sm" onClick={() => onNavigate("nonconformities")}>打开整改详情 <ArrowRight size={13} /></Button></>;
}

function DocumentsWorkbenchBody({ tab, onNavigate }: { tab: number; onNavigate: (page: string) => void }) {
  if (tab === 1) return <><div className="workbench-section-label">条款证据映射</div>{["7.5 成文信息", "8.4 外部提供的过程", "8.7 不合格输出", "10.2 纠正措施"].map((item) => <WorkbenchRow key={item} title={item} meta="文件 · 表单记录 · 运行日志" status="已映射" onClick={() => onNavigate("nonconformities")} />)}</>;
  if (tab === 2) return <><div className="workbench-section-label">需要签收或学习</div>{DEMO_DOCUMENTS.slice(0, 4).map((document) => <WorkbenchRow key={document.code} title={document.title} meta={`${document.code} · 版本 ${document.version}`} status={document.status === "已发布" ? "待签收" : document.status} />)}</>;
  return <><div className="workbench-section-label">近期版本变化</div>{DEMO_DOCUMENTS.slice(0, 6).map((document, index) => <WorkbenchRow key={document.code} title={document.title} meta={`${document.code} · ${document.date} · ${document.owner}`} status={index === 1 ? "评审中" : `版本 ${document.version}`} />)}<div className="workbench-note"><Files size={14} /><span>历史版本继续引用旧版；正式版需实现受控下载与版本权限。</span></div></>;
}

function ApprovalsWorkbenchBody({ tab, state, onNavigate }: { tab: number; state: DemoState; onNavigate: (page: string) => void }) {
  if (tab === 1) return <><div className="workbench-section-label">审批规则示例</div>{[["文件类", "评审 → 批准 → 发布 → 培训签收"], ["计划类", "部门提交 → 负责人批准 → 执行归档"], ["整改类", "原因分析 → 措施审批 → 效果验证"], ["工程变更", "影响评估 → 会签 → 首件确认"]].map((item) => <div className="workbench-kv" key={item[0]}><span>{item[0]}</span><b>{item[1]}</b></div>)}<div className="workbench-note"><Workflow size={14} /><span>流程规则当前为样例，不含复杂会签和自动升级配置。</span></div></>;
  const rows = DEMO_APPROVALS.filter((item) => tab === 2 ? Boolean(state.approvalState[item.id]) : !state.approvalState[item.id]);
  return <><div className="workbench-section-label">{tab === 2 ? "最近处理" : "优先审批"}</div>{rows.map((item) => <WorkbenchRow key={item.id} title={item.title} meta={`${item.kind} · ${item.submitter} · ${item.due}`} status={state.approvalState[item.id] ?? item.status} onClick={() => onNavigate(item.kind === "整改措施" ? "nonconformities" : "approvals")} />)}{rows.length === 0 && <WorkbenchEmpty title="没有待审批事项" detail="新的审批申请会出现在这里。" />}</>;
}

function WorkbenchEmpty({ title, detail }: { title: string; detail: string }) {
  return <div className="workbench-empty"><span><CircleCheck size={16} /></span><b>{title}</b><small>{detail}</small></div>;
}

function OrganizationView({ tenant, role, onNotify }: { tenant?: Organization; role: DemoRole; onNotify: (message: string) => void }) {
  const leadership = DEPARTMENTS.slice(0, 3);
  return (
    <div className="view-stack">
      <div className="org-overview-banner">
        <div className="org-topline"><div className="org-company-mark">{tenant?.shortName.slice(0, 1) ?? "企"}</div><div><h2>{tenant?.name ?? "企业名称"}</h2><p>{tenant?.industry} <span>·</span> {tenant?.location}</p></div><StatusBadge tone="success">运行中</StatusBadge></div>
        <div className="org-summary-stats"><div><span>部门</span><b>{tenant?.departments ?? 8}</b></div><div><span>岗位</span><b>41</b></div><div><span>员工</span><b>{tenant?.employees ?? 126}</b></div><div><span>条款覆盖</span><b className={metricClass(qualityTone(96))}>96%</b></div><div><span>体系健康分</span><b className={metricClass(qualityTone(tenant?.score ?? 79))}>{tenant?.score ?? 79}</b></div></div>
      </div>
      <Panel title="组织与管理职责" description="组织单元与质量管理体系职责的演示视图" action={<Button variant="outline" size="sm" disabled={role === "employee"} onClick={() => onNotify("组织编辑仅在正式系统中开放") }><Settings2 size={14} />组织设置</Button>}>
        <div className="org-leadership-row">
          {leadership.map((department) => <div className="org-leadership-card" key={department.name}><div className="org-level">{department.name === "总经理室" ? "最高管理层" : department.name === "体系管理办" ? "体系管理" : "业务部门"}</div><div className="org-person"><Avatar><AvatarFallback>{department.owner.slice(0, 1)}</AvatarFallback></Avatar><div><b>{department.owner}</b><span>{department.title}</span></div></div><div className="org-leadership-foot"><span>{department.clauses} 项条款职责</span><span>{department.people} 人</span></div></div>)}
        </div>
        <div className="org-connector"><span /><span /><span /></div>
        <div className="department-grid">
          {DEPARTMENTS.slice(3).map((department) => <Card className="department-card" key={department.name}><CardContent className="p-4"><div className="flex items-start justify-between"><div className="department-icon" style={{ color: department.color, backgroundColor: `${department.color}14` }}><UsersRound size={17} /></div><span className={cn("department-score", metricClass(qualityTone(department.score)))}>{department.score}</span></div><h3>{department.name}</h3><p>{department.owner} · {department.title}</p><Separator className="my-3" /><div className="department-card-foot"><span>{department.people} 名成员</span><span>{department.clauses} 项职责</span></div><div className="department-health-track mt-3"><span style={{ width: `${department.score}%`, background: metricColor(qualityTone(department.score)) }} /></div></CardContent></Card>)}
        </div>
      </Panel>
      <Panel title="部门职责与 ISO 条款" description="组织职责与体系要求关联的样例">
        <div className="responsibility-table"><div className="responsibility-head"><span>部门</span><span>负责人</span><span>主要职责</span><span>关联条款</span></div>{DEPARTMENTS.map((department, index) => <div className="responsibility-row" key={department.name}><span className="responsibility-dept"><i style={{ background: department.color }} />{department.name}</span><span>{department.owner}</span><span>{["经营方针与资源保障", "体系策划、内审与改进", "能力培训与岗位资格", "设计开发与技术变更", "供应商与采购控制", "生产过程与交付", "检验、不合格与纠正", "设备点检与计量校准"][index]}</span><span className="clause-pills">{["4.4", "5.3", "7.2"].slice(index % 3, index % 3 + 2).map((clause) => <Badge variant="secondary" key={`${department.name}-${clause}`}>{clause}</Badge>)}</span></div>)}</div>
      </Panel>
    </div>
  );
}

function BusinessModuleView({ moduleId, issues, onNavigate }: { moduleId: string; issues: CorrectiveIssue[]; onNavigate: (page: string) => void }) {
  const moduleInfo = BUSINESS_MODULES.find((entry) => entry.id === moduleId) ?? BUSINESS_MODULES[0];
  const moduleIssues = issues.filter((issue) => issue.department.includes(moduleInfo.short) || issue.clause.includes(moduleInfo.clauses[0].slice(0, 1))).slice(0, 3);
  const sampleRows = [
    ["QR-04-02", "供应商准入评价", "陈刚", "李敏", "今天 15:00", "待审批"],
    ["QR-04-04", "年度供方审核计划", "陈刚", "王强", "11 月 29 日", "执行中"],
    ["QR-04-06", "来料检验记录", "林芳", "李敏", "每批次", "已归档"],
    ["QR-04-07", "供应商纠正措施报告", "林芳", "李敏", "11 月 30 日", "待整改"],
  ];
  return (
    <div className="view-stack">
      <div className="module-banner">
        <div className="module-icon">{MODULE_ICON_NODES[moduleInfo.id]}</div><div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h2>{moduleInfo.name}</h2><StatusBadge tone="blue">业务版块</StatusBadge></div><p>{moduleInfo.description}</p></div><div className="module-health"><span>健康度</span><b className={metricClass(qualityTone(moduleInfo.score))}>{moduleInfo.score}</b><div className="department-health-track"><span style={{ width: `${moduleInfo.score}%`, background: metricColor(qualityTone(moduleInfo.score)) }} /></div></div>
      </div>
      <div className="stat-grid four"><StatCard label="表单类型" value={moduleInfo.forms} detail="当前版块配置" icon={FileText} /><StatCard label="待处理任务" value={moduleInfo.pending} detail="待提交与待审批" icon={ClipboardList} accent="icon-blue" /><StatCard label="责任岗位" value={moduleInfo.owner} detail="版块主要负责人" icon={UsersRound} accent="icon-purple" /><StatCard label="关联条款" value={moduleInfo.clauses.length} detail={moduleInfo.clauses.join(" · ")} icon={FileCheck2} accent="icon-green" /></div>
      <div className="two-col-grid">
        <Panel title="本版块待办" description="演示任务按责任人与时限展示" action={<Button variant="ghost" size="sm" onClick={() => onNavigate("approvals")}>审批中心 <ArrowRight size={14} /></Button>}>
          <div className="task-list">{[
            { title: `${moduleInfo.example}`, meta: `${moduleInfo.owner} · 责任人`, date: "今天到期", tone: "warning" },
            { title: "本月过程绩效数据汇总", meta: `${moduleInfo.short} · 月度记录`, date: "明天到期", tone: "blue" },
            { title: "关联文件年度评审", meta: "体系管理办 · 计划任务", date: "11 月 30 日", tone: "neutral" },
          ].map((item) => <div className="task-row" key={item.title}><span className={`task-indicator ${item.tone}`} /><div className="min-w-0 flex-1"><div className="task-name">{item.title}</div><div className="task-meta">{item.meta}</div></div><span className="task-date">{item.date}</span></div>)}</div>
        </Panel>
        <Panel title="相关不符合项" description="与本版块相关的风险与纠正措施" action={<Button variant="ghost" size="sm" onClick={() => onNavigate("nonconformities")}>全部问题 <ArrowRight size={14} /></Button>}>
          {moduleIssues.length ? <div className="issue-mini-list">{moduleIssues.map((issue) => <button key={issue.id} className="issue-mini-row" onClick={() => onNavigate("nonconformities")}><CircleAlert size={16} /><span className="min-w-0 flex-1"><b>{issue.title}</b><small>{issue.id} · {issue.department}</small></span><IssueStatusBadge status={issue.status} /></button>)}</div> : <EmptyState icon={CircleCheck} title="暂无关联整改" description="新的问题记录会显示在此处。" />}
        </Panel>
      </div>
      <Panel title="运行记录台账" description="流程、责任人与归档状态 · 表格内容为演示样例" action={<Button variant="outline" size="sm"><ArrowDownToLine size={14} />导出样例</Button>}>
        <div className="table-wrap"><Table><TableHeader><TableRow><TableHead>表单编号</TableHead><TableHead>表单名称</TableHead><TableHead>责任人</TableHead><TableHead>审批人</TableHead><TableHead>时限</TableHead><TableHead>状态</TableHead><TableHead>依据条款</TableHead></TableRow></TableHeader><TableBody>{sampleRows.map((row, index) => <TableRow key={row[0]}><TableCell className="table-code">{row[0]}</TableCell><TableCell className="table-primary">{row[1]}</TableCell><TableCell>{row[2]}</TableCell><TableCell>{row[3]}</TableCell><TableCell>{row[4]}</TableCell><TableCell><StatusBadge tone={index === 0 ? "warning" : index === 2 ? "success" : "blue"}>{row[5]}</StatusBadge></TableCell><TableCell><span className="clause-text">{moduleInfo.clauses[index % moduleInfo.clauses.length]}</span></TableCell></TableRow>)}</TableBody></Table></div>
      </Panel>
      <Panel title="过程与条款依据" description="从业务表单回溯到程序文件和 ISO 条款">
        <div className="evidence-chain"><div><span>体系程序文件</span><b>QP-04 采购控制程序</b><small>当前版本 A/4 · 已发布</small></div><ArrowRight size={18} /><div><span>三级作业文件</span><b>WI-PU-02 供应商评价规范</b><small>评审于 2026-10-15</small></div><ArrowRight size={18} /><div><span>表单与记录</span><b>{moduleInfo.example}</b><small>归档记录可追溯</small></div><ArrowRight size={18} /><div className="evidence-last"><span>ISO 条款</span><div>{moduleInfo.clauses.map((clause) => <Badge variant="secondary" key={clause}>{clause}</Badge>)}</div><small>适用性与映射需由企业确认</small></div></div>
      </Panel>
    </div>
  );
}

function NonconformityView({ issues, role, onAdd, onAction }: { issues: CorrectiveIssue[]; role: DemoRole; onAdd: () => void; onAction: (issueId: string, action: IssueAction, note: string, rootCause?: string, correctiveAction?: string) => void }) {
  const visibleIssues = role === "employee"
    ? issues.filter((issue) => issue.owner === ROLE_PROFILES.employee.name)
    : role === "manager"
      ? issues.filter((issue) => issue.department === "生产部" || issue.approver === ROLE_PROFILES.manager.name)
      : issues;
  const [selectedId, setSelectedId] = useState(visibleIssues[0]?.id ?? "");
  const selected = visibleIssues.find((issue) => issue.id === selectedId) ?? visibleIssues[0];
  const open = visibleIssues.filter((issue) => issue.status !== "closed").length;
  return (
    <div className="view-stack">
      <div className="stat-grid four compact-stats"><StatCard label="未关闭" value={open} detail="需持续跟进的事项" icon={CircleAlert} accent="icon-amber" tone={open ? "bad" : "good"} /><StatCard label="待措施审批" value={visibleIssues.filter((issue) => issue.status === "measure_approval").length} detail="等待责任管理者处理" icon={ClipboardCheck} accent="icon-blue" /><StatCard label="待效果验证" value={visibleIssues.filter((issue) => issue.status === "verification").length} detail="措施已执行，等待取证" icon={BadgeCheck} accent="icon-purple" /><StatCard label="本月已关闭" value={visibleIssues.filter((issue) => issue.status === "closed").length + (role === "employee" ? 0 : 8)} detail="演示统计 · 可重置" icon={CircleCheck} accent="icon-green" /></div>
      <div className="ncr-layout">
        <Panel title="问题清单" description={`${visibleIssues.length} 条当前角色可见记录 · 点击查看处理过程`} className="ncr-list-panel" action={<Button variant="ghost" size="icon-sm" aria-label="新建不符合项" onClick={onAdd}><Plus size={16} /></Button>}>
          {visibleIssues.length ? <div className="ncr-list">{visibleIssues.map((issue) => <button key={issue.id} className={cn("ncr-list-item", selectedId === issue.id && "ncr-list-item-active")} onClick={() => setSelectedId(issue.id)}><div className="ncr-list-top"><span className="table-code">{issue.id}</span><IssueStatusBadge status={issue.status} /></div><div className="ncr-list-title">{issue.title}</div><div className="ncr-list-meta"><span>{issue.department}</span><span>截止 {issue.dueDate.slice(5)}</span></div></button>)}</div> : <EmptyState icon={ClipboardList} title="暂时没有分配给你的不符合项" description="创建一条演示记录，或切换到负责审批的演示角色。" action={<Button size="sm" onClick={onAdd}><Plus size={14} />新建记录</Button>} />}
        </Panel>
        {selected ? <IssueDetail key={selected.id} issue={selected} role={role} onAction={onAction} /> : <Panel title="选择一条记录" description="查看详情和流程操作"><EmptyState icon={FileCheck2} title="没有选中的记录" description="从左侧选择一条不符合项。" /></Panel>}
      </div>
    </div>
  );
}

function IssueDetail({ issue, role, onAction }: { issue: CorrectiveIssue; role: DemoRole; onAction: (issueId: string, action: IssueAction, note: string, rootCause?: string, correctiveAction?: string) => void }) {
  const [rootCause, setRootCause] = useState(issue.rootCause);
  const [correctiveAction, setCorrectiveAction] = useState(issue.correctiveAction);
  const [note, setNote] = useState("");
  const statusOrder: CorrectiveIssue["status"][] = ["reported", "analysis", "measure_approval", "implementing", "verification", "closed"];
  const activeStep = statusOrder.indexOf(issue.status);
  const actionConfig: Partial<Record<CorrectiveIssue["status"], { action: IssueAction; label: string; tone?: "default" | "outline"; role: DemoRole }[]>> = {
    reported: [{ action: "start-analysis", label: "开始原因分析", role: "employee" }],
    analysis: [{ action: "submit-measures", label: "提交措施审批", role: "employee" }],
    measure_approval: [{ action: "return-measures", label: "退回补充", tone: "outline", role: "manager" }, { action: "approve-measures", label: "审批通过", role: "manager" }],
    implementing: [{ action: "submit-verification", label: "提交效果验证", role: "employee" }],
    verification: [{ action: "reopen", label: "验证不通过", tone: "outline", role: "manager" }, { action: "verify-close", label: "验证通过并关闭", role: "manager" }],
  };
  const actions = actionConfig[issue.status] ?? [];
  const editable = issue.status === "analysis" && (role === "employee" || role === "enterprise_admin" || role === "manager");
  return (
    <Panel title="不符合项详情" description={`${issue.id} · ${issue.source}`} className="ncr-detail-panel" action={<IssueStatusBadge status={issue.status} />}>
      <div className="ncr-detail-content">
        <div><div className="ncr-detail-title-row"><h2>{issue.title}</h2><StatusBadge tone={issue.severity === "重大" ? "danger" : issue.severity === "较高" ? "warning" : "neutral"}>{issue.severity}</StatusBadge></div><p className="ncr-description">{issue.description}</p><div className="ncr-tags"><Badge variant="secondary">{issue.department}</Badge><Badge variant="secondary">来源：{issue.source}</Badge><Badge variant="secondary">条款 {issue.clause}</Badge></div></div>
        <div className="ncr-facts"><div><span>责任人</span><b>{issue.owner}</b></div><div><span>审批人</span><b>{issue.approver}</b></div><div><span>完成时限</span><b>{issue.dueDate}</b></div></div>
        <div className="flow-section"><div className="subsection-heading"><b>整改闭环</b><span>当前：{ISSUE_STATUS_LABELS[issue.status]}</span></div><div className="flow-steps">{[
          ["问题提交", "reported"], ["原因分析", "analysis"], ["措施审批", "measure_approval"], ["整改执行", "implementing"], ["效果验证", "verification"], ["关闭归档", "closed"],
        ].map(([label, step], index) => <div className={cn("flow-step", index <= activeStep && "flow-step-done", index === activeStep && "flow-step-current")} key={step}><div className="flow-step-marker">{index < activeStep ? <Check size={13} /> : <span>{String(index + 1).padStart(2, "0")}</span>}</div><div className="flow-step-label">{label}</div>{index < 5 && <div className="flow-step-line" />}</div>)}</div></div>
        <div className="ncr-fields">
          <div className="detail-field"><div className="detail-field-heading"><b>原因分析</b>{issue.status !== "reported" && <StatusBadge tone="success">已记录</StatusBadge>}</div>{editable ? <Textarea value={rootCause} onChange={(event) => setRootCause(event.target.value)} placeholder="描述问题产生的根本原因，避免只填写表面现象。" rows={3} /> : <p>{issue.rootCause || "尚未填写，责任人开始分析后在此记录。"}</p>}</div>
          <div className="detail-field"><div className="detail-field-heading"><b>纠正措施</b>{issue.status !== "reported" && <StatusBadge tone="success">已记录</StatusBadge>}</div>{editable ? <Textarea value={correctiveAction} onChange={(event) => setCorrectiveAction(event.target.value)} placeholder="填写遏制措施、纠正措施、责任人与完成时限。" rows={3} /> : <p>{issue.correctiveAction || "尚未制定措施。"}</p>}</div>
          {issue.status === "verification" && <div className="detail-field"><div className="detail-field-heading"><b>效果验证记录</b><StatusBadge tone="warning">待验证</StatusBadge></div><Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="记录抽查批次、数据结果和验证结论。" rows={2} /></div>}
          {actions.length > 0 && <div className="workflow-actions"><div className="workflow-action-tip"><CircleHelp size={14} />{actions.some((action) => !canPerformIssueAction(role, action.action)) ? `当前角色「${ROLE_LABELS[role]}」不负责此节点，请切换演示角色。` : "操作会更新本地演示状态和流程记录。"}</div><div className="flex flex-wrap gap-2">{actions.map((action) => { const enabled = canPerformIssueAction(role, action.action) && (action.action !== "submit-measures" || Boolean(rootCause.trim() && correctiveAction.trim())) && (action.action !== "verify-close" || Boolean(note.trim())); return <Button key={action.action} variant={action.tone ?? "default"} disabled={!enabled} onClick={() => onAction(issue.id, action.action, note.trim() || `${action.label}，已补充必要说明。`, rootCause, correctiveAction)}>{action.label}</Button>; })}</div></div>}
        </div>
        <div className="timeline-section"><div className="subsection-heading"><b>处理记录</b><span>{issue.logs.length} 条</span></div><div className="issue-timeline">{[...issue.logs].reverse().map((log) => <div className="issue-log" key={log.id}><span className="issue-log-node"><i /></span><div className="flex-1"><div className="issue-log-title"><b>{log.action}</b><span>{log.at}</span></div><p>{log.note}</p><small>{log.actor}</small></div></div>)}</div></div>
      </div>
    </Panel>
  );
}

function ApprovalsView({ state, role, onDecision, onNavigate }: { state: DemoState; role: DemoRole; onDecision: (id: string, decision: "已通过" | "已退回") => void; onNavigate: (page: string) => void }) {
  const canApprove = role === "enterprise_admin" || role === "manager";
  return (
    <div className="view-stack">
      <div className="stat-grid four"><StatCard label="待我审批" value={DEMO_APPROVALS.filter((item) => !state.approvalState[item.id]).length} detail="不同业务流程集中处理" icon={ClipboardCheck} accent="icon-blue" /><StatCard label="今日到期" value="2" detail="按演示时限统计" icon={Clock3} accent="icon-amber" /><StatCard label="本周已处理" value="14" detail="演示审批记录" icon={CircleCheck} accent="icon-green" /><StatCard label="平均审批时长" value="3.2h" detail="仅供展示的统计值" icon={Activity} accent="icon-purple" /></div>
      <Panel title="审批事项" description="审批意见和状态会保存在当前浏览器。">
        <Tabs defaultValue="pending" className="approval-tabs">
          <TabsList variant="line" className="approval-tab-list"><TabsTrigger value="pending">待我审批 <span className="tab-count">{DEMO_APPROVALS.filter((item) => !state.approvalState[item.id]).length}</span></TabsTrigger><TabsTrigger value="started">我发起的</TabsTrigger><TabsTrigger value="done">已处理</TabsTrigger></TabsList>
          <TabsContent value="pending"><ApprovalTable state={state} canApprove={canApprove} onDecision={onDecision} onNavigate={onNavigate} onlyPending /></TabsContent>
          <TabsContent value="started"><div className="empty-tab-state"><ClipboardList size={22} /><b>你发起的事项</b><span>演示数据中有 2 条待跟进表单申请。</span></div><ApprovalTable state={state} canApprove={canApprove} onDecision={onDecision} onNavigate={onNavigate} onlyPending={false} /></TabsContent>
          <TabsContent value="done"><ApprovalTable state={state} canApprove={canApprove} onDecision={onDecision} onNavigate={onNavigate} onlyPending={false} onlyDone /></TabsContent>
        </Tabs>
      </Panel>
      <Panel title="流程规则示例" description="具体节点、时限和审批人需在正式实施前与客户确认。">
        <div className="process-card-grid">{[
          { title: "计划类", desc: "发起 → 部门负责人审批 → 按计划执行 → 记录归档", icon: CalendarDays },
          { title: "文件类", desc: "起草 → 评审 → 批准发布 → 培训签收 → 旧版回收", icon: FileText },
          { title: "变更类", desc: "变更申请 → 影响评估 → 会签批准 → 文件同步", icon: Workflow },
          { title: "不符合类", desc: "问题遏制 → 根因分析 → 措施审批 → 执行验证", icon: ShieldCheck },
        ].map((item) => <div className="process-card" key={item.title}><span><item.icon size={17} /></span><b>{item.title}</b><p>{item.desc}</p></div>)}</div>
      </Panel>
    </div>
  );
}

function ApprovalTable({ state, canApprove, onDecision, onNavigate, onlyPending, onlyDone }: { state: DemoState; canApprove: boolean; onDecision: (id: string, decision: "已通过" | "已退回") => void; onNavigate: (page: string) => void; onlyPending?: boolean; onlyDone?: boolean }) {
  const rows = DEMO_APPROVALS.filter((item) => onlyPending ? !state.approvalState[item.id] : onlyDone ? Boolean(state.approvalState[item.id]) : true);
  return <div className="table-wrap approval-table-wrap"><Table><TableHeader><TableRow><TableHead>类型 / 编号</TableHead><TableHead>审批事项</TableHead><TableHead>提交人</TableHead><TableHead>截止时间</TableHead><TableHead>状态</TableHead><TableHead className="text-right">操作</TableHead></TableRow></TableHeader><TableBody>{rows.map((item) => { const status = state.approvalState[item.id] ?? item.status; return <TableRow key={item.id}><TableCell><div className="table-primary">{item.kind}</div><div className="table-secondary">{item.id}</div></TableCell><TableCell><button className="table-link" onClick={() => onNavigate(item.kind === "整改措施" ? "nonconformities" : "documents")}>{item.title}</button><div className="table-secondary">{item.department} · 条款 {item.clause}</div></TableCell><TableCell>{item.submitter}</TableCell><TableCell>{item.due}</TableCell><TableCell><StatusBadge tone={status === "已通过" ? "success" : status === "已退回" ? "danger" : "warning"}>{status}</StatusBadge></TableCell><TableCell><div className="table-actions">{!state.approvalState[item.id] ? <><Button size="sm" variant="outline" disabled={!canApprove} onClick={() => onDecision(item.id, "已退回")}>退回</Button><Button size="sm" disabled={!canApprove} onClick={() => onDecision(item.id, "已通过")}>通过</Button></> : <span className="table-secondary">已记录</span>}</div></TableCell></TableRow>; })}{rows.length === 0 && <TableRow><TableCell colSpan={6}><EmptyState icon={CircleCheck} title="没有待处理事项" description="待审批状态为空。" /></TableCell></TableRow>}</TableBody></Table></div>;
}

function DocumentsView({ search, onOpenIssue }: { search: string; onOpenIssue: () => void }) {
  const [selected, setSelected] = useState<(typeof DEMO_DOCUMENTS)[number] | null>(null);
  const filtered = DEMO_DOCUMENTS.filter((document) => `${document.code} ${document.title} ${document.clause}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="view-stack">
      <div className="stat-grid four"><StatCard label="受控文件" value="248" detail="手册、程序及作业文件" icon={Files} /><StatCard label="待评审 / 审批" value="6" detail="涉及 3 项发布申请" icon={Clock3} accent="icon-amber" /><StatCard label="待员工签收" value="12" detail="新版文件学习任务" icon={BookOpen} accent="icon-blue" /><StatCard label="条款覆盖率" value="96%" detail="映射情况为演示统计" icon={BadgeCheck} accent="icon-green" /></div>
      <Panel title="受控文件台账" description="每份文件保留版本、审批状态与条款关联" action={<Button variant="outline" size="sm" onClick={() => setSelected(DEMO_DOCUMENTS[0])}><Plus size={14} />新建文件申请</Button>}>
        <Tabs defaultValue="all"><TabsList variant="line" className="approval-tab-list"><TabsTrigger value="all">全部文件</TabsTrigger><TabsTrigger value="published">已发布</TabsTrigger><TabsTrigger value="review">评审与审批</TabsTrigger><TabsTrigger value="obsolete">待作废</TabsTrigger></TabsList>
          <TabsContent value="all"><div className="table-wrap"><Table><TableHeader><TableRow><TableHead>编号</TableHead><TableHead>文件名称</TableHead><TableHead>版本</TableHead><TableHead>责任人</TableHead><TableHead>更新时间</TableHead><TableHead>状态</TableHead><TableHead>关联条款</TableHead></TableRow></TableHeader><TableBody>{filtered.map((document) => <TableRow className="clickable-row" key={document.code} onClick={() => setSelected(document)}><TableCell className="table-code">{document.code}</TableCell><TableCell className="table-primary">{document.title}</TableCell><TableCell>{document.version}</TableCell><TableCell>{document.owner}</TableCell><TableCell>{document.date}</TableCell><TableCell><StatusBadge tone={document.status === "已发布" ? "success" : "warning"}>{document.status}</StatusBadge></TableCell><TableCell><span className="clause-text">{document.clause}</span></TableCell></TableRow>)}</TableBody></Table>{filtered.length === 0 && <EmptyState icon={Search} title="没有匹配的文件" description="尝试使用文件名称、编号或条款搜索。" />}</div></TabsContent>
          <TabsContent value="published"><div className="empty-tab-state"><FileCheck2 size={22} /><b>已发布文件</b><span>选择“全部文件”查看所有演示记录。</span></div></TabsContent><TabsContent value="review"><div className="empty-tab-state"><Clock3 size={22} /><b>评审与审批</b><span>QP-01、QP-08 等文件正在演示审批流程中。</span></div></TabsContent><TabsContent value="obsolete"><div className="empty-tab-state"><Files size={22} /><b>暂无待作废文件</b><span>作废时需要保留历史版本和处置记录。</span></div></TabsContent>
        </Tabs>
      </Panel>
      <Panel title="条款与证据追溯" description="从适用条款快速定位相关文件和运行记录" action={<Button variant="ghost" size="sm" onClick={onOpenIssue}>查看整改证据 <ArrowRight size={14} /></Button>}>
        <div className="clause-grid">{[
          { clause: "7.5", name: "成文信息", docs: 18, evidence: 124, coverage: 100 },
          { clause: "8.4", name: "外部提供的过程、产品和服务", docs: 12, evidence: 86, coverage: 92 },
          { clause: "8.7", name: "不合格输出的控制", docs: 9, evidence: 38, coverage: 78 },
          { clause: "10.2", name: "不符合和纠正措施", docs: 11, evidence: 24, coverage: 84 },
        ].map((item) => <div className="clause-card" key={item.clause}><div><Badge variant="secondary">{item.clause}</Badge><b>{item.name}</b></div><div className="clause-card-meta"><span>{item.docs} 份文件</span><span>{item.evidence} 条证据</span></div><div className="department-health-track"><span style={{ width: `${item.coverage}%` }} /></div><div className="clause-card-foot"><span>映射覆盖率</span><b>{item.coverage}%</b></div></div>)}</div>
      </Panel>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><DialogContent><DialogHeader><DialogTitle>{selected?.title}</DialogTitle><DialogDescription>{selected?.code} · 版本 {selected?.version}</DialogDescription></DialogHeader><div className="document-detail"><div><span>责任人</span><b>{selected?.owner}</b></div><div><span>最近更新</span><b>{selected?.date}</b></div><div><span>状态</span><b>{selected?.status}</b></div><div><span>关联条款</span><b>{selected?.clause}</b></div></div><div className="notice-box"><CircleHelp size={16} />演示环境仅展示文件台账信息，不提供真实文件上传或下载。</div><DialogFooter><Button variant="outline" onClick={() => setSelected(null)}>关闭</Button><Button onClick={() => { setSelected(null); onOpenIssue(); }}>查看关联整改</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

function UniversityView({ state, onComplete }: { state: DemoState; onComplete: (courseId: string) => void }) {
  const completed = state.completedCourses.length;
  return (
    <div className="view-stack">
      <div className="university-hero"><div className="university-hero-icon"><GraduationCap size={22} /></div><div className="flex-1"><Badge variant="outline" className="eyebrow-badge">企业学习中心</Badge><h2>让体系要求，成为每个人的工作能力。</h2><p>课程由企业维护。原型中“自动生成课程”的描述仅作产品设想，当前页面使用演示课程。</p></div><div className="learning-total"><b>{completed}<span>/{COURSES.length}</span></b><small>已完成课程</small></div></div>
      <div className="stat-grid three"><StatCard label="我的必修课程" value={COURSES.length} detail="按岗位及文件要求分配" icon={BookOpen} /><StatCard label="学习完成度" value={`${Math.round(completed / COURSES.length * 100)}%`} detail="当前为浏览器演示进度" icon={BadgeCheck} accent="icon-green" /><StatCard label="待参加考试" value="2" detail="考试与资格为样例信息" icon={ClipboardCheck} accent="icon-amber" /></div>
      <Panel title="课程库" description="点击开始学习或切换本地演示完成状态" action={<Button variant="outline" size="sm"><Plus size={14} />添加课程</Button>}>
        <div className="course-grid">{COURSES.map((course) => { const done = state.completedCourses.includes(course.id); return <Card className="course-card" key={course.id}><CardContent className="p-4"><div className="course-card-top"><div className="course-icon"><BookOpen size={17} /></div><StatusBadge tone={done ? "success" : "neutral"}>{done ? "已完成" : course.audience}</StatusBadge></div><h3>{course.title}</h3><p>{course.description}</p><div className="course-meta"><span><Clock3 size={13} />{course.duration}</span><span><UsersRound size={13} />{course.audience}</span></div><div className="course-progress"><div className="progress-track"><span style={{ width: `${done ? 100 : course.progress}%` }} /></div><span>{done ? "100%" : `${course.progress}%`} 学习进度</span></div><Button className="w-full mt-4" variant={done ? "outline" : "default"} onClick={() => onComplete(course.id)}>{done ? "标记为未完成" : "开始学习"}<ArrowRight size={14} /></Button></CardContent></Card>; })}</div>
      </Panel>
      <Panel title="岗位学习地图" description="按岗位展示建议学习内容 · 配置规则需客户确认">
        <div className="learning-map">{[
          { role: "新员工", courses: "体系入门、质量方针、岗位作业指导", progress: 86, color: "#2563eb" },
          { role: "部门负责人", courses: "过程绩效、风险识别、纠正措施", progress: 74, color: "#7c3aed" },
          { role: "内审员", courses: "审核策划、证据采集、不符合判定", progress: 58, color: "#0f766e" },
        ].map((item) => <div className="learning-map-row" key={item.role}><div className="learning-role"><span style={{ background: `${item.color}16`, color: item.color }}><UsersRound size={16} /></span><div><b>{item.role}</b><small>{item.courses}</small></div></div><div className="learning-map-progress"><div className="progress-track"><span style={{ width: `${item.progress}%`, background: item.color }} /></div><small>{item.progress}%</small></div><Button variant="ghost" size="icon-sm" aria-label={`查看${item.role}课程`}><ChevronRight size={16} /></Button></div>)}</div>
      </Panel>
    </div>
  );
}

function MarketView({ tenant, role, onInstall }: { tenant?: Organization; role: DemoRole; onInstall: (templateId: string) => void }) {
  const consultant = role === "consultant";
  return (
    <div className="view-stack">
      <div className="market-hero"><div><Badge variant="outline" className="eyebrow-badge"><Files size={13} />模板市场</Badge><h2>从成熟做法开始，按企业实际配置。</h2><p>模板只是体系建设的起点。采用前需要顾问和企业负责人确认适用性、版本与授权。</p></div><div className="market-stat"><b>18</b><span>行业模板包</span><small>当前展示 4 个样例</small></div></div>
      <div className="template-grid">{TEMPLATES.map((template) => { const installed = tenant?.installedTemplates.includes(template.id) ?? false; return <Card className="template-card" key={template.id}><CardContent className="p-5"><div className="template-card-top"><span className="template-icon"><Files size={18} /></span><StatusBadge tone={template.level === "推荐" ? "success" : template.level === "需配置" ? "warning" : "neutral"}>{template.level}</StatusBadge></div><div className="template-category">{template.category}</div><h3>{template.name}</h3><p>{template.description}</p><div className="template-counts"><div><b>{template.docs}</b><span>份文件样例</span></div><Separator orientation="vertical" /><div><b>{template.forms}</b><span>张表单样例</span></div></div><div className="template-footer"><span>适配：{consultant ? "多企业" : tenant?.shortName ?? "当前企业"}</span><Button size="sm" variant={installed ? "secondary" : "default"} disabled={installed || template.level === "需配置"} onClick={() => onInstall(template.id)}>{installed ? <><Check size={14} />已加入</> : template.level === "需配置" ? "需顾问配置" : "加入企业"}</Button></div></CardContent></Card>; })}</div>
      <div className="notice-box"><CircleHelp size={16} /><span><b>模板内容为演示样例。</b> 标准条款文本、模板版权和行业适用性需由客户确认后再进入真实交付。</span></div>
    </div>
  );
}

function PhilosophyView({ page, onNavigate }: { page: string; onNavigate: (page: string) => void }) {
  if (page === "sharing") return <div className="view-stack"><div className="philosophy-intro"><div className="philo-icon"><UsersRound size={20} /></div><div><h2>理念被理解，体系才真正开始运行。</h2><p>查看学习完成情况、部门交流和员工改善提案的演示数据。</p></div></div><div className="stat-grid three"><StatCard label="理念学习覆盖" value="84%" detail="106 / 126 人已学习" icon={BookOpen} accent="icon-blue" /><StatCard label="主动实践反馈" value="37.7%" detail="季度员工调研样例" icon={UsersRound} accent="icon-purple" /><StatCard label="本月改善提案" value="42" detail="8 项待评估收益" icon={Sparkles} accent="icon-green" /></div><div className="two-col-grid"><Panel title="部门理念共学" description="按部门查看学习与分享进展"><div className="learning-map">{DEPARTMENTS.slice(1, 6).map((department, index) => <div className="learning-map-row" key={department.name}><div className="learning-role"><span className="department-color" style={{ background: department.color }} /><div><b>{department.name}</b><small>{department.people} 名成员</small></div></div><div className="learning-map-progress"><div className="progress-track"><span style={{ width: `${88 - index * 6}%` }} /></div><small>{88 - index * 6}%</small></div></div>)}</div></Panel><Panel title="最近分享" description="企业内部交流记录"><div className="task-list">{[["质量不是检验出来的，是过程做出来的", "王强 · 生产部", "今天"], ["发现问题时先保护客户，再分析原因", "林芳 · 品质部", "昨天"], ["把每一次交付都当成下次合作的开始", "许婷 · 销售部", "11 月 22 日"]].map((item) => <div className="share-row" key={item[0]}><span className="share-quote">“</span><div className="flex-1"><b>{item[0]}</b><small>{item[1]}</small></div><span>{item[2]}</span></div>)}</div></Panel></div><Panel title="相关体系记录" description="理念与企业质量方针、培训和改善记录关联"><div className="evidence-chain"><div><span>企业愿景</span><b>成为客户信赖的精密零部件企业</b><small>总经理访谈整理 · 样例</small></div><ArrowRight size={18} /><div><span>质量方针</span><b>客户满意、持续改进、全员参与</b><small>QM-01 · A/3</small></div><ArrowRight size={18} /><div><span>岗位实践</span><b>培训、过程记录、改善提案</b><small>需要实际业务数据验证</small></div></div></Panel></div>;
  if (page === "amoeba") return <div className="view-stack"><div className="philosophy-intro"><div className="philo-icon"><WalletCards size={20} /></div><div><h2>看见过程投入与经营结果之间的关系。</h2><p>阿米巴核算属于经营管理扩展能力，当前仅展示指标样例。</p></div><StatusBadge tone="warning">待确认口径</StatusBadge></div><div className="stat-grid four"><StatCard label="本月内部收入" value="¥ 312.8 万" detail="演示核算数据" icon={Activity} accent="icon-green" /><StatCard label="本月费用" value="¥ 274.6 万" detail="收入与费用口径待确认" icon={WalletCards} accent="icon-amber" /><StatCard label="单位时间附加值" value="¥ 19.9" detail="模拟指标，不代表真实财务结果" icon={Clock3} accent="icon-blue" /><StatCard label="质量成本率" value="8.76%" detail="需定义分子、分母与数据来源" icon={Gauge} accent="icon-purple" /></div><div className="two-col-grid"><Panel title="部门经营指标" description="按月模拟收入、费用和改善收益"><div className="table-wrap"><Table><TableHeader><TableRow><TableHead>核算单元</TableHead><TableHead>内部收入</TableHead><TableHead>费用</TableHead><TableHead>单位时间附加值</TableHead><TableHead>趋势</TableHead></TableRow></TableHeader><TableBody>{DEPARTMENTS.slice(2, 7).map((department, index) => <TableRow key={department.name}><TableCell className="table-primary">{department.name}</TableCell><TableCell>¥ {68 - index * 7}.4 万</TableCell><TableCell>¥ {55 - index * 5}.8 万</TableCell><TableCell>¥ {22 - index * 1.6}</TableCell><TableCell><span className="positive-trend"><ArrowUpRight size={13} />{(index % 2 ? 2.1 : 4.8)}%</span></TableCell></TableRow>)}</TableBody></Table></div></Panel><Panel title="改善收益" description="改进项与经营结果的演示关联"><div className="benefit-list">{[["减少来料复检工时", "采购 / 品质", "¥ 1.8 万"], ["优化换线等待时间", "生产 / 研发", "¥ 2.4 万"], ["降低客户退货损失", "品质 / 售后", "¥ 3.1 万"]].map((item) => <div className="benefit-row" key={item[0]}><span className="benefit-check"><Check size={14} /></span><div className="flex-1"><b>{item[0]}</b><small>{item[1]}</small></div><strong>{item[2]}</strong></div>)}</div></Panel></div></div>;
  return <div className="view-stack"><div className="philosophy-hero"><Badge variant="outline" className="eyebrow-badge"><Lightbulb size={13} />经营哲学 · 第 0 层</Badge><h2>作为人，何谓正确。</h2><p>让企业经营理念成为质量方针、过程要求和员工行为之间的共同判断依据。</p><div className="philosophy-actions"><Button onClick={() => onNavigate("sharing")}>查看理念共学 <ArrowRight size={14} /></Button><Button variant="outline" onClick={() => onNavigate("documents")}>关联体系文件 <FileText size={14} /></Button></div></div><div className="stat-grid three"><StatCard label="手册章节" value="12" detail="企业价值观与经营原则" icon={BookOpen} /><StatCard label="关联 ISO 条款" value="18" detail="映射为演示示例" icon={FileCheck2} accent="icon-blue" /><StatCard label="员工共学覆盖" value="84%" detail="学习与实践反馈样例" icon={UsersRound} accent="icon-green" /></div><div className="two-col-grid"><Panel title="核心理念" description="企业访谈整理的演示内容"><div className="principle-list">{[["以客户为中心", "理解客户真实需求，对每一次交付负责。", "8.2 · 9.1.2"], ["以过程保证质量", "把要求放进岗位和流程，在问题发生前采取行动。", "4.4 · 8.5"], ["持续改善", "面对差距先查原因，以事实验证措施是否有效。", "9.1 · 10.2"]].map((item, index) => <div className="principle-row" key={item[0]}><span className="principle-index">0{index + 1}</span><div className="flex-1"><b>{item[0]}</b><p>{item[1]}</p></div><Badge variant="secondary">{item[2]}</Badge></div>)}</div></Panel><Panel title="理念如何进入体系" description="从经营方向到可验证的质量证据"><div className="flow-card-list">{[["经营理念", "总经理访谈、员工共创"], ["质量方针与目标", "受控文件、年度目标"], ["岗位与过程", "职责、作业要求、培训"], ["记录与改进", "运行证据、评审和纠正措施"]].map((item, index) => <div className="flow-card-row" key={item[0]}><span>{String(index + 1).padStart(2, "0")}</span><div><b>{item[0]}</b><small>{item[1]}</small></div>{index < 3 && <ChevronRight size={15} />}</div>)}</div></Panel></div><div className="notice-box"><CircleHelp size={16} />哲学手册内容与 ISO 条款映射需由客户和专业顾问确认；当前文字仅用于预览。</div></div>;
}

function ServiceProgressView({ organizations, onEnter }: { organizations: Organization[]; onEnter: (id: string) => void }) {
  return <div className="view-stack"><div className="stat-grid three"><StatCard label="本月服务节点" value="12" detail="访谈、评审与培训" icon={CalendarDays} /><StatCard label="待跟进事项" value="7" detail="分布在 3 家演示企业" icon={ClipboardList} accent="icon-amber" /><StatCard label="按期完成率" value="92%" detail="演示统计" icon={BadgeCheck} accent="icon-green" /></div><Panel title="企业服务进度" description="不同企业的体系建设阶段与近期工作"><div className="service-progress-list">{organizations.map((organization) => <div className="service-progress-row" key={organization.id}><div className="enterprise-logo small">{organization.shortName.slice(0, 1)}</div><div className="flex-1 min-w-0"><b>{organization.shortName}</b><small>{organization.stage} · 联系人 {organization.owner}</small></div><StatusBadge tone={organization.status === "服务中" ? "success" : organization.status === "试点中" ? "blue" : "neutral"}>{organization.status}</StatusBadge><div className="service-progress-bar"><div className="progress-track"><span style={{ width: `${organization.score}%` }} /></div><small>{organization.score}%</small></div><Button variant="outline" size="sm" onClick={() => onEnter(organization.id)}>进入 <ArrowRight size={14} /></Button></div>)}</div></Panel><div className="two-col-grid"><Panel title="交付里程碑" description="按计划管理顾问服务节点"><div className="milestone-list">{[["需求访谈", "已完成", "11 月 04 日"], ["体系差距分析", "已完成", "11 月 12 日"], ["文件评审与岗位映射", "进行中", "11 月 28 日"], ["员工培训与试运行", "待开始", "12 月 05 日"]].map((row, index) => <div className="milestone-row" key={row[0]}><div className={cn("milestone-dot", index < 2 && "milestone-done")} /> <b>{row[0]}</b><StatusBadge tone={index < 2 ? "success" : index === 2 ? "blue" : "neutral"}>{row[1]}</StatusBadge><span>{row[2]}</span></div>)}</div></Panel><Panel title="近期服务提醒" description="需要顾问关注的事项"><div className="task-list">{[["体系文件年度评审即将开始", "宁波精工机械 · 体系管理办", "2 天后"], ["试点企业需确认组织职责", "苏州锐虎机电 · 管理层", "本周"], ["新客户等待首次需求访谈", "杭州星澜新材 · 负责人", "待安排"]].map((item) => <div className="task-row" key={item[0]}><span className="task-indicator blue" /><div className="min-w-0 flex-1"><div className="task-name">{item[0]}</div><div className="task-meta">{item[1]}</div></div><span className="task-date">{item[2]}</span></div>)}</div></Panel></div></div>;
}

function SettingsView({ role }: { role: DemoRole }) {
  const isConsultant = role === "consultant";
  return <div className="view-stack"><div className="settings-intro"><div className="settings-intro-icon"><Settings2 size={18} /></div><div><b>{isConsultant ? "平台配置预览" : "企业体系设置"}</b><span>{isConsultant ? "维护平台的顾问工作方式与演示能力状态。" : "配置组织、权限和体系流程；当前页面仅用于展示设置项。"}</span></div><StatusBadge tone="warning">演示配置</StatusBadge></div><Tabs defaultValue="general" className="settings-tabs"><TabsList variant="line" className="approval-tab-list"><TabsTrigger value="general">基础配置</TabsTrigger><TabsTrigger value="roles">角色与权限</TabsTrigger><TabsTrigger value="workflow">审批流程</TabsTrigger><TabsTrigger value="integrations">外部集成</TabsTrigger></TabsList><TabsContent value="general"><div className="settings-grid">{[["企业基本资料", "名称、行业、地址与体系范围"], ["组织架构", "部门、岗位、负责人和人员归属"], ["标准与条款", "标准版本、适用性及条款映射"], ["文件规则", "编号、版本、审批与保存期限"], ["通知偏好", "站内待办与提醒频率"], ["审计与归档", "操作记录保留与记录导出"]].map((item) => <div className="setting-card" key={item[0]}><div><b>{item[0]}</b><p>{item[1]}</p></div><Button variant="outline" size="sm" disabled>配置</Button></div>)}</div></TabsContent><TabsContent value="roles"><Panel title="演示角色" description="页面权限会随顶部选择的演示身份改变。"><div className="role-permission-table">{ROLE_KEYS.map((item) => <div className="role-permission-row" key={item}><b>{ROLE_LABELS[item]}</b><span>{item === "consultant" ? "查看顾问工作台并切换服务企业" : item === "enterprise_admin" ? "查看企业概况、管理设置并处理流程" : item === "manager" ? "处理本部门任务和负责的审批节点" : "填写分配任务并查看本人相关记录"}</span><StatusBadge tone="blue">演示角色</StatusBadge></div>)}</div></Panel></TabsContent><TabsContent value="workflow"><div className="settings-grid">{[["计划审批流", "部门提交 → 部门负责人批准 → 执行归档"], ["文件发布流", "起草 → 评审 → 批准 → 发布与签收"], ["不符合项整改", "提交 → 原因分析 → 措施审批 → 验证关闭"], ["工程变更流", "申请 → 影响评估 → 会签 → 首件确认"]].map((item) => <div className="setting-card" key={item[0]}><div><b>{item[0]}</b><p>{item[1]}</p></div><Button variant="outline" size="sm" disabled>查看</Button></div>)}</div></TabsContent><TabsContent value="integrations"><Panel title="集成状态" description="原型展示的连接能力仅作为规划内容，不代表已完成对接。"><div className="integration-grid">{[["企业微信", "任务提醒、表单提交与移动审批", "未接入", "#"], ["ERP / MES", "生产、采购和质量数据同步", "待评估", "#"], ["AI 视觉系统", "接收现场事件并形成质量问题", "未接入", "#"], ["电子签章", "文件批准与签收凭证", "未接入", "#"]].map((item) => <div className="integration-card" key={item[0]}><div className="integration-logo">{item[0].slice(0, 1)}</div><div className="flex-1"><b>{item[0]}</b><p>{item[1]}</p></div><StatusBadge tone={item[2] === "待评估" ? "warning" : "neutral"}>{item[2]}</StatusBadge></div>)}</div></Panel></TabsContent></Tabs><div className="notice-box"><CircleHelp size={16} />正式系统的权限、流程、接口及数据保存规则均需在开发生产版前确认。</div></div>;
}

function NewIssueDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (input: { title: string; department: string; source: string; severity: CorrectiveIssue["severity"]; description: string }) => void }) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("品质部");
  const [source, setSource] = useState("内部审核");
  const [severity, setSeverity] = useState<CorrectiveIssue["severity"]>("一般");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (title.trim().length < 4) { setError("请填写至少 4 个字的问题描述标题。"); return; }
    if (description.trim().length < 8) { setError("请补充问题事实，至少填写 8 个字。"); return; }
    onCreate({ title: title.trim(), department, source, severity, description: description.trim() });
    setTitle(""); setDescription(""); setError("");
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="form-dialog"><form onSubmit={submit}><DialogHeader><DialogTitle>新建不符合项</DialogTitle><DialogDescription>创建演示记录后，可进入原因分析、措施审批和效果验证。</DialogDescription></DialogHeader><div className="form-fields"><label>问题标题<Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例如：来料检验发现材料尺寸偏差" /></label><label>问题描述<Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="写清发现时间、产品批次、影响范围和已采取的临时措施。" rows={3} /></label><div className="form-grid-two"><label>责任部门<Select value={department} onValueChange={(value) => value && setDepartment(value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{DEPARTMENTS.map((item) => <SelectItem key={item.name} value={item.name}>{item.name}</SelectItem>)}</SelectContent></Select></label><label>问题来源<Select value={source} onValueChange={(value) => value && setSource(value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["内部审核", "来料检验", "客户投诉", "过程检查", "员工反馈"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></label></div><label>严重程度<Select value={severity} onValueChange={(value) => value && setSeverity(value as CorrectiveIssue["severity"])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["一般", "较高", "重大"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></label>{error && <p className="form-error">{error}</p>}</div><DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button><Button type="submit">提交问题</Button></DialogFooter></form></DialogContent></Dialog>;
}

function NewOrganizationDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (input: { name: string; industry: string; location: string }) => void }) {
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("精密制造 · ISO 9001");
  const [location, setLocation] = useState("浙江 · 宁波");
  const [error, setError] = useState("");
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 3) { setError("请填写企业名称。"); return; }
    onCreate({ name: name.trim(), industry: industry.trim() || "待确认行业", location: location.trim() || "待确认地区" });
    setName(""); setError("");
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="form-dialog"><form onSubmit={submit}><DialogHeader><DialogTitle>添加客户企业</DialogTitle><DialogDescription>企业信息仅写入当前浏览器的本地演示数据。</DialogDescription></DialogHeader><div className="form-fields"><label>企业名称<Input value={name} onChange={(event) => setName(event.target.value)} placeholder="输入企业全称" /></label><label>所属行业<Input value={industry} onChange={(event) => setIndustry(event.target.value)} /></label><label>所在地区<Input value={location} onChange={(event) => setLocation(event.target.value)} /></label>{error && <p className="form-error">{error}</p>}</div><DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button><Button type="submit">添加企业</Button></DialogFooter></form></DialogContent></Dialog>;
}

function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode }) {
  return <div className="empty-state"><span><Icon size={19} /></span><b>{title}</b><p>{description}</p>{action}</div>;
}
