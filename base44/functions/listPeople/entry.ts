import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/* Everyone's public directory. The User entity can only be listed by admins,
   so a signed-in member asks here and gets back the public profiles of every
   other member — safe fields only, never private profiles. */

const SAFE_FIELDS = [
  'id', 'full_name', 'display_name', 'avatar_url', 'location', 'latitude', 'longitude',
  'job', 'company', 'bio', 'profile_type', 'status_emoji', 'last_seen',
  'show_online', 'created_date',
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const all = await base44.asServiceRole.entities.User.list();
    const people = (Array.isArray(all) ? all : [])
      .filter((u) => u?.id && u.public_profile !== false)
      .map((u) => {
        const safe = {};
        for (const key of SAFE_FIELDS) {
          if (u[key] !== undefined && u[key] !== null) safe[key] = u[key];
        }
        return safe;
      });

    return Response.json({ people });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}