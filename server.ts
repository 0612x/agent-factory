import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer as createViteServer } from 'vite';
import http from 'http';
import path from 'path';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json());

  // Mock Data
  let agents = [
    {
      agentId: "dev-ceo", name: "CEO", role: "协调者", status: "running",
      lastActive: new Date().toISOString(), taskCount: 34, activeTasks: 0,
      avgResponseTime: 2.3, maxResponseTime: 10.5, errorRate: 0.0,
      lastMessage: { timestamp: new Date().toISOString(), content: "协调任务#34", type: "response" }
    },
    {
      agentId: "dev-pm", name: "产品经理", role: "PM", status: "busy",
      lastActive: new Date().toISOString(), taskCount: 28, activeTasks: 1,
      avgResponseTime: 3.5, maxResponseTime: 8.2, errorRate: 0.05,
      lastMessage: { timestamp: new Date().toISOString(), content: "处理PRD#28", type: "response" }
    },
    {
      agentId: "dev-frontend", name: "前端开发", role: "Frontend", status: "running",
      lastActive: new Date().toISOString(), taskCount: 15, activeTasks: 0,
      avgResponseTime: 1.5, maxResponseTime: 5.2, errorRate: 0.01,
      lastMessage: { timestamp: new Date().toISOString(), content: "完成UI组件开发", type: "response" }
    },
    {
      agentId: "dev-backend", name: "后端开发", role: "Backend", status: "error",
      lastActive: new Date(Date.now() - 600000).toISOString(), taskCount: 42, activeTasks: 0,
      avgResponseTime: 4.1, maxResponseTime: 15.0, errorRate: 0.12,
      lastMessage: { timestamp: new Date(Date.now() - 600000).toISOString(), content: "API连接超时", type: "error" }
    },
    {
      agentId: "dev-qa", name: "测试工程师", role: "QA", status: "running",
      lastActive: new Date().toISOString(), taskCount: 10, activeTasks: 0,
      avgResponseTime: 2.0, maxResponseTime: 6.0, errorRate: 0.0,
      lastMessage: { timestamp: new Date().toISOString(), content: "测试用例编写完成", type: "response" }
    }
  ];

  let tasks = [
    {
      taskId: "task-001", description: "开发登录功能", initiator: "用户", status: "in_progress",
      startTime: new Date(Date.now() - 300000).toISOString(), currentStepIndex: 1,
      steps: [
        { stepId: "step-001", stepName: "需求分析", fromAgent: "dev-ceo", toAgent: "dev-pm", status: "completed", startTime: new Date(Date.now() - 300000).toISOString(), endTime: new Date(Date.now() - 120000).toISOString(), duration: 180 },
        { stepId: "step-002", stepName: "API设计", fromAgent: "dev-ceo", toAgent: "dev-backend", status: "in_progress", startTime: new Date(Date.now() - 120000).toISOString() },
        { stepId: "step-003", stepName: "UI实现", fromAgent: "dev-ceo", toAgent: "dev-frontend", status: "pending" },
        { stepId: "step-004", stepName: "测试", fromAgent: "dev-ceo", toAgent: "dev-qa", status: "pending" }
      ]
    },
    {
      taskId: "task-002", description: "用户注册", initiator: "用户", status: "completed",
      startTime: new Date(Date.now() - 3600000).toISOString(), duration: 1080, currentStepIndex: 4, steps: []
    }
  ];

  let messages = [
    { messageId: "msg-001", fromAgent: "dev-ceo", toAgent: "dev-pm", content: "分析登录需求：支持账号密码和三方登录", type: "command", timestamp: new Date(Date.now() - 300000).toISOString(), status: "sent", taskId: "task-001" },
    { messageId: "msg-002", fromAgent: "dev-pm", toAgent: "dev-ceo", content: "PRD文档如下：\n1. 支持手机号验证码登录\n2. 支持微信扫码登录\n3. 密码需包含大小写字母和数字", type: "response", timestamp: new Date(Date.now() - 120000).toISOString(), status: "delivered", taskId: "task-001", relatedMessageId: "msg-001" },
    { messageId: "msg-003", fromAgent: "dev-ceo", toAgent: "dev-backend", content: "设计API...", type: "command", timestamp: new Date(Date.now() - 110000).toISOString(), status: "sent", taskId: "task-001" },
    { messageId: "msg-004", fromAgent: "dev-backend", toAgent: "dev-ceo", content: "Error: Database connection timeout while generating schema.", type: "error", timestamp: new Date(Date.now() - 60000).toISOString(), status: "delivered", taskId: "task-001", relatedMessageId: "msg-003" }
  ];

  let alerts = [
    { alertId: "alert-001", triggerTime: new Date(Date.now() - 600000).toISOString(), triggerType: "agent_offline", severity: "critical", target: { type: "agent", id: "dev-backend" }, details: { message: "dev-backend 已离线或无响应超过5分钟" }, status: "open" },
    { alertId: "alert-002", triggerTime: new Date(Date.now() - 1200000).toISOString(), triggerType: "high_error_rate", severity: "warning", target: { type: "agent", id: "dev-pm" }, details: { message: "dev-pm 响应延迟较高 (Avg: 3.5s)" }, status: "open" }
  ];

  let sessions = [
    { sessionKey: "agent:dev-pm:feishu:ou_123", agentId: "dev-pm", channel: "feishu", chatType: "direct", status: "active", startTime: new Date(Date.now() - 86400000).toISOString(), lastMessageTime: new Date().toISOString(), messageCount: 45 },
    { sessionKey: "agent:dev-ceo:discord:ch_456", agentId: "dev-ceo", channel: "discord", chatType: "group", status: "active", startTime: new Date(Date.now() - 172800000).toISOString(), lastMessageTime: new Date(Date.now() - 3600000).toISOString(), messageCount: 128 },
    { sessionKey: "agent:dev-frontend:cli:local", agentId: "dev-frontend", channel: "cli", chatType: "direct", status: "closed", startTime: new Date(Date.now() - 259200000).toISOString(), lastMessageTime: new Date(Date.now() - 86400000).toISOString(), messageCount: 12 }
  ];

  let config = {
    gateway: { port: 18789, auth: { enabled: false } },
    agents: {
      "dev-ceo": { name: "CEO", model: "gemini-3.1-pro-preview" },
      "dev-pm": { name: "产品经理", model: "gemini-3.1-pro-preview" },
      "dev-frontend": { name: "前端开发", model: "gemini-3.1-flash-preview" },
      "dev-backend": { name: "后端开发", model: "gemini-3.1-flash-preview" },
      "dev-qa": { name: "测试工程师", model: "gemini-3.1-flash-preview" }
    },
    workspace: "/home/ubuntu/.openclaw/workspace/dev-team"
  };

  let workspaceFiles = [
    { name: "projects", type: "directory", size: null, modifiedTime: new Date().toISOString() },
    { name: "agents", type: "directory", size: null, modifiedTime: new Date().toISOString() },
    { name: "README.md", type: "file", size: 2048, modifiedTime: new Date(Date.now() - 86400000).toISOString() },
    { name: "prd-login.md", type: "file", size: 5120, modifiedTime: new Date().toISOString() }
  ];

  // API Routes
  app.get('/api/agents', (req, res) => res.json({ success: true, data: agents }));
  app.get('/api/tasks', (req, res) => res.json({ success: true, data: { tasks } }));
  app.get('/api/messages', (req, res) => res.json({ success: true, data: messages }));
  app.get('/api/alerts', (req, res) => res.json({ success: true, data: alerts }));
  app.get('/api/sessions', (req, res) => res.json({ success: true, data: sessions }));
  app.get('/api/config', (req, res) => res.json({ success: true, data: config }));
  app.get('/api/workspace', (req, res) => res.json({ success: true, data: { path: config.workspace, files: workspaceFiles } }));

  app.post('/api/agents/:agentId/command', (req, res) => {
    const { command } = req.body;
    const agentId = req.params.agentId;
    const newMsg = {
      messageId: `msg-${Date.now()}`, fromAgent: "user", toAgent: agentId,
      content: command, type: "command", timestamp: new Date().toISOString(), status: "sent", taskId: `task-${Date.now()}`
    };
    messages.unshift(newMsg);
    broadcast({ type: 'message.new', data: newMsg });
    res.json({ success: true, data: { status: "completed" } });
  });

  app.post('/api/agents/:agentId/start', (req, res) => {
    const agent = agents.find(a => a.agentId === req.params.agentId);
    if (agent) { agent.status = 'running'; broadcast({ type: 'agent.update', data: agent }); res.json({ success: true }); }
    else res.status(404).json({ success: false });
  });

  app.post('/api/agents/:agentId/stop', (req, res) => {
    const agent = agents.find(a => a.agentId === req.params.agentId);
    if (agent) { agent.status = 'offline'; broadcast({ type: 'agent.update', data: agent }); res.json({ success: true }); }
    else res.status(404).json({ success: false });
  });

  app.post('/api/agents/:agentId/restart', (req, res) => {
    const agent = agents.find(a => a.agentId === req.params.agentId);
    if (agent) { agent.status = 'running'; broadcast({ type: 'agent.update', data: agent }); res.json({ success: true }); }
    else res.status(404).json({ success: false });
  });

  app.post('/api/alerts/:alertId/acknowledge', (req, res) => {
    const alert = alerts.find(a => a.alertId === req.params.alertId);
    if (alert) { alert.status = 'acknowledged'; res.json({ success: true }); }
    else res.status(404).json({ success: false });
  });

  app.post('/api/alerts/:alertId/resolve', (req, res) => {
    const alert = alerts.find(a => a.alertId === req.params.alertId);
    if (alert) { alert.status = 'resolved'; res.json({ success: true }); }
    else res.status(404).json({ success: false });
  });

  function broadcast(payload: any) {
    wss.clients.forEach(client => {
      if (client.readyState === 1) client.send(JSON.stringify(payload));
    });
  }

  wss.on('connection', (ws) => {
    console.log('Client connected');
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
