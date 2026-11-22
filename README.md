> [!IMPORTANT]
> **Vibe Coding 说明 / Disclaimer**
>
> 本仓库是作者在 AI 辅助下以 **vibe coding** 方式完成的个人作品：主要通过自然语言描述需求、由 AI 生成和修改代码，作者负责产品想法、体验验证和方向取舍。作者不是专业开发者，也不具备系统的代码审计能力；代码按现状提供，请在使用、部署或二次开发前自行审查、测试并承担相应风险。

<p align="center">
  <img src="public/favicon.svg" alt="Chamber Tracker logo" width="128">
</p>

<h1 align="center">Chamber Tracker 设备资产管理平台</h1>

<p align="center">
  <a href="https://github.com/VirgoooooX/asset-management/releases">
    <img src="https://img.shields.io/github/v/release/VirgoooooX/asset-management?style=for-the-badge" alt="Release" />
  </a>
  <a href="https://github.com/VirgoooooX/asset-management/actions/workflows/ci.yml">
    <img src="https://github.com/VirgoooooX/asset-management/actions/workflows/ci.yml/badge.svg" alt="CI" />
  </a>
  <a href="https://react.dev">
    <img src="https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  </a>
  <a href="https://vitejs.dev">
    <img src="https://img.shields.io/badge/Build-Vite%205-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 5" />
  </a>
  <a href="https://www.typescriptlang.org">
    <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  </a>
  <a href="https://nodejs.org">
    <img src="https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22" />
  </a>
  <a href="https://www.sqlite.org">
    <img src="https://img.shields.io/badge/Database-SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-AGPL--3.0-green?style=for-the-badge" alt="License" />
  </a>
</p>

> **Chamber Tracker** 是一套面向实验室、可靠性测试团队与设备共享场景的**设备资产与占用管理系统**。
>
> 核心目标是：把环境箱等关键设备的资产档案、使用排期、维修校准、项目成本与异常告警聚合到同一个工作台，让团队可以清楚知道**设备在哪里、谁在用、何时归还、是否可用、成本如何沉淀**。

---

## 📸 应用预览

### 1. 设备健康度与异常概览
![Chamber Tracker Dashboard](docs/images/dashboard-preview.png)

### 2. 可视化设备占用时间线
![Chamber Tracker Timeline](docs/images/timeline-preview.png)

---

## 🌟 核心特性

- 📊 **Bento 风格资产健康看板**
  可用 / 使用中 / 维护中分段状态条、周期使用率环形仪表盘（7 天 / 30 天 / 90 天及自定义窗口），并聚合逾期占用、维修工单与校准到期提醒卡片，点击即可跳转处理。
- 📅 **甘特式排程时间线与防重叠校验**
  按设备维度展示占用区间，支持缩放、跳转到指定日期、悬浮滚动条与月份吸顶指示；前后端双重校验，阻止同一设备的时间重叠与"未结束占用"冲突。
- 🔄 **使用记录驱动状态 + SSE 实时同步**
  后端根据使用记录自动重算设备占用状态，并通过 `/api/events`（Server-Sent Events）推送资产、使用记录、维修单变更，多终端协同无需手动刷新。
- 🛠️ **维修与校准闭环**
  支持维修询价、待维修、维修中、完成等流程（供应商、报价、附件、预计返还日期），配合独立的校准管理视图与异常监控 / 通知中心，在设备不可用或即将过期时提前暴露风险。
- 🧪 **产品专案、测试项目与设备能力档案**
  维护客户产品专案、测试项目的多阶段温湿度剖面、资产能力参数、设备分类，以及设备图片 / 铭牌 / 附件。
- 💰 **项目成本报表**
  基于设备小时费率（含分类默认费率）、占用时长与成本快照沉淀项目成本，支持按设备 / 项目 / 使用人 / 分类多维聚合、趋势图表与 Excel（`.xlsx`）导出。
