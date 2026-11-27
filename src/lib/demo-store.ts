import {
  type CorrectiveIssue,
  type DemoRole,
  type DemoState,
  type IssueAction,
  seedDemoState,
} from "@/lib/demo-data";

const STORAGE_KEY = "souhuice-demo-state-v2";
const SERVER_SEED = seedDemoState();

export interface DemoRepository {
  load(): DemoState;
  save(state: DemoState): void;
  reset(): DemoState;
}

export const browserDemoRepository: DemoRepository = {
  load() {
    if (typeof window === "undefined") return seedDemoState();
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return seedDemoState();
      const parsed = JSON.parse(stored) as Partial<DemoState>;
      const seed = seedDemoState();
      return {
        ...seed,
        ...parsed,
        organizations: Array.isArray(parsed.organizations) ? parsed.organizations : seed.organizations,
        issues: Array.isArray(parsed.issues) ? parsed.issues : seed.issues,
        activity: Array.isArray(parsed.activity) ? parsed.activity : seed.activity,
        completedCourses: Array.isArray(parsed.completedCourses) ? parsed.completedCourses : seed.completedCourses,
      };
    } catch {
      return seedDemoState();
    }
  },
  save(state) {
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },
  reset() {
    const seed = seedDemoState();
    if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
    return seed;
  },
};

type DemoListener = () => void;
const demoListeners = new Set<DemoListener>();
let demoSnapshot = typeof window === "undefined" ? SERVER_SEED : browserDemoRepository.load();

export function subscribeDemoState(listener: DemoListener) {
  demoListeners.add(listener);
  return () => demoListeners.delete(listener);
}

export function getDemoState() {
  return demoSnapshot;
}

export function getDemoServerSnapshot() {
  return SERVER_SEED;
}

export function updateDemoState(updater: (previous: DemoState) => DemoState) {
  demoSnapshot = updater(demoSnapshot);
  browserDemoRepository.save(demoSnapshot);
  demoListeners.forEach((listener) => listener());
  return demoSnapshot;
}

const ACTION_TEXT: Record<IssueAction, string> = {
  "start-analysis": "开始原因分析",
  "submit-measures": "提交纠正措施",
  "approve-measures": "批准纠正措施",
  "return-measures": "退回补充",
  "submit-verification": "提交效果验证",
  "verify-close": "验证通过并关闭",
  reopen: "验证未通过，继续整改",
};

const NEXT_STATUS: Record<IssueAction, CorrectiveIssue["status"]> = {
  "start-analysis": "analysis",
  "submit-measures": "measure_approval",
  "approve-measures": "implementing",
  "return-measures": "analysis",
  "submit-verification": "verification",
  "verify-close": "closed",
  reopen: "implementing",
};

export function canPerformIssueAction(role: DemoRole, action: IssueAction) {
  if (role === "consultant") return false;
  if (role === "enterprise_admin") return true;
  if (role === "manager") {
    return ["approve-measures", "return-measures", "verify-close", "reopen", "start-analysis", "submit-measures"].includes(action);
  }
  return ["start-analysis", "submit-measures", "submit-verification"].includes(action);
}

export function applyIssueAction(
  issue: CorrectiveIssue,
  action: IssueAction,
  actor: string,
  note = "演示操作已记录。",
): CorrectiveIssue {
  const at = new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
  return {
    ...issue,
    status: NEXT_STATUS[action],
    verification: action === "verify-close" ? note : action === "reopen" ? "验证未通过：" + note : issue.verification,
    logs: [
      ...issue.logs,
      {
        id: `log-${Date.now()}`,
        at: `今天 ${at}`,
        actor,
        action: ACTION_TEXT[action],
        note,
      },
    ],
  };
}

export function withActivity(
  state: DemoState,
  text: string,
  actor: string,
  tenantId = state.tenantId,
): DemoState {
  const at = new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
  return {
    ...state,
    activity: [
      { id: `activity-${Date.now()}`, at: `今天 ${at}`, text, actor, tenantId },
      ...state.activity,
    ].slice(0, 12),
  };
}
