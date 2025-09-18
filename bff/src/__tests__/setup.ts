// Global test setup
process.env.NODE_ENV = "test";
process.env.CACHE_TTL_MS = "0"; // Disable caching in tests
process.env.REDIS_URL = ""; // Use in-memory cache for tests
