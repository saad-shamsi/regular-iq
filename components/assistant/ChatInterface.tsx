"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquarePlus, Send } from "lucide-react";
import { toast } from "sonner";

type MessageRole = "user" | "assistant";

type ChatMessage = {
  role: MessageRole;
  content: string;
  timestamp: string;
};

type ConversationItem = {
  _id: string;
  userId: string;
  role: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
};

export default function ChatInterface() {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const selectedConversation = useMemo(
    () => conversations.find((conv) => conv._id === selectedConversationId) || null,
    [conversations, selectedConversationId]
  );

  const loadHistory = async (focusConversationId?: string) => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/assistant/history");
      if (!res.ok) {
        throw new Error("Failed to fetch history");
      }

      const data = await res.json();
      const history = (data.conversations || []) as ConversationItem[];
      setConversations(history);

      const preferredId = focusConversationId || selectedConversationId;
      if (preferredId) {
        const matched = history.find((conv) => conv._id === preferredId);
        if (matched) {
          setSelectedConversationId(matched._id);
          setMessages(matched.messages || []);
          return;
        }
      }

      if (!preferredId && history.length > 0) {
        setSelectedConversationId(history[0]._id);
        setMessages(history[0].messages || []);
      }
    } catch {
      toast.error("Failed to load assistant history");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const startNewChat = () => {
    setSelectedConversationId(null);
    setMessages([]);
    setInput("");
  };

  const openConversation = (conversation: ConversationItem) => {
    setSelectedConversationId(conversation._id);
    setMessages(conversation.messages || []);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) {
      return;
    }

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          conversationId: selectedConversationId || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to send message");
      }

      const data = await res.json();
      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setSelectedConversationId(data.conversationId);
      await loadHistory(data.conversationId);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to send message";
      toast.error(errorMessage);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Conversations</CardTitle>
            <Button variant="outline" size="sm" onClick={startNewChat}>
              <MessageSquarePlus className="w-4 h-4 mr-1" />
              New
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <ScrollArea className="h-[520px] pr-3">
            {loadingHistory ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            ) : conversations.length === 0 ? (
              <p className="text-sm text-gray-500">No previous conversations.</p>
            ) : (
              <div className="space-y-2">
                {conversations.map((conversation) => {
                  const firstUserMessage =
                    conversation.messages.find((m) => m.role === "user")?.content ||
                    "New conversation";

                  return (
                    <button
                      key={conversation._id}
                      type="button"
                      onClick={() => openConversation(conversation)}
                      className={`w-full text-left rounded-lg border px-3 py-2 transition-colors ${
                        selectedConversationId === conversation._id
                          ? "border-brand-300 bg-brand-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <p className="text-sm font-medium text-gray-800 line-clamp-1">{firstUserMessage}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(conversation.updatedAt).toLocaleString()}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">RegularIQ Assistant</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScrollArea className="h-[440px] rounded-md border border-gray-100 p-4">
            <div className="space-y-3">
              {messages.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Ask about certifications, deadlines, uploads, or compliance status for your business.
                </p>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={`${message.timestamp}-${index}`}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                        message.role === "user"
                          ? "bg-brand-600 text-white"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))
              )}

              {sending && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-700 rounded-lg px-3 py-2 text-sm inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Thinking...
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          <div className="space-y-2">
            <Textarea
              placeholder="Ask RegularIQ Assistant..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="min-h-[96px]"
            />
            <div className="flex justify-end">
              <Button onClick={handleSend} disabled={sending || !input.trim()}>
                {sending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Send
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
