/**
 * Serves the API routes during `vite` and `vite preview`.
 * Forces a non-production environment so local clicks cannot place a paid call,
 * send a live email, or open a Stripe session.
 */
import callHandler from "../api/call.js";
import chatHandler from "../api/chat.js";
import adcopyHandler from "../api/adcopy.js";
import leadHandler from "../api/lead.js";
import checkoutHandler from "../api/checkout.js";
import statusHandler from "../api/ai-status.js";

const routes = {
  "/api/call": callHandler,
  "/api/chat": chatHandler,
  "/api/adcopy": adcopyHandler,
  "/api/lead": leadHandler,
  "/api/checkout": checkoutHandler,
  "/api/ai-status": statusHandler,
};

function lockSpend() {
  process.env.VERCEL_ENV = "development";
  process.env.LIVE_AI_ENABLED = "false";
  process.env.AI_KILL_SWITCH = "false";
  process.env.STRIPE_SECRET_KEY = "";
  process.env.RESEND_API_KEY = "";
  process.env.OPENAI_API_KEY = "";
  process.env.VAPI_API_KEY = "";
}

function attach(server) {
  server.middlewares.use(async (req, res, next) => {
    const path = (req.url || "").split("?")[0];
    const handler = routes[path];
    if (!handler) return next();

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString("utf8");
    let body = {};
    if (raw) {
      try {
        body = JSON.parse(raw);
      } catch {
        body = {};
      }
    }

    lockSpend();
    const vercelRes = {
      status(code) {
        res.statusCode = code;
        return this;
      },
      json(payload) {
        if (!res.headersSent) res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(payload));
      },
    };

    try {
      await handler({ method: req.method, headers: req.headers, body, socket: req.socket }, vercelRes);
      if (!res.writableEnded) res.end();
    } catch (err) {
      console.error("[vite-api]", err?.message || err);
      if (!res.writableEnded) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: "Local API failed" }));
      }
    }
  });
}

export default function viteApiPlugin() {
  return {
    name: "local-preview-api",
    configureServer: attach,
    configurePreviewServer: attach,
  };
}
