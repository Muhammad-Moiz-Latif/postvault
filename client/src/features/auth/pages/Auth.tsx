import { useState } from "react";
import Login from "../components/Login";
import { SignUp } from "../components/Signup";
import { EditorialPanel } from "../components/EditorialPanel";
import { BrandMark } from "../components/AuthKit";

const COPY = {
    login: {
        title: ["Return to", "the journal."],
        subtitle: "Your stories, notes, and unfinished thoughts are waiting for you.",
    },
    signup: {
        title: ["Make room", "for a thought."],
        subtitle: "Create a quiet place for your ideas to take shape.",
    },
} as const;

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const copy = isLogin ? COPY.login : COPY.signup;

    // The shell (photo panel, brand, tabs) stays mounted while only the form swaps,
    // so switching between Login and Sign up never reloads the picture.
    return (
        <div className="hero-wash grid min-h-screen w-full lg:grid-cols-[1.1fr_0.9fr]">
            <div className="hidden lg:block">
                <div className="sticky top-0 h-screen">
                    <EditorialPanel />
                </div>
            </div>

            <main className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-10">
                <div className="enter w-full max-w-[410px]">
                    <BrandMark className="mb-12 lg:hidden" />

                    <header className="mb-9">
                        <h1 className="font-serif text-[clamp(2.75rem,5vw,3.75rem)] font-medium leading-[0.98] tracking-[-0.035em]">
                            {copy.title[0]}
                            <br />
                            <em className="text-primary">{copy.title[1]}</em>
                        </h1>

                        <p className="mt-4 max-w-sm text-[15px] leading-6 text-muted-foreground">{copy.subtitle}</p>
                    </header>

                    <div role="tablist" className="mb-8 flex gap-6 border-b border-border">
                        {(
                            [
                                ["Log in", true],
                                ["Sign up", false],
                            ] as const
                        ).map(([label, value]) => {
                            const active = isLogin === value;

                            return (
                                <button
                                    key={label}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setIsLogin(value)}
                                    className={`-mb-px border-b-2 pb-3 text-[15px] font-semibold transition-colors duration-150 ${active
                                        ? "border-primary text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>

                    {isLogin ? <Login /> : <SignUp setLogin={setIsLogin} />}
                </div>
            </main>
        </div>
    );
}
