// hooks/useSound.ts
import { useEffect, useRef } from "react";

export const useSound = (src: string, volume = 1) => {
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Preload the audio
        const audio = new Audio(src);
        audio.preload = "auto";
        audio.volume = volume;
        audio.load(); // Explicitly load
        audioRef.current = audio;

        // Optional: decode if using Web Audio (not needed for <audio>)
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
            }
        };
    }, [src, volume]);

    const play = () => {
        const audio = audioRef.current;
        if (!audio) return;

        // Clone to allow overlapping plays (e.g., multiple pops)
        const clone = audio.cloneNode() as HTMLAudioElement;
        clone.volume = volume;
        clone.play().catch((e) => {
            console.warn("Audio play failed (likely autoplay policy):", e);
        });
    };

    return play;
};