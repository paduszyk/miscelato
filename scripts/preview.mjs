import { readFile, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** @file Local HTTP preview server for the public catalogue files. */

const root = fileURLToPath(new URL("../public/", import.meta.url));
const base = "/miscelato/";
const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

/**
 * Create an HTTP server that serves the public catalogue under `/miscelato/`.
 * Callers choose the listen address and port and close the server when finished.
 *
 * @returns {import("node:http").Server} Preview server ready to listen.
 */
export function createPreview() {
  // Requests can only select files from the public tree enumerated at startup.
  const files = new Map();
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !types.has(extname(entry.name))) continue;
    const path = join(entry.parentPath, entry.name);
    const parts = relative(root, path).split(sep);
    if (parts.some(part => part.startsWith("."))) continue;
    files.set(base + parts.join("/"), path);
  }

  return createServer((request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const [url] = request.url.split("?");
    if (url === "/" || url === "/miscelato") {
      response.writeHead(302, { Location: base }).end();
      return;
    }
    const path = files.get(url === base ? base + "index.html" : url);
    if (!path) {
      response.writeHead(404).end();
      return;
    }
    readFile(path, (error, data) => {
      if (error) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, { "Content-Type": types.get(extname(path)) }).end(data);
    });
  });
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 8000);
  const server = createPreview();
  server.on("error", error => {
    console.error(
      error.code === "EADDRINUSE"
        ? `Port ${port} is busy. Stop the other server or choose another PORT.`
        : error.message,
    );
    process.exitCode = 1;
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`Miscelato  http://127.0.0.1:${server.address().port}${base}`);
    console.log("Press Ctrl+C to stop the preview.");
  });
}
