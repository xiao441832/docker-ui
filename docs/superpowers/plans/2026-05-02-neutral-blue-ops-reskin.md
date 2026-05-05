# Neutral Blue Operations Reskin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert DweebUI into a Chinese, neutral, white-blue operations management UI while preserving existing layout, routes, Docker behavior, permissions, and HTMX interactions.

**Architecture:** Keep Tabler as the base UI framework and add `public/css/ops-theme.css` as a focused override layer loaded after Tabler/demo/meters CSS. Update EJS templates and partial HTML for Chinese visible text and neutral branding, while preserving existing `hx-*`, form names, route URLs, and controller control-flow. For dynamic state labels, keep raw English state values in HTMX trigger ids and introduce separate Chinese display labels.

**Tech Stack:** Node.js, Express, EJS `.html` templates, Tabler CSS, HTMX, HTMX SSE, ApexCharts, plain CSS.

---

## File Structure

- Create `public/css/ops-theme.css`: all theme tokens, Tabler variable overrides, component styling, responsive fixes, and white-blue visual language.
- Modify all top-level `views/*.html`: load `/css/ops-theme.css` after existing CSS, keep existing scripts and HTMX attributes.
- Modify `views/partials/navbar.html`: neutral Chinese brand, Chinese navigation, account menu, theme toggle styling, no school-related text or graphics.
- Modify `views/partials/footer.html`: Chinese neutral footer text and links.
- Modify `views/partials/sidebar.html`: Chinese account/settings menu labels.
- Modify `views/login.html` and `views/register.html`: Chinese auth copy and neutral white-blue entry styling.
- Modify `views/dashboard.html`: Chinese metric labels, themed metric cards, chart colors, modal loading copy.
- Modify `views/partials/containerFull.html` and `views/partials/containerSimple.html`: themed container cards, Chinese visible status placeholders, raw HTMX state values preserved.
- Modify `controllers/dashboard.js` and `controllers/portal.js`: map raw container states to Chinese display labels without changing action conditions.
- Modify `views/apps.html`, `views/partials/appCard.html`, and `controllers/apps.js`: Chinese Apps page controls, buttons, category labels, badges, upload alerts.
- Modify admin/resource pages: `views/images.html`, `views/volumes.html`, `views/networks.html`, `views/users.html`, `views/syslogs.html`, `views/account.html`, `views/settings.html`, `views/variables.html`, `views/supporters.html`, `views/portal.html`.
- Modify modal templates in `views/modals/*.html`: Chinese labels/buttons and theme-compatible form structure.
- Use Playwright/browser verification and grep checks because this repo has no automated test suite.

## Task 1: Theme CSS And Global Loading

**Files:**
- Create: `public/css/ops-theme.css`
- Modify: `views/account.html`
- Modify: `views/apps.html`
- Modify: `views/dashboard.html`
- Modify: `views/images.html`
- Modify: `views/login.html`
- Modify: `views/networks.html`
- Modify: `views/portal.html`
- Modify: `views/register.html`
- Modify: `views/settings.html`
- Modify: `views/supporters.html`
- Modify: `views/syslogs.html`
- Modify: `views/users.html`
- Modify: `views/variables.html`
- Modify: `views/volumes.html`

- [ ] **Step 1: Create the theme CSS file**

Add `public/css/ops-theme.css` with this complete initial content:

