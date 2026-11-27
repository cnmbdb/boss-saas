export type DemoRole = "consultant" | "enterprise_admin" | "manager" | "employee";

export type IssueStatus =
  | "reported"
  | "analysis"
  | "measure_approval"
  | "implementing"
  | "verification"
  | "closed";

export type IssueAction =
  | "start-analysis"
  | "submit-measures"
  | "approve-measures"
  | "return-measures"
  | "submit-verification"
  | "verify-close"
  | "reopen";

export type IssueLog = {
  id: string;
  at: string;
  actor: string;
  action: string;
  note: string;
};

export type CorrectiveIssue = {
  id: string;
  tenantId: string;
  title: string;
  source: string;
  clause: string;
  department: string;
  owner: string;
  approver: string;
  dueDate: string;
  severity: "一般" | "较高" | "重大";
  status: IssueStatus;
  description: string;
  rootCause: string;
  correctiveAction: string;
  verification: string;
  logs: IssueLog[];
};

export type Organization = {
  id: string;
  name: string;
  shortName: string;
  industry: string;
  location: string;
  status: "服务中" | "试点中" | "待开通";
  score: number;
  departments: number;
  employees: number;
  openIssues: number;
  certificateDays: number;
  owner: string;
  stage: string;
  installedTemplates: string[];
};

export type DemoState = {
  role: DemoRole;
  tenantId: string;
  organizations: Organization[];
  issues: CorrectiveIssue[];
  completedCourses: string[];
  approvalState: Record<string, "已通过" | "已退回">;
  activity: { id: string; at: string; text: string; actor: string; tenantId: string }[];
};

export const ROLE_LABELS: Record<DemoRole, string> = {
  consultant: "顾问 / 平台管理员",
  enterprise_admin: "企业管理员",
  manager: "部门负责人",
  employee: "普通员工",
};

export const ROLE_PROFILES: Record<DemoRole, { name: string; title: string; initials: string }> = {
  consultant: { name: "陈顾问", title: "平台顾问", initials: "陈" },
  enterprise_admin: { name: "李敏", title: "管理者代表 / 质量经理", initials: "李" },
  manager: { name: "王强", title: "生产部负责人", initials: "王" },
  employee: { name: "张伟", title: "生产一线员工", initials: "张" },
};

export const SEED_ORGANIZATIONS: Organization[] = [
  {
    id: "ningbo",
    name: "宁波精工机械有限公司",
    shortName: "宁波精工机械",
    industry: "精密机械 · ISO 9001",
    location: "浙江 · 宁波",
    status: "服务中",
    score: 79,
    departments: 8,
    employees: 126,
    openIssues: 3,
    certificateDays: 38,
    owner: "周建国",
    stage: "体系运行第 3 年",
    installedTemplates: ["iso9001", "精密制造基础表单包"],
  },
  {
    id: "suzhou",
    name: "苏州锐虎机电有限公司",
    shortName: "苏州锐虎机电",
    industry: "工业自动化 · ISO 9001",
    location: "江苏 · 苏州",
    status: "试点中",
    score: 68,
    departments: 6,
    employees: 84,
    openIssues: 5,
    certificateDays: 112,
    owner: "刘志远",
    stage: "体系建设试点第 4 周",
    installedTemplates: ["iso9001"],
  },
  {
    id: "hangzhou",
    name: "杭州星澜新材料有限公司",
    shortName: "杭州星澜新材",
    industry: "新材料 · 体系规划",
    location: "浙江 · 杭州",
    status: "待开通",
    score: 42,
    departments: 4,
    employees: 53,
    openIssues: 0,
    certificateDays: 0,
    owner: "孙晓梅",
    stage: "等待首次访谈",
    installedTemplates: [],
  },
];

