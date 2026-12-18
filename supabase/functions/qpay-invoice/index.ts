import { serveInvoice } from "../_shared/server.mjs";

Deno.serve((req) => serveInvoice(req));
