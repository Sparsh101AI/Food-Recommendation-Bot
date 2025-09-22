import { FoodAgent } from "./agents/food-agent";

async function recommend(env: Env, req: Request) {
  const body = await req.json().catch(() => ({}));
  const agent = new FoodAgent(env);
  const data = await agent.recommend(body);

  const clientId = req.headers.get("cf-connecting-ip") ?? crypto.randomUUID();
  await env.FOOD_KV.put(
    `last:${clientId}`,
    JSON.stringify({ prefs: body, results: data, ts: Date.now() }),
    { expirationTtl: 60 * 60 * 24 }
  );

  return Response.json(data);
}

export default {
  async fetch(req: Request, env: Env) {
    const url = new URL(req.url);

    if (url.pathname === "/api/recommend" && req.method === "POST") {
      return recommend(env, req);
    }

    if (url.pathname === "/api/last" && req.method === "GET") {
      const clientId = req.headers.get("cf-connecting-ip") ?? "anon";
      const mem = await env.FOOD_KV.get(`last:${clientId}`, "json");
      return Response.json(mem ?? {});
    }

    return (env as any).ASSETS.fetch(req);
  }
};
