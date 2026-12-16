import React from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import { avatarFor } from "@/components/levelup/avatarPresets";
import { usersByIds } from "@/lib/users";

export default function GamerInbox({ me, onOpen }) {
  const query = useInfiniteQuery({ queryKey: ["gamer-inbox", me.id], initialPageParam: null, queryFn: async ({ pageParam }) => {
    const page = await base44.entities.Conversation.filter({ member_ids: me.id }, { sort: "-last_message_at", limit: 20, ...(pageParam ? { cursor: pageParam } : {}) });
    const ids = [...new Set(page.items.flatMap(conversation => conversation.member_ids || []).filter(id => id !== me.id))];
    const [profiles, users] = ids.length ? await Promise.all([base44.entities.GamerProfile.filter({ user_id: { $in: ids } }, { limit: 100 }), usersByIds(ids)]) : [{ items: [] }, {}];
    return { ...page, peers: { ...users, ...Object.fromEntries(profiles.items.map(profile => [profile.user_id, { ...users[profile.user_id], id: profile.user_id, full_name: profile.handle, avatar_url: profile.avatar_url }])) } };
  }, getNextPageParam: page => page.has_more ? page.next_cursor : undefined });
  if (query.error) throw query.error;
  return <div className="space-y-3">
    {query.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading conversations…</p>}
    {query.data?.pages.map((page, index) => <React.Fragment key={index}>{page.items.map(conversation => {
      const id = conversation.member_ids.find(id => id !== me.id);
      const peer = page.peers[id] || { id, full_name: "Social Kingdom member" };
      return <button key={conversation.id} onClick={() => onOpen(conversation, peer)} className="lu-panel flex w-full items-center gap-3 text-left"><Image className="h-11 w-11 shrink-0 rounded-xl" src={conversation.is_group ? conversation.avatar : peer.avatar_url} fallback={avatarFor("vampire").url} alt="" /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{conversation.is_group ? conversation.name : peer.full_name}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{conversation.last_message || "Start the conversation"}</span></span></button>;
    })}</React.Fragment>)}
    {!query.isLoading && !query.data?.pages[0]?.items.length && <p className="lu-panel text-sm text-muted-foreground">No conversations yet. Find a gamer below to start a chat.</p>}
    {query.hasNextPage && <button className="lu-button" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Load more conversations</button>}
  </div>;
}