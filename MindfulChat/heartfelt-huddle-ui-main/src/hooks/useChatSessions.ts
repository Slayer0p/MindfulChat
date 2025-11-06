// hooks/useChatSessions.ts
import { useState, useEffect } from "react";

interface ChatSession {
    id: string;
    title: string;
    created_at: string;
    last_message_at: string;
}

export const useChatSessions = (token: string | null) => {
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchSessions = async () => {
        if (!token) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("http://localhost:8000/api/chat-sessions/", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Failed to fetch sessions");
            const data: ChatSession[] = await res.json();
            setSessions(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            console.error("Failed to fetch sessions:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, [token]);

    return { sessions, loading, error, refetch: fetchSessions };
};