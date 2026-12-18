import { serveCheck } from "../_shared/server.mjs";

Deno.serve((req) => serveCheck(req));
