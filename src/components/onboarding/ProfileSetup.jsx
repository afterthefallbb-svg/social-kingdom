import React, { useRef, useState } from "react";
import { Camera, ImagePlus, PartyPopper } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import { toast } from "@/components/ui/use-toast";

const FB = "#2b4edb";

/* The one step right after signing up: your name, your photo, and the age
   question — then the thank-you that closes the tour. */
export default function ProfileSetup({ me, onDone }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(me?.display_name || me?.full_name || "");
  const [avatar, setAvatar] = useState(me?.avatar_url || "");
  const [ageOk, setAgeOk] = useState(me?.age_16_plus ? true : null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const lib = useRef(null);
  const cam = useRef(null);

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setAvatar(file_url);
    } catch (err) {
      toast({ title: "Could not upload that photo", description: String(err.message || err) });
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!name.trim()) {
      toast({ title: "Add your name" });
      return;
    }
    if (ageOk !== true) {
      toast({ title: "You must be 16 or older to use Social Kingdom" });
      return;
    }
    setSaving(true);
    try {
      await base44.auth.updateMe({
        display_name: name.trim(),
        avatar_url: avatar || "",
        age_16_plus: true,
        profile_setup_done: true,
      });
      if (avatar && avatar !== (me?.avatar_url || "") && me?.id) {
        await base44.entities.ProfilePhoto
          .create({ user_id: me.id, url: avatar, album: "profile" })
          .catch(() => {});
      }
      if (me?.id) localStorage.setItem(`profile_setup_${me.id}`, "1");
      setStep(1);
    } catch (e) {
      toast({ title: "Could not save", description: String(e.message || e) });
    } finally {
      setSaving(false);
    }
  }

  if (step === 1) {
    return (
      <div className="fixed inset-0 z-[2147483200] bg-black/60 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden" style={{ maxHeight: "88vh" }}>
          <div className="px-6 pt-7 pb-2 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-white" style={{ background: FB }}>
              <PartyPopper size={26} />
            </span>
            <h2 className="mt-3 text-2xl font-black uppercase tracking-tight leading-tight text-gray-900">
              That's the last step
            </h2>
          </div>
          <div className="px-6 pb-4 overflow-y-auto space-y-3 text-[15px] font-semibold leading-relaxed text-gray-800">
            <p>Host Parties &amp; Events.</p>
            <p>Please ask your friends to join the app to improve your experience, and engage!</p>
            <p style={{ color: FB }}>Our goal is to change your Life. We encourage feedback!</p>
            <p>Thank you so very much and have a wonderful day!</p>
          </div>
          <div className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
            <button
              type="button"
              onClick={onDone}
              className="w-full rounded-xl py-3.5 text-base font-bold text-white shadow-md"
              style={{ background: FB }}
            >
              Start exploring
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[2147483200] bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden" style={{ maxHeight: "88vh" }}>
        <div className="px-6 pt-7 pb-2 text-center">
          <h2 className="text-2xl font-black uppercase tracking-tight leading-tight text-gray-900">
            Set up your profile
          </h2>
          <p className="mt-2 text-sm font-semibold text-gray-600">
            Add your photo and your name so people know who they're meeting.
          </p>
        </div>

        <div className="px-5 pb-4 overflow-y-auto space-y-4">
          <div className="flex flex-col items-center gap-2">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-blue-50 border border-gray-200 flex items-center justify-center text-2xl font-bold" style={{ color: FB }}>
              {avatar ? (
                <Image src={avatar} fittingType="fill" className="w-full h-full" />
              ) : (
                (name || "?").charAt(0).toUpperCase()
              )}
            </div>
            <input ref={lib} type="file" accept="image/*" className="hidden" onChange={pick} />
            <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => cam.current?.click()}
                disabled={busy}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                style={{ background: FB }}
              >
                <Camera size={14} /> Take photo
              </button>
              <button
                type="button"
                onClick={() => lib.current?.click()}
                disabled={busy}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold bg-gray-100 text-gray-700 disabled:opacity-50"
              >
                <ImagePlus size={14} /> Upload
              </button>
            </div>
            {busy && <p className="text-xs font-semibold text-gray-500">Uploading…</p>}
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700" htmlFor="setup-name">Your name</label>
            <input
              id="setup-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="First and last name"
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#2b4edb]"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-700">Are you 16 years of age or older?</p>
            <div className="mt-1.5 flex gap-2">
              {[
                { id: true, label: "Yes" },
                { id: false, label: "No" },
              ].map((o) => (
                <button
                  key={String(o.id)}
                  type="button"
                  onClick={() => setAgeOk(o.id)}
                  className="flex-1 rounded-xl py-2.5 text-sm font-bold border-2"
                  style={ageOk === o.id
                    ? { background: FB, color: "#fff", borderColor: FB }
                    : { borderColor: "#e5e7eb", color: "#374151" }}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {ageOk === false && (
              <p className="mt-2 text-xs font-semibold text-red-600">
                Social Kingdom is for people 16 and older.
              </p>
            )}
          </div>
        </div>

        <div className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
          <button
            type="button"
            onClick={save}
            disabled={saving || busy}
            className="w-full rounded-xl py-3.5 text-base font-bold text-white shadow-md disabled:opacity-50"
            style={{ background: FB }}
          >
            {saving ? "Saving…" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}