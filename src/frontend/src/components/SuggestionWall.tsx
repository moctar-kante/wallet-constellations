import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { Principal } from "@icp-sdk/core/principal";
import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  LogIn,
  MessageSquare,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { backendInterface } from "../backend.d";
import {
  MAX_SUGGESTION_LENGTH,
  type SuggestionView,
  describeError,
  timestampToDate,
  useSuggestions,
  validateText,
} from "../hooks/useSuggestions";

interface SuggestionWallProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoggedIn: boolean;
  principal: string | null;
  actor: backendInterface | null;
  authLoading: boolean;
  onLogin: () => Promise<void>;
}

function shorten(id: string): string {
  return id.length > 15 ? `${id.slice(0, 7)}…${id.slice(-5)}` : id;
}

function formatTime(ts: bigint): string {
  const d = timestampToDate(ts);
  if (!d) return "Unknown time";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ContributorId({ author }: { author: Principal }) {
  const full = author.toText();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      toast.success("User ID copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy. Select the ID and copy it manually.");
      setExpanded(true);
    }
  };

  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-1">
      <button
        type="button"
        data-ocid="suggestions.user_id_button"
        title={full}
        aria-expanded={expanded}
        onClick={() => setExpanded((e) => !e)}
        className={`min-w-0 rounded px-1 py-0.5 font-mono text-[11px] text-neon-blue hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          expanded ? "break-all text-left" : "truncate"
        }`}
      >
        {expanded ? full : shorten(full)}
      </button>
      <button
        type="button"
        data-ocid="suggestions.copy_button"
        aria-label="Copy user ID"
        onClick={copy}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-neon-green" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
    </span>
  );
}

interface ComposeBoxProps {
  idPrefix: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  pending: boolean;
  rows?: number;
  onSubmit: (text: string, onFail: () => void) => void;
}

function ComposeBox({
  idPrefix,
  label,
  placeholder,
  submitLabel,
  pending,
  rows = 3,
  onSubmit,
}: ComposeBoxProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputId = `${idPrefix}-input`;
  const errorId = `${idPrefix}-error`;
  const over = text.length > MAX_SUGGESTION_LENGTH;

  const submit = () => {
    const problem = validateText(text);
    if (problem) {
      setError(problem);
      return;
    }
    const captured = text;
    setError(null);
    setText("");
    onSubmit(captured, () =>
      setText((current) => (current === "" ? captured : current)),
    );
  };

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <Textarea
        id={inputId}
        data-ocid={`${idPrefix}.textarea`}
        value={text}
        rows={rows}
        placeholder={placeholder}
        aria-invalid={!!error || over}
        aria-describedby={errorId}
        onChange={(e) => {
          setText(e.target.value);
          if (error) setError(null);
        }}
        className="resize-none bg-background text-sm"
      />
      <div className="flex items-start justify-between gap-3">
        <p
          id={errorId}
          data-ocid={`${idPrefix}.error_state`}
          className="min-h-4 text-xs text-neon-red"
          aria-live="polite"
        >
          {error ??
            (over
              ? `Too long: ${text.length} of ${MAX_SUGGESTION_LENGTH} characters.`
              : "")}
        </p>
        <span
          className={`shrink-0 text-[11px] tabular-nums ${over ? "text-neon-red" : "text-muted-foreground"}`}
        >
          {text.length}/{MAX_SUGGESTION_LENGTH}
        </span>
      </div>
      <Button
        type="submit"
        size="sm"
        disabled={pending}
        data-ocid={`${idPrefix}.submit_button`}
        className="min-h-10 w-full sm:min-h-8 sm:w-auto"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {pending ? "Sending…" : submitLabel}
      </Button>
    </form>
  );
}

function SignInPrompt({
  loading,
  onLogin,
  text,
}: {
  loading: boolean;
  onLogin: () => Promise<void>;
  text: string;
}) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between"
      data-ocid="suggestions.signin_panel"
    >
      <p className="text-sm text-muted-foreground">{text}</p>
      <Button
        type="button"
        size="sm"
        disabled={loading}
        onClick={() => void onLogin()}
        data-ocid="suggestions.signin_button"
        className="min-h-10 w-full shrink-0 sm:min-h-8 sm:w-auto"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogIn className="h-4 w-4" />
        )}
        Sign in to post
      </Button>
    </div>
  );
}

