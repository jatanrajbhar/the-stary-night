import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/** Serves api/contact.ts during `npm run dev`, the way Vercel does in production. */
function contactApi(env: Record<string, string>): Plugin {
  return {
    name: "contact-api",
    apply: "serve",
    configureServer(server) {
      for (const key of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"]) {
        if (env[key]) process.env[key] = env[key];
      }
      server.middlewares.use("/api/contact", async (req, res) => {
        try {
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.end();
            return;
          }
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const { POST } = await server.ssrLoadModule("/api/contact.ts");
          const response: Response = await POST(
            new Request("http://localhost/api/contact", {
              method: "POST",
              headers: { "content-type": req.headers["content-type"] ?? "" },
              body: Buffer.concat(chunks),
            }),
          );
          res.statusCode = response.status;
          res.setHeader("content-type", "application/json");
          res.end(await response.text());
        } catch (error) {
          server.config.logger.error(String(error));
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    contactApi(loadEnv(mode, process.cwd(), "TELEGRAM_")),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
