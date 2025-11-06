import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Plus, MessageSquare, Trash2, Clock, Heart } from "lucide-react";
import { ChatSession } from "@/types/chat";

interface ChatHistoryProps {
    sessions: ChatSession[];
    currentSessionId: string | null;
    onSelectSession: (sessionId: string) => void;
    onCreateNewSession: () => void;
    onDeleteSession: (sessionId: string) => void;
}

export const ChatHistory = ({
    sessions,
    currentSessionId,
    onSelectSession,
    onCreateNewSession,
    onDeleteSession,
}: ChatHistoryProps) => {
    const [hoveredSession, setHoveredSession] = useState<string | null>(null);

    const formatRelativeTime = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    const getSessionPreview = (session: ChatSession) => {
        const lastUserMessage = session.messages
            .filter(m => m.isUser)
            .slice(-1)[0];

        if (!lastUserMessage) return "New conversation";
        return lastUserMessage.text.length > 50
            ? lastUserMessage.text.substring(0, 50) + "..."
            : lastUserMessage.text;
    };

    return (
        <div className="w-80 bg-card border-r border-border/50 h-full flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-border/30 bg-gradient-calm">
                <div className="flex items-center gap-3 mb-4">
                    <Heart className="w-6 h-6 text-primary" />
                    <div>
                        <h1 className="font-therapeutic font-semibold text-lg">Mental Health Companion</h1>
                        <p className="text-sm text-muted-foreground">Your safe space to talk</p>
                    </div>
                </div>

                <Button
                    onClick={onCreateNewSession}
                    className="w-full bg-primary hover:bg-primary-glow shadow-gentle rounded-xl transition-all duration-300"
                    size="sm"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Conversation
                </Button>
            </div>

            {/* Sessions List */}
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                    {sessions.length === 0 ? (
                        <Card className="p-6 text-center bg-gradient-calm border-0">
                            <MessageSquare className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground font-therapeutic">
                                No conversations yet. Start your first chat above!
                            </p>
                        </Card>
                    ) : (
                        sessions
                            .sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime())
                            .map((session) => (
                                <Card
                                    key={session.id}
                                    className={`p-4 cursor-pointer transition-all duration-200 border-0 shadow-gentle hover:shadow-therapeutic group ${currentSessionId === session.id
                                        ? "bg-primary/10 border-l-4 border-l-primary"
                                        : "bg-card hover:bg-accent/20"
                                        }`}
                                    onClick={() => onSelectSession(session.id)}
                                    onMouseEnter={() => setHoveredSession(session.id)}
                                    onMouseLeave={() => setHoveredSession(null)}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-therapeutic font-medium text-sm truncate">
                                                    {session.title}
                                                </h3>
                                                {session.messages.length > 1 && (
                                                    <Badge variant="secondary" className="text-xs px-2 py-0">
                                                        {session.messages.filter(m => m.isUser).length}
                                                    </Badge>
                                                )}
                                            </div>

                                            <p className="text-xs text-muted-foreground mb-2 line-clamp-2 font-therapeutic">
                                                {getSessionPreview(session)}
                                            </p>

                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Clock className="w-3 h-3" />
                                                {formatRelativeTime(session.lastMessageAt)}
                                            </div>
                                        </div>

                                        {hoveredSession === session.id && session.id !== currentSessionId && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto hover:text-destructive"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDeleteSession(session.id);
                                                }}
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            ))
                    )}
                </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-4 border-t border-border/30 bg-gradient-calm/50">
                <p className="text-xs text-center text-muted-foreground font-therapeutic">
                    Your conversations are private and secure 🔒
                </p>
            </div>
        </div>
    );
};