// Copie le « worker » de MapLibre dans public/ : le paquet le cherche à côté de son propre fichier,
// introuvable une fois regroupé par Next. La carte (TerritoryMap) le désigne avec setWorkerUrl.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/maplibre", { recursive: true });
copyFileSync(
  "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs",
  "public/maplibre/maplibre-gl-worker.mjs",
);
