// Rebuilds the public Cloudflare index.html from the merged Space client
// source (Studio185 shell). Audio is NOT embedded: tracks come from
// manifest.json and play from audio/asset-XX.mp3, so the hourly sync cron
// (sync_from_github.py) only rewrites manifest/audio and redeploys.
import tailwind from "bun-plugin-tailwind";
import { readFileSync, writeFileSync } from "node:fs";

const SPACE = new URL("..", import.meta.url).pathname;
const NM = `${SPACE}/node_modules`;

const apiShim = `
const GENRE = {"Boom Bap":"boom-bap","爵士":"jazz","R&B":"rnb","Spy":"spy","间谍":"spy","Trap":"trap","戏曲":"xiqu","西部":"western","西海岸":"west-coast","灵魂乐":"soul","民谣":"folk","电子":"electronic","民乐":"minle","世界采样":"world","雷鬼":"reggae","迪斯科":"disco","电影":"cinematic","蓝调":"blues","福音":"gospel","摇滚":"rock"};
const TITLES = {};
let tracks = [];
export const api = {
  listTracks: async () => {
    const m = await (await fetch("manifest.json", { cache: "no-store" })).json();
    tracks = m.items.map((x, e) => ({
      id: e + 1, title: TITLES[x.title] ?? x.title, genre: GENRE[x.genre] ?? x.genre,
      bpm: x.bpm, format: "mp3", mimeType: "audio/mpeg", assetId: x.id,
      audioUrl: x.src, playCount: 0, favorite: false, durationSec: null, sizeBytes: null,
    }));
    return { tracks: structuredClone(tracks) };
  },
  toggleFavorite: async ({ id }) => { const t = tracks.find((x) => x.id === id); if (t) t.favorite = !t.favorite; return { favorite: !!t?.favorite }; },
  recordPlay: async () => ({ ok: true }),
  syncCatalog: async () => ({ started: false, message: "公开版自动同步" }),
  addUpload: async () => ({ id: 0 }),
  updateTrack: async () => ({ ok: true }),
  deleteTrack: async () => ({ ok: true }),
};
`;

const sdkShim = `
import { QueryClient } from "@tanstack/react-query";
export const spaceQueryClient = new QueryClient();
export const SafeAreaTopScrim = () => null;
export const setFailureNoticeText = () => {};
export const fileToBase64 = async () => ({ dataBase64: "", mimeType: "" });
`;

const fieldsShim = `export const actionFields = () => ({ addUpload: {}, updateTrack: {} });`;

const entry = `
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { spaceQueryClient } from "@hatch/space-sdk/client";
import { App } from "${SPACE}/client/src/App.tsx";
import "${SPACE}/client/src/theme.css";
createRoot(document.querySelector("[data-generated-space-root]")).render(
  <StrictMode><QueryClientProvider client={spaceQueryClient}><App /></QueryClientProvider></StrictMode>
);
`;

const plugin = {
  name: "cf-shims",
  setup(build) {
    build.onResolve({ filter: /^@hatch\/space-sdk\/client$/ }, () => ({ path: "sdk", namespace: "shim" }));
    build.onResolve({ filter: /^@hatch\/space-sdk\/fields$/ }, () => ({ path: "fields", namespace: "shim" }));
    build.onResolve({ filter: /\/api$/ }, (args) =>
      args.importer.includes("/client/src/") ? { path: "api", namespace: "shim" } : undefined);
    build.onResolve({ filter: /\.mp3$/ }, () => ({ path: "mp3", namespace: "shim" }));
    build.onResolve({ filter: /^(react|react-dom|@tanstack\/react-query)(\/.*)?$/ }, (args) => ({
      path: Bun.resolveSync(args.path, `${SPACE}/client/src`),
    }));
    build.onLoad({ filter: /.*/, namespace: "shim" }, (args) => ({
      contents: args.path === "sdk" ? sdkShim : args.path === "fields" ? fieldsShim
        : args.path === "api" ? apiShim : `export default "";`,
      loader: "tsx",
    }));
    build.onLoad({ filter: /client\/src\/App\.tsx$/ }, (args) => ({
      contents: readFileSync(args.path, "utf8")
        .replace(/import \{ actionFields \}[^\n]*\n/, "")
        .replace("const FIELDS = actionFields<typeof Actions>();", "const FIELDS = { addUpload: {}, updateTrack: {} };")
        .replaceAll("syncFromGitHub", "syncCatalog"),
      loader: "tsx",
    }));
    build.onLoad({ filter: /\.webp$/ }, (args) => ({
      contents: `export default "data:image/webp;base64,${readFileSync(args.path).toString("base64")}";`,
      loader: "js",
    }));
  },
};

const result = await Bun.build({
  entrypoints: [`${import.meta.dir}/cf-entry.tsx`],
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [plugin, tailwind],
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
let js = "", css = "";
for (const out of result.outputs) {
  if (out.path.endsWith(".css")) css += await out.text();
  else js += await out.text();
}
const hide = `<script>
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
const hide=()=>{document.querySelectorAll('a[download],button[aria-label="上传beat"],button[aria-label="曲库设置"],button[aria-label^="更多操作"],section[aria-label="上传beat"]').forEach(el=>el.remove());
document.querySelectorAll('audio').forEach(a=>{a.setAttribute('controlsList','nodownload noplaybackrate');a.disableRemotePlayback=true;});};
new MutationObserver(hide).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('DOMContentLoaded',hide);
</script>`;
const html = `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>beat 采样库 · Studio 185</title><style>${css}</style><body><div data-generated-space-root=""></div><script>${js.replaceAll("</script", "<\\/script")}</script>${hide}</body></html>`;
writeFileSync(`${import.meta.dir}/index.html`, html);
console.log(`index.html ${(html.length / 1e6).toFixed(2)}MB css ${(css.length / 1024).toFixed(0)}KB js ${(js.length / 1e6).toFixed(2)}MB`);
