export type FoodPrefs = {
  cuisine?: string;
  location?: string;
  dietary?: string;
  maxPrice?: string;
};

export class FoodAgent {
  constructor(private env: Env) { }

  async recommend(prefs: FoodPrefs) {
    const { response } = await this.env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
      messages: [
        {
          role: "system",
          content:
            'Return ONLY valid JSON with this exact shape (no prose, no markdown): {"suggestions":[{"name":"...","why":"...","est_price":"$","address":"..."}],"pitch":"..."}'
        },
        {
          role: "user",
          content: `Give exactly 3 places for:
cuisine=${prefs.cuisine ?? "any"}
location=${prefs.location ?? "nearby"}
dietary=${prefs.dietary ?? "none"}
maxPrice=${prefs.maxPrice ?? "any"}`
        }
      ],
      response_format: { type: "json_object" }
    });

    console.log("RAW_AI_RESPONSE:", String(response));

    try {
      const parsed = JSON.parse(String(response));
      if (!Array.isArray(parsed?.suggestions) || parsed.suggestions.length !== 3) {
        throw new Error("bad shape");
      }
      return parsed;
    } catch {
      return {
        suggestions: [
          { name: "Chef’s Choice Bistro", why: "Crowd-pleaser", est_price: "$$", address: "Downtown" },
          { name: "Spice Lane", why: "Bold flavors", est_price: "$", address: "Main St" },
          { name: "Green Fork", why: "Top veggie picks", est_price: "$$", address: "Market Ave" }
        ],
        pitch: "Let’s try something tasty without breaking the bank."
      };
    }
  }
}
