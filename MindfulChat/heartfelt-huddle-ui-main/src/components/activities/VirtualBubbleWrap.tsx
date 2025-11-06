import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Smile, RefreshCw, Volume2, VolumeX, Zap } from "lucide-react";

export default function App() {
    const rows = 6;
    const cols = 12;
    const bubbleSize = 52;
    const total = rows * cols;

    const [popped, setPopped] = useState(() => new Set());
    const [soundOn, setSoundOn] = useState(true);
    const [lastPop, setLastPop] = useState(null);
    const audioCtxRef = useRef(null);
    const gridRef = useRef(null);

    // initialize audio context lazily
    useEffect(() => {
        if (!audioCtxRef.current && typeof window !== "undefined") {
            audioCtxRef.current = null; // created on first play (user gesture safe)
        }
    }, []);

    const indices = useMemo(() => Array.from({ length: total }, (_, i) => i), [total]);

    // enhanced percussive "pop" using WebAudio API
    function playPop() {
        if (!soundOn) return;
        try {
            if (!audioCtxRef.current)
                audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
            const ctx = audioCtxRef.current;
            const now = ctx.currentTime;

            // noise burst
            const bufferSize = 0.25 * ctx.sampleRate;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
            }
            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuffer;
            const noiseFilter = ctx.createBiquadFilter();
            noiseFilter.type = "bandpass";
            noiseFilter.frequency.value = 1200;
            noiseFilter.Q.value = 1.2;
            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(0.6, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            noise.connect(noiseFilter);
            noiseFilter.connect(noiseGain);
            noiseGain.connect(ctx.destination);
            noise.start(now);
            noise.stop(now + 0.26);

            // tonal click
            const osc1 = ctx.createOscillator();
            const osc2 = ctx.createOscillator();
            const oscGain = ctx.createGain();
            osc1.type = "sine";
            osc1.frequency.setValueAtTime(1800, now);
            osc2.type = "sine";
            osc2.frequency.setValueAtTime(2200, now);
            oscGain.gain.setValueAtTime(0.12, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc1.connect(oscGain);
            osc2.connect(oscGain);
            oscGain.connect(ctx.destination);
            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.09);
            osc2.stop(now + 0.09);
        } catch (e) {
            // fail silently
        }
    }

    function togglePop(index) {
        setPopped((prev) => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            return next;
        });
        setLastPop(index);
        playPop();
    }

    function popRandom() {
        const remaining = indices.filter((i) => !popped.has(i));
        if (remaining.length === 0) return;
        const choice = remaining[Math.floor(Math.random() * remaining.length)];
        togglePop(choice);
    }

    function resetAll() {
        setPopped(new Set());
    }

    // keyboard navigation
    useEffect(() => {
        const grid = gridRef.current;
        if (!grid) return;
        let focused = 0;

        function focusIndex(i) {
            const btn = grid.querySelector(`[data-index="${i}"]`);
            if (btn) btn.focus();
            focused = i;
        }

        function onKey(e) {
            const colsLocal = cols;
            if (e.key === "ArrowRight") {
                e.preventDefault();
                focusIndex((focused + 1) % total);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                focusIndex((focused - 1 + total) % total);
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                focusIndex((focused + colsLocal) % total);
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                focusIndex((focused - colsLocal + total) % total);
            }
        }

        grid.addEventListener("keydown", onKey);
        return () => grid.removeEventListener("keydown", onKey);
    }, [cols, rows, total]);

    // focus last popped bubble
    useEffect(() => {
        if (lastPop == null) return;
        const btn = gridRef.current?.querySelector(`[data-index="${lastPop}"]`);
        if (btn) btn.classList.add("ring-2", "ring-offset-2", "ring-indigo-300");
        const tid = setTimeout(() => btn && btn.classList.remove("ring-2", "ring-offset-2", "ring-indigo-300"), 450);
        return () => clearTimeout(tid);
    }, [lastPop]);

    function Bubble({ index }) {
        const isPopped = popped.has(index);
        return (
            <button
                data-index={index}
                aria-pressed={isPopped}
                title={isPopped ? "Popped" : "Pop"}
                onClick={() => togglePop(index)}
                className={`relative w-[${bubbleSize}px] h-[${bubbleSize}px] flex items-center justify-center p-0 m-1 focus:outline-none`}
                style={{ width: bubbleSize, height: bubbleSize }}
            >
                <AnimatePresence mode="wait">
                    {!isPopped ? (
                        <motion.span
                            key="up"
                            initial={{ scale: 0.92 }}
                            animate={{ scale: 1 }}
                            whileTap={{ scale: 0.86 }}
                            exit={{ scale: 0.92, opacity: 0 }}
                            className="rounded-full shadow-inner border border-white/30 bg-gradient-to-b from-white/90 to-sky-100"
                            style={{ width: bubbleSize - 6, height: bubbleSize - 6 }}
                        />
                    ) : (
                        <motion.span
                            key="down"
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            className="rounded-full bg-sky-50 border border-white/60 flex items-center justify-center text-sky-400 text-xs"
                            style={{ width: bubbleSize - 6, height: bubbleSize - 6 }}
                        >
                            <svg width="50%" height="50%" viewBox="0 0 24 24" fill="none" aria-hidden>
                                <path d="M4 10c3-3 9-3 12 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </motion.span>
                    )}
                </AnimatePresence>
            </button>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100 p-4">
            <div className="max-w-3xl mx-auto">
                <div className="flex justify-center items-center gap-3 mb-6">
                    <Zap className="text-blue-500" size={30} />
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Virtual Bubble Wrap
                    </h1>
                    <Zap className="text-purple-500" size={30} />
                </div>

                <div className="bg-gradient-to-r from-indigo-600 to-cyan-500 text-white rounded-2xl p-4 shadow-2xl mb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-full">
                                <Smile size={20} />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold">Calming Bubble Wrap</h2>
                                <p className="text-sm opacity-90">A small calming sim for your mental-health break — pop, breathe, repeat.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setSoundOn((s) => !s)}
                                aria-label={soundOn ? "Mute" : "Unmute"}
                                className="p-2 rounded-md bg-white/12 hover:bg-white/20"
                            >
                                {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                            </button>
                            <button
                                onClick={resetAll}
                                className="flex items-center gap-2 px-3 py-2 rounded-md bg-white/12 hover:bg-white/20"
                            >
                                <RefreshCw size={16} /> Reset
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow grid grid-cols-1 gap-4">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-zinc-700">
                            Popped: <span className="font-medium">{popped.size}</span> / {total}
                        </div>
                        <div className="text-xs text-zinc-500">Tip: Use arrow keys to navigate, Enter/Space to pop.</div>
                    </div>

                    <div
                        ref={gridRef}
                        className="w-full bg-zinc-50 rounded-lg p-3 flex justify-center"
                        role="grid"
                        tabIndex={0}
                        aria-label="Bubble wrap grid"
                    >
                        <div
                            className="grid touch-none"
                            style={{
                                gridTemplateColumns: `repeat(${cols}, ${bubbleSize}px)`,
                                gridAutoRows: `${bubbleSize}px`,
                                gap: 8,
                            }}
                        >
                            {indices.map((i) => (
                                <Bubble key={i} index={i} />
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-zinc-600 text-sm">
                            <button
                                onClick={popRandom}
                                className="px-3 py-2 bg-indigo-600 text-white rounded-md shadow hover:brightness-105"
                            >
                                Pop Random
                            </button>
                            <button
                                onClick={() => {
                                    if (popped.size === 0) return;
                                    const arr = Array.from(popped);
                                    const last = arr[arr.length - 1];
                                    setPopped((prev) => {
                                        const next = new Set(prev);
                                        next.delete(last);
                                        return next;
                                    });
                                }}
                                className="px-3 py-2 border rounded-md text-sm"
                            >
                                Undo Last
                            </button>
                        </div>
                        <div className="text-xs text-zinc-500">
                            Made to be a tiny breathing break — 30s of pops may help reset focus.
                        </div>
                    </div>
                </div>

                <div className="mt-4 text-center text-sm text-zinc-500">
                    If you're feeling overwhelmed, consider talking to a friend or a professional. This is just a little interactive toy, not a substitute for help.
                </div>
            </div>
        </div>
    );
}
