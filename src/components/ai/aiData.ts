export type AiTabId =
  | 'connected-models'
  | 'add-models'
  | 'model-assignment'
  | 'mcp-servers'
  | 'web-search';

export type TaskTag =
  | 'Text'
  | 'Images'
  | 'Embeddings'
  | 'Audio Processing'
  | 'Content Moderation'
  | 'Realtime Tasks'
  | 'Coding Help'
  | 'Visual Analysis';

export const ALL_TASK_TAGS: TaskTag[] = [
  'Text',
  'Images',
  'Embeddings',
  'Audio Processing',
  'Content Moderation',
  'Realtime Tasks',
  'Coding Help',
  'Visual Analysis',
];

export type ProviderGroup = 'Cloud' | 'Routers / Aggregators' | 'Local / Self-hosted' | 'Custom';

export interface ProviderConfig {
  id: string;
  name: string;
  group: ProviderGroup;
  defaultBaseUrl: string;
  isLocal?: boolean;
  apiKeyUrl?: string;
  models: string[];
}

export const BUILTIN_PROVIDERS: ProviderConfig[] = [
  // Cloud (8)
  {
    id: 'openai',
    name: 'OpenAI',
    group: 'Cloud',
    defaultBaseUrl: 'https://api.openai.com/v1',
    apiKeyUrl: 'https://platform.openai.com/api-keys',
    models: ['gpt-5', 'gpt-4.1', 'gpt-4o', 'o3-mini', 'text-embedding-3-large'],
  },
  {
    id: 'google-ai',
    name: 'Google AI',
    group: 'Cloud',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1',
    apiKeyUrl: 'https://aistudio.google.com/apikey',
    models: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-pro', 'text-embedding-004'],
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    group: 'Cloud',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    apiKeyUrl: 'https://console.anthropic.com/settings/keys',
    models: ['claude-haiku-4.5', 'claude-sonnet-4.5', 'claude-opus-4'],
  },
  {
    id: 'xai',
    name: 'xAI',
    group: 'Cloud',
    defaultBaseUrl: 'https://api.x.ai/v1',
    apiKeyUrl: 'https://console.x.ai/',
    models: ['grok-3', 'grok-3-mini', 'grok-2-vision'],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    group: 'Cloud',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    apiKeyUrl: 'https://platform.deepseek.com/api_keys',
    models: ['deepseek-chat', 'deepseek-reasoner', 'deepseek-coder'],
  },
  {
    id: 'mistral',
    name: 'Mistral',
    group: 'Cloud',
    defaultBaseUrl: 'https://api.mistral.ai/v1',
    apiKeyUrl: 'https://console.mistral.ai/api-keys/',
    models: ['mistral-large-latest', 'codestral-latest', 'pixtral-large-latest'],
  },
  {
    id: 'stability-ai',
    name: 'Stability AI',
    group: 'Cloud',
    defaultBaseUrl: 'https://api.stability.ai/v2beta',
    apiKeyUrl: 'https://platform.stability.ai/account/keys',
    models: ['stable-image-ultra', 'stable-image-core', 'sd3.5-large'],
  },
  {
    id: 'zhipu',
    name: 'Zhipu',
    group: 'Cloud',
    defaultBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    apiKeyUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    models: ['glm-4-plus', 'glm-4v-plus', 'cogview-3-plus'],
  },

  // Routers / Aggregators (3)
  {
    id: 'openrouter',
    name: 'OpenRouter',
    group: 'Routers / Aggregators',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    apiKeyUrl: 'https://openrouter.ai/keys',
    models: ['openai/gpt-5', 'anthropic/claude-sonnet-4.5', 'google/gemini-2.5-pro'],
  },
  {
    id: 'togetherai',
    name: 'TogetherAI',
    group: 'Routers / Aggregators',
    defaultBaseUrl: 'https://api.together.xyz/v1',
    apiKeyUrl: 'https://api.together.xyz/settings/api-keys',
    models: ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'Qwen/Qwen2.5-Coder-32B-Instruct', 'black-forest-labs/FLUX.1-schnell'],
  },
  {
    id: 'groq',
    name: 'Groq',
    group: 'Routers / Aggregators',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    apiKeyUrl: 'https://console.groq.com/keys',
    models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'whisper-large-v3-turbo'],
  },

  // Local / Self-hosted (4)
  {
    id: 'ollama',
    name: 'Ollama',
    group: 'Local / Self-hosted',
    defaultBaseUrl: 'http://localhost:11434/v1',
    isLocal: true,
    models: ['llama3:latest', 'qwen2.5-coder:14b', 'llava:13b', 'nomic-embed-text'],
  },
  {
    id: 'lm-studio',
    name: 'LM Studio',
    group: 'Local / Self-hosted',
    defaultBaseUrl: 'http://localhost:1234/v1',
    isLocal: true,
    models: ['lmstudio-community/Meta-Llama-3.1-8B-Instruct', 'mistral-7b-instruct-v0.3'],
  },
  {
    id: 'gpt4all',
    name: 'GPT4All',
    group: 'Local / Self-hosted',
    defaultBaseUrl: 'http://localhost:4891/v1',
    isLocal: true,
    models: ['Llama-3.2-3B-Instruct', 'Mistral-OpenOrca', 'Nous-Hermes-2-Mistral'],
  },
  {
    id: 'openai-compatible',
    name: 'OpenAI Compatible',
    group: 'Local / Self-hosted',
    defaultBaseUrl: 'http://localhost:8000/v1',
    isLocal: false,
    models: ['vllm-model', 'custom-llm-v1'],
  },
];