```css
:root {
  --ops-blue-900: #0a4f92;
  --ops-blue-800: #0a64b7;
  --ops-blue-700: #1677d2;
  --ops-blue-100: #e8f2ff;
  --ops-blue-050: #f4f8fc;
  --ops-border: #d5e4f3;
  --ops-border-strong: #bdd6ef;
  --ops-text: #0b2c4d;
  --ops-muted: #607c99;
  --ops-surface: #ffffff;
  --ops-success: #1a9b5a;
  --ops-warning: #c77711;
  --ops-danger: #d9534f;
  --ops-radius: 6px;
  --ops-radius-sm: 5px;
  --ops-shadow: 0 8px 20px rgba(10, 79, 146, 0.06);

  --tblr-primary: var(--ops-blue-800);
  --tblr-primary-rgb: 10, 100, 183;
  --tblr-body-color: var(--ops-text);
  --tblr-body-bg: var(--ops-blue-050);
  --tblr-border-color: var(--ops-border);
  --tblr-card-border-radius: var(--ops-radius);
  --tblr-border-radius: var(--ops-radius);
}

body {
  background: var(--ops-blue-050);
  color: var(--ops-text);
  font-family: "Inter Var", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

a {
  color: var(--ops-blue-800);
}

a:hover {
  color: var(--ops-blue-900);
}

.page,
.page-wrapper,
.page-body {
  background: var(--ops-blue-050);
}

.container-xl,
.container-tight {
  max-width: 1320px;
}

.navbar {
  background: var(--ops-surface);
  border-bottom: 1px solid var(--ops-border);
  box-shadow: 0 1px 0 rgba(10, 79, 146, 0.03);
}

.ops-navbar-primary {
  background: var(--ops-blue-900);
  color: #fff;
}

.ops-navbar-primary .nav-link,
.ops-navbar-primary .navbar-brand,
.ops-navbar-primary .navbar-brand:hover {
  color: #fff;
}

.ops-brand-mark {
  display: inline-grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border-radius: var(--ops-radius);
  background: #fff;
  color: var(--ops-blue-900);
  font-weight: 800;
  letter-spacing: 0;
}

.ops-brand-title {
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0;
}

.navbar .nav-link {
  border-radius: var(--ops-radius-sm);
  font-weight: 600;
}

.navbar .nav-link:hover,
.navbar .nav-link:focus {
  background: rgba(232, 242, 255, 0.16);
}

.card,
.dropdown-menu,
.modal-content,
.list-group-item,
.accordion-item {
  background: var(--ops-surface);
  border-color: var(--ops-border);
  border-radius: var(--ops-radius);
}

.card {
  box-shadow: var(--ops-shadow);
}

.card-sm {
  border-left: 4px solid var(--ops-blue-800);
}

.card-title,
.h1,
.h2,
.h3,
h1,
h2,
h3,
h4,
h5 {
  color: var(--ops-text);
  letter-spacing: 0;
}

.text-muted,
.text-secondary {
  color: var(--ops-muted) !important;
}

.btn {
  border-radius: var(--ops-radius-sm);
  font-weight: 600;
}

.btn-primary,
.btn-info {
  background: var(--ops-blue-800);
  border-color: var(--ops-blue-800);
  color: #fff;
}

.btn-primary:hover,
.btn-info:hover {
  background: var(--ops-blue-900);
  border-color: var(--ops-blue-900);
}

.btn-action {
  color: var(--ops-muted);
  border-radius: var(--ops-radius-sm);
}

.btn-action:hover {
  background: var(--ops-blue-100);
  color: var(--ops-blue-900);
}

.form-control,
.form-select,
.input-group-flat .form-control {
  background: #fbfdff;
  border-color: #cbdced;
  border-radius: var(--ops-radius-sm);
  color: var(--ops-text);
}

.form-control:focus,
.form-select:focus {
  border-color: var(--ops-blue-800);
  box-shadow: 0 0 0 0.2rem rgba(10, 100, 183, 0.12);
}

.badge {
  border-radius: var(--ops-radius-sm);
  font-weight: 600;
}

.ops-status-running,
.text-green {
  color: var(--ops-success) !important;
}

.ops-status-stopped,
.text-red {
  color: var(--ops-danger) !important;
}

.ops-status-paused,
.text-orange,
.text-yellow {
  color: var(--ops-warning) !important;
}

.ops-status-info,
.text-blue {
  color: var(--ops-blue-800) !important;
}

.bg-green,
.bg-blue,
.bg-purple,
.bg-orange {
  background: var(--ops-blue-800) !important;
}

.avatar {
  border-radius: var(--ops-radius);
}

.meter {
  height: 8px;
  padding: 0;
  background: #e5eef8;
  border-radius: 999px;
  box-shadow: none;
}

.meter > span {
  background: var(--ops-blue-800);
  border-radius: 999px;
  box-shadow: none;
}

.meter > span::after,
.animate > span > span {
  display: none;
}

.meter.orange > span {
  background: var(--ops-warning);
}

.meter.red > span {
  background: var(--ops-danger);
}

.meter.green > span {
  background: var(--ops-success);
}

.meter.blue > span,
.meter.purple > span {
  background: var(--ops-blue-800);
}

.modal-header,
.modal-footer,
.card-footer {
  border-color: var(--ops-border);
}

.pagination .page-link {
  color: var(--ops-blue-800);
  border-color: var(--ops-border);
}

.alert {
  border-radius: var(--ops-radius);
  border-color: var(--ops-border);
}

.ops-auth-shell {
  background:
    linear-gradient(180deg, rgba(232, 242, 255, 0.9), rgba(244, 248, 252, 0.95)),
    var(--ops-blue-050);
}

.ops-auth-card {
  border: 1px solid var(--ops-border);
  box-shadow: 0 16px 40px rgba(10, 79, 146, 0.10);
}

@media (max-width: 767.98px) {
  .navbar .container-xl {
    gap: 0.75rem;
  }

  .ops-brand-title {
    font-size: 0.95rem;
  }

  .card-body {
    padding: 1rem;
  }
}
```

