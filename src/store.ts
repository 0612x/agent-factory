import { create } from 'zustand';
import axios from 'axios';

interface Agent {
  agentId: string;
  name: string;
  role: string;
  status: 'running' | 'busy' | 'offline' | 'error';
  lastActive: string;
  taskCount: number;
  activeTasks: number;
  avgResponseTime: number;
  maxResponseTime: number;
  errorRate: number;
  lastMessage: {
    timestamp: string;
    content: string;
    type: 'command' | 'response' | 'error';
  };
}

interface TaskStep {
  stepId: string;
  stepName: string;
  fromAgent: string;
  toAgent: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  startTime?: string;
  endTime?: string;
  duration?: number;
}

interface Task {
  taskId: string;
  description: string;
  initiator: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
  startTime: string;
  duration?: number;
  currentStepIndex: number;
  steps: TaskStep[];
}

interface Message {
  messageId: string;
  fromAgent: string;
  toAgent: string;
  content: string;
  type: 'command' | 'response' | 'error';
  timestamp: string;
  status: 'sent' | 'delivered' | 'failed';
  taskId?: string;
  relatedMessageId?: string;
}

interface Alert {
  alertId: string;
  triggerTime: string;
  triggerType: string;
  severity: 'info' | 'warning' | 'critical';
  target: { type: string; id: string };
  details: { message: string };
  status: 'open' | 'acknowledged' | 'resolved' | 'muted';
}

interface Session {
  sessionKey: string;
  agentId: string;
  channel: string;
  chatType: string;
  status: 'active' | 'inactive' | 'closed';
  startTime: string;
  lastMessageTime: string;
  messageCount: number;
}

interface WorkspaceFile {
  name: string;
  type: 'file' | 'directory';
  size: number | null;
  modifiedTime: string;
}

interface AppState {
  agents: Agent[];
  tasks: Task[];
  messages: Message[];
  alerts: Alert[];
  sessions: Session[];
  config: any;
  workspaceFiles: WorkspaceFile[];
  fetchAgents: () => Promise<void>;
  fetchTasks: () => Promise<void>;
  fetchMessages: () => Promise<void>;
  fetchAlerts: () => Promise<void>;
  fetchSessions: () => Promise<void>;
  fetchConfig: () => Promise<void>;
  fetchWorkspace: () => Promise<void>;
  sendCommand: (agentId: string, command: string) => Promise<void>;
  startAgent: (agentId: string) => Promise<void>;
  stopAgent: (agentId: string) => Promise<void>;
  restartAgent: (agentId: string) => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<void>;
  resolveAlert: (alertId: string) => Promise<void>;
  initWebSocket: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  agents: [],
  tasks: [],
  messages: [],
  alerts: [],
  sessions: [],
  config: null,
  workspaceFiles: [],

  fetchAgents: async () => {
    try {
      const res = await axios.get('/api/agents');
      set({ agents: res.data.data });
    } catch (error) {
      console.error('Failed to fetch agents', error);
    }
  },

  fetchTasks: async () => {
    try {
      const res = await axios.get('/api/tasks');
      set({ tasks: res.data.data.tasks });
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    }
  },

  fetchMessages: async () => {
    try {
      const res = await axios.get('/api/messages');
      set({ messages: res.data.data });
    } catch (error) {
      console.error('Failed to fetch messages', error);
    }
  },

  fetchAlerts: async () => {
    try {
      const res = await axios.get('/api/alerts');
      set({ alerts: res.data.data });
    } catch (error) {
      console.error('Failed to fetch alerts', error);
    }
  },

  fetchSessions: async () => {
    try {
      const res = await axios.get('/api/sessions');
      set({ sessions: res.data.data });
    } catch (error) {
      console.error('Failed to fetch sessions', error);
    }
  },

  fetchConfig: async () => {
    try {
      const res = await axios.get('/api/config');
      set({ config: res.data.data });
    } catch (error) {
      console.error('Failed to fetch config', error);
    }
  },

  fetchWorkspace: async () => {
    try {
      const res = await axios.get('/api/workspace');
      set({ workspaceFiles: res.data.data.files });
    } catch (error) {
      console.error('Failed to fetch workspace', error);
    }
  },

  sendCommand: async (agentId, command) => {
    try {
      await axios.post(`/api/agents/${agentId}/command`, { command });
      get().fetchMessages();
    } catch (error) {
      console.error('Failed to send command', error);
    }
  },

  startAgent: async (agentId) => {
    try {
      await axios.post(`/api/agents/${agentId}/start`);
      get().fetchAgents();
    } catch (error) {
      console.error('Failed to start agent', error);
    }
  },

  stopAgent: async (agentId) => {
    try {
      await axios.post(`/api/agents/${agentId}/stop`);
      get().fetchAgents();
    } catch (error) {
      console.error('Failed to stop agent', error);
    }
  },

  restartAgent: async (agentId) => {
    try {
      await axios.post(`/api/agents/${agentId}/restart`);
      get().fetchAgents();
    } catch (error) {
      console.error('Failed to restart agent', error);
    }
  },

  acknowledgeAlert: async (alertId) => {
    try {
      await axios.post(`/api/alerts/${alertId}/acknowledge`);
      get().fetchAlerts();
    } catch (error) {
      console.error('Failed to acknowledge alert', error);
    }
  },

  resolveAlert: async (alertId) => {
    try {
      await axios.post(`/api/alerts/${alertId}/resolve`);
      get().fetchAlerts();
    } catch (error) {
      console.error('Failed to resolve alert', error);
    }
  },

  initWebSocket: () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'agent.update') {
          set((state) => ({
            agents: state.agents.map((a) =>
              a.agentId === message.data.agentId ? message.data : a
            ),
          }));
        } else if (message.type === 'message.new') {
          set((state) => ({
            messages: [message.data, ...state.messages],
          }));
        }
      } catch (e) {
        console.error('Error parsing websocket message', e);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected, reconnecting in 5s...');
      setTimeout(() => get().initWebSocket(), 5000);
    };
  },
}));
