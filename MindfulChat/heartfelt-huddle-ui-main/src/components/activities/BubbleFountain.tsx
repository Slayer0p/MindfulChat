import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import popSound from "@/assets/sounds/pop_KGeH1zUU.mp3";

interface Bubble {
    x: number;
    y: number;
    radius: number;
    speed: number;
    color: string;
    opacity: number;
}

const BubbleFountain = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const bubblesRef = useRef<Bubble[]>([]);
    const mouseRef = useRef({ x: 0, y: 0, pressed: false });
    const animationRef = useRef<number>(0);
    const lastBubbleTimeRef = useRef<number>(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // ✅ Play sound without custom hook
    const playBubblePop = () => {
        if (!audioRef.current) {
            audioRef.current = new Audio(popSound);
            audioRef.current.volume = 0.3;
        }
        audioRef.current.currentTime = 0;
        audioRef.current.play();
    };

    const resizeCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    };

    useEffect(() => {
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);
        return () => window.removeEventListener("resize", resizeCanvas);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const colors = [
            "rgba(147, 197, 253, 0.6)", // blue
            "rgba(196, 181, 253, 0.6)", // violet
            "rgba(251, 207, 232, 0.6)", // pink
            "rgba(165, 243, 252, 0.6)", // teal
        ];

        const createBubble = (x: number, y: number) => {
            bubblesRef.current.push({
                x,
                y,
                radius: Math.random() * 20 + 10,
                speed: Math.random() * 2 + 1,
                color: colors[Math.floor(Math.random() * colors.length)],
                opacity: 1,
            });
        };

        const handleMouseDown = (e: MouseEvent | TouchEvent) => {
            const rect = canvas.getBoundingClientRect();
            if (e instanceof MouseEvent) {
                mouseRef.current.x = e.clientX - rect.left;
                mouseRef.current.y = e.clientY - rect.top;
            } else if (e.touches && e.touches[0]) {
                mouseRef.current.x = e.touches[0].clientX - rect.left;
                mouseRef.current.y = e.touches[0].clientY - rect.top;
            }
            mouseRef.current.pressed = true;
        };

        const handleMouseMove = (e: MouseEvent | TouchEvent) => {
            const rect = canvas.getBoundingClientRect();
            if (e instanceof MouseEvent) {
                mouseRef.current.x = e.clientX - rect.left;
                mouseRef.current.y = e.clientY - rect.top;
            } else if (e.touches && e.touches[0]) {
                mouseRef.current.x = e.touches[0].clientX - rect.left;
                mouseRef.current.y = e.touches[0].clientY - rect.top;
            }
        };

        const handleMouseUp = () => {
            mouseRef.current.pressed = false;
        };

        const animate = () => {
            // Soft gradient background glow
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, "rgba(240, 249, 255, 0.5)");
            gradient.addColorStop(1, "rgba(232, 234, 246, 0.5)");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const now = Date.now();
            if (mouseRef.current.pressed && now - lastBubbleTimeRef.current > 50) {
                lastBubbleTimeRef.current = now;
                createBubble(mouseRef.current.x, mouseRef.current.y);
                if (Math.random() > 0.8) playBubblePop();
            }

            bubblesRef.current = bubblesRef.current.filter((bubble) => {
                bubble.y -= bubble.speed;
                bubble.x += Math.sin(bubble.y * 0.02) * 0.5;
                bubble.opacity -= 0.008;

                if (bubble.y < -bubble.radius || bubble.opacity <= 0) return false;

                // Shadow glow
                ctx.shadowBlur = 15;
                ctx.shadowColor = bubble.color;

                // Main bubble
                ctx.beginPath();
                ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
                ctx.fillStyle = bubble.color.replace(/[\d.]+\)$/, `${bubble.opacity})`);
                ctx.fill();

                // White inner shine
                ctx.beginPath();
                ctx.arc(
                    bubble.x - bubble.radius * 0.3,
                    bubble.y - bubble.radius * 0.3,
                    bubble.radius * 0.25,
                    0,
                    Math.PI * 2
                );
                ctx.fillStyle = `rgba(255, 255, 255, ${bubble.opacity * 0.6})`;
                ctx.fill();

                ctx.shadowBlur = 0;
                return true;
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        // Event listeners
        canvas.addEventListener("mousedown", handleMouseDown);
        canvas.addEventListener("mousemove", handleMouseMove);
        canvas.addEventListener("mouseup", handleMouseUp);
        canvas.addEventListener("mouseleave", handleMouseUp);
        canvas.addEventListener("touchstart", handleMouseDown, { passive: false });
        canvas.addEventListener("touchmove", handleMouseMove, { passive: false });
        canvas.addEventListener("touchend", handleMouseUp);

        animate();

        return () => {
            cancelAnimationFrame(animationRef.current);
            canvas.removeEventListener("mousedown", handleMouseDown);
            canvas.removeEventListener("mousemove", handleMouseMove);
            canvas.removeEventListener("mouseup", handleMouseUp);
            canvas.removeEventListener("mouseleave", handleMouseUp);
            canvas.removeEventListener("touchstart", handleMouseDown);
            canvas.removeEventListener("touchmove", handleMouseMove);
            canvas.removeEventListener("touchend", handleMouseUp);
        };
    }, []);

    return (
        <div className="relative min-h-screen p-6 sm:p-10 bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 overflow-hidden">
            <div className="max-w-5xl mx-auto">
                <div className="mb-6 flex items-center gap-4">
                    <Link to="/">
                        <Button variant="outline" size="icon" aria-label="Go back" className="backdrop-blur-lg">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-1">Bubble Fountain</h1>
                        <p className="text-gray-500 text-sm sm:text-base">
                            Click, tap, or drag to release calming floating bubbles 🌸
                        </p>
                    </div>
                </div>

                <div className="relative glass-card p-3 sm:p-4 rounded-3xl shadow-2xl border border-white/30 backdrop-blur-2xl overflow-hidden">
                    <canvas
                        ref={canvasRef}
                        className="w-full h-[500px] sm:h-[600px] rounded-2xl bg-gradient-to-t from-blue-50 via-pink-50 to-purple-50 cursor-pointer transition-all hover:shadow-xl hover:scale-[1.01]"
                    />
                    <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-gray-400 text-sm animate-pulse">
                        Tap or hold to generate bubbles 🌊
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BubbleFountain;
