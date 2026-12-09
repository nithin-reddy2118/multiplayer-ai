import fs from 'fs';
import path from 'path';
import type {
  User,
  ModelInfo,
  Agent,
  ChatMessage,
  ChatRoom,
  FileItem,
  TaskItem,
  RiskItem,
  ProviderConnection,
  DiscoveredFreeService,
  AITool,
} from '../types/index.ts';

export type {
  User,
  ModelInfo,
  Agent,
  ChatMessage,
  ChatRoom,
  FileItem,
  TaskItem,
  RiskItem,
  ProviderConnection,
  DiscoveredFreeService,
  AITool,
};

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // Ignore error in sandbox
  }
}

// Initial Seed Users
const initialUsers: User[] = [
  {
    id: 'user_alex',
    name: 'Alex Rivera',
    email: 'alex@multiplayer.ai',
    avatar: '',
    role: 'admin',
    status: 'online',
    initials: 'AR',
  },
  {
    id: 'user_john',
    name: 'John Doe',
    email: 'john@multiplayer.ai',
    avatar: '',
    role: 'owner',
    status: 'online',
    initials: 'JD',
  },
  {
    id: 'user_sarah',
    name: 'Sarah Chen',
    email: 'sarah@multiplayer.ai',
    avatar: '',
    role: 'member',
    status: 'online',
    initials: 'SC',
  },
  {
    id: 'user_mike',
    name: 'Mike Johnson',
    email: 'mike@multiplayer.ai',
    avatar: '',
    role: 'member',
    status: 'online',
    initials: 'MJ',
  },
  {
    id: 'user_emma',
    name: 'Emma Davis',
    email: 'emma@multiplayer.ai',
    avatar: '',
    role: 'member',
    status: 'online',
    initials: 'ED',
  },
];

