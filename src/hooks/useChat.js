import { useCallback } from 'react';
import useStore from '../store/useStore';
import { sendChatMessage } from '../services/chatApi';

/**
 * Custom hook for AI chatbot functionality
 */
export default function useChat() {
  const {
    chatMessages,
    chatOpen,
    chatLoading,
    addChatMessage,
    setChatOpen,
    setChatLoading,
    clearChat,
    issPosition,
    issSpeed,
    issAstronauts,
    trackedCount,
    newsArticles,
    newsCategory,
  } = useStore();

  const sendMessage = useCallback(
    async (text) => {
      if (!text.trim()) return;

      // Add user message
      addChatMessage({
        role: 'user',
        content: text.trim(),
        timestamp: Date.now(),
      });

      setChatLoading(true);

      try {
        // Build context from current dashboard data
        const issData = {
          position: issPosition,
          speed: issSpeed,
          astronauts: issAstronauts,
          trackedCount,
        };

        const newsData = {
          articles: newsArticles,
          category: newsCategory,
        };

        const response = await sendChatMessage(text.trim(), issData, newsData);

        addChatMessage({
          role: 'assistant',
          content: response,
          timestamp: Date.now(),
        });
      } catch (err) {
        addChatMessage({
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: Date.now(),
        });
      } finally {
        setChatLoading(false);
      }
    },
    [
      addChatMessage,
      setChatLoading,
      issPosition,
      issSpeed,
      issAstronauts,
      trackedCount,
      newsArticles,
      newsCategory,
    ]
  );

  return {
    messages: chatMessages,
    isOpen: chatOpen,
    isLoading: chatLoading,
    sendMessage,
    toggleChat: () => setChatOpen(!chatOpen),
    openChat: () => setChatOpen(true),
    closeChat: () => setChatOpen(false),
    clearChat,
  };
}
