const mongoose = require("mongoose");
const { Resolver } = require("dns").promises;

const DEFAULT_DB_NAME = "study-platform";
const DEFAULT_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];

const withTimeout = async (promise, ms, message) => {
  let timeoutId;

  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error(message)), ms);
      }),
    ]);
  } finally {
    clearTimeout(timeoutId);
  }
};

const getDbName = () => process.env.DB_NAME || DEFAULT_DB_NAME;

const sanitizeMongoUri = (uri) => {
  if (!uri) {
    return uri;
  }

  return uri.replace(/\/\/([^:/?#]+):([^@]+)@/, "//$1:***@");
};

const getDnsServers = () => {
  if (!process.env.DNS_SERVERS) {
    return DEFAULT_DNS_SERVERS;
  }

  return process.env.DNS_SERVERS.split(",")
    .map((server) => server.trim())
    .filter(Boolean);
};

const buildMongoUri = () => {
  if (process.env.MONGO_URI) {
    return process.env.MONGO_URI;
  }

  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  throw new Error("MONGO_URI is not defined in .env");
};

const buildStandardMongoUriFromSrv = async (mongoUri) => {
  const parsed = new URL(mongoUri);
  const resolver = new Resolver();
  const hostname = parsed.hostname;
  const dbName =
    parsed.pathname && parsed.pathname !== "/"
      ? parsed.pathname.slice(1)
      : getDbName();

  resolver.setServers(getDnsServers());

  const srvRecords = await withTimeout(
    resolver.resolveSrv(`_mongodb._tcp.${hostname}`),
    5000,
    `SRV lookup timed out for ${hostname}`
  );

  const txtRecords = await withTimeout(
    resolver.resolveTxt(hostname).catch(() => []),
    5000,
    `TXT lookup timed out for ${hostname}`
  );

  if (!srvRecords.length) {
    throw new Error(`No SRV records found for ${hostname}`);
  }

  const hosts = srvRecords
    .sort((a, b) => a.priority - b.priority || a.weight - b.weight)
    .map((record) => `${record.name}:${record.port}`)
    .join(",");

  const params = new URLSearchParams(parsed.searchParams);

  for (const recordSet of txtRecords) {
    const recordParams = new URLSearchParams(recordSet.join(""));

    for (const [key, value] of recordParams.entries()) {
      if (!params.has(key)) {
        params.set(key, value);
      }
    }
  }

  if (!params.has("tls") && !params.has("ssl")) {
    params.set("tls", "true");
  }

  const authPart =
    parsed.username || parsed.password
      ? `${parsed.username}:${parsed.password}@`
      : "";

  const query = params.toString();

  return `mongodb://${authPart}${hosts}/${dbName}${query ? `?${query}` : ""}`;
};

const connectWithUri = async (uri) => {
  await mongoose.connect(uri, {
    dbName: getDbName(),
    serverSelectionTimeoutMS: 5000,
  });
};

const connectDB = async () => {
  const configuredUri = buildMongoUri();
  const sanitizedUri = sanitizeMongoUri(configuredUri);

  try {
    await connectWithUri(configuredUri);
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);

    return {
      connected: true,
      error: null,
      uri: sanitizedUri,
    };
  } catch (error) {
    const shouldRetryWithDnsFallback =
      configuredUri.startsWith("mongodb+srv://") &&
      /(querySrv|ENOTFOUND|ETIMEOUT|ESERVFAIL|ECONNREFUSED|timed out)/i.test(
        error.message
      );

    if (shouldRetryWithDnsFallback) {
      try {
        const fallbackUri = await buildStandardMongoUriFromSrv(configuredUri);
        await connectWithUri(fallbackUri);

        console.log(`MongoDB Connected via Atlas fallback: ${mongoose.connection.host}`);

        return {
          connected: true,
          error: null,
          uri: sanitizeMongoUri(fallbackUri),
        };
      } catch (fallbackError) {
        console.error("MongoDB Atlas DNS fallback failed:", fallbackError.message);
      }
    }

    console.error("MongoDB connection failed:", error.message);
    console.error(`Connection string used: ${sanitizedUri}`);
    console.error(
      "If Atlas still fails, check Network Access in MongoDB Atlas and allow your current IP."
    );

    return {
      connected: false,
      error: error.message,
      uri: sanitizedUri,
    };
  }
};

module.exports = { connectDB };
