# Nano Banana - Deno Playground 简化版

一个极简的 AI 图像生成工具，可直接部署到 Deno Playground。

## ✨ 功能特性

### 🎨 核心功能
- **文生图**：根据文本描述生成高质量图像
- **图生图**：基于参考图片进行编辑和再创作
- **多模型支持**：支持 Nano Banana 系列模型
- **自定义参数**：支持尺寸、比例等参数调节
- **无需登录**：直接使用，无需注册账号

### 🔧 技术特性
- **Deno 原生**：使用 Deno 标准库，无额外依赖
- **响应式设计**：适配各种设备屏幕
- **零数据库**：完全无状态，不存储任何数据
- **轻量级**：单文件部署，适合 Playground

## 🚀 快速开始

### 本地运行

1. **安装 Deno**（如果还未安装）

```bash
# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex

# macOS / Linux
curl -fsSL https://deno.land/install.sh | sh
```

2. **运行服务器**

```bash
cd OpenSource_Banana
deno task dev
```

3. **访问应用**

打开浏览器访问：http://localhost:8000

### Deno Playground 部署

1. 访问 https://dash.deno.com/playground
2. 将 `server.ts` 的内容复制到编辑器
3. 点击运行
4. 访问生成的 URL

## ⚙️ 配置说明

### API Key 配置

1. 打开应用后，在顶部找到 "API Key 配置" 区域
2. 输入您的 API Key（从 https://api.fengjungpt.com 获取）
3. （可选）修改 API Base URL
4. 点击保存

API Key 会保存在浏览器本地存储中，不会上传到服务器。

### 环境变量（可选）

创建 `.env` 文件：

```env
PORT=8000
AI_API_BASE_URL=https://api.fengjungpt.com
```

## 📁 项目结构

```
OpenSource_Banana/
├── server.ts              # Deno 服务器（核心文件）
├── deno.json              # Deno 配置
├── public/
│   ├── index.html         # 主页面
│   ├── main.js            # 前端逻辑
│   └── tutorial.html      # 教程页面
└── README.md              # 说明文档
```

## 🔌 API 文档

### 文生图

```http
POST /api/generate
Content-Type: application/json

{
  "prompt": "一只可爱的橘猫",
  "model": "nano-banana",
  "quantity": "1",
  "width": 1024,
  "height": 1024,
  "apiKey": "your-api-key-here",
  "apiBaseUrl": "https://api.fengjungpt.com"
}
```

### 图生图

```http
POST /api/edit
Content-Type: multipart/form-data

prompt: "将图片改为水彩画风格"
image: <文件>
model: "nano-banana"
apiKey: "your-api-key-here"
apiBaseUrl: "https://api.fengjungpt.com"
```

## 🎯 使用指南

1. **配置 API Key**：首次使用需要配置您的 API Key
2. **输入提示词**：在文本框中描述您想要生成的图片
3. **选择模型**：从下拉菜单中选择合适的模型
4. **（可选）上传参考图**：进行图生图时上传 1-3 张参考图
5. **点击生成**：等待 10-30 秒即可看到结果

## 🔒 隐私说明

- **无用户追踪**：不收集任何用户信息
- **本地存储**：API Key 仅保存在您的浏览器中
- **不存储图片**：生成的图片不会保存到服务器
- **零数据库**：完全无状态，关闭浏览器即清空

## 📝 更新日志

### v2.0.0 (Deno Playground 简化版)
- ✨ 重构为 Deno 原生应用
- 🚫 移除用户登录系统
- 🚫 移除数据库依赖
- 🎨 保留核心 AI 绘图功能
- 📦 单文件部署

## ❓ 常见问题

### Q: 为什么需要自己配置 API Key？
A: 这是一个演示版本，不提供内置 API Key。您需要从 API 提供商处获取自己的密钥。

### Q: 生成的图片保存在哪里？
A: 图片仅在浏览器中显示，不会保存到服务器。您可以右键保存图片到本地。

### Q: 支持哪些 AI 模型？
A: 支持 Nano Banana、Nano Banana HD、Nano Banana 2.0 等模型。

### Q: 可以商用生成的图片吗？
A: 请遵守 AI 服务提供商的使用条款。

## 📞 技术支持

- GitHub: [项目地址]
- 文档: 查看 `tutorial.html`

---

⭐ 轻量、快速、零依赖的 AI 绘图工具
