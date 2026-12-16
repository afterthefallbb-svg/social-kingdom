import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getOrCreateDirectConversation } from "@/lib/messaging";
import useGamerIdentity from "@/components/levelup/useGamerIdentity";
import GamerInbox from "@/components/levelup/GamerInbox";
import GamerDirectory from "@/components/levelup/GamerDirectory";
import ChatView from "@/components/messages/ChatView";

export default function GamerMessages() {
  const identity = useGamerIdentity();
  const [params, setParams] = useSearchParams();
  const [active, setActive] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const me = identity.data?.me;
  async function choose(profile) {
    setBusy(true); setError("");
    try {
      const { usersByIds } = await import("@/lib/users");
      const users = await usersByIds([profile.user_id]);
      const peer = { ...users[profile.user_id], id: profile.user_id, full_name: profile.handle, avatar_url: profile.avatar_url };
      const conversation = await getOrCreateDirectConversation(me, peer);
      setActive({ conversation, peer });
    } catch (failure) { setError(failure.message || "Could not open this conversation."); } finally { setBusy(false); }
  }
  useEffect(() => {
    const id = params.get("chat");
    if (!me || !id || id === me.id) return;
    base44.entities.GamerProfile.filter({ user_id: id }, { limit: 1 }).then(async page => {
      if (page.items[0]) return choose(page.items[0]);
      const { usersByIds } = await import("@/lib/users");
      const users = await usersByIds([id]);
      if (users[id]) return choose({ user_id: id, handle: users[id].full_name, avatar_url: users[id].avatar_url });
      setError("That member is not available for chat.");
    });
    setParams({}, { replace: true });
  }, [me?.id, params.get("chat")]);
  if (identity.error) throw identity.error;
  if (identity.isLoading || !me) return <p className="lu-container" role="status">Loading messages…</p>;
  const gamerMe = { ...me, full_name: identity.data.profile?.handle || me.full_name, avatar_url: identity.data.profile?.avatar_url || me.avatar_url };
  if (active) return <div className="lu-embedded-chat"><ChatView me={gamerMe} conversation={active.conversation} peer={active.peer} onBack={() => setActive(null)} /></div>;
  return <div className="lu-container"><div className="mb-6"><p className="lu-eyebrow">Squad comms</p><h1 className="text-3xl font-bold tracking-tight">Messages</h1><p className="mt-2 text-sm text-muted-foreground">Chat with other gamers without leaving Social Kingdom.</p></div>{error && <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>}<GamerInbox me={me} onOpen={(conversation, peer) => setActive({ conversation, peer })} /><GamerDirectory me={me} onChoose={choose} busy={busy} /></div>;
}