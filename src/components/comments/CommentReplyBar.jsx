import React, { useState } from "react";
import { ChevronDown, ChevronUp, MessageCircle, Send, Sparkles } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { SK_USER_ID } from "@/lib/skAnswer";

/* Under every comment: a blue Reply toggle so anybody can answer that one person
   and build a string of comments beneath theirs. On your own comment the Reply
   toggle gives way to Smart Response — Ask SK — which posts an informed public
   answer from SK that everyone can read and reply to. Beside it, a comment too
   long to show in full offers More, and Hide once it is open. */
const PILL =
  "inline-flex items-center gap-1 rounded-[9px] bg-primary px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-primary-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/.3),0_8px_16px_-10px_hsl(var(--luxe-royal)/.95)] active:translate-y-px disabled:opacity-55";

const PILL_SOFT =
  "inline-flex items-center gap-1 rounded-[9px] border border-primary/35 bg-primary/10 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-primary shadow-[inset_0_1px_0_hsl(0_0%_100%/.55),0_6px_12px_-9px_hsl(var(--luxe-royal)/.9)] active:translate-y-px";

export default function CommentReplyBar({
  comment,
  me,
  onReply,
  onAskSK,
  canExpand = false,
  expanded = false,
  onToggleExpand,
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);

  const mine = !!me && comment.user_id === me.id && comment.user_id !== SK_USER_ID;
  const firstName = (comment.user_name || "this comment").split(" ")[0];

  async function send() {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    try {
      await onReply(value);
      setText("");
      setOpen(false);
    } catch {
      toast({ title: "That reply didn't post", description: "Try it once more." });
    } finally {
      setBusy(false);
    }
  }

  async function ask() {
    if (asking) return;
    setAsking(true);
    try {
      await onAskSK();
    } catch {
      toast({ title: "SK couldn't answer that one", description: "Try again in a moment." });
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="mt-1.5">
      {mine && (
        <span className="mb-1 block text-[10px] font-semibold leading-none text-muted-foreground">
          (Smart Response)
        </span>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {mine ? (
          <button
            type="button"
            onClick={ask}
            disabled={asking}
            className={PILL}
            aria-label="Ask SK for an informed answer"
          >
            <Sparkles size={12} />
            {asking ? "SK is answering…" : "Ask SK"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className={PILL}
            aria-label={`Reply to ${firstName}`}
          >
            <MessageCircle size={12} />
            Reply
          </button>
        )}

        {canExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            className={PILL_SOFT}
            aria-label={expanded ? "Hide the rest of this comment" : "Show the rest of this comment"}
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {expanded ? "Hide" : "More"}
          </button>
        )}
      </div>

      {open && (
        <div className="mt-1.5 flex items-center gap-1.5">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") send(); }}
            placeholder={`Reply to ${firstName}…`}
            autoFocus
            className="h-8 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-xs outline-none focus:border-primary/60"
          />
          <button
            type="button"
            onClick={send}
            disabled={busy || !text.trim()}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_16px_-8px_hsl(var(--luxe-royal)/.9)] disabled:opacity-45"
            aria-label="Post reply"
          >
            <Send size={13} />
          </button>
        </div>
      )}
    </div>
  );
}