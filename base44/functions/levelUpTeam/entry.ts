import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(e => e.status === 401 ? null : Promise.reject(e));
    if (!user) return Response.json({ error: 'Sign in to manage teams.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const { action, teamId, memberId } = body;
    if (action === 'create') {
      const form = body.team || {};
      const name = String(form.name || '').trim();
      const tag = String(form.tag || '').trim().toUpperCase();
      if (name.length < 2 || name.length > 60 || !/^[A-Z0-9]{2,6}$/.test(tag) || !['open', 'apply', 'invite'].includes(form.join_policy) || !Number.isInteger(form.member_limit) || form.member_limit < 2 || form.member_limit > 100 || typeof form.game_id !== 'string') return Response.json({ error: 'Check the team name, tag, game, join policy and roster size.' }, { status: 400 });
      const game = await base44.entities.GameHub.get(form.game_id).catch(e => e.status === 404 ? null : Promise.reject(e));
      if (!game) return Response.json({ error: 'Choose a game hub.' }, { status: 400 });
      const profiles = await base44.entities.GamerProfile.filter({ user_id: user.id }, { limit: 1 });
      const profile = profiles.items[0];
      const team = await base44.entities.Team.create({ name, tag, owner_id: user.id, game_name: game.name, genre: game.genre, platform: String(form.platform || game.platform || '').slice(0,100), region: String(form.region || '').slice(0,80), motto: String(form.motto || '').slice(0,160), description: String(form.description || '').slice(0,2000), looking_for: String(form.looking_for || 'All roles').slice(0,160), banner_url: game.cover_url, avatar_url: profile?.avatar_url || game.cover_url, join_policy: form.join_policy, member_limit: form.member_limit, member_count: 1, is_recruiting: form.join_policy !== 'invite', roster: [], wins: 0, losses: 0, level: 1 });
      await base44.asServiceRole.entities.TeamMember.create({ team_id: team.id, team_name: team.name, user_id: user.id, user_name: profile?.handle || user.full_name || 'Captain', user_avatar: profile?.avatar_url || user.avatar_url || game.cover_url, role: 'Captain', status: 'accepted' });
      return Response.json({ team });
    }
    if (!['join', 'review', 'leave'].includes(action) || typeof teamId !== 'string' || teamId.length > 100) return Response.json({ error: 'Invalid team action.' }, { status: 400 });
    const team = await base44.entities.Team.get(teamId).catch(e => e.status === 404 ? null : Promise.reject(e));
    if (!team) return Response.json({ error: 'Team not found.' }, { status: 404 });
    const db = base44.asServiceRole.entities;
    const syncCount = async () => {
      const accepted = await db.TeamMember.count({ team_id: team.id, status: 'accepted' });
      await db.Team.update(team.id, { member_count: (team.roster?.length || 0) + accepted });
    };
    const captain = team.owner_id === user.id || team.created_by_id === user.id || user.role === 'admin';
    const mine = await db.TeamMember.filter({ team_id: team.id, user_id: user.id }, { limit: 1 });
    if (action === 'leave') {
      if (team.owner_id === user.id || team.created_by_id === user.id) return Response.json({ error: 'The captain cannot leave their own team.' }, { status: 400 });
      if (mine.items[0]) await db.TeamMember.delete(mine.items[0].id);
      await syncCount();
      return Response.json({ success: true });
    }
    let member;
    if (action === 'review') {
      if (!captain) return Response.json({ error: 'Only the captain can review applications.' }, { status: 403 });
      if (typeof memberId !== 'string' || !['accept', 'decline'].includes(body.decision)) return Response.json({ error: 'Choose an application and decision.' }, { status: 400 });
      member = await db.TeamMember.get(memberId).catch(e => e.status === 404 ? null : Promise.reject(e));
      if (!member || member.team_id !== team.id) return Response.json({ error: 'Application not found.' }, { status: 404 });
      if (body.decision === 'decline') { await db.TeamMember.delete(member.id); return Response.json({ success: true }); }
      if (member.status === 'accepted') return Response.json({ member });
    } else {
      if (mine.items[0]) return Response.json({ member: mine.items[0] });
      if (!team.is_recruiting || team.join_policy === 'invite') return Response.json({ error: 'This team is not accepting applications.' }, { status: 400 });
    }
    const count = await db.TeamMember.count({ team_id: team.id, status: 'accepted' });
    if ((team.roster?.length || 0) + count >= (team.member_limit || 6)) return Response.json({ error: 'This roster is full.' }, { status: 409 });
    if (member) {
      const accepted = await db.TeamMember.update(member.id, { status: 'accepted' });
      await syncCount();
      return Response.json({ member: accepted });
    }
    const profiles = await base44.entities.GamerProfile.filter({ user_id: user.id }, { limit: 1 });
    const profile = profiles.items[0];
    member = await db.TeamMember.create({ team_id: team.id, team_name: team.name, user_id: user.id, user_name: profile?.handle || user.full_name || 'Player', user_avatar: profile?.avatar_url || user.avatar_url || '', role: 'Flex', status: team.join_policy === 'open' ? 'accepted' : 'pending' });
    await syncCount();
    return Response.json({ member });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}