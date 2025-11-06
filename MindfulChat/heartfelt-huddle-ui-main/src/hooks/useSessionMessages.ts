// hooks/useSessionMessages.ts
import { useState, useEffect } from "react";

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
}

export const useSessionMessages = (sessionId: string | null, token: string | null) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchMessages = async () => {
        if (!sessionId || !token) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`http://localhost:8000/api/session-history/${sessionId}/`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Failed to fetch messages");
            const data = await res.json();
            const formatted: Message[] = data.messages.map((msg: any) => ({
                id: msg.id.toString(),
                text: msg.text,
                isUser: msg.is_user,
                timestamp: new Date(msg.timestamp),
            }));
            setMessages(formatted);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            console.error("Failed to fetch messages:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [sessionId, token]);

    return { messages, loading, error, refetch: fetchMessages, setMessages };
};