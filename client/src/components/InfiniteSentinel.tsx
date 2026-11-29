import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { Loader2 } from "lucide-react";

type Props = {
    hasNextPage: boolean | undefined;
    isFetchingNextPage: boolean;
    fetchNextPage: () => unknown;
};

// Drop at the end of a list: loads the next page when scrolled into view, and
// renders a manual "Load more" button as a fallback.
export function InfiniteSentinel({ hasNextPage, isFetchingNextPage, fetchNextPage }: Props) {
    const { ref, inView } = useInView({ rootMargin: "200px" });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    if (!hasNextPage && !isFetchingNextPage) return null;

    return (
        <div ref={ref} className="flex justify-center py-8">
            {isFetchingNextPage ? (
                <Loader2 className="size-5 animate-spin text-primary" />
            ) : (
                <button
                    onClick={() => fetchNextPage()}
                    className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
                >
                    Load more
                </button>
            )}
        </div>
    );
}
