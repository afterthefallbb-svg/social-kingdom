import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

/* The conversation under one Spotlight story: who is reading, every comment
   already left on it, and a way to add one. */
export default function useStoryComments(storyId) {
  const [me, setMe] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me().then(setMe).catch(() => setMe(null));
  }, []);

  useEffect(() => {
    if (!storyId) return;
    let active = true;
    setLoading(true);
    base44.entities.Comment
      .filter({ spotlight_story_id: storyId }, { sort: "-created_date", limit: 100 })
      .then((page) => { if (active) setComments(page.items || []); })
      .catch(() => { if (active) setComments([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [storyId]);

  async function addComment(fields) {
    if (!me) return null;
    const created = await base44.entities.Comment.create({
      spotlight_story_id: storyId,
      user_id: me.id,
      user_name: me.full_name,
      user_avatar: me.avatar_url,
      ...fields,
    });
    setComments((prev) => [created, ...prev]);
    return created;
  }

  return { me, comments, loading, addComment };
}