export function maskApiKey(key?: string): string | undefined {
  if (!key || !key.trim()) return undefined;
  const trimmed = key.trim();
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••••••••••${trimmed.slice(-4)}`;
}

export function resolveProviderApiKey(provider: ProviderConnection & { rawApiKey?: string }): {
  apiKey: string;
  source: 'env' | 'custom' | 'local' | 'none';
} {
  if (provider.providerKey === 'ollama' || provider.apiFormat === 'ollama') {
    return { apiKey: '', source: 'local' };
  }
  const customKey = provider.rawApiKey?.trim();
  if (customKey) {
    return { apiKey: customKey, source: 'custom' };
  }
  const envName = provider.envVarName;
  const envVal = envName ? process.env[envName]?.trim() : '';
  if (envVal) {
    return { apiKey: envVal, source: 'env' };
  }
  return { apiKey: '', source: 'none' };
}

// 17+ Legitimate AI Providers with official metadata & env var mappings (never fake keys)
const initialProviders: (ProviderConnection & { rawApiKey?: string })[] = [
  {
    id: 'p_google',
    name: 'Google Gemini',
    providerKey: 'google',
    envVarName: 'GEMINI_API_KEY',
    apiFormat: 'gemini',
    apiKeyMasked: maskApiKey(process.env.GEMINI_API_KEY),
    keySource: process.env.GEMINI_API_KEY ? 'env' : 'none',
    verified: Boolean(process.env.GEMINI_API_KEY),
    connected: Boolean(process.env.GEMINI_API_KEY),
    lastTested: process.env.GEMINI_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 4,
    docsUrl: 'https://ai.google.dev/docs',
    signupUrl: 'https://aistudio.google.com/app/apikey',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: '15 RPM, 1,000,000 TPM, 1,500 RPD on gemini-3.8-flash & gemini-2.0-flash at zero cost for developers.',
    rateLimits: '15 RPM / 1M TPM (Free tier)',
    supportedCapabilities: ['Multimodal', 'Coding', 'Search Grounding', 'Function Calling', 'JSON Schema'],
  },
  {
    id: 'p_openai',
    name: 'OpenAI (ChatGPT & GPT-4o)',
    providerKey: 'openai',
    envVarName: 'OPENAI_API_KEY',
    baseUrl: 'https://api.openai.com/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.OPENAI_API_KEY),
    keySource: process.env.OPENAI_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.OPENAI_API_KEY),
    lastTested: process.env.OPENAI_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 5,
    docsUrl: 'https://platform.openai.com/docs/api-reference',
    signupUrl: 'https://platform.openai.com/api-keys',
    authType: 'bearer_key',
    freeTierAvailable: false,
    freeTierDetails: 'Pay-as-you-go. Initial $5 grants available for verified new organization developer accounts.',
    rateLimits: 'Tier 1: 500 RPM / 30,000 TPM',
    supportedCapabilities: ['Multimodal', 'Reasoning (o3-mini)', 'Vision', 'Function Calling'],
  },
  {
    id: 'p_anthropic',
    name: 'Anthropic (Claude 3.5 Sonnet)',
    providerKey: 'anthropic',
    envVarName: 'ANTHROPIC_API_KEY',
    baseUrl: 'https://api.anthropic.com/v1',
    apiFormat: 'anthropic',
    apiKeyMasked: maskApiKey(process.env.ANTHROPIC_API_KEY),
    keySource: process.env.ANTHROPIC_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.ANTHROPIC_API_KEY),
    lastTested: process.env.ANTHROPIC_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 3,
    docsUrl: 'https://docs.anthropic.com/en/api/getting-started',
    signupUrl: 'https://console.anthropic.com/settings/keys',
    authType: 'x_api_key',
    freeTierAvailable: false,
    freeTierDetails: '$5 evaluation credits provided to new approved enterprise & developer signups.',
    rateLimits: '50 RPM / 40,000 TPM',
    supportedCapabilities: ['State-of-the-Art Coding', 'Deep Architecture', 'Nuanced Writing'],
  },
  {
    id: 'p_deepseek',
    name: 'DeepSeek (V3 & R1 Reasoning)',
    providerKey: 'deepseek',
    envVarName: 'DEEPSEEK_API_KEY',
    baseUrl: 'https://api.deepseek.com',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.DEEPSEEK_API_KEY),
    keySource: process.env.DEEPSEEK_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.DEEPSEEK_API_KEY),
    lastTested: process.env.DEEPSEEK_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 2,
    docsUrl: 'https://api-docs.deepseek.com/',
    signupUrl: 'https://platform.deepseek.com/api_keys',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'Initial free test tokens given upon phone verification; extremely low output pricing ($0.00219/1k).',
    rateLimits: '60 RPM',
    supportedCapabilities: ['Deep Reasoning (Chain of Thought)', 'Math Proofs', 'Ultra Low Cost'],
  },
  {
    id: 'p_groq',
    name: 'Groq Cloud (LPU Inference)',
    providerKey: 'groq',
    envVarName: 'GROQ_API_KEY',
    baseUrl: 'https://api.groq.com/openai/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.GROQ_API_KEY),
    keySource: process.env.GROQ_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.GROQ_API_KEY),
    lastTested: process.env.GROQ_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 5,
    docsUrl: 'https://console.groq.com/docs/quickstart',
    signupUrl: 'https://console.groq.com/keys',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'Generous 30 RPM & 14,400 RPD free tier with ultra-fast 500+ tokens/sec inference on Llama 3.3 70B.',
    rateLimits: '30 RPM / 14,400 RPD',
    supportedCapabilities: ['Fast Latency', 'Coding', 'Open Weights', 'JSON Mode'],
  },
  {
    id: 'p_mistral',
    name: 'Mistral AI (Large 2 & Codestral)',
    providerKey: 'mistral',
    envVarName: 'MISTRAL_API_KEY',
    baseUrl: 'https://api.mistral.ai/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.MISTRAL_API_KEY),
    keySource: process.env.MISTRAL_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.MISTRAL_API_KEY),
    lastTested: process.env.MISTRAL_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 3,
    docsUrl: 'https://docs.mistral.ai/',
    signupUrl: 'https://console.mistral.ai/api-keys/',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'Free Experimentation Tier available on La Plateforme for development and student validation.',
    rateLimits: '1 req/sec on free tier',
    supportedCapabilities: ['European Enterprise Privacy', 'Code Completion', 'Multilingual'],
  },
  {
    id: 'p_xai',
    name: 'xAI (Grok 2 & Grok 2 Vision)',
    providerKey: 'xai',
    envVarName: 'XAI_API_KEY',
    baseUrl: 'https://api.x.ai/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.XAI_API_KEY),
    keySource: process.env.XAI_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.XAI_API_KEY),
    lastTested: process.env.XAI_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 2,
    docsUrl: 'https://docs.x.ai/docs/overview',
    signupUrl: 'https://console.x.ai/',
    authType: 'bearer_key',
    freeTierAvailable: false,
    freeTierDetails: '$25 monthly recurring credits granted to early beta developer console members.',
    rateLimits: '60 RPM',
    supportedCapabilities: ['Real-Time Knowledge', 'Vision Analysis', 'Uncensored Synthesis'],
  },
  {
    id: 'p_openrouter',
    name: 'OpenRouter (Multi-Model Gateway)',
    providerKey: 'openrouter',
    envVarName: 'OPENROUTER_API_KEY',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.OPENROUTER_API_KEY),
    keySource: process.env.OPENROUTER_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.OPENROUTER_API_KEY),
    lastTested: process.env.OPENROUTER_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 12,
    docsUrl: 'https://openrouter.ai/docs',
    signupUrl: 'https://openrouter.ai/keys',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'Offers dedicated zero-cost models with :free suffix (e.g. Meta Llama 3.3 70B Free, Gemini Flash Free).',
    rateLimits: '20 RPM on free endpoints',
    supportedCapabilities: ['Unified API', 'Multi-Provider Failover', 'Free Endpoints'],
  },
  {
    id: 'p_perplexity',
    name: 'Perplexity (Sonar & Sonar Pro)',
    providerKey: 'perplexity',
    envVarName: 'PERPLEXITY_API_KEY',
    baseUrl: 'https://api.perplexity.ai',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.PERPLEXITY_API_KEY),
    keySource: process.env.PERPLEXITY_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.PERPLEXITY_API_KEY),
    lastTested: process.env.PERPLEXITY_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 2,
    docsUrl: 'https://docs.perplexity.ai/',
    signupUrl: 'https://www.perplexity.ai/settings/api',
    authType: 'bearer_key',
    freeTierAvailable: false,
    freeTierDetails: 'Separate API billing ($5 initial credit on select promotions; Pro subscription does NOT grant API credits).',
    rateLimits: '50 RPM',
    supportedCapabilities: ['Real-Time Search Grounding', 'Academic Citations', 'Live URL Context'],
  },
  {
    id: 'p_together',
    name: 'Together AI',
    providerKey: 'together',
    envVarName: 'TOGETHER_API_KEY',
    baseUrl: 'https://api.together.xyz/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.TOGETHER_API_KEY),
    keySource: process.env.TOGETHER_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.TOGETHER_API_KEY),
    lastTested: process.env.TOGETHER_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 6,
    docsUrl: 'https://docs.together.ai/docs/quickstart',
    signupUrl: 'https://api.together.ai/settings/api-keys',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: '$5.00 complimentary credit applied automatically on verified account creation.',
    rateLimits: '600 RPM',
    supportedCapabilities: ['Fine-Tuning', 'Llama 3.3', 'Qwen 2.5', 'Fast Open Inference'],
  },
  {
    id: 'p_fireworks',
    name: 'Fireworks AI',
    providerKey: 'fireworks',
    envVarName: 'FIREWORKS_API_KEY',
    baseUrl: 'https://api.fireworks.ai/inference/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.FIREWORKS_API_KEY),
    keySource: process.env.FIREWORKS_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.FIREWORKS_API_KEY),
    lastTested: process.env.FIREWORKS_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 4,
    docsUrl: 'https://docs.fireworks.ai/',
    signupUrl: 'https://fireworks.ai/account/api-keys',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: '$1.00 free credit on signup + free tier inference on select community models.',
    rateLimits: '60 RPM',
    supportedCapabilities: ['Speculative Decoding', 'Fast Latency', 'Function Calling'],
  },
  {
    id: 'p_huggingface',
    name: 'Hugging Face (Serverless Inference)',
    providerKey: 'huggingface',
    envVarName: 'HUGGINGFACE_API_KEY',
    baseUrl: 'https://api-inference.huggingface.co/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.HUGGINGFACE_API_KEY),
    keySource: process.env.HUGGINGFACE_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.HUGGINGFACE_API_KEY),
    lastTested: process.env.HUGGINGFACE_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 8,
    docsUrl: 'https://huggingface.co/docs/api-inference/index',
    signupUrl: 'https://huggingface.co/settings/tokens',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'Free Serverless Inference API on tens of thousands of community models with a free user access token.',
    rateLimits: 'Rate-limited community pool',
    supportedCapabilities: ['Open Source Ecosystem', 'Diffusers', 'Transformers', 'Embeddings'],
  },
  {
    id: 'p_cohere',
    name: 'Cohere (Command R+ & Embed)',
    providerKey: 'cohere',
    envVarName: 'COHERE_API_KEY',
    baseUrl: 'https://api.cohere.com/v2',
    apiFormat: 'cohere',
    apiKeyMasked: maskApiKey(process.env.COHERE_API_KEY),
    keySource: process.env.COHERE_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.COHERE_API_KEY),
    lastTested: process.env.COHERE_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 2,
    docsUrl: 'https://docs.cohere.com/reference/about',
    signupUrl: 'https://dashboard.cohere.com/api-keys',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'Free Trial Key allows up to 1,000 calls per month for non-commercial prototyping.',
    rateLimits: '20 RPM on trial key',
    supportedCapabilities: ['RAG Optimization', 'Tool Use', 'Enterprise Rerank'],
  },
  {
    id: 'p_ai21',
    name: 'AI21 Labs (Jamba 1.5)',
    providerKey: 'ai21',
    envVarName: 'AI21_API_KEY',
    baseUrl: 'https://api.ai21.com/studio/v1',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.AI21_API_KEY),
    keySource: process.env.AI21_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.AI21_API_KEY),
    lastTested: process.env.AI21_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 2,
    docsUrl: 'https://docs.ai21.com/',
    signupUrl: 'https://studio.ai21.com/account/api-key',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: '$10 free credit valid for 3 months upon registration.',
    rateLimits: '15 RPM',
    supportedCapabilities: ['SSM-Transformer Hybrid', 'Long Context (256k)', 'Structured Output'],
  },
  {
    id: 'p_azure',
    name: 'Microsoft Azure AI',
    providerKey: 'azure',
    envVarName: 'AZURE_AI_API_KEY',
    baseUrl: 'https://models.inference.ai.azure.com',
    apiFormat: 'openai_compatible',
    apiKeyMasked: maskApiKey(process.env.AZURE_AI_API_KEY),
    keySource: process.env.AZURE_AI_API_KEY ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.AZURE_AI_API_KEY),
    lastTested: process.env.AZURE_AI_API_KEY ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 4,
    docsUrl: 'https://learn.microsoft.com/en-us/azure/ai-services/',
    signupUrl: 'https://azure.microsoft.com/en-us/free/',
    authType: 'bearer_key',
    freeTierAvailable: true,
    freeTierDetails: 'GitHub Models playground grants free rate-limited prototyping tokens via Personal Access Token.',
    rateLimits: '15 RPM on GitHub Models',
    supportedCapabilities: ['Enterprise Compliance', 'SLA Guarantees', 'Private VNet'],
  },
  {
    id: 'p_replicate',
    name: 'Replicate',
    providerKey: 'replicate',
    envVarName: 'REPLICATE_API_TOKEN',
    baseUrl: 'https://api.replicate.com/v1',
    apiFormat: 'replicate',
    apiKeyMasked: maskApiKey(process.env.REPLICATE_API_TOKEN),
    keySource: process.env.REPLICATE_API_TOKEN ? 'env' : 'none',
    verified: false,
    connected: Boolean(process.env.REPLICATE_API_TOKEN),
    lastTested: process.env.REPLICATE_API_TOKEN ? 'Configured via Environment (.env)' : 'Not Connected',
    modelsAvailable: 4,
    docsUrl: 'https://replicate.com/docs',
    signupUrl: 'https://replicate.com/account/api-tokens',
    authType: 'bearer_key',
    freeTierAvailable: false,
    freeTierDetails: 'Small trial quota provided upon initial GitHub sign-in, then per-second billing.',
    rateLimits: 'Hardware-dependent queue',
    supportedCapabilities: ['Image Generation (Flux)', 'Video (Luma)', 'Audio', 'LLMs'],
  },
  {
    id: 'p_ollama',
    name: 'Ollama (Localhost / Air-Gapped)',
    providerKey: 'ollama',
    envVarName: 'OLLAMA_BASE_URL',
    baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    apiFormat: 'ollama',
    apiKeyMasked: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    keySource: 'local',
    verified: false,
    connected: false,
    lastTested: 'Local Endpoint (Click Test Key to verify)',
    modelsAvailable: 4,
    docsUrl: 'https://github.com/ollama/ollama/blob/main/docs/api.md',
    signupUrl: 'https://ollama.ai/download',
    authType: 'none_local',
    freeTierAvailable: true,
    freeTierDetails: '100% Free Forever. Runs on your local GPU/CPU with zero credentials, zero cost, and zero data egress.',
    rateLimits: 'Unlimited (hardware constrained)',
    supportedCapabilities: ['100% Private', 'Air-Gapped', 'Zero Egress', 'Offline Execution'],
  },
];

// Discovered Free Services Directory
export const initialFreeServices: DiscoveredFreeService[] = [
  {
    provider: 'Google Gemini',
    providerKey: 'google',
    model: 'Gemini 3.8 Flash',
    modelIdentifier: 'gemini-3.8-flash',
    docsUrl: 'https://ai.google.dev/pricing',
    signupUrl: 'https://aistudio.google.com/app/apikey',
    freeAvailability: '100% Free Developer Tier (Official)',
    usageLimits: '1,500 requests per day',
    rateLimits: '15 Requests/min · 1,000,000 Tokens/min',
    trialExpiration: 'No expiration (ongoing developer tier)',
    requiresPersonalCredentials: false,
    capabilities: ['Multimodal', 'Reasoning', 'Coding', 'Search Grounding'],
    recommendedTask: 'High-speed reasoning, full-stack coding, and live document analysis.',
  },
  {
    provider: 'Groq Cloud',
    providerKey: 'groq',
    model: 'Llama 3.3 70B Versatile',
    modelIdentifier: 'llama-3.3-70b-versatile',
    docsUrl: 'https://console.groq.com/docs/rate-limits',
    signupUrl: 'https://console.groq.com/keys',
    freeAvailability: 'Free Developer Access (Official)',
    usageLimits: '14,400 requests per day',
    rateLimits: '30 Requests/min · 6,000 Tokens/min',
    trialExpiration: 'No expiration on free tier',
    requiresPersonalCredentials: true,
    capabilities: ['Ultra-fast (500 t/s)', 'Coding', 'Instruction Following'],
    recommendedTask: 'Sub-second real-time reasoning and agentic workflow iteration.',
  },
  {
    provider: 'OpenRouter',
    providerKey: 'openrouter',
    model: 'Llama 3.3 70B Instruct (Free)',
    modelIdentifier: 'meta-llama/llama-3.3-70b-instruct:free',
    docsUrl: 'https://openrouter.ai/models?q=free',
    signupUrl: 'https://openrouter.ai/keys',
    freeAvailability: 'Free Model Catalogue (:free)',
    usageLimits: '200 requests per day',
    rateLimits: '20 Requests/min',
    trialExpiration: 'Ongoing community access',
    requiresPersonalCredentials: true,
    capabilities: ['Open Weights', 'Reasoning', 'Zero Cost'],
    recommendedTask: 'Zero-cost evaluation of frontier open models without paying egress fees.',
  },
  {
    provider: 'Ollama',
    providerKey: 'ollama',
    model: 'Ollama Local (Localhost)',
    modelIdentifier: 'llama3:latest',
    docsUrl: 'https://github.com/ollama/ollama',
    signupUrl: 'https://ollama.ai/download',
    freeAvailability: '100% Free Forever (Self-Hosted)',
    usageLimits: 'Unlimited (Local Hardware)',
    rateLimits: 'Unlimited',
    trialExpiration: 'Never expires',
    requiresPersonalCredentials: false,
    capabilities: ['Air-Gapped', 'Zero Egress', '100% Private'],
    recommendedTask: 'Confidential client data analysis and air-gapped development.',
  },
  {
    provider: 'Cohere',
    providerKey: 'cohere',
    model: 'Command R+',
    modelIdentifier: 'command-r-plus',
    docsUrl: 'https://cohere.com/pricing',
    signupUrl: 'https://dashboard.cohere.com/api-keys',
    freeAvailability: 'Free Trial Evaluation Key',
    usageLimits: '1,000 calls / month',
    rateLimits: '20 Requests/min',
    trialExpiration: 'Ongoing monthly developer quota',
    requiresPersonalCredentials: true,
    capabilities: ['Tool Use', 'Citations', 'Multi-Step RAG'],
    recommendedTask: 'Grounded retrieval with verbatim citations and tool workflows.',
  },
  {
    provider: 'Together AI',
    providerKey: 'together',
    model: 'Qwen 2.5 72B Instruct',
    modelIdentifier: 'Qwen/Qwen2.5-72B-Instruct-Turbo',
    docsUrl: 'https://docs.together.ai/',
    signupUrl: 'https://api.together.ai/settings/api-keys',
    freeAvailability: '$5.00 Free Trial Credit',
    usageLimits: 'Equivalent to ~15M tokens',
    rateLimits: '600 Requests/min',
    trialExpiration: 'Valid for 90 days from registration',
    requiresPersonalCredentials: true,
    capabilities: ['Coding', 'STEM Proofs', 'Multilingual'],
    recommendedTask: 'Deep mathematical proofs and multi-language software synthesis.',
  },
];

// Initial Models (Includes both Free and Frontier Models)
const initialModels: ModelInfo[] = [
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    provider: 'Google Gemini',
    providerKey: 'google',
    modelIdentifier: 'gemini-3.8-flash',
    category: 'General AI',
    description: 'Next-gen multimodal workhorse model with high speed, balanced reasoning, and native tool execution.',
    capabilities: ['Reasoning', 'Coding', 'Multimodal', 'Fast Latency', 'Search Grounding'],
    inputTypes: ['Text', 'Images', 'Audio', 'Video', 'PDF'],
    outputTypes: ['Text', 'Code', 'JSON'],
    contextWindow: '1M tokens',
    costPer1kTokens: { input: 0.0001, output: 0.0004 },
    isFree: true,
    freeTierEligibility: '15 RPM / 1M TPM free developer quota on Google AI Studio',
    connected: true,
    enabled: true,
    isFavorite: true,
    avatarBg: 'bg-blue-600',
    accentColor: '#2563eb',
    iconName: 'Sparkles',
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    providerKey: 'anthropic',
    modelIdentifier: 'claude-3-5-sonnet-20241022',
    category: 'Coding',
    description: 'State-of-the-art coding and nuanced natural language comprehension with deep artifact reasoning.',
    capabilities: ['Coding', 'Architecture', 'Nuanced Writing', 'Analysis'],
    inputTypes: ['Text', 'Images', 'Documents'],
    outputTypes: ['Text', 'Code', 'Markdown'],
    contextWindow: '200k tokens',
    costPer1kTokens: { input: 0.003, output: 0.015 },
    isFree: false,
    connected: true,
    enabled: true,
    isFavorite: true,
    avatarBg: 'bg-amber-600',
    accentColor: '#d97706',
    iconName: 'Cpu',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    providerKey: 'openai',
    modelIdentifier: 'gpt-4o',
    category: 'General AI',
    description: 'Omni-modal flagship model with strong general intelligence, real-time vision, and audio comprehension.',
    capabilities: ['Multimodal', 'Coding', 'General Intelligence', 'Data Analysis'],
    inputTypes: ['Text', 'Images', 'Audio'],
    outputTypes: ['Text', 'Code', 'JSON'],
    contextWindow: '128k tokens',
    costPer1kTokens: { input: 0.0025, output: 0.01 },
    isFree: false,
    connected: true,
    enabled: true,
    isFavorite: true,
    avatarBg: 'bg-emerald-600',
    accentColor: '#10b981',
    iconName: 'Zap',
  },
  {
    id: 'deepseek-r1',
    name: 'DeepSeek R1',
    provider: 'DeepSeek',
    providerKey: 'deepseek',
    modelIdentifier: 'deepseek-reasoner',
    category: 'Reasoning',
    description: 'High-power open-weights reasoning model with chain-of-thought mathematical proof verification.',
    capabilities: ['Deep Reasoning', 'STEM', 'Code Synthesis', 'Math Proofs'],
    inputTypes: ['Text', 'Code'],
    outputTypes: ['Text', 'Code'],
    contextWindow: '64k tokens',
    costPer1kTokens: { input: 0.00055, output: 0.00219 },
    isFree: false,
    freeTierEligibility: 'Initial free test tokens on phone verification',
    connected: true,
    enabled: true,
    isFavorite: true,
    avatarBg: 'bg-indigo-600',
    accentColor: '#6366f1',
    iconName: 'Brain',
  },
  {
    id: 'groq-llama-3-3-70b',
    name: 'Llama 3.3 70B (Groq LPU)',
    provider: 'Groq Cloud',
    providerKey: 'groq',
    modelIdentifier: 'llama-3.3-70b-versatile',
    category: 'Open-source models',
    description: 'Blazing fast inference on Groq LPUs (500+ tokens/sec) with open Meta weights and free developer tier.',
    capabilities: ['Ultra-Fast Latency', 'Open Source', 'Instruction Following', 'Free Tier'],
    inputTypes: ['Text'],
    outputTypes: ['Text', 'Code', 'JSON'],
    contextWindow: '128k tokens',
    costPer1kTokens: { input: 0, output: 0 },
    isFree: true,
    freeTierEligibility: '30 RPM / 14,400 RPD free on Groq Cloud Console',
    connected: true,
    enabled: true,
    isFavorite: true,
    avatarBg: 'bg-red-600',
    accentColor: '#dc2626',
    iconName: 'Zap',
  },
  {
    id: 'mistral-large-2',
    name: 'Mistral Large 2',
    provider: 'Mistral AI',
    providerKey: 'mistral',
    modelIdentifier: 'mistral-large-latest',
    category: 'Coding',
    description: 'Frontier multilingual and advanced reasoning architecture designed for enterprise precision.',
    capabilities: ['Coding', 'Reasoning', 'JSON Output', 'Agent Workflows'],
    inputTypes: ['Text'],
    outputTypes: ['Text', 'Code', 'JSON'],
    contextWindow: '128k tokens',
    costPer1kTokens: { input: 0.002, output: 0.006 },
    isFree: false,
    freeTierEligibility: 'Free Experimentation Tier available on La Plateforme',
    connected: true,
    enabled: true,
    isFavorite: false,
    avatarBg: 'bg-orange-600',
    accentColor: '#ea580c',
    iconName: 'Flame',
  },
  {
    id: 'grok-2',
    name: 'Grok 2',
    provider: 'xAI',
    providerKey: 'xai',
    modelIdentifier: 'grok-2-1212',
    category: 'Research',
    description: 'Real-time search connected intelligence model with witty analysis and current worldly events.',
    capabilities: ['Real-time Search', 'Uncensored Synthesis', 'Code Generation'],
    inputTypes: ['Text', 'Images'],
    outputTypes: ['Text', 'Code'],
    contextWindow: '128k tokens',
    costPer1kTokens: { input: 0.002, output: 0.01 },
    isFree: false,
    connected: false,
    enabled: true,
    isFavorite: false,
    avatarBg: 'bg-zinc-700',
    accentColor: '#71717a',
    iconName: 'Search',
  },
  {
    id: 'sonar-pro',
    name: 'Sonar Pro',
    provider: 'Perplexity',
    providerKey: 'perplexity',
    modelIdentifier: 'sonar-pro',
    category: 'Research',
    description: 'Conversational deep citation search engine providing real-time references and citations.',
    capabilities: ['Web Citations', 'Live Grounding', 'Academic Research'],
    inputTypes: ['Text'],
    outputTypes: ['Text', 'Citations'],
    contextWindow: '200k tokens',
    costPer1kTokens: { input: 0.003, output: 0.015 },
    isFree: false,
    connected: false,
    enabled: true,
    isFavorite: false,
    avatarBg: 'bg-teal-600',
    accentColor: '#0d9488',
    iconName: 'BookOpen',
  },
  {
    id: 'openrouter-llama-free',
    name: 'Llama 3.3 70B (OpenRouter Free)',
    provider: 'OpenRouter',
    providerKey: 'openrouter',
    modelIdentifier: 'meta-llama/llama-3.3-70b-instruct:free',
    category: 'Open-source models',
    description: 'OpenRouter free model endpoint providing community access to Llama 3.3 70B at zero financial cost.',
    capabilities: ['Zero Cost', 'Reasoning', 'Open Source'],
    inputTypes: ['Text'],
    outputTypes: ['Text', 'Code'],
    contextWindow: '128k tokens',
    costPer1kTokens: { input: 0, output: 0 },
    isFree: true,
    freeTierEligibility: 'Zero cost :free tier on OpenRouter',
    connected: true,
    enabled: true,
    isFavorite: false,
    avatarBg: 'bg-sky-600',
    accentColor: '#0284c7',
    iconName: 'Globe',
  },
  {
    id: 'ollama-local',
    name: 'Ollama Local LLM',
    provider: 'Ollama',
    providerKey: 'ollama',
    modelIdentifier: 'llama3:latest',
    category: 'Open-source models',
    description: 'Private on-premise execution endpoint on localhost:11434 for zero-data egress local privacy compliance.',
    capabilities: ['Air-gapped', 'Zero Egress', 'Private Data', 'Offline'],
    inputTypes: ['Text'],
    outputTypes: ['Text', 'Code'],
    contextWindow: '32k tokens',
    costPer1kTokens: { input: 0, output: 0 },
    isFree: true,
    freeTierEligibility: '100% Free Forever (Local hardware)',
    connected: true,
    enabled: true,
    isFavorite: false,
    avatarBg: 'bg-slate-700',
    accentColor: '#64748b',
    iconName: 'ShieldCheck',
  },
];

// Initial AI Tools
const initialTools: AITool[] = [
  {
    id: 'tool_web_search',
    name: 'Web Search Grounding',
    category: 'Web search',
    description: 'Live real-time search queries to ground model responses in latest web facts and citations.',
    provider: 'Google / Perplexity',
    status: 'connected',
    icon: 'Search',
    capabilities: ['Real-Time Indexing', 'Citations', 'Fact Verification'],
  },
  {
    id: 'tool_code_interpreter',
    name: 'Code Interpreter & Sandbox',
    category: 'Coding',
    description: 'Isolated sandbox environment to execute TypeScript, Python, and data algorithms safely.',
    provider: 'Multiplayer Engine',
    status: 'connected',
    icon: 'Terminal',
    capabilities: ['AST Validation', 'Unit Testing', 'Runtime Execution'],
  },
  {
    id: 'tool_file_analyzer',
    name: 'File & Document Analyzer',
    category: 'Document analysis',
    description: 'Extracts tables, text, and structural schemas from uploaded PDFs, CSVs, and markdown files.',
    provider: 'Multiplayer Engine',
    status: 'connected',
    icon: 'FileSearch',
    capabilities: ['PDF Ingestion', 'CSV Parsing', 'Vector Search'],
  },
  {
    id: 'tool_data_analysis',
    name: 'Data & Telemetry Analytics',
    category: 'Data analysis',
    description: 'Aggregates token consumption, multi-model latency benchmarks, and cost efficiency curves.',
    provider: 'Multiplayer Analytics',
    status: 'connected',
    icon: 'BarChart2',
    capabilities: ['Token Counting', 'Cost Attribution', 'Latency Distribution'],
  },
  {
    id: 'tool_image_generator',
    name: 'Image & Asset Synthesis',
    category: 'Image generation',
    description: 'Synthesizes high-fidelity visual UI designs, diagrams, and illustrations.',
    provider: 'Google / Replicate',
    status: 'available',
    icon: 'Image',
    capabilities: ['Diagrams', 'Concept Art', 'UI Assets'],
  },
  {
    id: 'tool_audio_voice',
    name: 'Audio & Speech Synthesizer',
    category: 'Voice',
    description: 'Converts multi-agent responses into realistic natural human speech streams.',
    provider: 'Google TTS',
    status: 'available',
    icon: 'Mic',
    capabilities: ['Text-to-Speech', 'Audio Streaming', 'Transcription'],
  },
];

const initialAgents: Agent[] = [
  {
    id: 'agent_research',
    name: 'Research Assistant',
    category: 'Research',
    description: 'Analyzes latest market data, scientific literature, competitor trends, and extracts actionable executive summaries.',
    avatar: 'Search',
    systemPrompt: 'You are an elite Senior Market & Tech Researcher. You rigorously synthesize facts, cite methodologies, and deliver structured SWOT analysis.',
    modelId: 'gemini-3.8-flash',
    temperature: 0.4,
    tools: ['Web Search Grounding', 'File & Document Analyzer', 'Data & Telemetry Analytics'],
    knowledgeFiles: ['Q3-Market-Trends.pdf', 'Competitor-Matrix.csv'],
    visibility: 'workspace',
    creator: 'Alex Rivera',
    rating: 4.9,
    usageCount: 1420,
    isFeatured: true,
  },
  {
    id: 'agent_coding',
    name: 'Coding Architect',
    category: 'Coding',
    description: 'Writes production-grade TypeScript, audits security vulnerabilities, and optimizes database execution plans.',
    avatar: 'Code',
    systemPrompt: 'You are a Principal Software Architect. You provide complete, production-grade, cleanly structured TypeScript solutions with zero stubs.',
    modelId: 'claude-3-5-sonnet',
    temperature: 0.2,
    tools: ['Code Interpreter & Sandbox', 'File & Document Analyzer'],
    knowledgeFiles: ['Architecture-Spec-v2.md'],
    visibility: 'workspace',
    creator: 'Alex Rivera',
    rating: 5.0,
    usageCount: 2890,
    isFeatured: true,
  },
  {
    id: 'agent_strategy',
    name: 'Business Strategist',
    category: 'Productivity',
    description: 'Models financial scenarios, unit economics, go-to-market roadmaps, and pricing architecture.',
    avatar: 'TrendingUp',
    systemPrompt: 'You are an executive strategist specializing in SaaS product scaling, ARR expansion, and market positioning.',
    modelId: 'gpt-4o',
    temperature: 0.5,
    tools: ['Data & Telemetry Analytics', 'Web Search Grounding'],
    knowledgeFiles: ['Financial-Model-2025.xlsx'],
    visibility: 'workspace',
    creator: 'Sarah Chen',
    rating: 4.8,
    usageCount: 980,
    isFeatured: true,
  },
  {
    id: 'agent_auditor',
    name: 'Security & Risk Auditor',
    category: 'Automation',
    description: 'Inspects code diffs, detects credentials in pull requests, and enforces GDPR and DPDPA compliance.',
    avatar: 'ShieldAlert',
    systemPrompt: 'You are an Infosec auditor. You flag code injection, unauthorized egress, secret leakage, and permission escalations.',
    modelId: 'deepseek-r1',
    temperature: 0.1,
    tools: ['Code Interpreter & Sandbox'],
    knowledgeFiles: ['Security-Policy.pdf'],
    visibility: 'workspace',
    creator: 'John Doe',
    rating: 4.95,
    usageCount: 1140,
    isFeatured: false,
  },
];

const initialRooms: ChatRoom[] = [
  {
    id: 'room_alpha',
    name: 'Project Alpha',
    subtitle: 'Shared AI workspace for team collaboration',
    isLive: true,
    selectedModelIds: ['gemini-3.8-flash', 'claude-3-5-sonnet', 'gpt-4o'],
    activeAgentId: 'agent_research',
    executionMode: 'real',
    routerMode: 'manual',
    participants: [
      { userId: 'user_john', name: 'John Doe', role: 'owner', initials: 'JD', avatarBg: 'bg-amber-500', isOnline: true },
      { userId: 'user_sarah', name: 'Sarah', role: 'member', initials: 'SC', avatarBg: 'bg-purple-500', isOnline: true },
      { userId: 'user_mike', name: 'Mike', role: 'member', initials: 'MJ', avatarBg: 'bg-emerald-500', isOnline: true },
      { userId: 'user_emma', name: 'Emma', role: 'member', initials: 'ED', avatarBg: 'bg-orange-500', isOnline: false },
      { userId: 'user_alex', name: 'Alex', role: 'member', initials: 'AD', avatarBg: 'bg-blue-500', isOnline: true },
    ],
    enabledTools: ['Code Interpreter & Sandbox', 'Web Search Grounding', 'File & Document Analyzer'],
    budget: {
      total: 200,
      used: 120,
      currency: 'coins',
    },
    whisperMode: false,
    humanApprovalRequired: true,
    lastActivity: 'Just now',
  },
];

const initialMessages: ChatMessage[] = [
  {
    id: 'msg_1',
    roomId: 'room_alpha',
    senderType: 'user',
    senderId: 'user_sarah',
    senderName: 'Sarah',
    content: 'Can you help us analyze the current market trends for our product?',
    timestamp: '10:24 AM',
  },
  {
    id: 'msg_2',
    roomId: 'room_alpha',
    senderType: 'model',
    senderId: 'gpt-4o',
    senderName: 'GPT-4o',
    providerName: 'OpenAI',
    modelId: 'gpt-4o',
    content: `Here's a summary of the latest market trends:\n\n1. Growing demand for AI-powered productivity tools\n2. Increased focus on data privacy and security\n3. Rising competition in the cloud-based solutions market\n\nWould you like me to create a detailed report on any of these points?`,
    timestamp: '10:24 AM',
    isDemo: true,
    responseTimeMs: 820,
    tokenCount: 84,
    tokensPerSec: 102,
    estimatedCost: 0.00084,
    status: 'complete',
    parentId: 'msg_1',
  },
  {
    id: 'msg_3',
    roomId: 'room_alpha',
    senderType: 'user',
    senderId: 'user_mike',
    senderName: 'Mike',
    content: 'Yes, please create a detailed report on data privacy trends.',
    timestamp: '10:26 AM',
  },
  {
    id: 'msg_4',
    roomId: 'room_alpha',
    senderType: 'model',
    senderId: 'claude-3-5-sonnet',
    senderName: 'Claude 3.5 Sonnet',
    providerName: 'Anthropic',
    modelId: 'claude-3-5-sonnet',
    content: `Here is the detailed report on data privacy trends in 2025/2026:\n\n• Increased regulatory focus (e.g., GDPR, DPDPA, EU AI Act compliance tiers)\n• Growth in zero-trust architecture & verifiable cryptographic attestations\n• Rising use of privacy-preserving AI techniques (federated learning, homomorphic encryption, local parameter caches)\n\nI've also synthesized key statistics and strategic opportunities for our platform roadmap below.`,
    timestamp: '10:26 AM',
    isDemo: true,
    responseTimeMs: 640,
    tokenCount: 112,
    tokensPerSec: 175,
    estimatedCost: 0.00168,
    status: 'complete',
    parentId: 'msg_3',
  },
];

