# 搜会策 SaaS 预览版

基于客户提供的 HTML 原型构建的交互式预览。界面采用 shadcn/ui 中性色，包含顾问工作台、企业体系工作台、九个业务版块、文件与审批、不符合项整改闭环、企业大学、模板市场，以及浅色/深色/跟随系统三种主题。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。顶部角色菜单可切换顾问、企业管理员、部门负责人和普通员工。演示操作保存在浏览器本地，点击“重置演示”恢复种子数据。

## 构建与部署

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Next.js 以静态导出生成 `out/`，Cloudflare 使用 Workers Static Assets 托管。`cloudflare.config.ts` 声明 Worker；`npm run deploy` 发布静态构建，`npm run preview:deploy` 创建分支预览。GitHub 仓库目标为 `cnmbdb/boss-saas`，生产分支为 `main`。

## 演示范围

- 演示角色、企业、表单、审批和整改记录均为模拟数据；本地存储仅作用于当前浏览器。
- 当前版本没有真实登录、服务端权限校验、跨用户同步、文件上传、通知、D1/R2 数据持久化、AI 或外部系统连接。
- 预览页面不应用于录入真实企业或个人敏感数据。
