# 萌宠暖心站

这是一个宠物领养项目，前端使用 React + Vite，后端使用 Express，数据层使用 Supabase。

## 本地运行

1. 安装依赖：`npm install`
2. 在项目根目录创建 `.env`
3. 在 Supabase SQL Editor 中执行 [supabase/schema.sql](./supabase/schema.sql)
4. 按 `.env.example` 填入环境变量
5. 启动开发环境：`npm run dev`

`npm run dev` 会同时启动：

- 前端：`http://localhost:3000`
- 后端：`http://localhost:3001`

## 环境变量

仓库中提供了 `.env.example` 作为模板：

```env
PORT=3001
SERVE_STATIC=true
APP_URL=http://localhost:3000,https://your-frontend.vercel.app
VITE_API_BASE_URL=http://localhost:3001/api
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## 生产运行

1. 构建前端：`npm run build`
2. 启动服务：`npm run start`

默认情况下，后端会托管 `dist` 目录和 `/api` 接口。

## Vercel 部署前端

推荐将前端部署到 Vercel，并把后端部署到独立服务：

1. 在 Vercel 导入 GitHub 仓库
2. 保持默认的 Vite 构建配置
3. 配置前端环境变量：
   - `VITE_API_BASE_URL=https://your-backend-domain/api`
4. 重新部署

## Azure 部署后端

推荐方式：`Azure App Service for Containers`

项目根目录已经提供：

- `Dockerfile`：只启动 Express 后端
- `.dockerignore`：减少镜像体积
- `SERVE_STATIC=false` 支持“只部署 API，不托管前端静态文件”

### 方式一：用 Docker 部署到 Azure App Service

1. 在 Azure 创建 `Web App for Containers`
2. 将本项目镜像构建并推送到 Azure Container Registry，或者直接连接 GitHub 让 Azure 自动构建
3. 容器端口使用 `8080`
4. 在 Azure App Service 中配置环境变量：
   - `APP_URL=https://你的前端域名`
   - `SUPABASE_URL=...`
   - `SUPABASE_ANON_KEY=...`
   - `SUPABASE_SERVICE_ROLE_KEY=...`
   - `SERVE_STATIC=false`
5. 部署完成后访问：
   - `https://你的后端域名/api/health`
6. 在前端把 `VITE_API_BASE_URL` 改为：
   - `https://你的-azure-后端域名/api`

### 方式二：用 Azure App Service Node 运行时

如果你不想使用容器，也可以直接使用 Azure 的 Node.js 运行时：

1. 创建 `Web App`
2. Node 版本选择 `22 LTS`
3. 启动命令填写：

```bash
npm run start:api
```

4. 在环境变量中配置和上面相同的参数
5. 同样把前端的 `VITE_API_BASE_URL` 指向 Azure 后端域名

## 健康检查

后端启动后可以用下面地址验证：

```text
/api/health
```
