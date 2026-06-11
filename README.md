# AI 智能错题本

> 从需求到上线的完整 AI 教育产品 Demo · 用户端 + 管理端双应用

---

## 项目概述

面向 K12 学生的 **AI 自适应错题伴学系统**。针对「高频录入、低频复练」的行业痛点，将传统错题本从静态存档升级为 **录入 → 多维归纳 → 轻量复练 → 正向反馈** 的闭环产品。

**核心用户价值**

| 痛点 | 方案 | 预期效果 |
|------|------|----------|
| 公式/图形 OCR 误差高 | 多模态大模型纠错解析 | 提升录入数据质量 |
| 错因归纳维度单一 | 知识点 + 错因双标签 + 能力状态机（CSM） | 精准定位薄弱项 |
| 复练链路长、激励弱 | 闪卡 / 靶向填空 / 自适应推题 / 每日学情微报 | 二次练习率 5% → 15% |

**产品闭环**

```
拍照录入 → 多模态解析与错因归纳 → CSM 状态更新
    → 闪卡复习 / 靶向填空 / 边界推题 → 学情微报正向反馈 → 晚间复盘拦截
```

**交付物**

- **用户端** [`ai-mistake-book`](./ai-mistake-book)：学生侧完整学习流程，默认 Mock 可零 Key 演示
- **管理端** [`ai-mistake-book-admin`](./ai-mistake-book-admin)：运营配置、用户权限、数据看板
- **需求文档** [`list/PRD_V2.md`](./list/PRD_V2.md)：含功能优先级、数据字段、成本与边界规则

---

## 个人负责内容

独立完成 **0 → 1 产品全链路**，覆盖需求、设计、开发、联调与上线。

### 1. 需求梳理

- 基于平台数据（DAU ~10 万、7 日留存 <10%、二次练习率 5%）定位三类核心痛点
- 拆解用户场景：晚间高峰录入、碎片复习、22:30 晚间复盘拦截
- 划定 MVP 边界（P0/P1/P2）与付费/免费功能分级

### 2. PRD 撰写

- 输出完整 PRD（背景目标、功能清单、交互规则、数据字段、非功能需求、成本模型）
- 定义核心数据模型：`mastery_level`、`error_cause_tags`、`daily_report_payload`
- 制定 Mock 兜底与密钥管理策略，保障评审方可无 Key 跑通主流程

### 3. 交互设计

- 设计移动端学习动线：底栏四 Tab（首页 / 录入 / 推题 / 我的）
- 落地轻量复习组件：闪卡翻转、靶向填空挖空、学情微报卡片、晚间复盘弹窗
- 配套管理端信息架构：概览 → 用户 → 权限 → 数据 → 配置 → 审计

### 4. AI 辅助前端编码与调试

- 使用 Cursor + AI 完成 React 双端页面、状态管理与组件开发
- 实现 CSM 状态机、闪卡队列、推题策略、会员权限拦截等业务逻辑
- 集成 GSAP 微动效与 KaTeX 公式渲染，优化碎片化复习体验

### 5. API 对接

- 接入火山方舟多模态 API（`doubao-1-5-vision-pro`），完成 OCR 纠错与错因解析
- 设计 `mock/` 与 `real/` 双轨服务层，支持环境变量一键切换
- Vite 开发代理转发 `/api/llm`，密钥仅存本地 `.env.local`，不进仓库

### 6. 阿里云部署与外网上线

- `npm run build` 生产构建，静态资源部署至阿里云 ECS
- Nginx 托管用户端与管理端，配置 SPA 路由与 API 反向代理
- 默认 Mock 模式上线，公网可直接体验完整产品闭环，无需 API Key

---

## 产品演示

### 用户端

| 首页 · CSM 概览 | 错题录入 | 题解详情 |
|:---:|:---:|:---:|
| ![首页](./ai-mistake-book/images/首页.png) | ![录入](./ai-mistake-book/images/录入.png) | ![题解界面](./ai-mistake-book/images/题解界面.png) |

| 闪卡复习 | 自适应推题 | 知识图谱 |
|:---:|:---:|:---:|
| ![闪卡复习](./ai-mistake-book/images/闪卡复习界面.png) | ![推题](./ai-mistake-book/images/推题.png) | ![知识图谱](./ai-mistake-book/images/知识图谱.png) |

| 晚间复盘 | 我的错题本 | 个人中心 |
|:---:|:---:|:---:|
| ![晚间复盘](./ai-mistake-book/images/晚间复盘.png) | ![我的错题本](./ai-mistake-book/images/我的错题本.png) | ![我的](./ai-mistake-book/images/我的.png) |

### 管理端

| 登录 | 数据概览 | 权限控制 |
|:---:|:---:|:---:|
| ![登录](./ai-mistake-book-admin/images/登录页面.png) | ![概览](./ai-mistake-book-admin/images/概览.png) | ![权限控制](./ai-mistake-book-admin/images/权限控制.png) |

| 行为数据 | 操作日志 |
|:---:|:---:|
| ![行为数据](./ai-mistake-book-admin/images/行为数据.png) | ![操作日志](./ai-mistake-book-admin/images/操作日志.png) |

---

## 技术栈

| 层级 | 技术选型 |
|------|----------|
| 前端框架 | React 18/19 + TypeScript + Vite |
| 样式 | Tailwind CSS |
| 状态管理 | Zustand + localStorage 持久化 |
| 路由 | React Router |
| 动画 | GSAP + @gsap/react |
| 公式渲染 | KaTeX |
| AI 能力 | 火山方舟 Doubao Vision（多模态 OCR / 错因解析） |
| 工程策略 | Mock / Real 双轨服务 · 环境变量密钥隔离 |
| 部署 | 阿里云 ECS · Nginx 静态托管 · API 反向代理 |

---

## 快速体验

**用户端**（端口 5173）

```bash
cd ai-mistake-book
npm install && npm run dev
```

演示账号：`user-demo-001` / `123456`

**管理端**（端口 5174）

```bash
cd ai-mistake-book-admin
npm install && npm run dev
```

管理员：`admin` / `admin123`

> 两应用需在**同一浏览器**运行，通过 `localStorage` 联动用户数据与平台配置。详细说明见各子项目 README。

---

## 项目结构

```
AI-Assessment/
├── ai-mistake-book/          # 用户端（学生 App）
├── ai-mistake-book-admin/    # 管理端（运营后台）
└── list/                     # PRD 与交付规范文档
```
