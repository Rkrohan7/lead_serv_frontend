import React from 'react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { content, time, sender } = message;

  const isSent = sender === 'sent';

  return (
    <div
      className={`max-w-[65%] p-3 sm:p-4 rounded-lg mb-2 relative animate-fadeIn border ${
        isSent
          ? 'bg-[var(--sent-message)] self-end rounded-tr-none border-transparent'
          : 'bg-[var(--received-message)] self-start rounded-tl-none border-[var(--border-color)] shadow-sm'
      }`}
    >
      <div>{content}</div>
      <div className="text-right text-[var(--text-secondary)] text-xs mt-1">{time}</div>
    </div>
  );
};

export default MessageBubble;