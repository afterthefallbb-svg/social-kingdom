import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { askSK } from "@/lib/skAnswer";

/* The conversation under one Spotlight story: who is reading, every comment
   already left on it, a way to add one, a way to answer one person's comment,
   and SK's informed answer to your own. */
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

  // A reply is a comment filed under the one it answers.
  async function addReply(parentId, text) {
    if (!me) return null;
    return addComment({ parent_id: parentId, content: text });
  }

  async function askSmartAnswer(comment) {
    if (!me) return null;
    const answer = await askSK(comment.id);
    if (answer) setComments((prev) => [answer, ...prev]);
    return answer;
  }

  return { me, comments, loading, addComment, addReply, askSmartAnswer };
}