- 🔐 **角色权限、账号审批与操作审计**
  提供 `admin` / `manager` / `user` 三级角色，新注册用户需管理员审批；关键操作写入审计日志；个人偏好云端同步。
- 🌐 **中英双语与浅 / 深色主题**
  内置中英文切换与浅色 / 深色外观设置。

---

## 🏗️ 架构与数据流

Chamber Tracker 采用 React + Redux Toolkit 前端，配合 Express + SQLite（`better-sqlite3`）后端提供 REST API 与 SSE 事件流。生产环境下后端可直接托管前端构建产物，打包为单个 Docker 镜像。

```mermaid
graph TD
    UI["React 18 + MUI + ECharts<br/>(路由级懒加载)"] -->|typed hooks / async thunks| Store["Redux Toolkit Store"]
    Store -->|apiFetch + 自动刷新令牌| API["Express REST API<br/>(Zod 校验 / 限流 / 鉴权)"]
    API -->|SSE /api/events| Store
    API -->|SQL + 增量迁移| DB[("SQLite (WAL)")]
    API -->|上传 / 附件| Files["本地数据目录"]

    Store --> Dashboard["Dashboard / Alerts"]
    Store --> Timeline["Timeline / Usage Logs"]
    Store --> Assets["Assets / Calibration"]
    Store --> Repairs["Repair Tickets"]
    Store --> Reports["Project Cost Reports"]
```

### 核心模块

- **`src/pages/`**：路由页面（Dashboard、Timeline、使用记录、异常监控、资产列表与详情、维修、校准、产品专案、测试项目、成本报表、用户管理、审计日志、设置等），其中 `dashboard/`、`assetDetail/` 为页面内拆分的子模块。
- **`src/components/`**：跨页面复用组件，包括 `Layout`、`SideNav`、`ScrollingTimeline` 与 `timeline/`、表单、列表、ECharts 容器、附件与图片灯箱等。
- **`src/store/`**：Redux slices、异步 thunks、`kpiSelectors` / `alertsSelectors` 以及负责 SSE 订阅与偏好同步的 `listeners.ts`。
- **`src/services/`**：前端 API 封装（`apiClient` 负责携带凭证与自动刷新令牌）。
- **`src/utils/`**：状态判断（`statusHelpers`）、排期冲突检测（`usageLogOverlap`）、时间线布局（`timelineLayout`）、测试剖面、Excel 导出等工具。
- **`backend/src/http/`**：Express 应用、中间件（鉴权、角色、限流、Zod 校验、请求 ID、错误处理）与 REST / SSE 路由。
- **`backend/src/services/`**：资产状态重算（`assetStatus`）、成本快照（`costSnapshot`）、项目成本报表、事件广播、审计日志、文件夹与管理员种子账号。
- **`backend/src/db/`**：`better-sqlite3` 连接（WAL 模式）与 `migrations/` 增量 SQL 迁移，启动时自动执行。

---

## 🧭 业务工作流

### 1. 资产建档
维护设备名称、编码、分类、位置、制造商、型号、序列号、负责人、小时费率、能力参数、照片、铭牌与附件。

### 2. 排期与占用
通过使用记录绑定设备、项目、测试配置、开始时间与结束时间。创建 / 修改记录时会校验同设备的时间重叠；系统根据记录状态判断设备是否被占用，并在 Dashboard 与 Timeline 中实时同步。

### 3. 维修与校准
设备进入维修流程后可记录供应商、报价、预计返还日期、完成时间与附件；校准日期用于提前发现过期风险，并在异常监控中集中提示。

### 4. 成本沉淀与报表
使用记录会保留费率、计费时长与成本快照，项目成本报表可按设备、项目、使用人或分类汇总，并导出 Excel。

---

## 📂 项目结构

