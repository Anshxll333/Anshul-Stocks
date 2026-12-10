import { registerAs } from '@nestjs/config';

export interface AiConfig {
  apiKey: string;
  baseUrl: string;
  defaultModel: string;
  maxContextMessages: number;
  maxContextMessageChars: number;
  maxContextUserMessageChars: number;
  maxHistoryBytes: number;
  maxTokens: number;
  temperature: number;
  streamingEnabled: boolean;
  timeoutMs: number;
  visionEnabled: boolean;
}

export default registerAs('ai', (): AiConfig => ({
  apiKey: process.env.OPENAI_API_KEY || '',
  // OpenAI-compatible provider only. Default is the real OpenAI endpoint —
  // do NOT point this at a dev tunnel (ngrok / Daytona proxy). For Groq,
  // leave this unset and set AI_PROVIDER=groq + GROQ_API_KEY instead.
  baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  // Default model for the OpenAI-compatible path. Set AI_MODEL explicitly
  // when using Groq (e.g. llama-3.3-70b-versatile) or Mistral-direct.
  defaultModel: process.env.AI_MODEL || 'gpt-4o-mini',
  maxContextMessages: parseInt(process.env.MAX_CONTEXT_MESSAGES || '4', 10),
  maxContextMessageChars: parseInt(
    process.env.MAX_CONTEXT_MESSAGE_CHARS || '800',
    10,
  ),
  maxContextUserMessageChars: parseInt(
    process.env.MAX_CONTEXT_USER_MESSAGE_CHARS || '400',
    10,
  ),
  maxHistoryBytes: parseInt(process.env.MAX_HISTORY_BYTES || '6000', 10),
  maxTokens: parseInt(process.env.MAX_RESPONSE_TOKENS || '2048', 10),
  temperature: parseFloat(process.env.TEMPERATURE || '0.1'),
  streamingEnabled: true,
  timeoutMs: parseInt(process.env.AI_TIMEOUT_MS || '30000', 10),
  visionEnabled: true,
}));
