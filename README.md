# Beat Player · Studio 185

Beat 采样库播放器：金属模块化合成器壳子，曲库列表、流派筛选、BPM 显示、播放控制。

在线版：https://beat-player.pages.dev/

## 结构
- `cloudflare/index.html` — 公开版单文件构建（运行时 fetch `manifest.json`，音频不内嵌）
- `cloudflare/manifest.json` — 曲目清单（标题/流派/BPM/中性音频路径）
- `cloudflare/build_index.mjs` — 从 client 源码重建 index.html
- `client/src/` — 播放器前端源码（App / Instrument / Matrix / AudioEngine 等）

## 说明
- 本仓库只含播放器代码，不含任何音频文件；音频由部署方自行提供，放在 `cloudflare/audio/` 下与 manifest 对应即可。
- 壳子贴图（webp）已内嵌在构建好的 index.html 中，源码目录未重复收录二进制贴图。

## 自动同步
改本仓库 `cloudflare/index.html` 或 `cloudflare/_headers` 并 push 后，部署方同步任务（每30分钟）自动拉取代码、与音频合并部署到 https://beat-player.pages.dev/ 。音频不在本仓库，由部署方私有库单独同步。