const initialFiles: FileItem[] = [
  {
    id: 'file_1',
    name: 'Q3-Market-Trends.pdf',
    size: 2450000,
    sizeFormatted: '2.4 MB',
    type: 'PDF',
    folder: 'Research',
    uploadDate: 'Nov 1, 2026',
    processingStatus: 'indexed',
    uploadedBy: 'Sarah Chen',
    tags: ['Market', 'Finance', 'Q3'],
  },
  {
    id: 'file_2',
    name: 'Architecture-Spec-v2.md',
    size: 142000,
    sizeFormatted: '142 KB',
    type: 'Markdown',
    folder: 'Engineering',
    uploadDate: 'Nov 1, 2026',
    processingStatus: 'indexed',
    uploadedBy: 'Alex Rivera',
    tags: ['Architecture', 'Tech Spec'],
  },
  {
    id: 'file_3',
    name: 'Competitor-Matrix.csv',
    size: 58000,
    sizeFormatted: '58 KB',
    type: 'CSV',
    folder: 'Strategy',
    uploadDate: 'Oct 30, 2026',
    processingStatus: 'indexed',
    uploadedBy: 'John Doe',
    tags: ['Benchmarking', 'Pricing'],
  },
];

const initialTasks: TaskItem[] = [
  {
    id: 'task_1',
    title: 'Synthesize privacy compliance benchmarks for EU AI Act',
    description: 'Run deep comparison across GPT-4o, Claude 3.5, and Gemini 3.8 on strict enterprise isolation criteria.',
    status: 'in_progress',
    priority: 'high',
    assignedTo: { type: 'agent', id: 'agent_research', name: 'Research Assistant' },
    dueDate: 'Nov 3, 2026',
    roomId: 'room_alpha',
    createdAt: '2026-11-01',
    activityHistory: [
      { action: 'Task initiated by Sarah Chen', timestamp: '10:14 AM', actor: 'Sarah Chen' },
      { action: 'Assigned to Research Assistant', timestamp: '10:15 AM', actor: 'System' },
    ],
  },
];

