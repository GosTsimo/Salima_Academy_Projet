import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" : chemins relatifs, le site fonctionne à la racine d'un domaine
// (Vercel, Netlify…) comme dans un sous-dossier (GitHub Pages « projet »,
// ex. https://utilisateur.github.io/salima-academy/). Les MP3 de
// public/audio/ sont résolus par rapport à cette base (voir
// src/audio-files.ts).
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
