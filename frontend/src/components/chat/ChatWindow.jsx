import React, { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';
import { useChatStore } from '../../store/chatStore';

/**
 * ChatWindow component containing scrolled chat list and footer input.
 */
export default function ChatWindow() {
  const { messages, isLoading } = useChatStore();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-full bg-bgMain border border-borderMain rounded-xl overflow-hidden shadow-xl glass-panel">
      {/* Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-4 border-t border-borderMain/50 bg-bgSidebar/40 backdrop-blur-md">
        <ChatInput />
      </div>
    </div>
  );
}