const initialRisks: RiskItem[] = [
  {
    id: 'risk_1',
    title: 'Code change in auth module',
    description: 'AI model suggested rewrite of session signature token check. Requires manual verification before commit.',
    severity: 'high',
    status: 'pending',
    timestamp: '10:14 AM',
    agentOrModel: 'Coding Architect',
  },
  {
    id: 'risk_2',
    title: 'Dependency update (npm package)',
    description: 'Automated agent requested package installation for external crawler.',
    severity: 'medium',
    status: 'pending',
    timestamp: '09:32 AM',
    agentOrModel: 'Research Assistant',
  },
];

export interface AppDatabase {
  users: User[];
  currentUser: User;
  models: ModelInfo[];
  agents: Agent[];
  rooms: ChatRoom[];
  messages: ChatMessage[];
  files: FileItem[];
  tasks: TaskItem[];
  risks: RiskItem[];
  providers: (ProviderConnection & { rawApiKey?: string })[];
  freeServices: DiscoveredFreeService[];
  tools: AITool[];
  userCoinBalance: number;
  recentActivity: { id: string; user: string; text: string; time: string; avatarBg: string }[];
}

export function syncProviderAndModelStates(db: AppDatabase): void {
  const metadataById = new Map(initialProviders.map((p) => [p.id, p]));

  db.providers = db.providers.map((prov) => {
    const meta = metadataById.get(prov.id);
    const merged: ProviderConnection & { rawApiKey?: string } = meta
      ? {
          ...meta,
          ...prov,
          envVarName: meta.envVarName,
          apiFormat: meta.apiFormat,
          baseUrl: prov.baseUrl || meta.baseUrl,
        }
      : prov;

    // Strip any legacy placeholder/fake connected state that had no actual key
    const { apiKey, source } = resolveProviderApiKey(merged);
    if (merged.authType === 'none_local') {
      merged.keySource = 'local';
      merged.apiKeyMasked = merged.baseUrl || 'http://localhost:11434';
      return merged;
    }

    if (apiKey) {
      merged.connected = true;
      merged.keySource = source;
      merged.apiKeyMasked = maskApiKey(apiKey);
      if (source === 'env' && (!merged.lastTested || merged.lastTested === 'Not Connected' || merged.lastTested === 'Unconnected')) {
        merged.lastTested = 'Configured via Environment (.env)';
      }
    } else {
      merged.connected = false;
      merged.verified = false;
      merged.keySource = 'none';
      merged.apiKeyMasked = undefined;
      if (!merged.lastTested || merged.lastTested === 'Demo & Live Gateway Ready' || merged.lastTested.startsWith('Active')) {
        merged.lastTested = 'Not Connected';
      }
    }
    return merged;
  });

  const providerMap = new Map(db.providers.map((p) => [p.providerKey, p]));
  db.models = db.models.map((m) => {
    const prov = providerMap.get(m.providerKey);
    return {
      ...m,
      connected: prov ? prov.connected : false,
    };
  });

  // Ensure rooms never retain removed smart_auto or adaptive modes
  db.rooms = db.rooms.map((r: any) => {
    const allowedModes = new Set(['manual', 'compare_multi', 'broadcast']);
    const nextMode = allowedModes.has(r.routerMode) ? r.routerMode : 'manual';
    const { maxCostPerRequest, autoEscalationEnabled, ...cleanRoom } = r;
    return {
      ...cleanRoom,
      routerMode: nextMode,
    };
  });
}

