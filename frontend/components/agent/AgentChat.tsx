"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAccount } from "wagmi";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface SuggestedAction {
  id: string;
  label: string;
  action_type: string;
  params?: Record<string, any>;
}

interface AgentChatProps {
  agentType: "worker" | "org";
  onAction?: (actionType: string, params: Record<string, any>) => void;
}

export default function AgentChat({ agentType, onAction }: AgentChatProps) {
  const { address } = useAccount();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [suggestedActions, setSuggestedActions] = useState<SuggestedAction[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      const greetingMessage: Message = {
        role: "assistant",
        content: agentType === "worker" 
          ? "Hi! I'm Scout, your AI assistant for finding tasks and managing your freelance work on WorkBridge. How can I help you today?"
          : "Hi! I'm Forge, your AI assistant for posting tasks and managing workers on WorkBridge. How can I help you today?",
        timestamp: new Date().toISOString()
      };
      setMessages([greetingMessage]);
    }
  }, [agentType]);

  const sendMessage = async (message: string) => {
    if (!message.trim() || !address) return;

    // Add user message to chat
    const userMessage: Message = {
      role: "user",
      content: message,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Call appropriate endpoint based on agent type
      const endpoint = agentType === "worker" 
        ? "http://localhost:3001/api/worker/chat"
        : "http://localhost:3001/api/org/chat";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: message,
          wallet_address: address,
          conversation_id: conversationId,
          worker_skills: agentType === "worker" ? ["React", "TypeScript", "Solidity"] : undefined
        })
      });

      if (!response.ok) {
        throw new Error("Failed to get response from agent");
      }

      const data = await response.json();

      // Add assistant message
      const assistantMessage: Message = {
        role: "assistant",
        content: data.agent_message,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Update conversation ID
      if (data.conversation_id) {
        setConversationId(data.conversation_id);
      }

      // Update suggested actions
      if (data.suggested_actions) {
        setSuggestedActions(data.suggested_actions);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please make sure the agent API is running on port 3001.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const handleActionClick = (action: SuggestedAction) => {
    if (onAction) {
      onAction(action.action_type, action.params || {});
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", { 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg">
        <h2 className="text-xl font-bold">
          {agentType === "worker" ? "Scout AI Assistant" : "Forge AI Assistant"}
        </h2>
        <p className="text-sm text-blue-100">
          {agentType === "worker" 
            ? "Your personal task finder and bid optimizer"
            : "Your intelligent hiring and management assistant"}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              <p className={`text-xs mt-1 ${
                message.role === "user" ? "text-blue-100" : "text-gray-500"
              }`}>
                {formatTimestamp(message.timestamp)}
              </p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Actions */}
      {suggestedActions.length > 0 && (
        <div className="border-t border-gray-200 p-3 bg-gray-50">
          <p className="text-xs text-gray-600 mb-2">Suggested actions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleActionClick(action)}
                className="text-sm px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-gray-200 p-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={agentType === "worker" 
              ? "Ask about tasks, bids, or your profile..."
              : "Ask about posting tasks, evaluating bids..."}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!address || isLoading}
          />
          <button
            type="submit"
            disabled={!address || !inputValue.trim() || isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
        {!address && (
          <p className="text-xs text-red-500 mt-2">
            Please connect your wallet to use the agent
          </p>
        )}
      </form>
    </div>
  );
}
