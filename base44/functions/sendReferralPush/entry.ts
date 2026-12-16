import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * Reminds every app user that referring ten friends waives the hosting fee, so
 * their income-earning event can be created free and featured in Popular
 * Events. Admin only: a logged-in end user must never push to other people.
 */

const TITLE = 'Refer 10 friends, host for free';
const BODY =
  'Invite 10 friends to Social Kingdom and your $10 event setup fee is waived — create your income-earning event for free and it can be featured in Popular Events for people near you.';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const users = await base44.asServiceRole.entities.User.list();
    let sent = 0;
    const failed: string[] = [];

    for (const member of users) {
      try {
        await base44.asServiceRole.integrations.Core.SendPushNotification({
          user_id: member.id,
          title: TITLE,
          content: BODY,
          action_label: 'Invite friends',
          action_url: '/profile',
        });
        sent += 1;
      } catch (error) {
        failed.push(`${member.email}: ${error.message}`);
      }
    }

    return Response.json({ ok: true, recipients: users.length, sent, failed: failed.length, failures: failed.slice(0, 5) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}