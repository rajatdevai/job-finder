import React from 'react';
import ChatWindow from '../components/chat/ChatWindow';

/**
 * ChatPage acts as the primary landing page wrapping the ChatWindow.
 */
export default function ChatPage() {
  return (
    <div className="h-[calc(100vh-100px)] min-h-[500px]">
      <ChatWindow />
    </div>
  );
}
