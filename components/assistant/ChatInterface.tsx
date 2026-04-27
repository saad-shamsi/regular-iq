"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  Check,
  Clipboard,
  FileText,
  ImageIcon,
  Loader2,
  MessageSquarePlus,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  UserRound,
  WandSparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type MessageRole = "user" | "assistant";

type AttachmentPreview = {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
};

type ChatMessage = {
  role: MessageRole;
  content: string;
  timestamp: string;
  attachments?: {
    name: string;
    size?: number;
    type?: string;
    url?: string;
  }[];
};

type ConversationItem = {
  _id: string;
  userId: string;
  role: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
};

const quickActions = [
  {
    label: "Check my expiries",
    prompt:
      "Check my upcoming compliance expiries and tell me what needs action first.",
    icon: ShieldCheck,
  },
  {
    label: "Upload guide",
    prompt: "Guide me on which document I should upload next and why.",
    icon: UploadCloud,
  },
  {
    label: "Missing documents",
    prompt: "Show me what mandatory compliance documents are still missing.",
    icon: FileText,
  },
  {
    label: "Risk summary",
    prompt: "Summarize my highest compliance risks in simple language.",
    icon: Sparkles,
  },
];

function formatFileSize(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatConversationDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function getConversationTitle(conversation: ConversationItem) {
  return (
    conversation.messages.find((message) => message.role === "user")?.content ||
    "New conversation"
  );
}

function ThinkingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      className="flex items-start gap-3"
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
        <Bot className="h-5 w-5 text-white" />
        <span className="absolute inset-0 rounded-2xl bg-white/20 blur-sm" />
      </div>

      <div className="relative rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-2xl backdrop-blur-2xl">
        <div className="absolute -inset-px rounded-3xl bg-gradient-to-r from-cyan-400/30 via-blue-500/20 to-violet-500/30 opacity-70 blur-lg" />
        <div className="relative flex items-center gap-2">
          <span className="text-sm font-medium text-slate-700">
            RegularIQ is thinking
          </span>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={{
                  y: [0, -5, 0],
                  opacity: [0.35, 1, 0.35],
                  scale: [0.9, 1.15, 0.9],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: dot * 0.15,
                  ease: "easeInOut",
                }}
                className="h-2 w-2 rounded-full bg-gradient-to-r from-cyan-300 to-violet-300 shadow-[0_0_14px_rgba(125,211,252,0.9)]"
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy code.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Clipboard className="h-3.5 w-3.5" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="prose  max-w-none prose-p:leading-7 prose-p:text-slate-700 prose-a:text-cyan-600 prose-strong:text-slate-900 prose-headings:text-slate-900 prose-li:text-slate-700 prose-ul:my-3 prose-ol:my-3 prose-code:rounded-md prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-cyan-800 prose-pre:m-0 prose-pre:bg-transparent prose-pre:p-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code(props) {
            const { children, className, ...rest } = props;
            const codeText = String(children || "").replace(/\n$/, "");
            const match = /language-(\w+)/.exec(className || "");
            const isInline = !match && !codeText.includes("\n");

            if (isInline) {
              return (
                <code
                  className="rounded-md bg-slate-100 px-1.5 py-0.5 text-cyan-700"
                  {...rest}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="my-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-1000 px-4 py-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    {match?.[1] || "code"}
                  </span>
                  <CopyButton text={codeText} />
                </div>
                <pre className="overflow-x-auto p-4 text-sm leading-6 text-slate-800">
                  <code className={className} {...rest}>
                    {children}
                  </code>
                </pre>
              </div>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function MessageBubble({
  message,
  index,
}: {
  message: ChatMessage;
  index: number;
}) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.03, 0.18),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && (
        <div className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
          <Bot className="h-5 w-5 text-white" />
        </div>
      )}

      <div
        className={cn(
          "max-w-[86%] rounded-[1.65rem] px-5 py-4 text-sm leading-7 shadow-2xl backdrop-blur-2xl",
          isUser
            ? "rounded-br-md border border-blue-300/30 bg-gradient-to-br from-blue-500/95 to-violet-600/95 text-white shadow-blue-950/30"
            : "rounded-bl-md border border-slate-200 bg-white text-slate-800 shadow-slate-200/50",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-[15px] leading-7">
            {message.content}
          </p>
        ) : (
          <MarkdownMessage content={message.content} />
        )}

        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-3 grid gap-2">
            {message.attachments.map((attachment, attachmentIndex) => {
              const isImage = attachment.type?.startsWith("image/");

              return (
                <div
                  key={`${attachment.name}-${attachmentIndex}`}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-3 py-2",
                    isUser
                      ? "border-slate-300 bg-slate-100"
                      : "border-slate-200 bg-slate-100",
                  )}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
                    {isImage ? (
                      <ImageIcon className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">
                      {attachment.name}
                    </p>
                    <p className="text-[11px] opacity-70">
                      {formatFileSize(attachment.size)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isUser && (
        <div className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-400 via-violet-500 to-blue-500 shadow-[0_0_28px_rgba(168,85,247,0.35)]">
          <UserRound className="h-5 w-5 text-white" />
        </div>
      )}
    </motion.div>
  );
}

function EmptyState({ onPrompt }: { onPrompt: (prompt: string) => void }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_40px_rgba(59,130,246,0.3)]"
      >
        <WandSparkles className="h-9 w-9 text-white" />
        <div className="absolute -inset-4 rounded-[2.4rem] bg-blue-500/20 blur-2xl" />
      </motion.div>

      <h2 className="text-2xl font-bold tracking-tight text-slate-900">
        Ask your compliance assistant
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
        Upload documents, ask about deadlines, understand missing requirements,
        or get a simple action plan based on your compliance workspace.
      </p>

      <div className="mt-7 grid w-full max-w-3xl gap-3 sm:grid-cols-2">
        {quickActions.map((action, index) => {
          const Icon = action.icon;

          return (
            <motion.button
              key={action.label}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + index * 0.05 }}
              onClick={() => onPrompt(action.prompt)}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 text-left backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-300 hover:bg-white"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 text-cyan-700 ring-1 ring-slate-200">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {action.label}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                  Start with this prompt
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default function ChatInterface() {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<AttachmentPreview[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const selectedConversation = useMemo(
    () =>
      conversations.find(
        (conversation) => conversation._id === selectedConversationId,
      ) || null,
    [conversations, selectedConversationId],
  );

  async function loadHistory(focusConversationId?: string) {
    setLoadingHistory(true);

    try {
      const res = await fetch("/api/assistant/history", {
        method: "GET",
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch history");
      }

      const data = await res.json();
      const history = (data.conversations || []) as ConversationItem[];
      setConversations(history);

      const preferredId = focusConversationId || selectedConversationId;

      if (preferredId) {
        const matched = history.find(
          (conversation) => conversation._id === preferredId,
        );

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
      toast.error("Failed to load assistant history.");
    } finally {
      setLoadingHistory(false);
    }
  }

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      attachments.forEach((attachment) => {
        if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
      });
    };
  }, [attachments]);

  function startNewChat() {
    setSelectedConversationId(null);
    setMessages([]);
    setInput("");
    clearAttachments();
  }

  function openConversation(conversation: ConversationItem) {
    setSelectedConversationId(conversation._id);
    setMessages(conversation.messages || []);
    clearAttachments();
  }

  function clearAttachments() {
    setAttachments((current) => {
      current.forEach((attachment) => {
        if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
      });
      return [];
    });
  }

  function addFiles(files: FileList | File[]) {
    const incomingFiles = Array.from(files);
    const allowedFiles = incomingFiles.filter((file) => {
      const isAllowed =
        file.type.startsWith("image/") ||
        file.type === "application/pdf" ||
        file.type.includes("word") ||
        file.type.includes("text") ||
        file.name.endsWith(".doc") ||
        file.name.endsWith(".docx") ||
        file.name.endsWith(".txt");

      if (!isAllowed) {
        toast.error(`${file.name} is not supported.`);
        return false;
      }

      if (file.size > 15 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 15MB.`);
        return false;
      }

      return true;
    });

    const mappedFiles: AttachmentPreview[] = allowedFiles.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined,
    }));

    setAttachments((current) => [...current, ...mappedFiles].slice(0, 6));
  }

  function removeAttachment(id: string) {
    setAttachments((current) => {
      const target = current.find((attachment) => attachment.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return current.filter((attachment) => attachment.id !== id);
    });
  }

  async function handleSend(customPrompt?: string) {
    const trimmed = (customPrompt || input).trim();

    if ((!trimmed && attachments.length === 0) || sending) {
      return;
    }

    const optimisticAttachments = attachments.map((attachment) => ({
      name: attachment.name,
      size: attachment.size,
      type: attachment.type,
      url: attachment.previewUrl,
    }));

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmed || "Attached files for review.",
      timestamp: new Date().toISOString(),
      attachments: optimisticAttachments,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    const filesToSend = [...attachments];
    clearAttachments();

    try {
      let res: Response;

      if (filesToSend.length > 0) {
        const formData = new FormData();
        formData.append(
          "message",
          trimmed || "Please review these attachments.",
        );

        if (selectedConversationId) {
          formData.append("conversationId", selectedConversationId);
        }

        filesToSend.forEach((attachment) => {
          formData.append("files", attachment.file);
        });

        res = await fetch("/api/assistant/chat", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: trimmed,
            conversationId: selectedConversationId || undefined,
          }),
        });
      }

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to send message");
      }

      const data = await res.json();

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply || "I reviewed your request.",
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setSelectedConversationId(data.conversationId || selectedConversationId);
      await loadHistory(
        data.conversationId || selectedConversationId || undefined,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to send message";
      toast.error(errorMessage);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid h-full min-h-0 gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/60 shadow-2xl backdrop-blur-2xl">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] to-transparent" />

        <div className="relative z-10 flex h-full flex-col">
          <div className="border-b border-slate-200 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                  Workspace
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  Conversations
                </h2>
              </div>

              <Button
                type="button"
                onClick={startNewChat}
                className="h-10 rounded-2xl bg-white px-3 text-slate-700 ring-1 ring-slate-200 shadow-sm backdrop-blur-xl transition hover:bg-slate-300"
              >
                <MessageSquarePlus className="mr-2 h-4 w-4" />
                New
              </Button>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-100 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <span className="text-xs text-slate-400">
                Recent compliance chats
              </span>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.35)_transparent]">
            {loadingHistory ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-cyan-700" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-5 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No conversations yet
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  Start a new chat and your history will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((conversation) => {
                  const active = selectedConversationId === conversation._id;
                  const title = getConversationTitle(conversation);

                  return (
                    <motion.button
                      key={conversation._id}
                      type="button"
                      whileHover={{ y: -2 }}
                      onClick={() => openConversation(conversation)}
                      className={cn(
                        "group w-full rounded-3xl border p-4 text-left transition",
                        active
                          ? "border-cyan-300 bg-cyan-50 shadow-[0_0_35px_rgba(34,211,238,0.12)]"
                          : "border-slate-200 bg-slate-1000 hover:bg-white",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl",
                            active
                              ? "bg-gradient-to-br from-cyan-300 to-blue-500 text-white"
                              : "bg-slate-100 text-slate-600",
                          )}
                        >
                          <Bot className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                            {title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatConversationDate(conversation.updatedAt)}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>

      <section className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl backdrop-blur-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(124,58,237,0.18),transparent_38%)]" />

        <header className="relative z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 backdrop-blur-2xl sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_35px_rgba(59,130,246,0.45)]">
              <Bot className="h-6 w-6 text-white" />
            </div>

            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                RegularIQ Assistant
              </h1>
              <p className="text-xs text-slate-400">
                {selectedConversation
                  ? "Conversation synced with your workspace"
                  : "Compliance guidance, uploads, and risk analysis"}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_14px_rgba(110,231,183,0.9)]" />
            Online
          </div>
        </header>

        <div
          className={cn(
            "relative z-10 min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.35)_transparent]",
            dragging && "bg-cyan-50/50",
          )}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
        >
          {dragging && (
            <div className="pointer-events-none absolute inset-4 z-20 flex items-center justify-center rounded-[2rem] border border-dashed border-cyan-400 bg-cyan-50 backdrop-blur-md">
              <div className="text-center">
                <UploadCloud className="mx-auto h-10 w-10 text-cyan-700" />
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Drop files here to attach
                </p>
              </div>
            </div>
          )}

          {messages.length === 0 && !sending ? (
            <EmptyState onPrompt={(prompt) => handleSend(prompt)} />
          ) : (
            <div className="space-y-5">
              <AnimatePresence initial={false}>
                {messages.map((message, index) => (
                  <MessageBubble
                    key={`${message.timestamp}-${index}`}
                    message={message}
                    index={index}
                  />
                ))}

                {sending && <ThinkingIndicator />}
              </AnimatePresence>

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="relative z-10 border-t border-slate-200 bg-white/80 p-4 backdrop-blur-2xl sm:p-5">
          {attachments.length > 0 && (
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="group relative flex min-w-[210px] items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 p-3 backdrop-blur-xl"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                    {attachment.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={attachment.previewUrl}
                        alt={attachment.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FileText className="h-5 w-5 text-cyan-700" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {attachment.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatFileSize(attachment.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeAttachment(attachment.id)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-red-500/20 hover:text-red-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="group relative rounded-[1.7rem] border border-slate-200 bg-white/80 p-2 shadow-2xl backdrop-blur-2xl transition focus-within:border-cyan-300/50 focus-within:shadow-[0_0_45px_rgba(34,211,238,0.18)]">
            <div className="pointer-events-none absolute -inset-px rounded-[1.7rem] bg-gradient-to-r from-cyan-400/0 via-cyan-400/20 to-violet-500/0 opacity-0 blur transition group-focus-within:opacity-100" />

            <div className="relative flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(event) => {
                  if (event.target.files) addFiles(event.target.files);
                  event.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
              >
                <Paperclip className="h-5 w-5" />
              </button>

              <Textarea
                placeholder="Ask anything about compliance, upload a document, or request an action plan..."
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                className="max-h-[180px] min-h-[52px] flex-1 resize-none border-0 bg-transparent px-1 py-3 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 focus-visible:ring-0"
              />

              <Button
                type="button"
                disabled={
                  sending || (!input.trim() && attachments.length === 0)
                }
                onClick={() => handleSend()}
                className="mb-1 h-11 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-600 px-5 font-bold text-white shadow-[0_0_26px_rgba(59,130,246,0.35)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Send
              </Button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>Enter to send · Shift + Enter for new line</span>
            <button
              type="button"
              onClick={clearAttachments}
              disabled={attachments.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-slate-100 hover:text-slate-600 disabled:pointer-events-none disabled:opacity-30"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear attachments
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