export function SuggestionWall({
  open,
  onOpenChange,
  isLoggedIn,
  principal,
  actor,
  authLoading,
  onLogin,
}: SuggestionWallProps) {
  const wall = useSuggestions(open, actor);
  const [removeTarget, setRemoveTarget] = useState<SuggestionView | null>(null);
  const canWrite = isLoggedIn && !!actor;

  const handlePost = (text: string, onFail: () => void) => {
    wall.postSuggestion.mutate(text, {
      onSuccess: () => toast.success("Suggestion posted"),
      onError: (err) => {
        onFail();
        toast.error(`Could not post: ${describeError(err)}`);
      },
    });
  };

  const handleComment = (
    suggestionId: bigint,
    text: string,
    onFail: () => void,
  ) => {
    wall.addComment.mutate(
      { suggestionId, text },
      {
        onSuccess: () => toast.success("Comment added"),
        onError: (err) => {
          onFail();
          toast.error(`Could not comment: ${describeError(err)}`);
        },
      },
    );
  };

  const confirmRemove = () => {
    if (!removeTarget) return;
    wall.removeSuggestion.mutate(removeTarget.id, {
      onSuccess: () => toast.success("Suggestion removed"),
      onError: (err) => toast.error(`Could not remove: ${describeError(err)}`),
    });
    setRemoveTarget(null);
  };

  const skeletonIds = Array.from({ length: 3 }, (_, i) => `skeleton-${i}`);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          data-ocid="suggestions.dialog"
          className="flex max-h-[90dvh] w-[calc(100%-1rem)] max-w-2xl flex-col gap-0 overflow-hidden p-0"
        >
          <DialogHeader className="shrink-0 border-b border-border px-4 py-4 pr-12 text-left sm:px-6">
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-neon-blue" />
              Suggestion wall
            </DialogTitle>
            <DialogDescription className="text-xs">
              Public ideas for improving this explorer. Posts can't be edited
              and always show their contributor's user ID.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6">
            {canWrite ? (
              <ComposeBox
                idPrefix="suggestions.post"
                label="Share a suggestion"
                placeholder="What would make this explorer better?"
                submitLabel="Post suggestion"
                pending={wall.postSuggestion.isPending}
                onSubmit={handlePost}
              />
            ) : (
              <SignInPrompt
                loading={authLoading}
                onLogin={onLogin}
                text="Anyone can read the wall. Sign in with Internet Identity to post suggestions and comments."
              />
            )}

            {wall.isLoading ? (
              <div className="space-y-3" data-ocid="suggestions.loading_state">
                {skeletonIds.map((id) => (
                  <div
                    key={id}
                    className="space-y-2 rounded-lg border border-border p-4"
                  >
                    <Skeleton className="h-3 w-40" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))}
              </div>
            ) : wall.isError ? (
              <div
                className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card px-4 py-10 text-center"
                data-ocid="suggestions.error_state"
              >
                <AlertTriangle className="h-8 w-8 text-neon-red" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    The wall couldn't be loaded
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Check your connection and try again.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={wall.refetch}
                  disabled={wall.isRefetching}
                  data-ocid="suggestions.retry_button"
                  className="min-h-10 sm:min-h-8"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${wall.isRefetching ? "animate-spin" : ""}`}
                  />
                  Try again
                </Button>
              </div>
            ) : wall.suggestions.length === 0 ? (
              <div
                className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-4 py-10 text-center"
                data-ocid="suggestions.empty_state"
              >
                <MessageSquare className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  No suggestions yet
                </p>
                <p className="text-xs text-muted-foreground">
                  {canWrite
                    ? "Be the first to share an idea above."
                    : "Sign in to be the first to share an idea."}
                </p>
              </div>
            ) : (
              <ul className="space-y-4" data-ocid="suggestions.list">
                {wall.suggestions.map((s, index) => {
                  const isAuthor =
                    canWrite &&
                    principal !== null &&
                    s.author.toText() === principal;
                  const commentPending =
                    wall.addComment.isPending &&
                    wall.addComment.variables?.suggestionId === s.id;
                  return (
                    <li
                      key={s.id.toString()}
                      data-ocid={`suggestions.item.${index + 1}`}
                      className="rounded-lg border border-border bg-card"
                    >
                      <div className="space-y-2 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <ContributorId author={s.author} />
                            <p className="px-1 text-[11px] text-muted-foreground">
                              {formatTime(s.createdAt)}
                            </p>
                          </div>
                          {isAuthor && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setRemoveTarget(s)}
                              disabled={wall.removeSuggestion.isPending}
                              data-ocid={`suggestions.delete_button.${index + 1}`}
                              className="min-h-10 shrink-0 text-neon-red hover:text-neon-red sm:min-h-8"
                            >
                              <Trash2 className="h-4 w-4" />
                              Remove
                            </Button>
                          )}
                        </div>
                        <p className="whitespace-pre-wrap break-words text-sm text-foreground">
                          {s.text}
                        </p>
                      </div>

                      {(s.comments.length > 0 || canWrite) && (
                        <div className="space-y-3 border-t border-border bg-muted/20 p-4">
                          {s.comments.length > 0 && (
                            <ul className="space-y-3">
                              {s.comments.map((c, ci) => (
                                <li
                                  key={c.id.toString()}
                                  data-ocid={`suggestions.comment.${index + 1}.${ci + 1}`}
                                  className="space-y-1 border-l-2 border-border pl-3"
                                >
                                  <ContributorId author={c.author} />
                                  <p className="px-1 text-[11px] text-muted-foreground">
                                    {formatTime(c.createdAt)}
                                  </p>
                                  <p className="whitespace-pre-wrap break-words text-sm text-foreground">
                                    {c.text}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}
                          {canWrite && (
                            <ComposeBox
                              idPrefix={`suggestions.comment.${index + 1}`}
                              label="Add a comment"
                              placeholder="Reply to this suggestion"
                              submitLabel="Post comment"
                              rows={2}
                              pending={commentPending}
                              onSubmit={(text, onFail) =>
                                handleComment(s.id, text, onFail)
                              }
                            />
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={removeTarget !== null}
        onOpenChange={(o) => {
          if (!o) setRemoveTarget(null);
        }}
      >
        <AlertDialogContent data-ocid="suggestions.remove_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this suggestion?</AlertDialogTitle>
            <AlertDialogDescription>
              This also removes every comment beneath it. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="suggestions.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemove}
              data-ocid="suggestions.confirm_button"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
