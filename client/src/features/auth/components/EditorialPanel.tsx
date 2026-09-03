import { useEffect, useRef, useState } from "react";
import type React from "react";

/* ================================================================
   ROTATING EDITORIAL LINES
   Short enough to breathe, literary enough to feel like the
   journal is speaking, not selling.
================================================================ */
const QUOTES = [
    { lead: "Every story", accent: "begins with", tail: "a single word." },
    { lead: "Write it down", accent: "before it", tail: "becomes a memory." },
    { lead: "The blank page", accent: "is only", tail: "waiting, not judging." },
    { lead: "Some thoughts", accent: "need a quiet", tail: "place to land." },
];

function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        setReduced(mq.matches);

        const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    return reduced;
}

export const EditorialPanel = ({ bg }: { bg: string }) => {
    const reducedMotion = usePrefersReducedMotion();
    const containerRef = useRef<HTMLDivElement>(null);

    const [quoteIndex, setQuoteIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    /* Rotate the editorial line every 7s — pauses on hover,
       skipped entirely for reduced-motion users. */
    useEffect(() => {
        if (reducedMotion || paused) return;

        const id = setInterval(() => {
            setQuoteIndex((i) => (i + 1) % QUOTES.length);
        }, 7000);

        return () => clearInterval(id);
    }, [reducedMotion, paused]);

    function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
        if (reducedMotion || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;

        setTilt({ x: relX * 14, y: relY * 10 });
    }

    function handleMouseLeave() {
        setTilt({ x: 0, y: 0 });
        setPaused(false);
    }

    const quote = QUOTES[quoteIndex];

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={handleMouseLeave}
            className="group relative h-full min-h-[calc(100vh-24px)] overflow-hidden rounded-[1.25rem] border border-primary/15 bg-[#171411]"
        >
            <style>{`
                @keyframes lamp-breathe {
                    0%, 100% { opacity: 0.14; }
                    50% { opacity: 0.26; }
                }
                @keyframes quote-in {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .lamp-glow { animation: lamp-breathe 8s ease-in-out infinite; }
                .quote-anim { animation: quote-in 900ms ease-out; }
                @media (prefers-reduced-motion: reduce) {
                    .lamp-glow, .quote-anim { animation: none !important; }
                }
            `}</style>

            {/* ========================================== */}
            {/* IMAGE */}
            {/* ========================================== */}

            <img
                src={bg}
                alt=""
                style={
                    reducedMotion
                        ? undefined
                        : {
                            transform: `scale(1.04) translate(${tilt.x * -0.6}px, ${tilt.y * -0.6
                                }px)`,
                        }
                }
                className="absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-[0.55] grayscale-[15%] transition-transform duration-500 ease-out"
            />

            {/* ========================================== */}
            {/* DARK EDITORIAL VEIL */}
            {/* ========================================== */}

            <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/28 to-black/12" />

            {/* Breathing lamplight — the room's one living gesture */}
            <div
                className="lamp-glow pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(circle at 26% 32%, rgba(255,190,100,0.9), transparent 46%)",
                }}
            />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_82%,rgba(255,170,70,0.07),transparent_55%)]" />

            {/* ========================================== */}
            {/* PAPER */}
            {/* ========================================== */}

            <div className="pointer-events-none absolute inset-0 bg-[url('/paper-noise.png')] opacity-[0.055] mix-blend-soft-light" />

            {/* ========================================== */}
            {/* EDITORIAL FRAME */}
            {/* ========================================== */}

            <div className="absolute inset-5 rounded-[0.9rem] border border-white/10 sm:inset-7" />

            {/* ========================================== */}
            {/* VERTICAL ACCENT */}
            {/* ========================================== */}

            <div className="absolute left-5 top-0 h-full w-px bg-gradient-to-b from-primary via-primary/30 to-transparent sm:left-7" />

            {/* ========================================== */}
            {/* TOP META */}
            {/* ========================================== */}

            <div className="absolute left-10 right-10 top-10 flex items-center justify-between sm:left-14 sm:right-14">
                <div className="flex items-center gap-3">
                    <span className="size-1.5 rounded-full bg-primary shadow-[0_0_12px_rgba(255,190,100,0.45)]" />

                    <span className="font-mono text-[8px] font-semibold uppercase tracking-[0.35em] text-white/65">
                        PostVault
                    </span>
                </div>

                <span className="font-mono text-[8px] uppercase tracking-[0.3em] text-white/40">
                    Vol. I
                </span>
            </div>

            {/* ========================================== */}
            {/* GHOST LETTER — drifts gently with the cursor */}
            {/* ========================================== */}

            <span
                style={
                    reducedMotion
                        ? undefined
                        : { transform: `translate(${tilt.x}px, ${tilt.y}px)` }
                }
                className="
                    pointer-events-none absolute
                    -bottom-[8rem] -right-[5rem]
                    select-none
                    font-serif
                    text-[24rem]
                    font-bold
                    leading-none
                    text-primary/[0.08]
                    mix-blend-screen
                    transition-transform duration-500 ease-out
                "
            >
                P
            </span>

            {/* ========================================== */}
            {/* CENTER SMALL LABEL */}
            {/* ========================================== */}

            <div className="absolute left-10 top-1/2 -translate-y-[55%] sm:left-14">
                <div className="mb-6 flex items-center gap-3">
                    <span className="font-mono text-[8px] uppercase tracking-[0.35em] text-primary">
                        An independent journal
                    </span>

                    <span className="h-px w-8 bg-primary/50" />
                </div>
            </div>

            {/* ========================================== */}
            {/* ROTATING QUOTE */}
            {/* ========================================== */}

            <div className="absolute bottom-12 left-10 right-10 sm:bottom-16 sm:left-14 sm:right-14">
                <div key={quoteIndex} className="quote-anim">
                    <h1 className="max-w-[620px] font-serif text-[3.4rem] font-medium leading-[0.88] tracking-[-0.045em] text-primary sm:text-[4.8rem] xl:text-[5.4rem]">
                        {quote.lead}
                        <br />

                        <span className="relative inline-block">
                            {quote.accent}
                            <span className="absolute -bottom-1 left-0 h-px w-full origin-left bg-primary/70" />
                        </span>

                        <br />

                        <span className="text-white/90">{quote.tail}</span>
                    </h1>
                </div>

                <div className="mt-7 flex items-end justify-between gap-8">
                    <p className="max-w-[280px] text-xs leading-5 text-white/55">
                        A quiet place for thoughts, observations, fragments,
                        and stories to take shape.
                    </p>

                    <div className="hidden items-center gap-1.5 sm:flex">
                        {QUOTES.map((_, i) => (
                            <span
                                key={i}
                                className={`h-px transition-all duration-500 ${i === quoteIndex
                                    ? "w-5 bg-primary/70"
                                    : "w-2 bg-white/20"
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* ========================================== */}
            {/* BOTTOM RULE */}
            {/* ========================================== */}

            <div className="absolute bottom-5 left-10 right-10 h-px bg-white/10 sm:bottom-7 sm:left-14 sm:right-14">
                <div className="h-px w-16 bg-primary/60" />
            </div>
        </div>
    );
};