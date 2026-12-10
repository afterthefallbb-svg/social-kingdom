import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Share2, Facebook, Instagram, Linkedin, Twitter, MessageCircle, Mail, Music2, Copy, Link2, Check } from "lucide-react";
import { shareIntents, shareNatively, copyToClipboard, composeText, canShareNatively } from "@/lib/shareLinks";
import { toast } from "@/components/ui/use-toast";

// Every post, photo and video can leave Social Kingdom from here. Instagram and
// TikTok only accept media through the device's own share sheet, so that is the
// first choice for everyone; the rest publish the caption and link directly.
const LINK_TARGETS = [
  { id: "facebook", label: "Facebook", Icon: Facebook, color: "#1877f2" },
  { id: "x", label: "X", Icon: Twitter, color: "#111111" },
  { id: "linkedin", label: "LinkedIn", Icon: Linkedin, color: "#0a66c2" },
  { id: "whatsapp", label: "WhatsApp", Icon: MessageCircle, color: "#25d366" },
  { id: "email", label: "Email", Icon: Mail, color: "#607085" },
];

export default function ShareSheet({ open, onOpenChange, title = "Social Kingdom", text = "", imageUrl = "", videoUrl = "" }) {
  const [copied, setCopied] = useState("");
  const caption = composeText(text);
  const hasMedia = !!(imageUrl || videoUrl);

  function markCopied(what) {
    setCopied(what);
    setTimeout(() => setCopied(""), 1800);
  }

  async function nativeShare() {
    const result = await shareNatively({ title, text, imageUrl, videoUrl });
    if (result === "unsupported") {
      await copyToClipboard(caption);
      markCopied("caption");
      toast({ title: "Caption copied", description: "Paste it into the app you want to post from." });
      return;
    }
    if (result === "shared") onOpenChange?.(false);
  }

  async function copy(value, what, message) {
    const ok = await copyToClipboard(value);
    if (ok) markCopied(what);
    toast({ title: ok ? message : "Couldn't copy", description: ok ? undefined : "Select the text and copy it by hand." });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-t-3xl sm:rounded-3xl p-0 overflow-hidden">
        <DialogHeader className="px-5 pt-5 pb-3 text-left">
          <DialogTitle className="text-base font-bold text-kingdom-text">Share this</DialogTitle>
          <DialogDescription className="text-xs text-kingdom-muted">
            {hasMedia
              ? "Send the photo or video straight to another app, or post the caption and link."
              : "Post the caption and link, or copy it to paste anywhere."}
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 pb-5 space-y-4">
          {canShareNatively() ? (
            <button
              onClick={nativeShare}
              className="w-full flex items-center gap-3 rounded-2xl bg-primary text-primary-foreground px-4 py-3.5 sk-lift-sm active:scale-[0.99]"
            >
              <Share2 size={20} />
              <span className="text-left flex-1">
                <span className="block text-sm font-bold">Share to any app</span>
                <span className="block text-[11px] opacity-85">Instagram, TikTok, Messages and more</span>
              </span>
            </button>
          ) : (
            <div className="rounded-2xl bg-muted px-4 py-3 text-[11px] text-kingdom-muted">
              This browser can't open the phone's share sheet. Copy the caption below and paste it into the app you want to post from.
            </div>
          )}

          <div className="grid grid-cols-5 gap-2">
            {LINK_TARGETS.map(({ id, label, Icon, color }) => (
              <button
                key={id}
                onClick={() => window.open(shareIntents(text)[id], "_blank", "noopener,noreferrer")}
                className="flex flex-col items-center gap-1.5 py-2 rounded-xl active:bg-muted"
              >
                <span className="w-10 h-10 rounded-full grid place-items-center text-white sk-lift-sm" style={{ background: color }}>
                  <Icon size={18} />
                </span>
                <span className="text-[10px] font-semibold text-kingdom-text">{label}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-border divide-y divide-border overflow-hidden">
            <button
              onClick={() => copy(caption, "caption", "Caption copied")}
              className="w-full flex items-center gap-3 px-4 py-3 text-left active:bg-muted"
            >
              <Copy size={16} className="text-primary shrink-0" />
              <span className="flex-1 text-sm font-medium text-kingdom-text">Copy caption</span>
              {copied === "caption" && <Check size={16} className="text-primary" />}
            </button>
            <button
              onClick={() => copy("https://socialkingdom.app", "link", "Link copied")}
              className="w-full flex items-center gap-3 px-4 py-3 text-left active:bg-muted"
            >
              <Link2 size={16} className="text-primary shrink-0" />
              <span className="flex-1 text-sm font-medium text-kingdom-text">Copy link</span>
              {copied === "link" && <Check size={16} className="text-primary" />}
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-[10px] leading-snug text-kingdom-muted">
            <Music2 size={12} className="mt-0.5 shrink-0" />
            Instagram and TikTok only accept photos and video through the phone's share sheet, so use "Share to any app" for those.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}