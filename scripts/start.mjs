const port = process.env.PORT?.trim();
const parsedPort = Number(port);

if (!port || !Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
  throw new Error("PORT must be set to a valid port before starting the production server.");
}

process.env.HOST = "0.0.0.0";
process.env.NITRO_HOST = "0.0.0.0";
process.env.NITRO_PORT = port;

await import("../.output/server/index.mjs");
