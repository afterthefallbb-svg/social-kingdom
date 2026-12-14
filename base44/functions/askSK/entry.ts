import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/* Ask SK: the member taps Ask SK under one of their own comments and SK answers
   it publicly, in the same thread, with facts gathered from the web. Only the
   author of a comment can ask for its answer, so nobody can spend the app's
   credits on somebody else's words. */

const SK_LOGO = 'https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/d60843e62_logo.jpg';
const SK_USER_ID = 'sk-smart-response';
const SK_NAME = 'SK';

const clean = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);

/* What the comment sits under: the story, the post or the video it was written
   on, so SK answers about the right thing. */
async function subject(base44, comment) {
  const svc = base44.asServiceRole.entities;
  try {
    if (comment.spotlight_story_id) {
      const story = await svc.SpotlightStory.get(comment.spotlight_story_id).catch(() => null);
      if (story) {
        return `A Spotlight story — "${clean(story.headline, 200)}". What the story reports: ${clean(story.summary, 1600)}`;
      }
    }
    if (comment.post_id) {
      const post = await svc.Post.get(comment.post_id).catch(() => null);
      if (post) return `A post in the Social Kingdom feed: "${clean(post.content, 900)}"`;
    }
    if (comment.video_id) {
      const video = await svc.Video.get(comment.video_id).catch(() => null);
      if (video) {
        const parts = [clean(video.caption, 400), clean(video.description, 600)].filter(Boolean);
        return `A video in the feed${parts.length ? `: "${parts.join(' — ')}"` : ''}`;
      }
    }
  } catch {
    /* context is a bonus, never a blocker */
  }
  return '';
}

/* The comments above this one, so SK knows what the member is replying to. */
async function earlier(base44, comment) {
  const chain = [];
  let current = comment;
  for (let i = 0; i < 3 && current?.parent_id; i += 1) {
    const parent = await base44.asServiceRole.entities.Comment.get(current.parent_id).catch(() => null);
    if (!parent) break;
    chain.unshift(parent);
    current = parent;
  }
  return chain;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const commentId = clean(body.comment_id, 80);
    if (!commentId) return Response.json({ error: 'comment_id is required' }, { status: 400 });

    const comment = await base44.entities.Comment.get(commentId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!comment) return Response.json({ error: 'Comment not found' }, { status: 404 });
    if (comment.user_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const [context, thread] = await Promise.all([subject(base44, comment), earlier(base44, comment)]);

    const answer = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are SK, the smart assistant built into Social Kingdom, a social app. A member asked you to answer their comment publicly, where everybody reading the thread will see it.

${context ? `What the comment sits under:\n${context}\n` : ''}${thread.length ? `The thread so far:\n${thread.map((c) => `- ${clean(c.user_name, 40)}: ${clean(c.content, 400)}`).join('\n')}\n` : ''}The member's comment:
"${clean(comment.content, 900)}"

Answer it as SK:
- Search the web and use the newest, most reliable reporting. Prefer named outlets, official data and primary sources.
- Answer the actual question or point in the first sentence, then give the facts that matter: names, numbers, dates, what happened, why it matters, and what is still unknown.
- 60 to 140 words, plain confident English. No headline, no bullet points, no emoji, no markdown, no "as an AI", and never mention searching.
- If the comment is an opinion or a claim rather than a question, say what the evidence actually shows and where it agrees or disagrees.
- Never invent a fact, a number or a quote. If something is not established, say so plainly.
- Speak as SK to everyone reading, not only to the member.`,
      add_context_from_internet: true,
    });

    const text = clean(answer, 1400);
    if (!text) return Response.json({ error: 'SK could not answer that one' }, { status: 502 });

    const created = await base44.asServiceRole.entities.Comment.create({
      ...(comment.spotlight_story_id ? { spotlight_story_id: comment.spotlight_story_id } : {}),
      ...(comment.post_id ? { post_id: comment.post_id } : {}),
      ...(comment.video_id ? { video_id: comment.video_id } : {}),
      parent_id: comment.id,
      user_id: SK_USER_ID,
      user_name: SK_NAME,
      user_avatar: SK_LOGO,
      content: text,
    });

    // The story's tally of people talking stays honest.
    if (comment.spotlight_story_id) {
      const total = await base44.asServiceRole.entities.Comment
        .count({ spotlight_story_id: comment.spotlight_story_id })
        .catch(() => 0);
      await base44.asServiceRole.entities.SpotlightStory
        .update(comment.spotlight_story_id, { comments: total })
        .catch(() => null);
    }

    return Response.json({ comment: created });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}