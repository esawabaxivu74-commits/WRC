import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini API initialized lazily to avoid crash if key is missing
  let ai: GoogleGenAI | null = null;
  function getAI() {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not set in environment variables.");
      }
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return ai;
  }

  // API Routes
  app.post("/api/login-astrbot", async (req, res) => {
    try {
      const { apiUrl, username, password } = req.body;
      if (!apiUrl) {
        return res.status(400).json({ error: "请输入连接地址 (IP和端口号)。" });
      }
      if (!password) {
        return res.status(400).json({ error: "请输入面板密码。" });
      }

      // Extract the protocol, host and port part
      const match = apiUrl.match(/^(https?:\/\/[^\/]+)/i);
      const baseHost = match ? match[1] : apiUrl.trim().replace(/\/+$/, "");
      const loginUrl = `${baseHost}/api/auth/login`;

      console.log(`Proxying AstrBot dashboard login to: ${loginUrl}`);
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 6000); // 6 seconds timeout

      const response = await fetch(loginUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username || "Starry",
          password: password
        }),
        signal: controller.signal
      });

      clearTimeout(id);

      if (!response.ok) {
        let errorDetail = `HTTP ${response.status}`;
        try {
          const errJson = await response.json();
          errorDetail = errJson.message || errJson.error || JSON.stringify(errJson);
        } catch (_) {
          const txt = await response.text().catch(() => "");
          if (txt) errorDetail = txt.substring(0, 150);
        }
        return res.status(400).json({ error: `面板认证失败: ${errorDetail}` });
      }

      const loginData = await response.json();
      if (loginData && loginData.token) {
        return res.json({ 
          success: true, 
          token: loginData.token, 
          message: "一键登录认证成功！已自动获取 API Token。" 
        });
      } else {
        return res.status(400).json({ error: `已成功通信，但控制台返回数据未包含 token 密匙。` });
      }
    } catch (err: any) {
      console.error("Login-astrbot error:", err);
      return res.status(500).json({ 
        error: `连接出错: ${err.message || "请求超时"}. 请检查 IP 端口是否正确，并在另一台机器上放行该端口。` 
      });
    }
  });

  app.post("/api/test-connection", async (req, res) => {
    try {
      const { apiUrl, apiKey, model } = req.body;
      if (!apiUrl) {
        return res.status(400).json({ error: "API URL is required but missing." });
      }
      
      const rawBase = apiUrl.trim().replace(/\/+$/, "");
      const candidates: string[] = [];
      if (rawBase.endsWith("/v1/chat/completions") || rawBase.endsWith("/chat/completions")) {
        candidates.push(rawBase);
      } else {
        if (rawBase.endsWith("/v1")) {
          candidates.push(`${rawBase}/chat/completions`);
        } else if (rawBase.endsWith("/api")) {
          candidates.push(`${rawBase}/v1/chat/completions`);
          candidates.push(`${rawBase}/chat/completions`);
        } else {
          candidates.push(`${rawBase}/v1/chat/completions`);
          candidates.push(`${rawBase}/api/v1/chat/completions`);
          candidates.push(`${rawBase}/chat/completions`);
          candidates.push(rawBase);
        }
      }

      let lastError: any = null;
      let successUrl = "";

      for (const targetUrl of candidates) {
        try {
          console.log(`Backend testing endpoint: ${targetUrl}`);
          const controller = new AbortController();
          const id = setTimeout(() => controller.abort(), 4000); // 4 seconds timeout
          
          const response = await fetch(targetUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey || ''}`
            },
            body: JSON.stringify({
              model: model || "gpt-3.5-turbo",
              messages: [{ role: "user", content: "ping" }],
              max_tokens: 5
            }),
            signal: controller.signal
          });
          
          clearTimeout(id);

          if (response.status === 404 || response.status === 405) {
            lastError = new Error(`接口服务对该地址返回了 ${response.status} (未找到路径或不支持POST方法)，可能路径后缀不对。`);
            continue;
          }

          successUrl = targetUrl;
          break;
        } catch (err: any) {
          console.error(`Testing endpoint failed: ${targetUrl}`, err.message);
          lastError = err;
        }
      }

      if (successUrl) {
        return res.json({ success: true, message: `Node.js 后端成功连通该地址！实际解析出的有效终点: ${successUrl}` });
      } else {
        const detail = lastError ? lastError.message : "连接超时或目标主机积极拒绝";
        return res.json({ 
          success: false, 
          message: `连接失败: ${detail}。这表明 Node.JS 服务无法完成访问。如果是跨主机的私有IP，请确定另一台机器启动命令是否启用了 0.0.0.0 监听，且放行了对应数字的防火墙端口。` 
        });
      }
    } catch (err: any) {
      console.error("Test connection server error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/v1/chat/completions', async (req, res) => {
    try {
        const resp = await fetch('http://38.22.235.19:6185/api/v1/chat', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer abk_FwShvc6urHwQEeM1xvCnQymvQVDApypzcVrz6UW3yh0',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: 'Starry',
                message: req.body.message || req.body.messages?.[req.body.messages.length - 1]?.content || 'Hello'
            })
        });
        const data = await resp.json();
        console.log("Raw API Response:", data);

        let replyText = "";
        if (data) {
            if (typeof data === "string") {
                replyText = data;
            } else if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
                replyText = data.choices[0].message.content;
            } else if (data.text) {
                replyText = data.text;
            } else if (data.message) {
                replyText = typeof data.message === "string" ? data.message : (data.message.content || JSON.stringify(data.message));
            } else if (data.response) {
                replyText = data.response;
            } else if (data.reply) {
                replyText = data.reply;
            } else {
                replyText = JSON.stringify(data);
            }
        }

        res.json({
            choices: [
                {
                    message: {
                        role: "assistant",
                        content: replyText
                    }
                }
            ],
            text: replyText,
            message: replyText,
            response: replyText
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'error' });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, apiKey } = req.body;
      const targetUrl = 'http://38.22.235.19:6185/api/v1/chat';
      const targetKey = apiKey || 'abk_FwShvc6urHwQEeM1xvCnQymvQVDApypzcVrz6UW3yh0';

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${targetKey}` },
        body: JSON.stringify({ username: "Starry", message: message })
      });

      const rawText = await response.text();
      console.log("Raw Response:", rawText);

      let reply = "无法解析内容";
      
      // Try to find text in SSE stream or raw JSON
      try {
        const lines = rawText.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const content = JSON.parse(line.substring(6));
            reply = content.choices?.[0]?.delta?.content || content.message?.content || content.text || reply;
          }
        }
        // If no stream data found, try parsing as direct JSON
        if (reply === "无法解析内容") {
          const json = JSON.parse(rawText);
          reply = json.message?.content || json.message || json.text || json.reply || JSON.stringify(json);
        }
      } catch (e) {
        reply = rawText; // If all else fails, return the raw text
      }

      res.json({ text: reply });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
