# AI 智能错题本 · 管理控制台

与用户端 [`ai-mistake-book`](../ai-mistake-book) 配套的 **Mock 管理后台**，共用字段定义与 `platform-config-v1` 配置桥接。

## 快速开始

```bash
npm install
npm run dev
```

默认端口 **5174**。登录账号：`admin` / `admin123`（可在 `.env.local` 覆盖）。

## 功能模块

| 模块 | 说明 |
| --- | --- |
| 概览 | 用户/错题/复练统计 |
| 用户管理 | 列表、状态、会员、用户级权限覆盖 |
| 权限控制 | 功能开关、底栏菜单、操作权限 |
| 错题数据 | 全平台 `MistakeItem` 明细 |
| 行为数据 | 录入/闪卡/填空等行为 Mock 记录 |
| 配置中心 | LLM Mock 策略、配额、展示文案 |
| 操作日志 | 管理员审计（localStorage） |

## 与用户端联动

管理端保存配置时写入浏览器 `localStorage` 键 **`platform-config-v1`**，用户端读取同一键实现：

- 底栏菜单显隐
- 功能模块开关
- 推题/填空配额
- 强制 Mock / 允许真实 API
- 应用标题与展示项

> 两项目需在**同一浏览器**下运行方可共享 localStorage。生产环境应替换为真实后端 API。

## Mock 策略

遵循 [`开发与交付-密钥与Mock策略.md`](../list/开发与交付-密钥与Mock策略.md)：

- 管理端 **不存储** 用户 LLM API Key
- `forceMock` 三态：`null`（遵循用户端 `.env`）、`true`、`false`
- 默认模型：`doubao-1-5-vision-pro-32k-250115`

## 构建

```bash
npm run build
npm run preview
```
