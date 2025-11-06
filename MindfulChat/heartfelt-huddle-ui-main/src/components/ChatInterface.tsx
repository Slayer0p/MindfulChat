// components/ChatInterface.tsx — History sidebar visible ONLY when logged in
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Heart, Sparkles, Plus, Loader2, MessageSquare, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Trash } from "lucide-react";
import { useTypewriter } from "@/hooks/useTypewriter";


interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  last_message_at: string;
}

export const ChatInterface = () => {
  const token = localStorage.getItem("access");
  const isLoggedIn = !!token;

  // Mock session for logged-out users
  const mockSessions: ChatSession[] = [
    {
      id: "1",
      title: "Start Your Chat",
      last_message_at: new Date(Date.now() - 3600000).toISOString(),
    },
  ];

  const [sessions, setSessions] = useState<ChatSession[]>(isLoggedIn ? [] : mockSessions);
  const [activeSessionId, setActiveSessionId] = useState<string>(
    isLoggedIn ? "" : "default"
  );

  const [messages, setMessages] = useState<Record<string, Message[]>>(() => ({
    [isLoggedIn ? "" : "default"]: [
      {
        id: "1",
        text: "Hello! I'm here to listen and support you. How are you feeling today? 💙",
        isUser: false,
        timestamp: new Date(),
      },
    ],
  }));

  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);

  const [sessionTitle, setSessionTitle] = useState("New Conversation");
  const animatedTitle = useTypewriter(sessionTitle, 50);

  // Fetch sessions for logged-in users
  useEffect(() => {
    if (!isLoggedIn || !token) return;

    const fetchAllSessions = async () => {
      try {
        // 1️⃣ Fetch all chat sessions
        const response = await fetch("http://localhost:8000/api/chat-sessions/", {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });

        if (!response.ok) throw new Error("Failed to fetch sessions");

        const data: ChatSession[] = await response.json();
        setSessions(data);

        if (data.length === 0) return;

        // 2️⃣ Fetch messages for ALL sessions
        const messagesObj: Record<string, Message[]> = {};
        for (const session of data) {
          try {
            const msgRes = await fetch(`http://localhost:8000/api/session-history/${session.id}/`, {
              headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            });

            if (!msgRes.ok) throw new Error("Failed to fetch messages");

            const msgData = await msgRes.json();
            messagesObj[session.id] = msgData.messages.map((m: any) => ({
              id: m.id.toString(),
              text: m.text,
              isUser: m.is_user,
              timestamp: new Date(m.timestamp),
            }));
          } catch (err) {
            console.error(`Failed to load messages for session ${session.id}:`, err);
            messagesObj[session.id] = [];
          }
        }

        setMessages(messagesObj);
        // Set active session to the first one
        setActiveSessionId(data[0].id);
      } catch (err) {
        console.error("Failed to fetch sessions:", err);
        toast.error("Could not load sessions");
      }
    };

    fetchAllSessions();
  }, [isLoggedIn, token]);


  useEffect(() => {
    if (didMountRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    } else {
      didMountRef.current = true;
    }
  }, [messages[activeSessionId]]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSessionSelect = async (sessionId: string) => {
    setActiveSessionId(sessionId);

    if (!isLoggedIn) return;

    try {
      const response = await fetch(
        `http://localhost:8000/api/session-history/${sessionId}/`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        toast.error("Unauthorized. Please log in again.");
        return;
      }

      if (!response.ok) throw new Error("Failed to fetch messages");

      const data = await response.json();
      const formattedMessages = data.messages.map((m: any) => ({
        id: m.id.toString(),
        text: m.text,
        isUser: m.is_user,
        timestamp: new Date(m.timestamp),
      }));

      setMessages(prev => ({ ...prev, [sessionId]: formattedMessages }));
    } catch (err: any) {
      console.error("Load messages error:", err);
      toast.error(err.message || "Could not load messages");
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => ({
      ...prev,
      [activeSessionId]: [...(prev[activeSessionId] || []), userMessage],
    }));

    setInputValue("");
    setIsTyping(true);

    try {
      const endpoint = isLoggedIn
        ? "http://localhost:8000/api/session-chat/"
        : "http://localhost:8000/api/chat/";

      const bodyData = {
        message: userMessage.text,
        ...(isLoggedIn && { session_id: activeSessionId }),
      };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(bodyData),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: data.reply || "⚠️ No response from server.",
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => ({
        ...prev,
        [activeSessionId]: [...(prev[activeSessionId] || []), botMessage],
      }));
    } catch (err: any) {
      console.error("Chat error:", err);
      toast.error(err.message || "Failed to get response");
      setMessages(prev => ({
        ...prev,
        [activeSessionId]: [
          ...(prev[activeSessionId] || []),
          {
            id: (Date.now() + 2).toString(),
            text: "⚠️ Server not responding. Please try again.",
            isUser: false,
            timestamp: new Date(),
          },
        ],
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleNewSession = async () => {
    if (!isLoggedIn) {
      toast("Please log in to start a new session", { icon: <LogIn className="h-4 w-4" /> });
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/api/session-chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: "" }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create session");
      }

      const data = await response.json();
      const newSession: ChatSession = {
        id: data.session_id,
        title: "New Conversation",
        last_message_at: new Date().toISOString(),
      };

      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(data.session_id);
      setMessages(prev => ({
        ...prev,
        [data.session_id]: [
          {
            id: "welcome",
            text: "Hello! I'm here to listen and support you. How are you feeling today? 💙",
            isUser: false,
            timestamp: new Date(),
          },
        ],
      }));

      toast.success("New session started");
    } catch (err: any) {
      console.error("Failed to create session:", err);
      toast.error(err.message || "Could not start new session");
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!isLoggedIn) {
      toast("Please log in to delete a session", { icon: <LogIn className="h-4 w-4" /> });
      return;
    }

    if (!confirm("Are you sure you want to delete this session?")) return;

    try {
      const response = await fetch(
        `http://localhost:8000/api/session-chat/${sessionId}/`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to delete session");

      setSessions(prev => prev.filter(s => s.id !== sessionId));
      setMessages(prev => {
        const copy = { ...prev };
        delete copy[sessionId];
        return copy;
      });

      if (activeSessionId === sessionId && sessions.length > 1) {
        setActiveSessionId(sessions[0].id);
      }

      toast.success("Session deleted successfully");
    } catch (err: any) {
      console.error("Delete session error:", err);
      toast.error(err.message || "Could not delete session");
    }
  };
  



  // UI — Logged in view
  if (isLoggedIn) {
    return (
      <div className="flex h-full max-h-[600px] bg-background rounded-2xl shadow-gentle overflow-hidden">
        <div className="w-64 bg-card border-r border-border/30 flex flex-col shrink-0">
          <div className="p-3 flex justify-between items-center border-b border-border/30">
            <h3 className="font-therapeutic font-medium text-sm">History</h3>
            <Button size="icon" variant="ghost" onClick={handleNewSession}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No sessions yet</p>
            ) : (
              sessions.map((session) => (
                <Card
                  key={session.id}
                  className={`p-2.5 cursor-pointer transition-all flex justify-between items-center ${activeSessionId === session.id
                    ? "bg-primary/20 border-l-2 border-primary"
                    : "bg-card hover:bg-accent/50"
                    }`}
                  onClick={() => handleSessionSelect(session.id)}
                >
                  <div>
                    <p className="text-xs font-therapeutic font-medium truncate">
                      {session.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {new Date(session.last_message_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation(); // prevents selecting the session
                      handleDeleteSession(session.id);
                    }}
                  >
                    <Trash className="w-4 h-4 text-red-500" />
                  </Button>
                </Card>

              ))
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-gradient-calm relative">
          <div className="bg-primary/10 backdrop-blur-sm p-4 border-b border-border/30 shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Heart className="w-8 h-8 text-primary animate-gentle-pulse" />
                <Sparkles className="w-4 h-4 text-therapeutic-lavender absolute -top-1 -right-1 animate-bounce-gentle" />
              </div>
              <div>
                <h2 className="font-therapeutic font-semibold text-foreground">Mental Health Companion</h2>
                <p className="text-sm text-muted-foreground">Always here to listen 💙</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {(messages[activeSessionId] || []).map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-150 duration-300`}
              >
                <Card
                  className={`max-w-[80%] p-3.5 shadow-gentle border-0 text-sm ${message.isUser
                    ? "bg-primary text-primary-foreground rounded-br-md rounded-tl-md"
                    : "bg-card border border-border/30 rounded-bl-md rounded-tr-md"
                    }`}
                >
                  <p className="font-therapeutic leading-relaxed whitespace-pre-wrap break-words">
                    {message.text}
                  </p>
                  <span
                    className={`text-[10px] mt-1 block ${message.isUser ? "text-primary-foreground/80" : "text-muted-foreground"
                      }`}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </Card>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <Card className="bg-card border border-border/30 p-3.5 shadow-gentle rounded-bl-md rounded-tr-md">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[0, 150, 300].map((delay) => (
                        <div
                          key={delay}
                          className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                          style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted-foreground">typing...</span>
                  </div>
                </Card>
              </div>
            )}

            <div ref={messagesEndRef} aria-hidden="true" />
          </div>

          {(messages[activeSessionId]?.length || 0) > 1 && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute bottom-20 right-4 bg-background/80 hover:bg-background backdrop-blur-sm border border-border/30 shadow-gentle rounded-full z-10 animate-in fade-in w-8 h-8"
              onClick={scrollToBottom}
              aria-label="Scroll to latest message"
            >
              <MessageSquare className="w-3.5 h-3.5 rotate-90 text-muted-foreground" />
            </Button>
          )}

          <div className="p-3 bg-card/50 backdrop-blur-sm border-t border-border/30 shrink-0">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Share what's on your mind... (Press Enter to send)"
                className="flex-1 bg-background/80 border-border/50 focus:border-primary/50 rounded-xl font-therapeutic py-4 px-3 text-sm"
                disabled={isTyping}
                aria-label="Type your message"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                size="icon"
                className="bg-primary hover:bg-primary-glow shadow-gentle rounded-xl transition-all duration-300 hover:scale-105 w-10 h-10"
                aria-label="Send message"
              >
                {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ❌ Not logged in view
  return (
    <div className="flex flex-col h-full max-h-[600px] bg-gradient-calm rounded-2xl shadow-gentle overflow-hidden">
      <div className="bg-primary/10 backdrop-blur-sm p-4 border-b border-border/30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Heart className="w-8 h-8 text-primary animate-gentle-pulse" />
            <Sparkles className="w-4 h-4 text-therapeutic-lavender absolute -top-1 -right-1 animate-bounce-gentle" />
          </div>
          <div>
            <h2 className="font-therapeutic font-semibold text-foreground">Mental Health Companion</h2>
            <p className="text-sm text-muted-foreground">Always here to listen 💙</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {(messages[activeSessionId] || []).map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-150 duration-300`}
          >
            <Card
              className={`max-w-[80%] p-3.5 shadow-gentle border-0 text-sm ${message.isUser
                ? "bg-primary text-primary-foreground rounded-br-md rounded-tl-md"
                : "bg-card border border-border/30 rounded-bl-md rounded-tr-md"
                }`}
            >
              <p className="font-therapeutic leading-relaxed whitespace-pre-wrap break-words">
                {message.text}
              </p>
              <span
                className={`text-[10px] mt-1 block ${message.isUser ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}
              >
                {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </Card>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <Card className="bg-card border border-border/30 p-3.5 shadow-gentle rounded-bl-md rounded-tr-md">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[0, 150, 300].map((delay) => (
                    <div
                      key={delay}
                      className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-muted-foreground">typing...</span>
              </div>
            </Card>
          </div>
        )}

        <div ref={messagesEndRef} aria-hidden="true" />
      </div>

      {(messages[activeSessionId]?.length || 0) > 1 && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute bottom-20 right-4 bg-background/80 hover:bg-background backdrop-blur-sm border border-border/30 shadow-gentle rounded-full z-10 animate-in fade-in w-8 h-8"
          onClick={scrollToBottom}
          aria-label="Scroll to latest message"
        >
          <MessageSquare className="w-3.5 h-3.5 rotate-90 text-muted-foreground" />
        </Button>
      )}

      <div className="p-3 bg-card/50 backdrop-blur-sm border-t border-border/30 shrink-0">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Share what's on your mind... (Press Enter to send)"
            className="flex-1 bg-background/80 border-border/50 focus:border-primary/50 rounded-xl font-therapeutic py-4 px-3 text-sm"
            disabled={isTyping}
            aria-label="Type your message"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            size="icon"
            className="bg-primary hover:bg-primary-glow shadow-gentle rounded-xl transition-all duration-300 hover:scale-105 w-10 h-10"
            aria-label="Send message"
          >
            {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
};
