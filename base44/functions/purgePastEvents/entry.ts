import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * Clears out every gathering whose date has passed, so the map only ever shows
 * what is still ahead. The daily refresh workflow calls this; only an admin may.
 */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const cutoff = new Date().toISOString();
    const result = await base44.asServiceRole.entities.Event.deleteMany({ start_time: { $lt: cutoff } });
    return Response.json({ ok: true, cutoff, deleted: result?.deleted ?? 0 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}