- [ ] **Step 2: Load the theme file in every top-level view**

In each `views/*.html`, insert this stylesheet after the existing Tabler/demo/meters CSS links and before page scripts:

```html
<link href="/css/ops-theme.css" rel="stylesheet"/>
```

Concrete examples:

```html
<link href="/css/tabler.min.css" rel="stylesheet"/>
<link href="/css/demo.min.css" rel="stylesheet"/>
<link href="/css/ops-theme.css" rel="stylesheet"/>
```

For `views/dashboard.html` and `views/portal.html`, keep `meters.css` and add the theme after it:

```html
<link href="/css/tabler.min.css" rel="stylesheet"/>
<link href="/css/meters.css" rel="stylesheet"/>
<link href="/css/ops-theme.css" rel="stylesheet"/>
```

- [ ] **Step 3: Verify every top-level view loads the theme**

Run:

```powershell
$missing = Get-ChildItem views -Filter *.html | Where-Object { (Get-Content -Raw $_.FullName) -notmatch '/css/ops-theme.css' }
$missing | Select-Object -ExpandProperty Name
```

Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add public/css/ops-theme.css views/*.html
git commit -m "feat: add neutral blue theme foundation"
```

## Task 2: Shared Chrome And Neutral Chinese Branding

**Files:**
- Modify: `views/partials/navbar.html`
- Modify: `views/partials/footer.html`
- Modify: `views/partials/sidebar.html`

- [ ] **Step 1: Replace image brand with neutral text brand in navbar**

In `views/partials/navbar.html`, replace the current `navbar-brand` block that renders `/img/logo.png` and `/img/dweebui.svg` with:

```html
<h1 class="navbar-brand navbar-brand-autodark d-none-navbar-horizontal pe-0">
  <a href="/dashboard" class="d-flex align-items-center gap-2 text-decoration-none">
    <span class="ops-brand-mark">运</span>
    <span class="ops-brand-title">运维管理平台</span>
  </a>
</h1>
```

Do not add school-related images, icons, or words.

- [ ] **Step 2: Apply primary navbar class**

Change the first header opening tag from:

```html
<header class="navbar navbar-expand-md d-print-none py-0">
```

to:

```html
<header class="navbar navbar-expand-md d-print-none py-0 ops-navbar-primary">
```

- [ ] **Step 3: Chinese account menu**

In the user dropdown in `views/partials/navbar.html`, replace visible menu text:

```html
<a href="/account" class="dropdown-item">账号</a>
<a href="/settings" class="dropdown-item">设置</a>
<a href="/logout" class="dropdown-item">退出登录</a>
```

Keep the same URLs and classes.

- [ ] **Step 4: Chinese navigation labels**

Replace only the visible text inside `.nav-link-title`:

```html
仪表盘
镜像
数据卷
网络
应用
用户
系统日志
```

Keep the existing `href`, SVGs, and `nav-link` structure.

- [ ] **Step 5: Chinese theme toggle tooltips**

Replace theme button titles:

```html
title="切换为深色模式"
title="切换为浅色模式"
```

Keep `value="dark-theme"` and `value="light-theme"` unchanged.

- [ ] **Step 6: Chinese footer**

In `views/partials/footer.html`, replace visible labels:

```html
文档
许可证
源码
支持项目
版权所有 © 2023 - 2024
运维管理平台
保留所有权利。
```

Keep existing links and version link unchanged unless the text itself is visible.

- [ ] **Step 7: Chinese sidebar**

In `views/partials/sidebar.html`, replace visible labels:

```html
菜单
账号
设置
其他
支持者
```

Keep `href="/account"`, `href="/settings"`, and `href="/supporters"` unchanged.

- [ ] **Step 8: Verify forbidden visible branding is absent from shared chrome**

Run:

```powershell
rg -n "DweebUI|School|Campus|Lab|学校|校园|实验室|课程|教务" views/partials
```

Expected: no output, except links in footer may still contain upstream GitHub URLs if they are not visible labels. If URLs appear, inspect them manually and leave them if the visible text is neutral.

- [ ] **Step 9: Commit**

```bash
git add views/partials/navbar.html views/partials/footer.html views/partials/sidebar.html
git commit -m "feat: localize shared navigation chrome"
```

## Task 3: Chinese Auth Pages

**Files:**
- Modify: `views/login.html`
- Modify: `views/register.html`

- [ ] **Step 1: Update login body class and brand**

In `views/login.html`, change:

```html
<body  class=" d-flex flex-column">
```

to:

```html
<body class="d-flex flex-column ops-auth-shell">
```

Replace the two logo image sections with:

```html
<div class="text-center mb-4">
  <div class="d-inline-flex align-items-center gap-2">
    <span class="ops-brand-mark">运</span>
    <span class="ops-brand-title">运维管理平台</span>
  </div>
</div>
```

- [ ] **Step 2: Update login card copy**

In `views/login.html`, change the card opening from:

```html
<div class="card card-md">
```

to:

```html
<div class="card card-md ops-auth-card">
```

Replace visible labels:

```html
<h2 class="h2 text-center mb-4">登录账号</h2>
<label class="form-label">邮箱地址</label>
<label class="form-label">密码</label>
<span class="form-check-label">记住我</span>
<a href="#">忘记密码</a>
<button type="submit" class="btn btn-primary w-100">登录</button>
<div class="text-center text-muted mt-2">
  还没有账号？ <a href="/register" tabindex="-1">注册</a>
</div>
```

Keep input `id`, `name`, and form action unchanged.

- [ ] **Step 3: Update register body and brand**

In `views/register.html`, change:

```html
<body class="d-flex flex-column">
```

to:

```html
<body class="d-flex flex-column ops-auth-shell">
```

Replace logo image sections with the same neutral brand block from Step 1.

- [ ] **Step 4: Update register copy**

In `views/register.html`, update visible text:

```html
<h1 class="mt-1">欢迎使用运维管理平台</h1>
<p class="text-muted">账号信息会保存在本地 SQLite 数据库中。</p>
<label class="form-label">姓名</label>
<label class="form-label">用户名</label>
<label class="form-label">邮箱地址</label>
<label class="form-label">密码</label>
<label class="form-label">确认密码</label>
<label class="form-label" title="请输入部署配置中的 SECRET 值">SECRET</label>
<a href="/login">登录</a>
<button type="submit" class="btn btn-primary">注册</button>
```

Keep form field names unchanged.

- [ ] **Step 5: Verify auth pages have no legacy brand text**

Run:

```powershell
rg -n "DweebUI|Login to your account|Email address|Password|Register|School|Campus|Lab|学校|校园|实验室|课程|教务" views/login.html views/register.html
```

Expected: no output except `title` text may include `SECRET`, which is allowed.

- [ ] **Step 6: Commit**

```bash
git add views/login.html views/register.html
git commit -m "feat: localize authentication screens"
```

## Task 4: Dashboard Static Surface

**Files:**
- Modify: `views/dashboard.html`
- Modify: `views/portal.html`

- [ ] **Step 1: Update page titles**

Change:

```html
<title>DweebUI - Dashboard</title>
```

to:

```html
<title>运维管理平台 - 仪表盘</title>
```

In `views/portal.html`, use:

```html
<title>运维管理平台 - 门户</title>
```

- [ ] **Step 2: Update dashboard metric labels**

In `views/dashboard.html`, replace visible metric fallback labels:

```html
<label class="cpu-text mb-1" for="cpu">处理器 0%</label>
<label class="ram-text mb-1" for="ram">内存 0%</label>
<label id="net-text" class="net-text mb-1" for="network">下行: 0MB  上行: 0MB</label>
<label class="disk-text mb-1" for="disk">磁盘 0%</label>
```

Keep the HTMX `name="CPU"`, `name="RAM"`, `name="NET"`, and `name="DISK"` values unchanged because the controller uses them.

- [ ] **Step 3: Add theme-friendly metric card classes**

For each metric card in `views/dashboard.html`, keep `card card-sm` and add a semantic class:

```html
<div class="card card-sm ops-metric-card">
```

If a card needs a stronger left accent, set inline class only:

```html
<div class="card card-sm ops-metric-card ops-metric-card-primary">
```

Do not add inline colors.

- [ ] **Step 4: Update modal loading copy**

In `views/dashboard.html`, replace:

```html
<h5 class="modal-title">Loading</h5>
```

with:

```html
<h5 class="modal-title">加载中</h5>
```

Replace:

```html
<h5 class="modal-title">Logs</h5>
<h4>Logs:</h4>
<pre>No logs available</pre>
<button type="button" class="btn me-auto" data-bs-dismiss="modal">Close</button>
Refresh
```

with:

```html
<h5 class="modal-title">日志</h5>
<h4>日志：</h4>
<pre>暂无日志</pre>
<button type="button" class="btn me-auto" data-bs-dismiss="modal">关闭</button>
刷新
```

Keep modal ids and `onclick="viewLogs(this)"` unchanged.

- [ ] **Step 5: Update chart colors**

In `views/dashboard.html` and `views/portal.html`, change the ApexCharts colors array from:

```js
colors: [tabler.getColor("primary"), tabler.getColor("gray-600")],
```

to:

```js
colors: ["#0a64b7", "#607c99"],
```

- [ ] **Step 6: Verify controller contract is unchanged**

Run:

```powershell
rg -n 'name="CPU"|name="RAM"|name="NET"|name="DISK"|hx-ext="sse"|sse-connect="/sse"|data-hx-post="/dashboard/updates"' views/dashboard.html views/portal.html
```

Expected: existing HTMX/SSE hooks are still present.

- [ ] **Step 7: Commit**

```bash
git add views/dashboard.html views/portal.html
git commit -m "feat: reskin dashboard shell"
```

## Task 5: Dynamic Container Cards And State Labels

**Files:**
- Modify: `views/partials/containerFull.html`
- Modify: `views/partials/containerSimple.html`
- Modify: `controllers/dashboard.js`
- Modify: `controllers/portal.js`

- [ ] **Step 1: Add separate display placeholder in container card templates**

In both `views/partials/containerFull.html` and `views/partials/containerSimple.html`, find the visible status text:

```html
AppState
```

inside the status label span, and change only the visible text occurrence to:

```html
AppStateLabel
```

Do not change `id="AppState"`, button ids, or other `AppState` placeholders used by HTMX. Raw state values must remain in element ids for `req.header('hx-trigger')`.

- [ ] **Step 2: Chinese action and menu text in card templates**

In both card templates, replace visible dropdown button text:

```html
Details -> 详情
Logs -> 日志
Edit -> 编辑
Update -> 更新
Uninstall -> 卸载
Hide -> 隐藏
Reset View -> 重置视图
Permissions -> 权限
```

Keep `id`, `name`, `data-hx-post`, `data-hx-get`, and `data-hx-target` unchanged.

- [ ] **Step 3: Add a state label helper in dashboard controller**

In `controllers/dashboard.js`, add this helper near `createCard`:

```js
function displayStateLabel(state) {
    switch (state) {
        case 'running':
            return '运行中';
        case 'exited':
        case 'stopped':
            return '已停止';
        case 'paused':
            return '已暂停';
        case 'installing':
            return '安装中';
        case 'starting':
            return '启动中';
        case 'stopping':
            return '停止中';
        case 'restarting':
            return '重启中';
        default:
            return state || '未知';
    }
}
```

- [ ] **Step 4: Use separate raw state and display label in dashboard createCard**

In `controllers/dashboard.js`, inside `createCard`, keep raw `state` for `AppState`, and add `displayState` after the switch:

```js
let displayState = displayStateLabel(state);
card = card.replace(/AppStateLabel/g, displayState);
card = card.replace(/AppState/g, state);
```

The final replacement order must place `AppStateLabel` before `AppState`, so `AppState` does not partially alter `AppStateLabel`.

- [ ] **Step 5: Update action status helper without changing action conditions**

In `controllers/dashboard.js`, change the inner `status(state)` function return to show Chinese labels while preserving the raw `state` argument:

```js
function status (state) {
    return(`<span class="ops-status-info align-items-center lh-1"><svg xmlns="http://www.w3.org/2000/svg" class="icon-tabler icon-tabler-point-filled" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"> <path stroke="none" d="M0 0h24v24H0z" fill="none"></path> <path d="M12 7a5 5 0 1 1 -4.995 5.217l-.005 -.217l.005 -.217a5 5 0 0 1 4.995 -4.783z" stroke-width="0" fill="currentColor"></path></svg>
                    ${displayStateLabel(state)}
            </span>`);
}
```

Do not change the `if ((action == 'start') && (value == 'stopped'))` conditions.

- [ ] **Step 6: Update metrics HTML returned by dashboard controller**

In `controllers/dashboard.js`, update visible strings in `Stats`:

```js
const metricLabels = {
    CPU: '处理器',
    RAM: '内存',
    NET: '网络',
    DISK: '磁盘'
};
```

For NET response, use:

```js
let net = `<div class="font-weight-medium"><label class="cpu-text mb-1">下行:${down}MB  上行:${up}MB</label></div>
            <div class="cpu-bar meter animate ${color}"><span style="width:20%"><span></span></span></div>`;
```

For other metrics, use:

```js
let info = `<div class="font-weight-medium"> <label class="cpu-text mb-1">${metricLabels[name] || name} ${value}%</label></div>
            <div class="cpu-bar meter animate ${color}"> <span style="width:${value}%"><span></span></span> </div>`;
```

- [ ] **Step 7: Mirror state label changes in portal controller**

In `controllers/portal.js`, apply the same `displayStateLabel` helper, `AppStateLabel` replacement before `AppState`, and Chinese `status(state)` display. Keep raw action condition values unchanged.

- [ ] **Step 8: Verify raw states remain available**

Run:

```powershell
rg -n 'AppStateLabel|id="AppState"|displayStateLabel|value == .stopped.|value == .paused.|value == .running.' views/partials/containerFull.html views/partials/containerSimple.html controllers/dashboard.js controllers/portal.js
```

Expected: both templates contain `AppStateLabel` and `id="AppState"`; both controllers contain `displayStateLabel`; action conditions still compare English values.

- [ ] **Step 9: Commit**

```bash
git add views/partials/containerFull.html views/partials/containerSimple.html controllers/dashboard.js controllers/portal.js
git commit -m "feat: localize dynamic container cards"
```

## Task 6: Apps Page, App Cards, And Category Badges

**Files:**
- Modify: `views/apps.html`
- Modify: `views/partials/appCard.html`
- Modify: `controllers/apps.js`

- [ ] **Step 1: Update Apps page title and headings**

In `views/apps.html`, replace:

```html
<title>DweebUI - Apps</title>
```

with:

```html
<title>运维管理平台 - 应用</title>
```

Replace visible text:

```html
Apps -> 应用
of -> / 共
Category: -> 分类：
Everything -> 全部
Default Templates -> 默认模板
Compose Files -> Compose 文件
Import -> 导入
Search -> 搜索
prev -> 上一页
next -> 下一页
```

- [ ] **Step 2: Replace category submit inputs with Chinese button labels**

In `views/apps.html`, replace each category input like:

```html
<li><input type="submit" class="dropdown-item" name="search" value="Tools"></li>
```

with a button that preserves the submitted English value:

```html
<li><button type="submit" class="dropdown-item" name="search" value="Tools">工具</button></li>
```

Use this mapping:

```text
Other -> 其他
Productivity -> 生产力
Tools -> 工具
Dashboard -> 仪表盘
Communication -> 通信
Media -> 媒体
CMS -> 内容管理
Monitoring -> 监控
LDAP -> LDAP
Arr -> Arr
Paid -> 付费
Database -> 数据库
Gaming -> 游戏
Finance -> 财务
Networking -> 网络
Authentication -> 认证
Development -> 开发
Downloader -> 下载
```

- [ ] **Step 3: Update search placeholder**

Fix the existing mojibake placeholder in `views/apps.html` to:

```html
<input type="search" class="form-control me-2" name="search" placeholder="搜索应用...">
```

- [ ] **Step 4: Update app card visible buttons**

In `views/partials/appCard.html`, replace:

```html
Learn More
Install
```

with:

```html
了解详情
安装
```

Remove mojibake spacer characters and use CSS spacing through existing icon margins or plain spaces.

- [ ] **Step 5: Add category label helper in apps controller**

In `controllers/apps.js`, add:

```js
function CategoryLabel(category) {
  switch (category) {
    case 'Other': return '其他';
    case 'Productivity': return '生产力';
    case 'Tools': return '工具';
    case 'Dashboard': return '仪表盘';
    case 'Communication': return '通信';
    case 'Media': return '媒体';
    case 'CMS': return '内容管理';
    case 'Monitoring': return '监控';
    case 'LDAP': return 'LDAP';
    case 'Arr': return 'Arr';
    case 'Database': return '数据库';
    case 'Paid': return '付费';
    case 'Gaming': return '游戏';
    case 'Finance': return '财务';
    case 'Networking': return '网络';
    case 'Authentication': return '认证';
    case 'Development': return '开发';
    case 'Media Server': return '媒体服务';
    case 'Downloaders': return '下载';
    default: return category || '其他';
  }
}
```

- [ ] **Step 6: Update CatagoryColor output labels**

In `controllers/apps.js`, update each `CatagoryColor` return to render `CategoryLabel(category)` while preserving existing color classes. Example:

```js
case 'Tools':
  return `<span class="badge bg-blue-lt">${CategoryLabel(category)}</span> `;
```

For `Paid`, keep the title but translate it:

```js
case 'Paid':
  return `<span class="badge bg-red-lt" title="该产品为付费产品或包含付费功能。">${CategoryLabel(category)}</span> `;
```

- [ ] **Step 7: Update upload alerts**

In `controllers/apps.js`, replace visible alert text:

```text
Template(s) Uploaded! -> 模板已上传
Template already exists -> 模板已存在
```

Keep alert classes and redirect behavior unchanged.

- [ ] **Step 8: Verify category values still use English for search**

Run:

```powershell
rg -n 'name="search" value="Tools"|name="search" value="Media"|function CategoryLabel|function CatagoryColor' views/apps.html controllers/apps.js
```

Expected: English `value` attributes remain in `views/apps.html`; `CategoryLabel` and `CatagoryColor` both exist.

- [ ] **Step 9: Commit**

```bash
git add views/apps.html views/partials/appCard.html controllers/apps.js
git commit -m "feat: localize apps catalog"
```

## Task 7: Static Admin Pages And Resource Lists

**Files:**
- Modify: `views/images.html`
- Modify: `views/volumes.html`
- Modify: `views/networks.html`
- Modify: `views/users.html`
- Modify: `views/syslogs.html`
- Modify: `views/account.html`
- Modify: `views/settings.html`
- Modify: `views/variables.html`
- Modify: `views/supporters.html`

- [ ] **Step 1: Update page titles**

Use these title replacements:

```html
运维管理平台 - 镜像
运维管理平台 - 数据卷
运维管理平台 - 网络
运维管理平台 - 用户
运维管理平台 - 系统日志
运维管理平台 - 账号
运维管理平台 - 设置
运维管理平台 - 变量
运维管理平台 - 支持者
```

- [ ] **Step 2: Chinese common table/list controls**

Across the files in this task, replace visible labels while keeping names and URLs:

```text
Refresh -> 刷新
Search -> 搜索
New Image -> 新建镜像
Images -> 镜像
Volumes -> 数据卷
Networks -> 网络
Users -> 用户
Syslogs -> 系统日志
Account -> 账号
Settings -> 设置
Variables -> 变量
Supporters -> 支持者
Name -> 名称
Created -> 创建时间
Size -> 大小
Driver -> 驱动
Scope -> 范围
Remove -> 删除
Close -> 关闭
```

- [ ] **Step 3: Keep list.js hooks intact**

Do not rename classes or ids used by list.js filtering. After editing, verify:

```powershell
rg -n 'list.min.js|new List|id="table-default"|class="table' views/images.html views/volumes.html views/networks.html views/syslogs.html
```

Expected: list.js script references and list ids are still present where they existed before.

- [ ] **Step 4: Verify forbidden words are absent**

Run:

```powershell
rg -n "School|Campus|Lab|学校|校园|实验室|课程|教务" views/images.html views/volumes.html views/networks.html views/users.html views/syslogs.html views/account.html views/settings.html views/variables.html views/supporters.html
```

Expected: no output.

- [ ] **Step 5: Commit**

```bash
git add views/images.html views/volumes.html views/networks.html views/users.html views/syslogs.html views/account.html views/settings.html views/variables.html views/supporters.html
git commit -m "feat: localize admin resource pages"
```

## Task 8: Modal Templates And Permissions UI

**Files:**
- Modify: `views/modals/compose.html`
- Modify: `views/modals/details.html`
- Modify: `views/modals/import.html`
- Modify: `views/modals/json.html`
- Modify: `views/modals/learnmore.html`
- Modify: `views/modals/permissions.html`
- Modify: `views/modals/uninstall.html`
- Modify: `views/partials/user_permissions.html`
- Modify: `controllers/dashboard.js`
- Modify: `controllers/portal.js`

- [ ] **Step 1: Chinese modal titles and buttons**

Use these visible replacements in modal templates:

```text
Details -> 详情
Install -> 安装
Import -> 导入
Learn More -> 了解详情
Permissions -> 权限
Uninstall -> 卸载
Close -> 关闭
Update -> 更新
Cancel -> 取消
Save -> 保存
Loading -> 加载中
Ports -> 端口
Volumes -> 数据卷
Environment -> 环境变量
Labels -> 标签
Network Mode -> 网络模式
Restart Policy -> 重启策略
Container Name -> 容器名称
Image -> 镜像
Protocol -> 协议
External Port -> 外部端口
Internal Port -> 内部端口
```

- [ ] **Step 2: Chinese permission labels**

In `views/partials/user_permissions.html`, replace visible permission labels:

```text
View -> 查看
Start -> 启动
Stop -> 停止
Pause -> 暂停
Restart -> 重启
Logs -> 日志
Edit -> 编辑
Upgrade -> 升级
Uninstall -> 卸载
Select All -> 全选
```

Keep checkbox `name` and `value` attributes unchanged because controllers parse English permission keys.

- [ ] **Step 3: Update permission update button responses**

In both `controllers/dashboard.js` and `controllers/portal.js`, replace dynamic update button responses with Chinese visible text while preserving ids and hx attributes:

```js
res.send('<button class="btn" type="button" id="confirmed" hx-post="/updatePermissions" hx-swap="outerHTML" hx-trigger="load delay:2s">已更新</button>');
```

and:

```js
res.send('<button class="btn" type="button" id="submit" hx-post="/updatePermissions" hx-vals="#updatePermissions" hx-swap="outerHTML">更新</button>');
```

- [ ] **Step 4: Preserve placeholder tokens in modals**

After editing modals, run:

```powershell
rg -n 'AppName|AppImage|Port0|Volume0|Env0|Label0|PermissionsContainer|PermissionsList|COMPOSE_CONTENT|FormId|ModalName' views/modals views/partials/user_permissions.html
```

Expected: placeholder tokens used by controllers still appear. Do not translate placeholder token names.

- [ ] **Step 5: Commit**

```bash
git add views/modals views/partials/user_permissions.html controllers/dashboard.js controllers/portal.js
git commit -m "feat: localize modal workflows"
```

## Task 9: Final Verification And Polish

**Files:**
- Modify if needed: any file touched by Tasks 1-8

- [ ] **Step 1: Install dependencies**

Run:

```powershell
npm install
```

Expected: dependencies are installed without modifying `package.json`. `package-lock.json` may remain unchanged if dependencies were already installed.

- [ ] **Step 2: Start the app**

Run:

```powershell
$env:PORT='8000'; $env:SECRET='dev-secret'; npm start
```

Expected: console prints `Listening on http://localhost:8000`. If Docker is unavailable, some authenticated dashboard data may be empty, but login/register pages should still render.

- [ ] **Step 3: Browser smoke test public auth pages**

Open:

```text
http://localhost:8000/login
http://localhost:8000/register
```

Expected:

- Both pages use white-blue styling.
- Visible labels are Chinese.
- No school-related words or graphics appear.
- Form fields and buttons do not overflow on desktop or mobile widths.

- [ ] **Step 4: Browser smoke test authenticated pages**

Using an existing local user or a newly registered user with `SECRET=dev-secret`, open:

```text
http://localhost:8000/dashboard
http://localhost:8000/apps
http://localhost:8000/images
http://localhost:8000/volumes
http://localhost:8000/networks
http://localhost:8000/users
http://localhost:8000/syslogs
http://localhost:8000/account
http://localhost:8000/settings
```

Expected:

- Navbar and footer are consistent.
- Cards, tables, filters, buttons, dropdowns, and modals use the white-blue theme.
- Visible text is Chinese where it was part of the app chrome.
- Dynamic container buttons still trigger the same routes.
- HTMX updates do not inject unthemed cards.

- [ ] **Step 5: Mobile visual check**

Use browser devtools or Playwright viewport `390x844` and check:

```text
/login
/register
/dashboard
/apps
```

Expected:

- Navbar toggler opens.
- Brand text fits.
- Cards stack without overlap.
- Buttons and table controls stay usable.

- [ ] **Step 6: Grep for forbidden visible concepts**

Run:

```powershell
rg -n "School|Campus|Lab|Course|Classroom|学校|校园|实验室|课程|教务" views controllers public/css/ops-theme.css
```

Expected: no output.

- [ ] **Step 7: Grep for legacy English chrome**

Run:

```powershell
rg -n "Login to your account|Email address|Remember me|Forgot password|Learn More|Install|Dashboard|Images|Volumes|Networks|Users|Syslogs|Settings|Account|Logout" views controllers
```

Expected: no output for visible app chrome. If a route path or upstream URL appears, inspect and keep only if it is not visible text.

- [ ] **Step 8: Run syntax check**

Run:

```powershell
node --check server.js
node --check router/index.js
node --check controllers/dashboard.js
node --check controllers/portal.js
node --check controllers/apps.js
```

Expected: no syntax errors.

- [ ] **Step 9: Check git diff**

Run:

```powershell
git diff --stat
git status --short
```

Expected: only planned UI/theme files changed.

- [ ] **Step 10: Commit final polish**

If verification required follow-up fixes, commit them:

```bash
git add public/css/ops-theme.css views controllers
git commit -m "fix: polish neutral blue reskin"
```

If there were no follow-up changes, skip this commit.

---

## Self-Review Notes

- Spec coverage: Tasks 1-2 cover the CSS layer, shared shell, and neutral branding. Tasks 3-8 cover auth, dashboard, dynamic HTMX cards, Apps, resource pages, modals, controller-generated HTML, Chinese text, and status semantics. Task 9 covers verification.
- Important contract: `AppState` raw English values must remain for HTMX action logic; `AppStateLabel` is the visible Chinese label.
- Scope control: No task changes routes, database models, Docker operations, sessions, permissions semantics, package dependencies, or frontend framework.
