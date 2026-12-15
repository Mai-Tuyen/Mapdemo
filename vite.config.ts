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

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
    serveMapLibreWorkerAsJavaScript(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
