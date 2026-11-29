import bg from "../../../assets/bg1.webp";
import { BrandMark } from "./AuthKit";

/* Left half of the auth screens: the lamp-lit desk, one statement, nothing else.
   The only motion is a single staggered entrance of the three lines. */
export const EditorialPanel = () => (
    <div className="relative h-full min-h-screen overflow-hidden bg-[#171411]">
        <img
            src={bg}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-80"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
        <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(640px 420px at 85% 0%, rgb(232 164 92 / 0.35), transparent 70%)" }}
            aria-hidden
        />

        <BrandMark className="absolute left-12 top-10 text-white [&_span]:text-white" />

        <div className="absolute inset-x-12 bottom-14 max-w-[34rem]">
            <h2 className="font-serif text-[clamp(3rem,4.6vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.035em] text-white">
                <span className="enter block" style={{ "--i": 0 } as React.CSSProperties}>
                    Write it down
                </span>
                <span className="enter block italic text-primary" style={{ "--i": 1 } as React.CSSProperties}>
                    before it becomes
                </span>
                <span className="enter block" style={{ "--i": 2 } as React.CSSProperties}>
                    a memory.
                </span>
            </h2>

            <p
                className="enter mt-6 max-w-sm text-[15px] leading-6 text-white/75"
                style={{ "--i": 3 } as React.CSSProperties}
            >
                A quiet place for thoughts, observations, fragments, and stories to take shape.
            </p>
        </div>
    </div>
);