export interface ConfiguredModel {
  id: string;
  profileName: string;
  providerId: string;
  providerName: string;
  modelId: string;
  endpoint: string;
  tasks: TaskTag[];
  active: boolean;
}

export const INITIAL_CONFIGURED_MODELS: ConfiguredModel[] = [
  {
    id: 'model-gpt5',
    profileName: 'GPT-5',
    providerId: 'openai',
    providerName: 'OpenAI',
    modelId: 'gpt-5',
    endpoint: 'https://api.openai.com/v1',
    tasks: ['Text', 'Images', 'Coding Help', 'Visual Analysis'],
    active: true,
  },
  {
    id: 'model-gemini',
    profileName: 'Gemini Pro',
    providerId: 'google-ai',
    providerName: 'Google AI',
    modelId: 'gemini-2.5-pro',
    endpoint: 'https://generativelanguage.googleapis.com/v1',
    tasks: ['Realtime Tasks', 'Coding Help', 'Embeddings', 'Text'],
    active: false,
  },
  {
    id: 'model-claude',
    profileName: 'Claude Haiku 4.5',
    providerId: 'anthropic',
    providerName: 'Anthropic',
    modelId: 'claude-haiku-4.5',
    endpoint: 'https://api.anthropic.com/v1',
    tasks: ['Text', 'Coding Help', 'Visual Analysis'],
    active: true,
  },
  {
    id: 'model-llama3',
    profileName: 'Llama 3',
    providerId: 'ollama',
    providerName: 'Ollama',
    modelId: 'llama3:latest',
    endpoint: 'http://localhost:11434/v1',
    tasks: ['Text', 'Coding Help', 'Embeddings'],
    active: true,
  },
];

export type AssignmentTaskId =
  | 'ai-chat'
  | 'code'
  | 'summarization'
  | 'translation'
  | 'text-analysis'
  | 'image-generation'
  | 'ocr'
  | 'vision';

export interface AssignmentTaskMeta {
  id: AssignmentTaskId;
  label: string;
  description: string;
  requiredTag: TaskTag;
}

export const ASSIGNMENT_TASKS: AssignmentTaskMeta[] = [
  {
    id: 'ai-chat',
    label: 'AI Chat',
    description: 'Interactive assistant conversations in document editors',
    requiredTag: 'Text',
  },
  {
    id: 'code',
    label: 'Code',
    description: 'Macro generation, formula assistance, and script editing',
    requiredTag: 'Coding Help',
  },
  {
    id: 'summarization',
    label: 'Summarization',
    description: 'Executive summaries and key takeaway extraction',
    requiredTag: 'Text',
  },
  {
    id: 'translation',
    label: 'Translation',
    description: 'In-place document and selection translation',
    requiredTag: 'Text',
  },
  {
    id: 'text-analysis',
    label: 'Text Analysis',
    description: 'Grammar, tone adjustment, and keyword extraction',
    requiredTag: 'Text',
  },
  {
    id: 'image-generation',
    label: 'Image generation',
    description: 'Generate visual assets directly inside slides and docs',
    requiredTag: 'Images',
  },
  {
    id: 'ocr',
    label: 'OCR',
    description: 'Extract editable text from scanned pages and images',
    requiredTag: 'Visual Analysis',
  },
  {
    id: 'vision',
    label: 'Vision',
    description: 'Understand charts, diagrams, and embedded visuals',
    requiredTag: 'Visual Analysis',
  },
];

export interface McpServerEntry {
  name: string;
  commandOrUrl: string;
  enabled: boolean;
}
