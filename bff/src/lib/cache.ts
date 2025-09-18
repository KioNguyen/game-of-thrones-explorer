import Redis from "ioredis";

const ttl = Number(process.env.CACHE_TTL_MS || 0);
const prefix = process.env.CACHE_PREFIX || "got:bff:";
const redisUrl = process.env.REDIS_URL;

// In-memory fallback
type Entry<T> = { value: T; expiresAt: number };
const mem = new Map<string, Entry<any>>();

let redis: Redis | null = null;
if (redisUrl) {
  redis = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    enableAutoPipelining: true,
  });
  redis.ping(function (err, result) {
    if (err) {
      console.error("Redis ping error:", err.message);
      redis = null;
    } else {
      console.log("Redis ping response:", result); // should be 'PONG'
    }
  });
  redis.on("error", (e) => console.error("Redis error:", e.message));
}

function k(key: string) {
  return `${prefix}${key}`;
}

export async function cacheGet<T>(key: string): Promise<T | undefined> {
  if (!ttl) return undefined;
  if (redis) {
    const v = await redis.get(k(key));
    return v ? (JSON.parse(v) as T) : undefined;
  }
  const e = mem.get(key);
  if (!e) return undefined;
  if (Date.now() > e.expiresAt) {
    mem.delete(key);
    return undefined;
  }
  return e.value as T;
}

export async function cacheSet<T>(key: string, value: T): Promise<void> {
  if (!ttl) return;
  if (redis) {
    await redis.set(k(key), JSON.stringify(value), "PX", ttl);
    return;
  }
  mem.set(key, { value, expiresAt: Date.now() + ttl });
}
