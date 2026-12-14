import { createContext, useContext, useMemo, useState } from "react";
const ChatbotContext = createContext(null);
export function ChatbotProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(() => ({ isOpen, openChat: () => setIsOpen(true), closeChat: () => setIsOpen(false) }), [isOpen]);
  return <ChatbotContext.Provider value={value}>{children}</ChatbotContext.Provider>;
}
export const useChatbot = () => useContext(ChatbotContext);
