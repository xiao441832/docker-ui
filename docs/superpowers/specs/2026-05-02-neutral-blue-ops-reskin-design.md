# 中性白蓝运维后台换肤设计

## 背景

DweebUI 当前是 Express + EJS HTML 模板 + Tabler CSS + HTMX 的服务端渲染项目。页面视觉主要分布在 `views/`、`views/partials/`、`views/modals/`、`public/css/`，少量动态片段由 `controllers/` 读取模板或拼接 HTML 后返回。

本次二次开发只做 UI 换肤：保留现有布局、路由、Docker 操作、权限逻辑、HTMX 交互和页面信息架构，不做功能重构。

## 已确认方向

采用“中性白蓝运维后台”风格：

- 界面文案使用中文。
- 视觉上保持白蓝、规整、清爽、有机构后台气质。
- 不出现学校、校园、实验室、课程、教务等具体元素或文案。
- 品牌与标题使用中性表达，例如“运维管理平台”或“容器管理平台”。
- 继续表达容器管理、应用部署、镜像、网络、卷、用户、日志等产品功能。

## 设计目标

1. 让界面从当前深色 Tabler 默认风格变成白蓝、规整、中文化的后台系统。
2. 通过新增主题 CSS 和少量模板调整完成换肤，避免触碰业务逻辑。
3. 让静态页面、动态 HTMX 片段、Modal、登录注册页保持同一套视觉语言。
4. 保留状态色语义，避免运维信息被纯蓝色主题冲淡。

## 非目标

- 不改 Docker 管理行为。
- 不改路由、权限、会话、数据库模型。
- 不引入 React/Vue 等新前端框架。
- 不重做布局结构，不新增复杂动画或营销式页面。
- 不加入任何学校相关图形、文案或业务概念。

## 视觉规范

页面底色使用浅蓝灰，内容表面使用白色。导航、主按钮和重点边线使用深蓝。卡片、表单、下拉、Modal 使用浅蓝灰边框和低阴影，整体偏清晰、稳定、规整。

建议基础颜色：

- 主深蓝：`#0a4f92`
- 主操作蓝：`#0a64b7`
- 浅蓝底：`#f4f8fc`
- 浅蓝强调底：`#e8f2ff`
- 边框色：`#d5e4f3`
- 正文深色：`#0b2c4d`
- 次级文字：`#607c99`
- 表面色：`#ffffff`

状态色保留独立语义：

- 运行中：绿色
- 已停止：红色
- 已暂停：橙色
- 信息/安装中：蓝色

圆角控制在约 `5px` 到 `6px`，避免过度圆润。阴影保持轻量，主要依靠边框建立层级。字体继续优先使用项目已有 Inter 字体；中文回退使用系统中文字体。

## 文案规范

页面可见文案应逐步中文化，优先覆盖导航、登录注册、按钮、状态、表单、Modal 标题、页脚和常见提示。

示例映射：

- Dashboard -> 仪表盘
- Images -> 镜像
- Volumes -> 数据卷
- Networks -> 网络
- Apps -> 应用
- Users -> 用户
- Syslogs -> 系统日志
- Settings -> 设置
- Account -> 账号
- Login -> 登录
- Register -> 注册
- Install -> 安装
- Learn More -> 了解详情
- Running -> 运行中
- Stopped -> 已停止
- Paused -> 已暂停

文案不使用“学校、校园、实验室、课程、教务”等词。若需要品牌名，优先使用“运维管理平台”或“容器管理平台”。

## 改造范围

新增一个主题 CSS 文件，例如 `public/css/ops-theme.css`。该文件在 `tabler.min.css` 之后加载，覆盖 Tabler 变量和常用组件样式。

重点模板：

- `views/partials/navbar.html`：品牌、顶部导航、用户菜单、深浅色切换按钮、中文导航。
- `views/partials/footer.html`：页脚中文化和中性链接文案。
- `views/partials/sidebar.html`：账号/设置侧边菜单中文化。
- `views/dashboard.html`：指标卡、页面底色、容器列表区域、Modal 容器。
- `views/partials/containerFull.html`：动态容器卡片、状态文字、操作按钮外观。
- `views/partials/containerSimple.html`：Portal/简化容器卡片，如保留该页面则同步换肤。
- `views/partials/appCard.html`：应用模板卡片、按钮中文化、分类 badge 外观。
- `views/login.html` 和 `views/register.html`：中文登录注册入口和统一白蓝卡片风格。
- `views/modals/*.html`：Modal 标题、按钮、表单、accordion、权限项的视觉统一。

少量 controller 中拼接 HTML 的地方需要同步中文状态或 class：

- `controllers/dashboard.js`：状态 HTML、指标返回片段、alert、权限更新按钮。
- `controllers/portal.js`：如 Portal 页面保留，需要同步动态容器片段。
- `controllers/apps.js`：分类 badge、上传提示和模板卡片相关动态文案。

## 架构方案

保留 Tabler 作为基础 UI 框架，不修改 `public/css/tabler.min.css`。新增主题 CSS 作为覆盖层，集中管理颜色变量、组件覆盖和响应式细节。

页面模板只做必要的 class、文案、资源引用调整。动态卡片仍由现有 EJS/partial 文件和 controller 逻辑生成。这样可以控制改动面，也方便后续如果要升级 Tabler 或继续做主题切换。

## 交互和数据流

现有交互保持不变：

- 登录注册仍提交到现有 Express 路由。
- Dashboard 仍通过 SSE 和 HTMX 更新容器卡片。
- 指标条仍通过 `/stats` 更新。
- 容器操作仍通过现有 `/dashboard/:action` 路由触发。
- Apps 页的搜索、分类、导入、安装 Modal 保持原流程。

换肤只改变 HTML 文案、CSS 表现和少量动态 HTML 的显示内容。

## 错误和状态处理

错误提示、成功提示、加载中、权限更新、安装中等状态继续使用现有 alert、spinner、button、modal 结构。视觉上统一为白蓝背景、清晰边框、状态色图标或强调色。

状态文案中文化，但保留可识别的运维含义：

- `running` 显示为“运行中”
- `stopped/exited` 显示为“已停止”
- `paused` 显示为“已暂停”
- `installing/starting/stopping/restarting` 显示为“安装中/启动中/停止中/重启中”

## 验证计划

实现后需要至少检查：

- 登录页和注册页在桌面、移动端显示正常。
- Dashboard 指标卡、容器卡、状态色、操作按钮、图表线条显示统一。
- Apps 页面卡片、搜索、分类、分页、导入和安装 Modal 正常。
- Images、Volumes、Networks、Users、Settings、Account、Syslogs 等页面样式统一。
- 所有 Modal 没有文本溢出、按钮拥挤或表单错位。
- 移动端导航展开和用户菜单正常。
- 深浅色切换不破坏白蓝主题，或按最终实现决定固定为浅色主题并移除冲突表现。
- HTMX/SSE 动态更新后的卡片与初始页面风格一致。
- Docker 操作、权限更新和上传模板等行为没有回归。

## 实施边界

实施计划应先建立主题 CSS 和公共头部引用，再逐页覆盖共享组件、Dashboard、Apps、Auth、Modal 和动态片段。每一步都应优先验证视觉一致性和现有交互不变。
