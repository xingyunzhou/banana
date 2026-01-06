# Nano Banana Deno Playground 快速部署指南

## 📦 前置要求

### 安装 Deno

如果您还未安装 Deno，请执行以下命令：

**Windows (PowerShell)**
```powershell
irm https://deno.land/install.ps1 | iex
```

**macOS / Linux**
```bash
curl -fsSL https://deno.land/install.sh | sh
```

安装后，重启终端并验证：
```bash
deno --version
```

## 🚀 本地运行

### 1. 进入项目目录

```bash
cd e:\web\Nano-Banana-main\OpenSource_Banana
```

### 2 启动服务器

```bash
deno task dev
```

或直接运行：
```bash
deno run --allow-net --allow-read --allow-env server.ts
```

### 3. 访问应用

打开浏览器访问：`http://localhost:8000`

## ☁️ Deno Playground 部署

### 方式 1：直接复制代码

1. 访问 https://dash.deno.com/playground
2. 复制 `server.ts` 的全部内容
3. 粘贴到 Playground 编辑器
4. 点击 "Run" 运行
5. 通过生成的 URL 访问应用

### 方式 2：Deno Deploy 部署

1. 访问 https://dash.deno.com/projects
2. 点击 "New Project"
3. 选择 "Deploy from GitHub" 或 "Upload Files"
4. 上传项目文件或关联 GitHub 仓库
5. 设置入口文件为 `server.ts`
6. 点击 "Deploy"

## 🔑 配置 API Key

### 1. 获取 API Key

访问 https://api.fengjungpt.com 或您的 AI 服务提供商网站，注册并获取 API Key。

### 2. 在应用中配置

1. 打开应用后，在左侧面板顶部找到 "API Key 配置" 区域
2. 在输入框中粘贴您的 API Key
3. （可选）修改 API Base URL
4. 点击 "保存配置" 按钮

配置会保存在浏览器本地存储中，下次访问时无需重新配置。

## 🎨 使用指南

### 文生图（Text to Image）

1. 在"Prompt"文本框中输入图片描述，例如："一只可爱的橘猫坐在阳光下"
2. 选择合适的 AI 模型
3. （可选）点击"高级设置"调整生成数量和画面比例
4. 点击"立即生成"按钮
5. 等待 10-30 秒，生成的图片会显示在右侧区域

### 图生图（Image to Image)

1. 点击"参考图"区域的"上传"按钮
2. 选择 1-3 张参考图片
3. 在"Prompt"中输入修改指令，例如："将图片改为水彩画风格"
4. 点击"立即生成"
5. 生成的图片会基于参考图进行创作

### 下载图片

生成完成后，每张图片下方都有"下载"按钮，点击即可保存到本地。

## 📋 项目结构

```
OpenSource_Banana/
├── server.ts              # Deno 服务器（400+ 行）
├── deno.json              # Deno 配置
├── README.md              # 项目说明
├── DEPLOYMENT.md          # 部署指南（本文件）
└── public/
    ├── index.html         # 主页面（简化版）
    ├── main.js            # 前端逻辑（简化版）
    └── tutorial.html      # 教程页面（保留原版）
```

## ⚠️ 重要说明

### 已移除的功能

简化版移除了以下功能，如需使用请参考原版：
- ❌ 用户登录/注册系统
- ❌ 用户中心和个人资料
- ❌ 签到和积分系统
- ❌ 图片历史记录（数据库存储）
- ❌ 作品管理（删除、收藏等）
- ❌ 管理员功能
- ❌ 系统公告

### 保留的功能

- ✅ AI 图片生成（文生图）
- ✅ AI 图片编辑（图生图）
- ✅ 多模型选择
- ✅ 自定义参数（尺寸、比例）
- ✅ 批量生成（最多 4 张）
- ✅ 参考图上传（最多 3 张）
- ✅ 响应式设计（支持移动端）

## 🔒 隐私和安全

- **无数据存储**：不使用任何数据库，所有数据仅在浏览器中
- **API Key 安全**：API Key 仅保存在浏览器 localStorage，不会上传到服务器
- **无用户追踪**：不收集任何用户信息
- **开源透明**：所有代码公开，可自行审查

## 🐛 故障排除

### Q: 提示 "请先配置 API Key"

**A:** 在左侧面板顶部的 "API Key 配置" 区域输入有效的 API Key 并保存。

### Q: 生成失败，提示 "AI 服务请求失败"

**A:** 检查：
1. API Key 是否正确
2. API Base URL 是否正确
3. 网络连接是否正常
4. API 账户是否有足够的额度

### Q: Deno 命令未找到

**A:** 请先安装 Deno：
```powershell
# Windows PowerShell
irm https://deno.land/install.ps1 | iex
```
安装后重启终端。

### Q: 图片无法下载

**A:** 某些 AI 服务返回的图片 URL 可能有时效性，请在生成后及时下载。右键图片也可以选择"图片另存为"。

## 📞 获取帮助

- 查看完整文档：`README.md`
- 查看实施计划：`implementation_plan.md`
- 在线教程：点击应用中的"使用教程"按钮

---

🎉 祝您使用愉快！