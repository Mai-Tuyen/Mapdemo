import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// nginx 1.27 serves .js as JavaScript and .mjs as application/octet-stream.
// MapLibre rejects the worker unless the response is a JavaScript MIME type.
function serveMapLibreWorkerAsJavaScript(): Plugin {
  return {
    name: "maplibre-worker-javascript",
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (
          file.type === "asset" &&
          file.fileName.includes("maplibre-gl-worker") &&
          file.fileName.endsWith(".mjs")
        ) {
          file.fileName = file.fileName.replace(/\.mjs$/, ".js");
        }
        if (file.type === "chunk") {
          file.code = file.code.replaceAll(
            /(maplibre-gl-worker-[A-Za-z0-9_-]+)\.mjs/g,
            "$1.js",
          );
        }
      }
    },
  };
}

const CESIUM_BASE_PATH = "/cesiumStatic";

function decodeRequestPath(requestUrl: string) {
  try {
    return decodeURIComponent(requestUrl);
  } catch {
    return undefined;
  }
}

const cesiumContentType: Record<string, string> = {
  ".css": "text/css",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".xml": "application/xml",
};

// Workers, textures and widget assets are fetched at runtime from CESIUM_BASE_URL.
function serveCesiumAssets(): Plugin {
  const sourceRoot = path.resolve(__dirname, "node_modules/cesium/Build/Cesium");
  const folders = ["Assets", "ThirdParty", "Widgets", "Workers"];
  let outDir = path.resolve(__dirname, "dist");
  let building = false;

  return {
    name: "cesium-assets",
    config() {
      return {
        define: {
          CESIUM_BASE_URL: JSON.stringify(CESIUM_BASE_PATH),
        },
      };
    },
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      building = config.command === "build";
    },
    configureServer(server) {
      server.middlewares.use(CESIUM_BASE_PATH, (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const requestUrl = req.url?.split("?")[0] ?? "/";
        const relative = decodeRequestPath(requestUrl);
        if (relative === undefined) {
          next();
          return;
        }
        const filePath = path.resolve(sourceRoot, relative.replace(/^\/+/, ""));
        const rootWithSep = sourceRoot.endsWith(path.sep) ? sourceRoot : `${sourceRoot}${path.sep}`;
        if (filePath !== sourceRoot && !filePath.startsWith(rootWithSep)) {
          next();
          return;
        }
        if (!existsSync(filePath) || !statSync(filePath).isFile()) {
          next();
          return;
        }
        res.setHeader("Content-Type", cesiumContentType[path.extname(filePath)] ?? "application/octet-stream");
        createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      if (!building) return;
      for (const folder of folders) {
        cpSync(path.join(sourceRoot, folder), path.join(outDir, "cesiumStatic", folder), {
          recursive: true,
        });
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
    serveMapLibreWorkerAsJavaScript(),
    serveCesiumAssets(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
