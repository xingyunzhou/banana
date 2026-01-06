/**
 * Nano Banana - Deno Playground 简化版
 * 
 * 功能：
 * - 提供静态文件服务（HTML、CSS、JS）
 * - AI 图片生成 API（文生图、图生图）
 * - 无需登录认证，用户在前端配置 API Key
 */

const PORT = 8000;
const AI_API_BASE_URL = "https://api.fengjungpt.com";

// 静态文件 MIME 类型映射
const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

// 获取文件 MIME 类型
function getMimeType(path: string): string {
  const ext = path.substring(path.lastIndexOf("."));
  return MIME_TYPES[ext] || "application/octet-stream";
}

// 处理 CORS
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

// 静态文件服务
async function serveStaticFile(pathname: string): Promise<Response> {
  try {
    // 默认路径
    if (pathname === "/" || pathname === "") {
      pathname = "/public/index.html";
    } else if (!pathname.startsWith("/public/")) {
      pathname = `/public${pathname}`;
    }

    // 读取文件
    const filePath = `.${pathname}`;
    const file = await Deno.readFile(filePath);
    
    return new Response(file, {
      status: 200,
      headers: {
        "Content-Type": getMimeType(pathname),
        ...corsHeaders(),
      },
    });
  } catch {
    // 文件不存在，返回 404
    return new Response("404 Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain", ...corsHeaders() },
    });
  }
}

// 解析 multipart/form-data
async function parseMultipart(request: Request): Promise<Map<string, any>> {
  const contentType = request.headers.get("content-type") || "";
  const boundary = contentType.split("boundary=")[1];
  
  if (!boundary) {
    throw new Error("Invalid multipart boundary");
  }

  const body = await request.arrayBuffer();
  const decoder = new TextDecoder();
  const bodyText = decoder.decode(body);
  
  const parts = bodyText.split(`--${boundary}`);
  const formData = new Map<string, any>();
  
  for (const part of parts) {
    if (part.includes('Content-Disposition')) {
      const nameMatch = part.match(/name="([^"]+)"/);
      if (!nameMatch) continue;
      
      const fieldName = nameMatch[1];
      
      // 检查是否为文件
      const filenameMatch = part.match(/filename="([^"]+)"/);
      
      if (filenameMatch) {
        // 文件字段
        const contentStart = part.indexOf("\r\n\r\n") + 4;
        const contentEnd = part.lastIndexOf("\r\n");
        const fileContent = part.substring(contentStart, contentEnd);
        
        // 转换为 Uint8Array
        const encoder = new TextEncoder();
        const fileData = encoder.encode(fileContent);
        
        if (!formData.has(fieldName)) {
          formData.set(fieldName, []);
        }
        formData.get(fieldName).push({
          filename: filenameMatch[1],
          data: fileData,
        });
      } else {
        // 普通字段
        const valueStart = part.indexOf("\r\n\r\n") + 4;
        const valueEnd = part.lastIndexOf("\r\n");
        const value = part.substring(valueStart, valueEnd);
        formData.set(fieldName, value.trim());
      }
    }
  }
  
  return formData;
}

// AI 文生图 API
async function handleGenerate(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const { prompt, model = "nano-banana", quantity = "1", width, height, size, apiKey, apiBaseUrl } = body;

    if (!prompt) {
      return new Response(JSON.stringify({ error: "提示词不能为空" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    }

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "请先配置 API Key" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    }

    const qty = Math.min(Math.max(parseInt(quantity) || 1, 1), 4);
    const baseUrl = apiBaseUrl || AI_API_BASE_URL;

    // 构建请求数据
    const requestData: any = {
      model,
      prompt,
      n: qty,
      response_format: "url",
    };

    // 添加尺寸参数
    if (width && height) {
      requestData.size = `${width}x${height}`;
      requestData.width = parseInt(width);
      requestData.height = parseInt(height);
    } else if (size) {
      requestData.size = size;
    } else {
      requestData.size = "1024x1024";
    }

    console.log(`🎨 文生图请求: ${model}, ${requestData.size}, 数量: ${qty}`);

    // 调用 AI API
    const aiResponse = await fetch(`${baseUrl}/v1/images/generations`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    });

    const aiData = await aiResponse.json();

    if (!aiResponse.ok) {
      throw new Error(aiData.error?.message || "AI 服务请求失败");
    }

    console.log(`✅ 文生图成功，返回 ${aiData.data?.length || 0} 张图片`);

    return new Response(JSON.stringify({
      success: true,
      data: qty === 1 ? aiData.data[0] : aiData.data,
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });

  } catch (error) {
    console.error("文生图错误:", error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "生成失败",
    }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });
  }
}

// AI 图生图 API
async function handleEdit(request: Request): Promise<Response> {
  try {
    const formData = await parseMultipart(request);
    
    const prompt = formData.get("prompt");
    const model = formData.get("model") || "nano-banana";
    const apiKey = formData.get("apiKey");
    const apiBaseUrl = formData.get("apiBaseUrl");
    const images = formData.get("image") || [];
    const width = formData.get("width");
    const height = formData.get("height");
    const size = formData.get("size");

    if (!prompt) {
      return new Response(JSON.stringify({ error: "提示词为空" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    }

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "请先配置 API Key" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    }

    if (!images || images.length === 0) {
      return new Response(JSON.stringify({ error: "请上传图片" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders() },
      });
    }

    const baseUrl = apiBaseUrl || AI_API_BASE_URL;

    console.log(`🎨 图生图请求: ${model}, 图片数: ${images.length}`);

    // 构建 FormData
    const aiFormData = new FormData();
    aiFormData.append("prompt", prompt);
    aiFormData.append("model", model);
    aiFormData.append("n", "1");
    aiFormData.append("response_format", "url");

    if (width && height) {
      aiFormData.append("size", `${width}x${height}`);
      aiFormData.append("width", width);
      aiFormData.append("height", height);
    } else if (size) {
      aiFormData.append("size", size);
    }

    // 添加图片
    for (const img of images) {
      const blob = new Blob([img.data], { type: "image/png" });
      aiFormData.append("image", blob, img.filename);
    }

    // 调用 AI API
    const aiResponse = await fetch(`${baseUrl}/v1/images/edits`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
      body: aiFormData,
    });

    const aiData = await aiResponse.json();

    if (!aiResponse.ok) {
      throw new Error(aiData.error?.message || "AI 服务请求失败");
    }

    console.log(`✅ 图生图成功`);

    return new Response(JSON.stringify({
      success: true,
      data: aiData.data[0],
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });

  } catch (error) {
    console.error("图生图错误:", error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "编辑失败",
    }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });
  }
}

// 主请求处理器
async function handleRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // 处理 OPTIONS 预检请求
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(),
    });
  }

  // API 路由
  if (pathname === "/api/generate" && request.method === "POST") {
    return handleGenerate(request);
  }

  if (pathname === "/api/edit" && request.method === "POST") {
    return handleEdit(request);
  }

  if (pathname === "/api/health") {
    return new Response(JSON.stringify({
      status: "ok",
      timestamp: new Date().toISOString(),
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders() },
    });
  }

  // 静态文件服务
  return serveStaticFile(pathname);
}

// 启动服务器
console.log(`🚀 Nano Banana 服务器启动中...`);
console.log(`📱 访问地址: http://localhost:${PORT}`);
console.log(`🎨 准备就绪，开始创作吧！\n`);

Deno.serve({ port: PORT }, handleRequest);
