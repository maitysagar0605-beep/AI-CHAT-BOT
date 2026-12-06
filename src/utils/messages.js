export function createMessage(role, content, options = {}) {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content: content.trim(),
    createdAt: Date.now(),
    ...options,
  };
}

export function serializeMessages(messages) {
  return messages
    .filter((message) => !message.isIntro)
    .filter((message) => message.role === 'user' || message.role === 'assistant')
    .map((message) => ({
      role: message.role,
      content: message.content,
    }));
}
