export const ConfirmDialog = ({
  onSave,
  onCancel,
  onDiscard,
  isPending,
}: {
  onSave: () => void;
  onCancel: () => void;
  onDiscard: () => void;
  isPending: boolean;
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-6 sm:p-7 shadow-2xl">
        <div className="mb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-primary mb-2">
            Leaving the editor
          </p>
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            You have unfinished work.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground font-sans">
            Save your changes as a draft before leaving, or discard them permanently.
          </p>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2.5 rounded-full text-xs font-semibold font-sans text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            Keep writing
          </button>
          <button
            onClick={onDiscard}
            className="px-4 py-2.5 rounded-full text-xs font-semibold font-sans text-destructive hover:bg-destructive/8 transition-colors"
          >
            Discard
          </button>
          <button
            onClick={onSave}
            disabled={isPending}
            className="px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold font-sans hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isPending ? "Saving draft..." : "Save draft"}
          </button>
        </div>
      </div>
    </div>
  );
};
