"use client";

import { useEffect, useRef } from "react";

interface ChatMessage {
  username: string;
  message: string;
  timestamp: Date;
  isOwn: boolean;
}

interface MessageListProps {
  messages: ChatMessage[];
  username: string;
}

export default function MessageList({ messages, username }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((msg, i) => (
        <div
          key={i}
          className={`flex items-start space-x-3 ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
        >
          {!msg.isOwn && (
            <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
              {getInitials(msg.username)}
            </div>
          )}
          <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
            msg.isOwn
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-800'
          }`}>
            <div className="text-sm font-semibold mb-1">
              {msg.isOwn ? 'You' : msg.username}
            </div>
            <div className="text-sm">{msg.message}</div>
            <div className={`text-xs mt-1 ${msg.isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
              {formatTime(msg.timestamp)}
            </div>
          </div>
          {msg.isOwn && (
            <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
              {getInitials(username)}
            </div>
          )}
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}
