<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 萌宠暖心站

这个项目已经从纯前端展示页改造成前后端联通的完整应用：

- 前端：React + Vite
- 后端：Express
- 数据层：Supabase

## 本地运行

1. 安装依赖：`npm install`
2. 项目根目录下准备 `.env`
3. 在 Supabase SQL Editor 执行 [supabase/schema.sql](./supabase/schema.sql)
4. 填入 `APP_URL`、`SUPABASE_URL`、`SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`
5. 启动开发环境：`npm run dev`

`npm run dev` 会同时启动：

- Vite 前端：`http://localhost:3000`
- Express API：`http://localhost:3001`

## 环境变量

仓库内保留了 `.env.example` 作为模板，实际运行请使用 `.env`。

```env
PORT=3001
APP_URL=http://localhost:3000,https://your-frontend.vercel.app
VITE_API_BASE_URL=http://localhost:3001/api
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## 生产运行

1. `npm run build`
2. `npm run start`

`start` 会启动 Express，并托管 `dist` 目录以及 `/api` 接口。

## 部署到 Vercel

推荐使用“前端上 Vercel，后端单独部署到服务器”的方式：

1. 在 Vercel 导入 GitHub 仓库
2. 保持默认的 Vite 构建识别
3. 在 Vercel 项目环境变量中配置：
   - `VITE_API_BASE_URL=https://your-backend-domain/api`
4. 重新部署

## 后端部署

后端继续使用 `server/index.ts` 启动：

1. 在服务器上配置 `.env`
2. 确保 `APP_URL` 包含你的 Vercel 前端域名
3. 运行 `npm install`
4. 运行 `npm run start`

前端请求会通过 `VITE_API_BASE_URL` 直接访问你的后端服务器。