let dbInstance: AppDatabase | null = null;

export function getDatabase(): AppDatabase {
  if (dbInstance) {
    syncProviderAndModelStates(dbInstance);
    return dbInstance;
  }

  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      dbInstance = JSON.parse(content);
      // Ensure newly added fields exist on loaded instance
      if (!dbInstance?.freeServices) dbInstance!.freeServices = initialFreeServices;
      if (!dbInstance?.tools) dbInstance!.tools = initialTools;
      if (!dbInstance?.providers || dbInstance.providers.length < 10) {
        // Merge in any missing providers while preserving configured keys
        const existingKeys = new Map(dbInstance!.providers?.map((p) => [p.id, p]));
        dbInstance!.providers = initialProviders.map((p) => {
          const existing = existingKeys.get(p.id);
          return existing ? { ...p, ...existing } : p;
        });
      }
      syncProviderAndModelStates(dbInstance!);
      return dbInstance!;
    }
  } catch (err) {
    console.error('Failed to load database from disk, using seed data:', err);
  }

  dbInstance = {
    users: initialUsers,
    currentUser: initialUsers[0],
    models: initialModels,
    agents: initialAgents,
    rooms: initialRooms,
    messages: initialMessages,
    files: initialFiles,
    tasks: initialTasks,
    risks: initialRisks,
    providers: initialProviders,
    freeServices: initialFreeServices,
    tools: initialTools,
    userCoinBalance: 86,
    recentActivity: [
      { id: 'act_1', user: 'John Doe', text: 'joined the room', time: '10:12 AM', avatarBg: 'bg-amber-500' },
      { id: 'act_2', user: 'Mike', text: 'used GPT-4o (12 coins)', time: '10:15 AM', avatarBg: 'bg-emerald-500' },
      { id: 'act_3', user: 'Sarah', text: 'uploaded a file (research.pdf)', time: '10:18 AM', avatarBg: 'bg-purple-500' },
      { id: 'act_4', user: 'Emma', text: 'requested human approval', time: '10:20 AM', avatarBg: 'bg-orange-500' },
    ],
  };

  syncProviderAndModelStates(dbInstance);
  saveDatabase();
  return dbInstance;
}

export function saveDatabase(): void {
  if (!dbInstance) return;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbInstance, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist database to disk:', err);
  }
}