export const DEPARTMENTS = [
  { name: "总经理室", owner: "周建国", title: "总经理", score: 92, people: 3, clauses: 12, color: "#214fce" },
  { name: "体系管理办", owner: "李敏", title: "管理者代表", score: 86, people: 6, clauses: 21, color: "#1d7a55" },
  { name: "人力资源部", owner: "陈红", title: "人力经理", score: 88, people: 9, clauses: 18, color: "#8b5cf6" },
  { name: "研发部", owner: "赵明", title: "研发经理", score: 74, people: 18, clauses: 27, color: "#2563eb" },
  { name: "采购部", owner: "陈刚", title: "采购经理", score: 71, people: 11, clauses: 19, color: "#d97706" },
  { name: "生产部", owner: "王强", title: "生产经理", score: 86, people: 42, clauses: 33, color: "#0f766e" },
  { name: "品质部", owner: "林芳", title: "质量经理", score: 69, people: 16, clauses: 41, color: "#c2413b" },
  { name: "设备计量部", owner: "王强", title: "设备主管", score: 72, people: 8, clauses: 16, color: "#64748b" },
];

export const BUSINESS_MODULES = [
  { id: "hr", name: "人力资源", short: "人力", icon: "UsersRound", score: 88, description: "岗位能力、培训计划与人员资格管理", owner: "陈红", forms: 14, pending: 4, clauses: ["7.1.2", "7.2", "7.3"], example: "年度培训计划与岗位能力评价" },
  { id: "rd", name: "研发管理", short: "研发", icon: "Lightbulb", score: 74, description: "设计策划、评审验证与工程变更", owner: "赵明", forms: 18, pending: 6, clauses: ["8.3.2", "8.3.4", "8.3.6"], example: "设计开发评审与验证记录" },
  { id: "pur", name: "采购供应", short: "采购", icon: "ShoppingCart", score: 71, description: "供应商准入、绩效评价及来料控制", owner: "陈刚", forms: 12, pending: 5, clauses: ["8.4.1", "8.4.2", "8.4.3"], example: "供应商准入评价与年度审核计划" },
  { id: "sales", name: "销售管理", short: "销售", icon: "ChartNoAxesCombined", score: 92, description: "客户需求、合同评审与满意度反馈", owner: "许婷", forms: 11, pending: 2, clauses: ["8.2.1", "8.2.3", "9.1.2"], example: "客户需求评审与合同变更记录" },
  { id: "prod", name: "生产运行", short: "生产", icon: "Factory", score: 86, description: "计划执行、过程控制与产品追溯", owner: "王强", forms: 22, pending: 8, clauses: ["8.5.1", "8.5.2", "8.5.4"], example: "生产首件检验与设备日常点检" },
  { id: "qc", name: "品质管理", short: "品质", icon: "ShieldCheck", score: 69, description: "检验、不合格品处置及纠正措施", owner: "林芳", forms: 19, pending: 7, clauses: ["8.6", "8.7", "10.2"], example: "不合格品处置与 8D 纠正措施" },
  { id: "svc", name: "售后服务", short: "售后", icon: "Headset", score: 94, description: "客诉受理、现场服务和问题闭环", owner: "郑琳", forms: 9, pending: 1, clauses: ["8.5.5", "9.1.2", "10.2"], example: "客户投诉处理与服务报告" },
  { id: "cal", name: "设备计量", short: "计量", icon: "Gauge", score: 72, description: "设备点检、量具校准及状态管理", owner: "王强", forms: 10, pending: 4, clauses: ["7.1.3", "7.1.5", "8.5.1"], example: "计量器具校准计划与台账" },
  { id: "sys", name: "体系文控", short: "文控", icon: "Files", score: 96, description: "受控文件、条款映射和记录归档", owner: "李敏", forms: 21, pending: 3, clauses: ["4.4", "7.5.1", "7.5.3"], example: "文件发布 / 修订申请" },
] as const;

