'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useAppStore, { type ChatMessage as StoreChatMessage } from '../store/useAppStore';

type ChatMessage = StoreChatMessage;

type SendMessageOptions = {
  context?: string;
};

function createTempId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function useChatBot(initialContext = '') {
  const chatHistory = useAppStore((state) => state.chatHistory);
  const addChatMessage = useAppStore((state) => state.addChatMessage);
  const clearChatStore = useAppStore((state) => state.clearChat);

  const [messages, setMessages] = useState<ChatMessage[]>(chatHistory);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const context = useMemo(() => initialContext, [initialContext]);

  useEffect(() => {
    setMessages(chatHistory);
  }, [chatHistory]);

  const sendMessage = useCallback(
    async (message: string, options: SendMessageOptions = {}) => {
      const trimmed = message.trim();
      if (!trimmed || loading) return null;

      const timestamp = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: createTempId('user'),
        role: 'user',
        content: trimmed,
        timestamp,
      };

      setError(null);
      setLoading(true);
      setMessages((prev) => [...prev, userMessage]);
      addChatMessage({
        role: userMessage.role,
        content: userMessage.content,
        timestamp: userMessage.timestamp,
      });

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            context: options.context ?? context,
          }),
        });

        const payload = (await response.json()) as { reply?: string; error?: string };

        if (!response.ok) {
          throw new Error(payload.error || 'Chat service is unavailable.');
        }

        const assistantMessage: ChatMessage = {
          id: createTempId('assistant'),
          role: 'assistant',
          content: payload.reply || 'I am ready to help.',
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
        addChatMessage({
          role: assistantMessage.role,
          content: assistantMessage.content,
          timestamp: assistantMessage.timestamp,
        });
        return assistantMessage;
      } catch (chatError) {
        const fallbackMessage: ChatMessage = {
          id: createTempId('assistant'),
          role: 'assistant',
          content: chatError instanceof Error ? chatError.message : 'Something went wrong while contacting the assistant.',
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, fallbackMessage]);
        addChatMessage({
          role: fallbackMessage.role,
          content: fallbackMessage.content,
          timestamp: fallbackMessage.timestamp,
        });
        setError(fallbackMessage.content);
        return fallbackMessage;
      } finally {
        setLoading(false);
      }
    },
    [addChatMessage, context, loading]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    clearChatStore();
  }, [clearChatStore]);

  return { messages, loading, error, sendMessage, clearMessages, setMessages };
}