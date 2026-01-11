import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface AIAssistantContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isThinking: boolean;
  setIsThinking: (thinking: boolean) => void;
  askHarvey: (question: string, contextLabel?: string) => void;
  lastQuestion: string | null;
  contextLabel: string | null;
  clearTrigger: () => void;
}

const AIAssistantContext = createContext<AIAssistantContextType | undefined>(undefined);

export const AIAssistantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [contextLabel, setContextLabel] = useState<string | null>(null);

  const askHarvey = useCallback((question: string, label?: string) => {
    setLastQuestion(question);
    setContextLabel(label || null);
    setIsOpen(true);
  }, []);

  const clearTrigger = useCallback(() => {
    setLastQuestion(null);
    setContextLabel(null);
  }, []);

  return (
    <AIAssistantContext.Provider value={{ isOpen, setIsOpen, isThinking, setIsThinking, askHarvey, lastQuestion, contextLabel, clearTrigger }}>
      {children}
    </AIAssistantContext.Provider>
  );
};

export const useAIAssistant = () => {
  const context = useContext(AIAssistantContext);
  if (!context) throw new Error('useAIAssistant must be used within AIAssistantProvider');
  return context;
};