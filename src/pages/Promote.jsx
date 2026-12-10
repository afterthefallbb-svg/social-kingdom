import React, { useState } from "react";
import { Copy, Check, Share2, Megaphone } from "lucide-react";
import GooglePlayBadge, { PLAY_STORE_URL } from "@/components/GooglePlayBadge";
import ShareSheet from "@/components/share/ShareSheet";
import { copyToClipboard } from "@/lib/shareLinks";
import { toast } from "@/components/ui/use-toast";

// Ready-to-post captions. Earning money is the hook; the events are the proof.
// The Play Store link is already inside each one so a paste is a working post.
const CAPTIONS = [
  {
    id: "earn",
    label: "Earn from your events",
    body:
      "Turn your city into income.\n\nCreate an event on Social Kingdom, set your cover charge, and keep 75% of every ticket sold. Live events in every city in the country.\n\nFree on Google Play:",
  },
  {
    id: "short",
    label: "Short and punchy",
    body:
      "Host it. Price it. Get paid.\n\nAnyone can create an event on Social Kingdom and earn from every ticket. Live events in every city, every weekend.\n\nGet it on Google Play:",
  },
  {
    id: "party",
    label: "For the party crowd",
    body:
      "You already know where the party is. Now get paid for it.\n\nCreate an event, set your price, keep 75% of every ticket. People nearby are already looking for something to do tonight.\n\nDownload free:",
  },
];

export default function Promote() {
  const [copied, setCopied] = useState("");
  const [sharing, setSharing] = useState(null);

  const fullText = (body) => `${body} ${PLAY_STORE_URL}`;

  async function copy(body, id) {
    const ok = await copyToClipboard(fullText(body));
    if (ok) {
      setCopied(id);
      setTimeout(() => setCopied(""), 1800);
    }
    toast({
      title: ok ? "Caption copied" : "Couldn't copy",
      description: ok ? "Paste it into Facebook, Instagram, TikTok or LinkedIn." : "Select the text and copy it by hand.",
    });
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 pb-24">
      <div className="flex items-center gap-2 mb-1">
        <Megaphone size={20} className="text-primary" />
        <h1 className="text-xl font-bold text-kingdom-text">Promote Social Kingdom</h1>
      </div>
      <p className="text-sm text-kingdom-muted mb-5">
        Copy a caption, post it with the Play badge, and the link takes people straight to Google Play.
      </p>

      <div className="bg-white rounded-2xl p-5 sk-lift text-center mb-5">
        <p className="text-sm font-bold text-kingdom-text mb-1">Create events. Keep 75% of every ticket.</p>
        <p className="text-xs text-kingdom-muted mb-4">Live events in every city in the country.</p>
        <div className="flex justify-center">
          <GooglePlayBadge />
        </div>
      </div>

      <div className="space-y-3">
        {CAPTIONS.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl p-4 sk-lift-sm">
            <p className="text-[11px] font-bold uppercase tracking-wide text-primary mb-2">{c.label}</p>
            <p className="text-sm text-kingdom-text whitespace-pre-wrap leading-relaxed">{c.body}</p>
            <p className="text-[11px] text-primary break-all mt-2">{PLAY_STORE_URL}</p>
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => copy(c.body, c.id)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-sm font-semibold text-kingdom-text active:bg-muted"
              >
                {copied === c.id ? <Check size={15} className="text-primary" /> : <Copy size={15} className="text-primary" />}
                {copied === c.id ? "Copied" : "Copy"}
              </button>
              <button
                onClick={() => setSharing(c.body)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-sm font-semibold text-primary-foreground active:scale-[0.99]"
              >
                <Share2 size={15} /> Share
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-kingdom-muted mt-5">
        Facebook, X, LinkedIn and WhatsApp open with the caption and link already filled in. For Instagram and TikTok, use "Share to any app" and paste the caption there.
      </p>

      <ShareSheet
        open={!!sharing}
        onOpenChange={(v) => !v && setSharing(null)}
        title="Social Kingdom — create events, keep 75% of every ticket"
        text={sharing || ""}
      />
    </div>
  );
}