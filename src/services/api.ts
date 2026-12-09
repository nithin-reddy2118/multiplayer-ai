import type {
  User,
  ModelInfo,
  Agent,
  ChatRoom,
  ChatMessage,
  FileItem,
  TaskItem,
  RiskItem,
  ProviderConnection,
  DiscoveredFreeService,
  AITool,
} from '../types/index.ts';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    let errorMsg = `HTTP Error ${res.status}`;
    try {
      const errData = await res.json();
      if (errData?.error) errorMsg = errData.error;
    } catch {
      // Ignore JSON parse error
    }
    throw new Error(errorMsg);
  }

  return res.json();
}

export const api = {
  // Auth
  async getMe(): Promise<{ user: User; users: User[]; coinBalance: number; providers: ProviderConnection[] }> {
    return fetchJson('/api/auth/me');
  },

  async switchUser(userId: string): Promise<{ user: User }> {
    return fetchJson('/api/auth/switch-user', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },

  async login(email: string): Promise<{ user: User; success: boolean }> {
    return fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async signup(name: string, email: string, role?: string): Promise<{ user: User; success: boolean }> {
    return fetchJson('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, role }),
    });
  },

  // Models & + ADD AI MODEL
  async getModels(): Promise<{ models: ModelInfo[] }> {
    return fetchJson('/api/models');
  },

  async addModel(modelData: Partial<ModelInfo>): Promise<{ model: ModelInfo; success: boolean }> {
    return fetchJson('/api/models', {
      method: 'POST',
      body: JSON.stringify(modelData),
    });
  },

  async editModel(id: string, updates: Partial<ModelInfo>): Promise<{ model: ModelInfo }> {
    return fetchJson(`/api/models/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async deleteModel(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/models/${id}`, { method: 'DELETE' });
  },

  async toggleFavoriteModel(id: string): Promise<{ model: ModelInfo }> {
    return fetchJson(`/api/models/${id}/favorite`, { method: 'POST' });
  },

  async toggleEnableModel(id: string): Promise<{ model: ModelInfo }> {
    return fetchJson(`/api/models/${id}/toggle-enable`, { method: 'POST' });
  },

  // Free AI Discovery Engine
  async getFreeDiscovery(): Promise<{ freeServices: DiscoveredFreeService[]; totalFreeModels: number }> {
    return fetchJson('/api/free-discovery');
  },

  // Providers & Connections
  async getProviders(): Promise<{ providers: ProviderConnection[] }> {
    return fetchJson('/api/providers');
  },

  async connectProvider(id: string, data: { apiKey: string; baseUrl?: string; apiFormat?: string }): Promise<{ provider: ProviderConnection }> {
    return fetchJson(`/api/providers/${id}/connect`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async disconnectProvider(id: string): Promise<{ provider: ProviderConnection }> {
    return fetchJson(`/api/providers/${id}/disconnect`, { method: 'POST' });
  },

  async testProvider(id: string): Promise<{ success: boolean; message?: string; error?: string; latencyMs?: number; provider?: ProviderConnection }> {
    return fetchJson(`/api/providers/${id}/test`, { method: 'POST' });
  },

  async discoverModels(id: string): Promise<{ provider: string; models: any[] }> {
    return fetchJson(`/api/providers/${id}/discover-models`);
  },

  async addCustomProvider(data: { name: string; baseUrl: string; apiFormat?: string; apiKey?: string; modelsAvailable?: number }): Promise<{ provider: ProviderConnection }> {
    return fetchJson('/api/providers/custom', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // AI Tools Directory
  async getTools(): Promise<{ tools: AITool[] }> {
    return fetchJson('/api/tools');
  },

  async testTool(toolId: string): Promise<{ success: boolean; toolName: string; status: string }> {
    return fetchJson(`/api/tools/${toolId}/test`, { method: 'POST' });
  },

  // Rooms & Multiplayer Chat
  async getRooms(): Promise<{ rooms: ChatRoom[]; currentRoomId: string }> {
    return fetchJson('/api/chat/rooms');
  },

  async createRoom(data: {
    name: string;
    subtitle?: string;
    selectedModelIds: string[];
    executionMode?: 'real' | 'demo';
    routerMode?: string;
  }): Promise<{ room: ChatRoom }> {
    return fetchJson('/api/chat/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateRoom(id: string, updates: Partial<ChatRoom>): Promise<{ room: ChatRoom }> {
    return fetchJson(`/api/chat/rooms/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async getMessages(roomId: string): Promise<{ messages: ChatMessage[] }> {
    return fetchJson(`/api/chat/rooms/${roomId}/messages`);
  },

  async sendMessage(
    roomId: string,
    prompt: string,
    targetModelIds?: string[],
    executionMode?: 'real' | 'demo',
    routerMode?: string,
    attachments?: { name: string; size: string; type: string }[]
  ): Promise<{
    userMessage: ChatMessage;
    modelResponses: ChatMessage[];
    currentBalance: number;
    roomBudget: { total: number; used: number; currency: string };
  }> {
    return fetchJson(`/api/chat/rooms/${roomId}/send`, {
      method: 'POST',
      body: JSON.stringify({ prompt, targetModelIds, executionMode, routerMode, attachments }),
    });
  },

  // Comparison Lab
  async compareModels(prompt: string, modelIds: string[], executionMode?: 'real' | 'demo'): Promise<{ results: any[] }> {
    return fetchJson('/api/compare', {
      method: 'POST',
      body: JSON.stringify({ prompt, modelIds, executionMode }),
    });
  },

  // Agents
  async getAgents(): Promise<{ agents: Agent[] }> {
    return fetchJson('/api/agents');
  },

  async createAgent(data: Partial<Agent>): Promise<{ agent: Agent }> {
    return fetchJson('/api/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteAgent(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/agents/${id}`, { method: 'DELETE' });
  },

  // Files
  async getFiles(): Promise<{ files: FileItem[] }> {
    return fetchJson('/api/files');
  },

  async uploadFile(data: { name: string; size: number; type: string; folder?: string; tags?: string[] }): Promise<{ file: FileItem }> {
    return fetchJson('/api/files', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async deleteFile(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/files/${id}`, { method: 'DELETE' });
  },

  // Tasks
  async getTasks(): Promise<{ tasks: TaskItem[] }> {
    return fetchJson('/api/tasks');
  },

  async createTask(data: Partial<TaskItem>): Promise<{ task: TaskItem }> {
    return fetchJson('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateTask(id: string, updates: Partial<TaskItem>): Promise<{ task: TaskItem }> {
    return fetchJson(`/api/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  // Risks
  async getRisks(): Promise<{ risks: RiskItem[] }> {
    return fetchJson('/api/risks');
  },

  async approveRisk(id: string): Promise<{ risk: RiskItem }> {
    return fetchJson(`/api/risks/${id}/approve`, { method: 'POST' });
  },

  async rejectRisk(id: string): Promise<{ risk: RiskItem }> {
    return fetchJson(`/api/risks/${id}/reject`, { method: 'POST' });
  },

  // Usage
  async getUsage(): Promise<any> {
    return fetchJson('/api/usage');
  },

  getProjectZipUrl(): string {
    return '/api/export/project-zip';
  },

  // Google AI Studio-Style 3-Panel Dev Workspace Endpoints
  async getDevFiles(): Promise<{ files: any[]; projectSummary: any }> {
    return fetchJson('/api/dev/files');
  },

  async getDevFileContent(path: string): Promise<{ content: string; path: string; size: number; lines: number }> {
    return fetchJson(`/api/dev/file-content?path=${encodeURIComponent(path)}`);
  },

  async sendDevChatMessage(
    prompt: string,
    history?: any[],
    selectedFilePath?: string
  ): Promise<{
    message: any;
    buildStatus: any;
  }> {
    return fetchJson('/api/dev/chat', {
      method: 'POST',
      body: JSON.stringify({ prompt, history, selectedFilePath }),
    });
  },

  async getDevBuildStatus(): Promise<{ success: boolean; durationMs: number; message: string; timestamp: string }> {
    return fetchJson('/api/dev/build-status');
  },
};