export const DEMO_DOCUMENTS = [
  { code: "QM-01", title: "质量手册", version: "A/3", owner: "李敏", date: "2026-11-18", status: "已发布", clause: "4.4 · 5.2 · 7.5" },
  { code: "QP-01", title: "文件控制程序", version: "A/5", owner: "周敏", date: "2026-11-16", status: "评审中", clause: "7.5.2 · 7.5.3" },
  { code: "QP-08", title: "不合格品控制程序", version: "A/3", owner: "林芳", date: "2026-11-12", status: "审批中", clause: "8.7 · 10.2" },
  { code: "WI-PR-02", title: "冲压过程作业指导书", version: "B/1", owner: "王强", date: "2026-11-09", status: "已发布", clause: "8.5.1 · 8.5.2" },
  { code: "QR-01-01", title: "文件发布 / 修订申请", version: "A/2", owner: "周敏", date: "2026-11-07", status: "已发布", clause: "7.5.2" },
  { code: "QR-11-05", title: "设备日常点检表", version: "A/1", owner: "王强", date: "2026-11-04", status: "已发布", clause: "7.1.3 · 8.5.1" },
  { code: "QR-16-02", title: "纠正措施验证记录", version: "A/1", owner: "李敏", date: "2026-10-28", status: "已发布", clause: "10.2" },
];

export const DEMO_APPROVALS = [
  { id: "AP-2026-118", kind: "文件发布", title: "QP-08 不合格品控制程序 A/3", submitter: "周敏", department: "体系管理办", due: "今天 16:00", status: "待审批", clause: "7.5.2" },
  { id: "AP-2026-115", kind: "计划审批", title: "2027 年度培训计划", submitter: "陈红", department: "人力资源部", due: "今天 18:00", status: "待审批", clause: "7.2" },
  { id: "AP-2026-112", kind: "整改措施", title: "冷轧板硬度偏差纠正措施", submitter: "陈刚", department: "采购部", due: "明天 12:00", status: "待审批", clause: "8.4 · 10.2" },
  { id: "AP-2026-109", kind: "工程变更", title: "冲压工位夹具结构调整", submitter: "赵明", department: "研发部", due: "11 月 29 日", status: "待审批", clause: "8.3.6" },
];

export const COURSES = [
  { id: "course-policy", title: "质量方针与体系入门", duration: "45 分钟", audience: "全员必修", progress: 86, description: "了解企业质量方针、过程架构与岗位责任。" },
  { id: "course-doc", title: "受控文件使用规范", duration: "30 分钟", audience: "全员必修", progress: 72, description: "学习受控文件查询、签收和旧版处理要求。" },
  { id: "course-audit", title: "内部审核员基础", duration: "2 小时", audience: "内审员", progress: 54, description: "掌握审核策划、证据采集与不符合项判定。" },
  { id: "course-ncr", title: "不符合项与纠正措施", duration: "60 分钟", audience: "部门负责人", progress: 91, description: "从遏制、原因分析到措施验证的闭环方法。" },
];

export const TEMPLATES = [
  { id: "iso9001", name: "ISO 9001 精密制造基础包", category: "精密制造", description: "常用程序文件、作业指导书和质量记录模板。", docs: 42, forms: 116, level: "推荐" },
  { id: "supplier", name: "供应商管理增强包", category: "采购供应", description: "供应商准入、分级评价、年度审核和问题整改。", docs: 9, forms: 24, level: "扩展" },
  { id: "laboratory", name: "实验室计量管理包", category: "检测计量", description: "设备校准、测量系统分析及实验室记录模板。", docs: 12, forms: 31, level: "扩展" },
  { id: "haccp", name: "食品安全 HACCP 包", category: "食品制造", description: "需结合企业工艺及适用法规由顾问配置。", docs: 26, forms: 204, level: "需配置" },
];

export const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
  reported: "待分析",
  analysis: "原因分析",
  measure_approval: "措施待审批",
  implementing: "整改执行中",
  verification: "待验证",
  closed: "已关闭",
};

