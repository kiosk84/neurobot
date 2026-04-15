import { create } from 'zustand'

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'bot';
  content: string;
  versions?: string[];
  currentVersion?: number;
  isRegenerating?: boolean;
  createdAt?: string;
}

export type ChatType = 'default' | 'smm-assistant' | 'analysis-assistant';

export type Chat = {
  id: string
  title: string
  subtitle?: string
  messages: Message[]
  createdAt: string
  chatType?: ChatType
}

type ChatStore = {
  chats: Chat[]
  activeChat: string | null
  messages: Message[]
  setMessages: (messages: Message[]) => void
  createNewChat: (chatType?: ChatType) => void
  switchChat: (chatId: string) => void
  deleteChat: (chatId: string) => void
  renameChat: (chatId: string, newTitle: string) => void
  updateChatMessages: (chatId: string, messages: Message[]) => void
}

// Helper to get initial messages based on chat type
const getInitialMessages = (chatType: ChatType): Message[] => {
  if (chatType === 'smm-assistant' || chatType === 'analysis-assistant') {
    return [{
      id: crypto.randomUUID(),
      role: 'assistant',
      content: 'Привет, я твой SMM Ассистент! Чем могу помочь?',
      createdAt: new Date().toISOString()
    }]
  }
  return []
}

export const useChatStore = create<ChatStore>()(
  (set, get) => ({
    chats: [],
    activeChat: null,
    messages: [],
    
    setMessages: (messages) => {
      const { activeChat } = get()
      if (!activeChat) return
      
      set((state) => ({
        messages,
        chats: state.chats.map((chat) =>
          chat.id === activeChat ? { ...chat, messages } : chat
        ),
      }))
    },
    
    updateChatMessages: (chatId, messages) => {
      set((state) => ({
        chats: state.chats.map((chat) =>
          chat.id === chatId ? { ...chat, messages } : chat
        ),
        ...(state.activeChat === chatId && { messages }),
      }))
    },
    
    createNewChat: (chatType: ChatType = 'default') => {
      const title = `Новый чат ${get().chats.length + 1}`
      const subtitle = chatType === 'smm-assistant'
        ? 'SMM Ассистент: Ваш помощник в маркетинге соцсетей'
        : chatType === 'analysis-assistant'
        ? 'Анализ данных: Помощник по аналитике'
        : undefined
      
      const initialMessages = getInitialMessages(chatType)
      
      const newChat = {
        id: crypto.randomUUID(),
        title,
        subtitle,
        messages: initialMessages,
        createdAt: new Date().toISOString(),
        chatType
      }
      
      set((state) => ({
        chats: [...state.chats, newChat],
        activeChat: newChat.id,
        messages: initialMessages,
      }))
    },
    
    switchChat: (chatId) => {
      const chat = get().chats.find((c) => c.id === chatId)
      if (chat) {
        set({
          activeChat: chatId,
          messages: chat.messages,
        })
      }
    },
    
    deleteChat: (chatId) => {
      const { activeChat, chats } = get()
      const newChats = chats.filter((chat) => chat.id !== chatId)
      
      if (activeChat === chatId) {
        const lastChat = newChats[newChats.length - 1]
        set({
          chats: newChats,
          activeChat: lastChat?.id || null,
          messages: lastChat?.messages || [],
        })
      } else {
        set({ chats: newChats })
      }
    },
    
    renameChat: (chatId, newTitle) => {
      set((state) => ({
        chats: state.chats.map((chat) =>
          chat.id === chatId ? { ...chat, title: newTitle.trim() } : chat
        ),
      }))
    },
  })
)