```text
chamber-tracker/
├── src/                         # React 前端源码
│   ├── components/              # 通用 UI 组件（含 sidenav/、timeline/）
│   ├── hooks/                   # 自定义 Hooks
│   ├── nav/                     # 导航与角色菜单配置
│   ├── pages/                   # 路由页面（含 dashboard/、assetDetail/）
│   ├── services/                # API 请求与前端业务服务
│   ├── store/                   # Redux Toolkit slices / selectors / listeners
│   ├── utils/                   # 状态判断、排期冲突、导出、格式化等工具
│   └── types.ts                 # 前端共享领域类型
├── backend/                     # Express + SQLite 后端
│   └── src/
│       ├── db/                  # SQLite 连接与 migrations/
│       ├── http/                # Express app、middlewares/ 与 routes/
│       ├── services/            # 后端领域服务
│       └── util/                # 后端通用工具
├── docs/images/                 # README 预览截图
├── scripts/                     # release.mjs 发布脚本 / smoke.mjs 冒烟脚本
├── .github/workflows/           # CI 与 Docker 发布工作流
├── .env.example                 # 后端环境变量示例
├── VERSION                      # 唯一版本来源
├── docker-compose.yml           # 本地容器化部署
├── Dockerfile                   # 前后端一体镜像
└── README.md                    # 本说明文件
```

---

## 🛠️ 构建与运行说明

### 环境要求

- Node.js 22+（与 `Dockerfile` 和 CI 一致）
- npm
- （可选）Docker / Docker Compose

### 1. 本地开发

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd backend
npm install
cd ..

# 准备后端环境变量（JWT_SECRET 必填，至少 16 位）
cp .env.example backend/.env
```

启动后端 API：

```bash
cd backend
npm run dev
```

另开一个终端启动前端：

```bash
npm run dev
```

默认前端开发端口为 `3000`，Vite 会将 `/api` 请求代理到 `http://localhost:8080`。

### 2. 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `JWT_SECRET` | **必填**，JWT 签名密钥，至少 16 位字符 | - |
| `PORT` | 服务监听端口 | `8080` |
| `DATA_DIR` | SQLite 数据库与上传文件目录 | `./data` |
| `FRONTEND_DIST_DIR` | 前端构建产物目录，设置后由后端托管（Docker 镜像已设置） | - |
| `ADMIN_SEED_USER` | 初始管理员用户名 | `admin` |
| `ADMIN_SEED_PASSWORD` | 初始管理员密码 | - |
| `ADMIN_SEED_RESET_PASSWORD` | 设为 `true` 时启动时重置管理员密码 | `false` |
| `COOKIE_SECURE` | HTTPS 部署时建议设为 `true` | `false` |
| `CORS_ORIGIN` | 允许的跨域来源，逗号分隔；生产环境未设置时默认拒绝跨域 | - |
| `TRUST_PROXY` | 位于反向代理之后时的 Express `trust proxy` 设置 | - |

### 3. 质量检查

与 CI（`.github/workflows/ci.yml`）保持一致：

```bash
# ESLint（零警告）
npm run lint -- --max-warnings=0

# TypeScript 类型检查（前端 + 后端）
npm run typecheck
npm --prefix backend run typecheck

# Vitest 单元测试
npm run test

# 生产构建（前端 + 后端）
npm run build
npm --prefix backend run build

# 针对已启动的后端执行冒烟检查
npm run smoke
```

### 4. Docker 运行

```bash
# 本地构建并启动一体化服务
docker-compose up -d
```

默认容器服务监听 `http://localhost:8080`，数据目录挂载到 Docker volume `chamber_data`，镜像以非 root 用户运行并内置 `/api/health` 健康检查。

也可以直接使用 GitHub Container Registry 上的多架构镜像（`linux/amd64`、`linux/arm64`）：

```bash
docker pull ghcr.io/virgooooox/asset-management:latest
```

> [!WARNING]
> `docker-compose.yml` 中的 `JWT_SECRET` 与 `ADMIN_SEED_PASSWORD` 仅为示例值，**部署到生产环境前务必修改**。

