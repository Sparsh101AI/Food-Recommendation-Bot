export { };

declare global {
  type Env = {
    AI: any;
    ASSETS: Fetcher;
    FOOD_KV: KVNamespace;
  };
}
