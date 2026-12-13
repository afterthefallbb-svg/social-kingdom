import React, { useRef, useState } from "react";
import { Camera, Pencil, MessageCircle } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import PhotoEditor from "@/components/compose/PhotoEditor";
import AvatarCropDialog from "@/components/profile/AvatarCropDialog";
import KloutButton from "@/components/klout/KloutButton";
import FriendMessageActions from "@/components/profile/FriendMessageActions";
import VerifiedBadge from "@/components/VerifiedBadge";
import { presenceBadge } from "@/lib/presence";
import { checkProfilePhoto } from "@/lib/faceCheck";
import { SK_LOGO } from "@/lib/brand";

const FB = "#1877f2";

export default function ProfileHeader({ user, isMe, onUserUpdated, onEdit, onMessages }) {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(null); // 'avatar' | 'cover' | 'background' | null
  const [cropFile, setCropFile] = useState(null);
  const avatarInputRef = useRef(null);

  const name = user?.display_name || user?.full_name || user?.friend_name || "Member";
  const city = user?.location || user?.friend_city || "";
  const aboutPath = isMe ? "/profile/about" : `/profile/${user?.id}/about`;

  function pickAvatarFile(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) setCropFile(f);
  }

  async function handleUploaded(url, source) {
    const fieldMap = { avatar: "avatar_url", cover: "cover_url", background: "background_photo" };
    const labelMap = { avatar: "Profile", cover: "Cover", background: "Background" };
    const which = source || uploading;
    setUploading(null);
    if (which === "avatar" && user?.selfie_verified) {
      const check = await checkProfilePhoto(url);
      if (!check.ok) {
        toast({
          title: "That photo isn't you",
          description: "Your profile photo has to show your face and match your verified selfie.",
        });
        return;
      }
    }
    try {
      const updated = await base44.auth.updateMe({ [fieldMap[which]]: url });
      onUserUpdated?.(updated);
      toast({ title: `${labelMap[which]} photo updated` });
    } catch (e) {
      toast({ title: "Could not save", description: String(e.message || e) });
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden" data-tour="profile-header">
      {/* Cover — tap to upload */}
      <button
        onClick={() => isMe && setUploading("cover")}
        className="relative w-full h-36 block"
        style={{ background: "linear-gradient(135deg,#1877f2,#42a5f5)" }}
        aria-label="Upload cover photo"
      >
        {user?.cover_url && (
          <Image src={user.cover_url} fittingType="fill" className="absolute inset-0 w-full h-full" />
        )}
        {isMe && (
          <span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow">
            <Camera size={15} color={FB} />
          </span>
        )}
      </button>

      {/* Avatar + bio link */}
      <div className="px-4 -mt-12 flex items-end gap-4">
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={pickAvatarFile}
        />
        <button
          onClick={() => isMe && avatarInputRef.current?.click()}
          className="sk-avatar-lift relative w-24 h-24 rounded-full bg-white p-1 shrink-0"
          aria-label="Upload profile photo"
          data-tour="avatar-upload"
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-blue-100 flex items-center justify-center">
            <Image src={user?.avatar_url || SK_LOGO} fittingType="fill" className="w-full h-full" />
          </div>
          {isMe && (
            <span className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-white flex items-center justify-center shadow">
              <Camera size={14} color={FB} />
            </span>
          )}
        </button>

        {(() => {
          const badge = presenceBadge(user);
          return badge ? (
            <span className={`pb-4 text-3xl leading-none ${badge.online ? "" : "opacity-40 grayscale"}`}>{badge.emoji}</span>
          ) : null;
        })()}

        <div className="pb-3 flex-1 flex justify-end">
          <button
            onClick={() => navigate(aboutPath)}
            className="sk-lift-sm inline-flex items-center rounded-full px-6 py-2 text-sm font-bold tracking-wide transition-transform active:translate-y-px"
            style={{
              background: "linear-gradient(180deg, #f7faff, #dde9ff)",
              color: "#1e3aa8",
              border: "1px solid #c7d3f7",
            }}
          >
            Bio
          </button>
        </div>
      </div>

      {/* A new profile shows the crown logo until a real photo is added, so the
          nudge to upload one sits right under it. */}
      {isMe && !user?.avatar_url && (
        <div className="px-4 pt-3">
          <button
            onClick={() => avatarInputRef.current?.click()}
            data-tour="upload-photo"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold"
            style={{ background: "#eef2ff", color: "#1e3aa8", border: "1px solid #c7d3f7" }}
          >
            <Camera size={16} /> Add your profile photo — tap here
          </button>
        </div>
      )}

      {/* Name + city/state */}
      <div className="px-4 pt-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="sk-name-lift text-xl font-bold text-gray-900">{name}</h2>
          {user?.profile_type === "artist" && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: "#7c3aed" }}>
              🎨 Artist
            </span>
          )}
          {user?.profile_type === "content_creator" && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: "#db2777" }}>
              🎬 Content Creator
            </span>
          )}
        </div>
        {city && <p className="text-sm text-gray-500">{city}</p>}
        <div className="mt-1">
          <VerifiedBadge user={user} name={name} />
        </div>
      </div>

      {/* Klout (like + crown) — centered under the avatar with a clean gap */}
      {user?.id && (
        <div className="px-4 pt-3">
          <div className="w-24 flex justify-center">
            <KloutButton target_type="profile" target_id={user.id} page={{ page_type: "profile", page_id: user.id }} />
          </div>
        </div>
      )}

      {/* Add Friend / Message toggles (other profiles only) */}
      {!isMe && user?.id && (
        <div className="px-4 pt-3">
          <FriendMessageActions
            targetId={user.id}
            friendName={name}
            friendAvatar={user?.avatar_url}
          />
        </div>
      )}

      {/* Slim actions (current user only) */}
      {isMe && (
        <div className="px-4 py-3 flex gap-2">
          <button
            onClick={onEdit}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-white"
            style={{ background: FB }}
          >
            <Pencil size={15} /> Edit Profile
          </button>
          <button
            onClick={onMessages}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold border"
            style={{ borderColor: FB, color: FB }}
          >
            <MessageCircle size={15} /> Messages
          </button>
          <button
            onClick={() => setUploading("background")}
            className="w-9 h-9 shrink-0 rounded-lg border flex items-center justify-center"
            style={{ borderColor: FB, color: FB }}
            aria-label="Upload background photo"
          >
            <Camera size={16} />
          </button>
        </div>
      )}

      {cropFile && (
        <AvatarCropDialog
          file={cropFile}
          onCropped={(url) => {
            setCropFile(null);
            handleUploaded(url, "avatar");
          }}
          onClose={() => setCropFile(null)}
        />
      )}

      {uploading && (
        <PhotoEditor
          label={uploading === "cover" ? "Cover Photo" : "Background Photo"}
          aspect="16 / 9"
          onUploaded={(url) => handleUploaded(url)}
          onClose={() => setUploading(null)}
        />
      )}
    </div>
  );
}