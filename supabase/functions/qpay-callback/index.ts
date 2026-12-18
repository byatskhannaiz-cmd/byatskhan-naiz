import { serveCallback } from "../_shared/server.mjs";

Deno.serve((req) => serveCallback(req));