### 5. 发布新版本

仓库根目录的 `VERSION` 是唯一的项目版本来源；根目录与后端的 package manifest、lockfile 以及前端版本 / 更新日志信息均由发布脚本同步生成，不要手动分别修改这些版本号。

```bash
# 默认执行 patch bump
npm run release

# 指定 bump 类型或版本号
npm run release -- --bump minor
npm run release -- --version 0.2.0

# 只演练命令，不推送、不创建 release
npm run release:dry
```

发布脚本会同步根目录与后端版本号、更新 `src/buildInfo.ts`、运行类型检查 / 测试 / 构建、提交 release commit、创建 tag、推送到 GitHub，并创建 GitHub Release。tag 推送后，GitHub Actions 会将多架构镜像发布到 GitHub Container Registry：`ghcr.io/virgooooox/asset-management:<version>`。

---

## 🔄 状态与排期设计约定

> [!IMPORTANT]
> **使用记录是设备占用状态的事实来源**
>
> - 前端通过 `src/utils/statusHelpers.ts`（`getEffectiveUsageLogStatus`、`isUsageLogOccupyingAsset`）计算记录的有效状态与是否占用设备。
> - 后端在使用记录变更时通过 `backend/src/services/assetStatus.ts`（`recomputeChamberStatus`）重算环境箱状态（处于 `maintenance` 的设备不会被覆盖），并通过 SSE（如 `asset_status_changed`、`usage_log_changed`）广播给在线客户端。
> - 排期冲突由前端 `src/utils/usageLogOverlap.ts` 与后端 `backend/src/http/routes/usageLogs.ts` 共同校验，避免同一设备出现时间重叠或多条未结束占用。

> [!TIP]
> **页面滚动由统一 Layout 管理**
>
> 应用使用 `src/components/Layout.tsx` 中的 `.app-scroll` 作为主滚动容器，并通过 `scrollbar-gutter: stable` 保持页面切换时宽度稳定。业务页面不应再额外创建全屏滚动容器。

---

## 🛡️ 数据与安全边界

- **本地部署优先**：项目面向内部团队自托管使用，默认将 SQLite 数据与上传文件保存在部署环境的数据目录中。
- **认证与会话**：JWT 访问令牌（15 分钟）+ Refresh Token（30 天，使用时轮换），均通过 `HttpOnly`、`SameSite=Lax` Cookie 下发；登录时对旧哈希密码自动升级重哈希。
- **角色与审批**：管理员 / 经理 / 普通用户三级权限；自助注册账号默认为待审批状态。
- **基础防护**：登录、注册、刷新接口限流；请求体使用 Zod 校验；统一安全响应头（`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy`）；每个请求带 `X-Request-Id` 便于排查；文件访问做路径安全校验。
- **审计记录**：关键后台操作写入审计日志，便于追踪管理行为。
- **敏感配置外置**：`JWT_SECRET`、管理员种子账号等运行配置应通过环境变量提供，不应提交真实生产密钥。

---

## 🙏 参考与致谢

Chamber Tracker 使用 React、TypeScript、Vite、Redux Toolkit、Material UI、ECharts、Express、SQLite（better-sqlite3）、Zod、SheetJS（xlsx）、Vitest 与 fast-check 等开源技术构建。感谢这些项目提供的稳定基础设施，让小团队也能快速搭建可靠的内部设备管理系统。

---

## 📋 非目标 (Non-Goals)

- 本项目不是通用 CMMS / ERP，不追求覆盖采购、库存、财务审批等完整企业流程。
- 当前版本侧重内部自托管，不默认提供公网 SaaS 多租户、在线支付或跨组织数据隔离能力。
- 成本报表用于团队内部核算与复盘，不替代正式财务系统。
- 系统不会绕过设备使用规范、校准要求或实验室安全审批流程。

---

## 📄 License

Chamber Tracker is licensed under the [GNU Affero General Public License v3.0](LICENSE).
