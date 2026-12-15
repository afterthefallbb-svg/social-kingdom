import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/* Releases the lines a community profile wrote, once their own delay is up, so
   a reply lands minutes after the message instead of the same second. Called by
   the Profile Replies sweep. */

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const svc = base44.asServiceRole;
    const now = new Date().toISOString();
    const due = await svc.entities.PersonaReply
      .filter({ due_at: { $lte: now } }, { sort: 'due_at', limit: 40 })
      .catch(() => ({ items: [] }));
    const pending = due.items || [];

    let sent = 0;
    for (const reply of pending) {
      // Nobody ever gets more than three lines from the same profile.
      const already = await svc.entities.Message
        .count({ conversation_id: reply.conversation_id, sender_id: reply.persona_id })
        .catch(() => 3);

      if (already < 3) {
        await svc.entities.Message.create({
          conversation_id: reply.conversation_id,
          sender_id: reply.persona_id,
          sender_name: reply.persona_name,
          sender_avatar: reply.persona_avatar || '',
          content: reply.content,
          member_ids: reply.member_ids || [],
        }).catch(() => null);
        await svc.entities.Conversation.update(reply.conversation_id, {
          last_message: reply.content,
          last_message_at: new Date().toISOString(),
          last_sender_id: reply.persona_id,
        }).catch(() => {});
        sent += 1;
      }

      await svc.entities.PersonaReply.delete(reply.id).catch(() => null);
    }

    return Response.json({ ok: true, checked: pending.length, sent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}