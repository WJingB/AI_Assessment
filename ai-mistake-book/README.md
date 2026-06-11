# AI 智能错题本

Web 演示项目，默认 Mock 模式，无需 API Key 即可体验主流程。

## 快速开始

```bash
npm install
npm run dev
```

启动后在浏览器打开本地地址即可。Mock 模式下可体验错题录入、闪卡复习、填空练习、学情反馈等核心功能。

## 登录（演示）

首次访问会进入登录页，账号与管理端 [`../ai-mistake-book-admin`](../ai-mistake-book-admin) 用户列表一致，共用浏览器 `localStorage` 键 **`admin-console-v1`**。

| 账号 ID | 昵称 | 状态 | 默认密码 |
|---------|------|------|----------|
| `user-demo-001` | 演示同学 | 可登录（付费） | `123456` |
| `user-demo-002` | 小明 | 可登录（免费） | `123456` |
| `user-demo-003` | 测试冻结用户 | 已冻结（不可登录） | — |

登录后学习数据按用户写入 `app-state-v1-{userId}`，并同步回管理端用户记录；退出登录可在「我的」页操作。

## 使用真实大模型（可选）

错题 OCR / 多模态解析走 **火山方舟** `chat/completions`。接入前请完成：

1. 登录 [火山方舟控制台](https://console.volcengine.com/ark)，**开通 API 服务**。
2. 在模型列表中 **开通并启用** 视觉模型 **`doubao-1-5-vision-pro-32k-250115`**（本项目默认接入该模型，`.env.local` 中 `VITE_LLM_MODEL` 须与此一致）。
3. 创建 API Key，复制环境变量模板：

   ```bash
   copy .env.example .env.local
   ```

4. 编辑 `.env.local`：

   ```bash
   VITE_USE_MOCK=false
   VITE_LLM_API_KEY=你的火山方舟API_KEY
   VITE_LLM_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
   VITE_LLM_MODEL=doubao-1-5-vision-pro-32k-250115
   ```

5. 重启 `npm run dev`，页头显示「真实 API 模式」即表示已走真实大模型。

> 真实 API 经 Vite 开发服务器代理转发（`/api/llm` → 火山方舟），修改 `.env.local` 后须**重启 dev**。若调用失败，录入页会显示具体错误而非静默回退 Mock。

> `.env.local` 勿提交 Git。Key 无效、未开通上述模型或 `VITE_LLM_MODEL` 与控制台不一致时，会自动回退 Mock。

## 管理控制台（配套）

独立管理端项目 [`../ai-mistake-book-admin`](../ai-mistake-book-admin)：

```bash
cd ../ai-mistake-book-admin
npm install && npm run dev   # 端口 5174，账号 admin / admin123
```

管理端与用户端通过浏览器 `localStorage` 键 **`platform-config-v1`** 同步菜单、功能开关、配额与 Mock 策略；用户账号与学习数据通过 **`admin-console-v1`** 联动。

## 目录说明

```
src/
├── pages/        # 页面路由
├── components/   # 通用 UI 组件
├── services/     # 业务逻辑（mock/ 与 real/ 两套 LLM）
├── store/        # 全局状态
├── mock/         # 预设数据
├── types/        # TypeScript 类型
├── utils/        # 工具函数
└── constants/    # 常量配置
```

## 构建

```bash
npm run build
npm run preview
```
