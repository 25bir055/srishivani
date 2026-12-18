import app from './app.js';

import { env } from './config/env.js';
import { connectDb, disconnect } from './config/db.js';

await connectDb();
const server = app.listen(env.PORT, () => console.log(`API listening on http://localhost:${env.PORT}`));

// Finish in-flight requests, then close the database, so deploys do not cut off orders mid-way.
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close(async () => { await disconnect(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
};
['SIGTERM', 'SIGINT'].forEach((s) => process.on(s, () => shutdown(s)));
