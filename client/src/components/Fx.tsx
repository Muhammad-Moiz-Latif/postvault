import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

/* ------------------------------------------------------------------
   Tilt: leans toward the pointer, a few degrees at most.
------------------------------------------------------------------ */

export function Tilt({
    children,
    className = "",
    max = 5,
}: {
    children: ReactNode;
    className?: string;
    max?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);

    function move(e: React.PointerEvent<HTMLDivElement>) {
        const el = ref.current;
        if (!el || e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    }

    function leave() {
        const el = ref.current;
        if (!el) return;
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
    }

    return (
        <div className="tilt-stage" onPointerMove={move} onPointerLeave={leave}>
            <div ref={ref} className={`tilt ${className}`}>
                {children}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------
   Words: headline whose words rise in one after another.
------------------------------------------------------------------ */

export function Words({ text, start = 0 }: { text: string; start?: number }) {
    return (
        <>
            {text.split(/\s+/).map((word, i) => (
                <span
                    key={i}
                    className="word-rise"
                    style={{ "--w": start + i } as CSSProperties}
                >
                    {word}
                    {" "}
                </span>
            ))}
        </>
    );
}

/* ------------------------------------------------------------------
   Stamp: a slowly turning ring of text around a heart.
------------------------------------------------------------------ */

export function Stamp({ count }: { count: number }) {
    return (
        <div className="stamp" role="img" aria-label={`${count} likes, most loved story`}>
            <svg viewBox="0 0 120 120" className="stamp-ring" aria-hidden>
                <defs>
                    <path id="stamp-path" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text className="fill-current font-sans text-[11px] font-semibold uppercase">
                    <textPath href="#stamp-path" textLength="270" lengthAdjust="spacing">most loved · most loved · </textPath>
                </text>
            </svg>
            <div className="stamp-core tnum">
                <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
                    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2 0 3.4 1.1 4 2.4h4C14.6 6.1 16 5 18 5c3.3 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" />
                </svg>
                <span className="font-serif text-lg font-medium leading-none">{count}</span>
            </div>
        </div>
    );
}