export function seedDemoState(): DemoState {
  return {
    role: "consultant",
    tenantId: "ningbo",
    organizations: structuredClone(SEED_ORGANIZATIONS),
    completedCourses: ["course-policy"],
    approvalState: {},
    issues: [
      {
        id: "NCR-2026-041",
        tenantId: "ningbo",
        title: "冷轧板硬度超出控制上限",
        source: "来料检验",
        clause: "8.4.2 · 8.7 · 10.2",
        department: "采购部",
        owner: "陈刚",
        approver: "王强",
        dueDate: "2026-11-30",
        severity: "较高",
        status: "measure_approval",
        description: "供应商批次 CR-2411 的抽检硬度高于图纸上限，已隔离同批 2.6 吨材料。",
        rootCause: "供应商热处理参数变更未按变更流程通知，来料检验抽样方案也未覆盖硬度波动风险。",
        correctiveAction: "补充供应商工艺变更告知条款；本批全检后按结果处置；更新来料检验作业指导书并对采购、检验岗位培训。",
        verification: "",
        logs: [
          { id: "ncr-log-1", at: "11-22 09:12", actor: "林芳", action: "开立不符合项", note: "附来料检验报告，关联条款 8.4.2 / 8.7" },
          { id: "ncr-log-2", at: "11-22 10:04", actor: "陈刚", action: "完成原因分析", note: "已提交纠正措施，等待部门负责人审批" },
        ],
      },
      {
        id: "NCR-2026-038",
        tenantId: "ningbo",
        title: "冲压设备点检记录连续两日缺项",
        source: "过程审核",
        clause: "7.1.3 · 8.5.1",
        department: "生产部",
        owner: "王强",
        approver: "李敏",
        dueDate: "2026-12-02",
        severity: "一般",
        status: "implementing",
        description: "2 号冲压设备夜班点检记录未填写压力表状态，设备运行未发现异常。",
        rootCause: "换班交接中点检表责任人不清，现场表单版本未同步增加夜班确认项。",
        correctiveAction: "修订点检表并调整夜班岗位交接清单，班组长每天复核一周。",
        verification: "",
        logs: [{ id: "ncr-log-3", at: "11-21 15:20", actor: "王强", action: "措施审批通过", note: "要求一周后由质量人员抽查执行记录" }],
      },
      {
        id: "NCR-2026-031",
        tenantId: "ningbo",
        title: "客户退货外观划伤未按时完成验证",
        source: "客户投诉",
        clause: "8.5.5 · 10.2",
        department: "品质部",
        owner: "林芳",
        approver: "李敏",
        dueDate: "2026-11-28",
        severity: "较高",
        status: "verification",
        description: "客户反馈出货批次有 3 件表面划伤，包装工序防护措施已经调整。",
        rootCause: "包装隔离材料在搬运中易移位，最终检验未覆盖包装后的接触面。",
        correctiveAction: "更换定位式隔板，增加包装后抽检并更新出货检验表。",
        verification: "措施已执行 14 天，待抽查最近 3 个出货批次并记录结果。",
        logs: [{ id: "ncr-log-4", at: "11-20 16:48", actor: "李敏", action: "提交效果验证", note: "等待质量管理者确认最近 3 个批次记录" }],
      },
      {
        id: "NCR-2026-044",
        tenantId: "ningbo",
        title: "首件检验记录缺少关键尺寸结果",
        source: "过程检查",
        clause: "8.5.1 · 8.6",
        department: "生产部",
        owner: "张伟",
        approver: "王强",
        dueDate: "2026-12-03",
        severity: "一般",
        status: "reported",
        description: "早班首件检验表未填写孔径尺寸实测值，产品已暂缓流转，等待补充记录并确认影响范围。",
        rootCause: "",
        correctiveAction: "",
        verification: "",
        logs: [{ id: "ncr-log-5", at: "今天 08:26", actor: "张伟", action: "开立不符合项", note: "已暂停该工序流转并通知班组长复核" }],
      },
    ],
    activity: [
      { id: "activity-1", at: "今天 09:12", text: "不符合项 NCR-2026-041 已提交措施审批", actor: "陈刚", tenantId: "ningbo" },
      { id: "activity-2", at: "今天 08:40", text: "设备日常点检表完成归档", actor: "王强", tenantId: "ningbo" },
      { id: "activity-3", at: "昨天 16:18", text: "2027 年度培训计划已发起审批", actor: "陈红", tenantId: "ningbo" },
      { id: "activity-4", at: "昨天 14:05", text: "供应商准入评价退回补充审核结论", actor: "李敏", tenantId: "ningbo" },
      { id: "activity-5", at: "11-20 11:24", text: "内部审核计划完成审批并归档", actor: "林芳", tenantId: "ningbo" },
      { id: "activity-6", at: "今天 08:26", text: "首件检验记录缺项已报告", actor: "张伟", tenantId: "ningbo" },
    ],
  };
}
