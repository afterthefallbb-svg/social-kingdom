import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Mic, Paperclip, Send, Smile, Square, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import EmojiPicker from "@/components/messages/EmojiPicker";

/* The comment box pinned to the very bottom of a Spotlight story. It rests as
   one empty row so it takes no room, opens to five lines when tapped, and drops
   back to one row once the comment is posted. Emoji, photo, file and dictation
   sit to the right of the field. */
export default function StoryComposer({ onSend, me }) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [photo, setPhoto] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);

  const areaRef = useRef(null);
  const photoInput = useRef(null);
  const fileInput = useRef(null);
  const recognition = useRef(null);
  const beforeSpeech = useRef("");

  const canDictate =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // Grows with the writing, from one line up to five, then scrolls.
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "0px";
    const max = 5 * 21 + 20;
    const min = focused ? max : 42;
    el.style.height = `${Math.min(Math.max(el.scrollHeight, min), max)}px`;
  }, [value, focused]);

  function dictate() {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return;
    const run = new Speech();
    run.lang = navigator.language || "en-US";
    run.interimResults = true;
    run.continuous = false;
    beforeSpeech.current = value ? `${value} ` : "";
    run.onresult = (event) => {
      let said = "";
      for (let i = 0; i < event.results.length; i += 1) said += event.results[i][0].transcript;
      setValue(`${beforeSpeech.current}${said}`);
    };
    run.onend = () => setListening(false);
    run.onerror = () => setListening(false);
    recognition.current = run;
    setListening(true);
    run.start();
  }

  async function upload(picked, kind) {
    if (!picked) return;
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: picked });
      if (kind === "photo" || picked.type?.startsWith("image/")) setPhoto(file_url);
      else setFile({ url: file_url, name: picked.name });
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (busy) return;
    if (!value.trim() && !photo && !file) return;
    if (!me) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setBusy(true);
    try {
      await onSend({
        content: value.trim() || (photo ? "Photo" : file?.name || ""),
        image_url: photo,
        attachment_url: file?.url || "",
        attachment_name: file?.name || "",
      });
      setValue("");
      setPhoto("");
      setFile(null);
      setEmojiOpen(false);
      // Drop back to the single resting row.
      setFocused(false);
      areaRef.current?.blur();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="story-composer">
      {(photo || file) && (
        <div className="story-composer-attach">
          {photo && (
            <span className="story-composer-preview">
              <Image src={photo} alt="" fittingType="fill" className="h-full w-full" />
              <button
                type="button"
                onClick={() => setPhoto("")}
                className="story-composer-clear"
                aria-label="Remove photo"
              >
                <X size={12} />
              </button>
            </span>
          )}
          {file && (
            <span className="story-composer-file">
              <Paperclip size={12} />
              {file.name}
              <button type="button" onClick={() => setFile(null)} aria-label="Remove file">
                <X size={12} />
              </button>
            </span>
          )}
        </div>
      )}

      {emojiOpen && (
        <EmojiPicker onPick={(emoji) => setValue((current) => `${current}${emoji}`)} />
      )}

      <div className="story-composer-row">
        <textarea
          ref={areaRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          rows={1}
          placeholder={me ? "Add your take…" : "Sign up to join the conversation"}
          className="story-composer-input"
        />

        <div className="story-composer-tools">
          <button
            type="button"
            onClick={() => setEmojiOpen((open) => !open)}
            className={`story-composer-tool ${emojiOpen ? "is-on" : ""}`}
            aria-label="Add an emoji"
          >
            <Smile />
          </button>
          <button
            type="button"
            onClick={() => photoInput.current?.click()}
            className="story-composer-tool"
            aria-label="Add a photo"
          >
            <ImagePlus />
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="story-composer-tool"
            aria-label="Attach a file from your device"
          >
            <Paperclip />
          </button>
          {canDictate && (
            <button
              type="button"
              onClick={dictate}
              className={`story-composer-tool ${listening ? "is-live" : ""}`}
              aria-label={listening ? "Stop dictating" : "Talk instead of typing"}
            >
              {listening ? <Square /> : <Mic />}
            </button>
          )}
          <button
            type="button"
            onClick={send}
            disabled={busy}
            className="story-composer-tool is-send"
            aria-label="Post your comment"
          >
            <Send />
          </button>
        </div>
      </div>

      <input
        ref={photoInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          upload(event.target.files?.[0], "photo");
          event.target.value = "";
        }}
      />
      <input
        ref={fileInput}
        type="file"
        hidden
        onChange={(event) => {
          upload(event.target.files?.[0], "file");
          event.target.value = "";
        }}
      />
    </div>
  );
}