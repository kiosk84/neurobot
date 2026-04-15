// project/components/MessageList.tsx
import React, { memo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage, type Message } from "@/components/ChatMessage";
import { useChatStore } from "@/store/useChatStore";

interface MessageListProps {
  messages: Message[];
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

export const MessageList = memo(({ messages, messagesEndRef }: MessageListProps) => {
  const activeChat = useChatStore(state => 
    state.chats.find(chat => chat.id === state.activeChat)
  );

  return (
    <ScrollArea className="flex-1 mb-[80px]">
      <div className="space-y-4 px-4 pb-4">
        {activeChat?.subtitle && (
          <div className="text-sm text-gray-400 mb-2 text-center">
            {activeChat.subtitle}
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatMessage key={`${msg.role}-${msg.id}-${i}`} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
});

MessageList.displayName = "MessageList";
