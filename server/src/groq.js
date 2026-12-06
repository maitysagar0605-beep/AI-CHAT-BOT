const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const MAX_HISTORY_MESSAGES = 24;
const MAX_MESSAGE_LENGTH = 8000;

const SYSTEM_PROMPT =
  'You are a helpful, clear, and friendly AI assistant. Answer naturally, ask clarifying questions when needed, and keep responses useful for the user.';

function createHttpError(message, statusCode) {
  return Object.assign(new Error(message), { statusCode });
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) {
    throw createHttpError('Messages must be an array.', 400);
  }

  const normalized = messages
    .filter((message) => message && (message.role === 'user' || message.role === 'assistant'))
    .map((message) => ({
      role: message.role,
      content: String(message.content || '').trim().slice(0, MAX_MESSAGE_LENGTH),
    }))
    .filter((message) => message.content.length > 0)
    .slice(-MAX_HISTORY_MESSAGES);

  if (normalized.length === 0 || normalized[normalized.length - 1].role !== 'user') {
    throw createHttpError('Send at least one user message.', 400);
  }

  return normalized;
}

async function createChatCompletion(messages) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw createHttpError('Missing GROQ_API_KEY. Add it to server/.env before starting the proxy.', 500);
  }

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
  const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.7,
      max_completion_tokens: 900,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.error?.message || `Groq request failed with status ${response.status}.`;
    throw createHttpError(message, response.status === 401 ? 401 : 502);
  }

  const content = payload?.choices?.[0]?.message?.content;

  if (!content) {
    throw createHttpError('Groq returned an empty response.', 502);
  }

  return {
    role: 'assistant',
    content: content.trim(),
    model: payload.model || model,
    usage: payload.usage || null,
  };
}

module.exports = {
  createChatCompletion,
  normalizeMessages,
};
