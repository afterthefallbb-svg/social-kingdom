// Read only the linked gaming app's anonymous, public game catalog and totals.
export default async function(req) {
  try {
    const api = "https://ancient-level-up-nexus.base44.app/api/apps/6b21e158141bab4241aa525a/entities/";
    const read = async (path, params = {}, body = null) => {
      const url = new URL(path, api);
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
      const response = await fetch(url, {
        method: body ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`Public gaming catalog returned ${response.status}`);
      return response.json();
    };
    const recruiting = await read("Clan/v2/list", {
      q: JSON.stringify({ is_recruiting: true }), distinct: "game_id", limit: 20,
    });
    const ids = (recruiting.items || []).filter((id) => typeof id === "string" && /^[a-f0-9]{24}$/.test(id)).slice(0, 20);
    if (!ids.length) return Response.json({ games: [] });
    const query = { id: { $in: ids } };
    const [catalog, totals] = await Promise.all([
      read("Game/v2/list", { q: JSON.stringify(query), sort: "-player_count", limit: 20, fields: "id,name,cover_url,genre" }),
      read("Post/aggregate", {}, { query: { game_id: { $in: ids } }, groupBy: "game_id", sum: ["like_count"] }),
    ]);
    const likes = new Map((totals.rows || []).map((row) => [row.game_id, row.sum_like_count]));
    const games = (catalog.items || []).map((game) => ({
      id: game.id, title: game.name, image: game.cover_url, genre: game.genre,
      likes: Number(likes.get(game.id)) || 0,
    }));
    return Response.json({ games });
  } catch (error) {
    console.error("Linked Level Up catalog:", error.message);
    return Response.json({ error: "The Level Up game list could not be loaded." }, { status: 502 });
  }
}