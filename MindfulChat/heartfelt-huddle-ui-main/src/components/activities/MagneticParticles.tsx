import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import magneticHum from "@/assets/sounds/applepay.mp3"; // optional sound file

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
}

const MagneticParticles = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const mouseRef = useRef({ x: 0, y: 0 });
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const lastSoundTime = useRef(0);

    // Simple inline sound playback (optional)
    const playMagneticHum = () => {
        if (!audioRef.current) {
            audioRef.current = new Audio(magneticHum);
            audioRef.current.volume = 0.2;
        }
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => { });
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        const colors = [
            "#a78bfa", // soft violet
            "#c084fc", // lilac
            "#93c5fd", // sky blue
            "#f472b6", // pink
            "#38bdf8", // cyan
        ];

        // Initialize particles
        for (let i = 0; i < 120; i++) {
            particlesRef.current.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: 0,
                vy: 0,
                size: Math.random() * 3 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
            });
        }

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouseRef.current.x = e.clientX - rect.left;
            mouseRef.current.y = e.clientY - rect.top;

            const now = Date.now();
            if (now - lastSoundTime.current > 300) {
                playMagneticHum();
                lastSoundTime.current = now;
            }
        };

        const animate = () => {
            // Background fade trail
            ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            particlesRef.current.forEach((particle) => {
                const dx = mouseRef.current.x - particle.x;
                const dy = mouseRef.current.y - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy) || 1;
                const force = Math.min(150 / (distance * distance), 0.5);

                particle.vx += (dx / distance) * force;
                particle.vy += (dy / distance) * force;
                particle.vx *= 0.93;
                particle.vy *= 0.93;
                particle.x += particle.vx;
                particle.y += particle.vy;

                // Wrap-around edges
                if (particle.x < 0) particle.x = canvas.width;
                if (particle.x > canvas.width) particle.x = 0;
                if (particle.y < 0) particle.y = canvas.height;
                if (particle.y > canvas.height) particle.y = 0;

                // Soft glow
                const gradient = ctx.createRadialGradient(
                    particle.x,
                    particle.y,
                    0,
                    particle.x,
                    particle.y,
                    particle.size * 4
                );
                gradient.addColorStop(0, particle.color + "AA");
                gradient.addColorStop(1, "transparent");

                ctx.beginPath();
                ctx.fillStyle = gradient;
                ctx.arc(particle.x, particle.y, particle.size * 2.5, 0, Math.PI * 2);
                ctx.fill();

                // Core
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fillStyle = particle.color;
                ctx.fill();
            });

            // Gentle light aura around cursor
            if (mouseRef.current.x && mouseRef.current.y) {
                const light = ctx.createRadialGradient(
                    mouseRef.current.x,
                    mouseRef.current.y,
                    0,
                    mouseRef.current.x,
                    mouseRef.current.y,
                    100
                );
                light.addColorStop(0, "rgba(255,255,255,0.3)");
                light.addColorStop(1, "transparent");
                ctx.fillStyle = light;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            requestAnimationFrame(animate);
        };

        canvas.addEventListener("mousemove", handleMouseMove);
        animate();

        return () => {
            window.removeEventListener("resize", resizeCanvas);
            canvas.removeEventListener("mousemove", handleMouseMove);
        };
    }, []);

    return (
        <div className="relative min-h-screen p-6 sm:p-10 bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 overflow-hidden">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex items-center gap-4">
                    <Link to="/">
                        <Button variant="outline" size="icon" aria-label="Go back" className="backdrop-blur-lg">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-1">Magnetic Particles</h1>
                        <p className="text-gray-500 text-sm sm:text-base">
                            Move your mouse and watch the colors flow 💫
                        </p>
                    </div>
                </div>

                {/* Canvas Container */}
                <div className="relative glass-card p-3 sm:p-4 rounded-3xl shadow-2xl border border-white/30 backdrop-blur-2xl overflow-hidden">
                    <canvas
                        ref={canvasRef}
                        className="w-full h-[550px] sm:h-[600px] rounded-2xl cursor-none bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50"
                    />
                    <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-gray-500 text-sm animate-pulse">
                        Move your mouse to attract particles ✨
                    </p>w
                </div>
            </div>
        </div>
    );
};

export default MagneticParticles;
