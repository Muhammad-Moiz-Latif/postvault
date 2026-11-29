import { Dialog } from "../../../components/PageKit";

/* Shown when leaving the editor with unsaved work. */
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
    <Dialog
      title="Leave without saving?"
      description="Save your work as a draft before you go, or discard it for good."
      onClose={onCancel}
    >
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          onClick={onCancel}
          className="rounded-full px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
        >
          Keep writing
        </button>
        <button
          onClick={onDiscard}
          className="rounded-full px-4 py-2.5 text-sm font-medium text-destructive transition-colors duration-150 hover:bg-destructive/10"
        >
          Discard
        </button>
        <button
          onClick={onSave}
          disabled={isPending}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:opacity-60"
        >
          {isPending ? "Saving draft…" : "Save draft"}
        </button>
      </div>
    </Dialog>
  );
};
