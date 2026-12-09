import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * A guest paying by Cash App needs the host's tag and nothing else — never the
 * account or routing number that sits beside it on the payout record.
 */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const eventId = String(body.event_id || "");
    if (!eventId) return Response.json({ error: "event_id is required" }, { status: 400 });

    const event = await base44.asServiceRole.entities.Event
      .get(eventId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!event || !event.ticketed || !event.created_by_id) return Response.json({ cash_tag: "" });

    const page = await base44.asServiceRole.entities.HostAccount
      .filter({ user_id: event.created_by_id }, { limit: 1 });
    const account = page.items?.[0];
    const tag = account?.payout_method === "cashapp" ? account.cash_tag || "" : "";
    return Response.json({ cash_tag: tag });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}