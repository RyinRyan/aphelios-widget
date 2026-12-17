import { build } from "vite";
import { mkdirSync, copyFileSync } from "node:fs";

for (const name of ["products", "todo", "risk", "matrix", "desktops"]) {
  const outDir = "dist/" + name;
  await build({
    build: {
      outDir,
      lib: {
        entry: name + "/index.js",
        formats: ["es"],
        fileName: () => "index.esm.js",
      },
      rollupOptions: {
        external: ["vue"],
        plugins: [
          {
            name: "inline-widget-style",
            enforce: "post",
            generateBundle: {
              order: "post",
              handler(_, bundle) {
                const entry = Object.values(bundle).find(
                  (file) => file.isEntry,
                );
                for (const [key, file] of Object.entries(bundle)) {
                  if (!key.endsWith(".css")) continue;
                  entry.code +=
                    '\nif(typeof document!=="undefined"){const style=document.createElement("style");style.textContent=' +
                    JSON.stringify(file.source) +
                    ";document.head.append(style)}";
                  delete bundle[key];
                }
              },
            },
          },
        ],
      },
    },
  });
  mkdirSync(outDir + "/assets", { recursive: true });
  copyFileSync("icon.svg", outDir + "/assets/icon.svg");
  copyFileSync(name + "/manifest.json", outDir + "/manifest.json");
}
