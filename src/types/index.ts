export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  status: 'online' | 'busy' | 'offline';
  initials: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  providerKey: string;
  modelIdentifier: string;
  category: 'General AI' | 'Coding' | 'Reasoning' | 'Research' | 'Image generation' | 'Video generation' | 'Audio & Voice' | 'Productivity' | 'Automation' | 'Open-source' | 'Open-source models';
  description: string;
  capabilities: string[];
  inputTypes: string[];
  outputTypes: string[];
  contextWindow: string;
  costPer1kTokens: { input: number; output: number };
  isFree: boolean;
  freeTierEligibility?: string;
  connected: boolean;
  enabled: boolean;
  isFavorite: boolean;
  avatarBg: string;
  accentColor: string;
  iconName: string;
  isCustom?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  category: string;
  description: string;
  avatar: string;
  systemPrompt: string;
  modelId: string;
  temperature: number;
  tools: string[];
  knowledgeFiles: string[];
  visibility: 'workspace' | 'public' | 'private';
  creator: string;
  rating: number;
  usageCount: number;
  isFeatured?: boolean;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderType: 'user' | 'model' | 'agent' | 'system';
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  modelId?: string;
  modelName?: string;
  providerName?: string;
  content: string;
  timestamp: string;
  isDemo?: boolean;
  isRealApi?: boolean;
  isError?: boolean;
  errorMessage?: string;
  reactions?: { [emoji: string]: number };
  rating?: number;
  responseTimeMs?: number;
  tokenCount?: number;
  tokensPerSec?: number;
  estimatedCost?: number;
  status?: 'streaming' | 'complete' | 'error';
  parentId?: string;
  attachments?: { name: string; size: string; type: string }[];

  // Token Telemetry
  inputTokens?: number;
  outputTokens?: number;
}

export interface ChatRoom {
  id: string;
  name: string;
  subtitle: string;
  isLive: boolean;
  selectedModelIds: string[];
  activeAgentId?: string;
  executionMode: 'real' | 'demo';
  routerMode: 'manual' | 'compare_multi' | 'broadcast';
  compareMultiEnabled?: boolean;
  participants: {
    userId: string;
    name: string;
    role: 'owner' | 'member' | 'guest';
    initials: string;
    avatarBg: string;
    isOnline: boolean;
  }[];
  enabledTools: string[];
  budget: {
    total: number;
    used: number;
    currency: string;
  };
  whisperMode: boolean;
  humanApprovalRequired: boolean;
  unreadCount?: number;
  lastActivity: string;
}

export interface DevFileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  sizeFormatted?: string;
  extension?: string;
  category?: 'component' | 'service' | 'backend' | 'config' | 'style' | 'asset' | 'doc';
  isModified?: boolean;
  children?: DevFileNode[];
}

export interface DevChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  filesModified?: {
    file: string;
    action: 'created' | 'modified' | 'inspected';
    linesChanged?: number;
    reason: string;
  }[];
  buildStatus?: {
    success: boolean;
    durationMs: number;
    message: string;
    errors?: string[];
  };
}

export interface FileItem {
  id: string;
  name: string;
  size: number;
  sizeFormatted: string;
  type: string;
  folder: string;
  uploadDate: string;
  processingStatus: 'ready' | 'processing' | 'indexed';
  uploadedBy: string;
  tags: string[];
  previewUrl?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: 'backlog' | 'in_progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedTo: {
    type: 'agent' | 'user';
    id: string;
    name: string;
  };
  dueDate: string;
  roomId?: string;
  createdAt: string;
  activityHistory: { action: string; timestamp: string; actor: string }[];
}

export interface RiskItem {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected' | 'logged';
  timestamp: string;
  agentOrModel: string;
}

export interface ProviderConnection {
  id: string;
  name: string;
  providerKey: string;
  envVarName?: string;
  apiKeyMasked?: string;
  keySource?: 'env' | 'custom' | 'local' | 'none';
  verified?: boolean;
  baseUrl?: string;
  apiFormat?: 'openai_compatible' | 'anthropic' | 'gemini' | 'cohere' | 'replicate' | 'ollama' | 'custom';
  connected: boolean;
  lastTested?: string;
  modelsAvailable: number;
  docsUrl: string;
  signupUrl: string;
  authType: 'bearer_key' | 'x_api_key' | 'none_local' | 'custom';
  freeTierAvailable: boolean;
  freeTierDetails: string;
  rateLimits: string;
  supportedCapabilities: string[];
  isCustom?: boolean;
}

export interface DiscoveredFreeService {
  provider: string;
  providerKey: string;
  model: string;
  modelIdentifier: string;
  docsUrl: string;
  signupUrl: string;
  freeAvailability: string;
  usageLimits: string;
  rateLimits: string;
  trialExpiration: string;
  requiresPersonalCredentials: boolean;
  capabilities: string[];
  recommendedTask: string;
}

export interface AITool {
  id: string;
  name: string;
  category: 'Web search' | 'Coding' | 'Image generation' | 'Video generation' | 'Audio generation' | 'Voice' | 'Research' | 'Document analysis' | 'Data analysis' | 'Automation' | 'Productivity';
  description: string;
  provider: string;
  status: 'available' | 'connected' | 'requires_auth';
  icon: string;
  capabilities: string[];
}
