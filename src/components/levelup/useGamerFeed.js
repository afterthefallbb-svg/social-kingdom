import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import useGamerIdentity from "@/components/levelup/useGamerIdentity";

export default function useGamerFeed(scope) {
  const identity = useGamerIdentity();
  const client = useQueryClient();
  const me = identity.data?.me;
  const feed = useInfiniteQuery({
    queryKey: ["gamer-feed", scope, me?.id], initialPageParam: null,
    queryFn: async ({ pageParam }) => {
      const page = await base44.entities.GamerPost.filter(scope, { sort: "-created_date", limit: 15, ...(pageParam ? { cursor: pageParam } : {}) });
      if (!page.items.length) return { ...page, reactions: {}, mine: {}, comments: {} };
      const ids = page.items.map(post => post.id);
      const query = { target_type: "post", target_id: { $in: ids } };
      const [counts, mine, comments] = await Promise.all([
        base44.entities.Klout.aggregate({ query, groupBy: "target_id", sum: ["value"] }),
        me ? base44.entities.Klout.filter({ ...query, user_id: me.id }, { limit: 50 }) : { items: [] },
        base44.entities.Comment.aggregate({ query: { post_id: { $in: ids } }, groupBy: "post_id" }),
      ]);
      return { ...page, reactions: Object.fromEntries(counts.rows.map(row => [row.target_id, row.sum_value || 0])), mine: Object.fromEntries(mine.items.map(row => [row.target_id, row])), comments: Object.fromEntries(comments.rows.map(row => [row.post_id, row.count])) };
    },
    getNextPageParam: page => page.has_more ? page.next_cursor : undefined,
    enabled: !identity.isLoading,
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["gamer-feed"] });
  async function react(post, existing, reaction, value) {
    if (!me) { base44.auth.redirectToLogin(window.location.href); return; }
    if (existing?.reaction === reaction) await base44.entities.Klout.delete(existing.id);
    else if (existing) await base44.entities.Klout.update(existing.id, { reaction, value });
    else await base44.entities.Klout.create({ target_type: "post", target_id: post.id, user_id: me.id, user_name: identity.data.profile?.handle || me.full_name, reaction, value });
    await refresh();
    window.base44NativeBridge?.haptics?.selection();
  }
  return { ...feed, identity, refresh, react };
}