# Egydead plugin for VyseTV

Website scraper plugin for `tv10.egydead.live` (the site rotates its mirror number, e.g. tv10 -> tv12; the plugin follows the redirect automatically). No torrents, no debrid, no API keys.

## Files

| File | Purpose |
|---|---|
| `repo.json` | Plugin repository index VyseTV reads |
| `egydead.js` | The plugin itself (QuickJS, global `getStreams(q)`) |

## 1. Host it (one time, from a PC)

VyseTV cannot read a `repo.json` from localhost or a private IP, so the folder needs a public URL. GitHub raw is enough:

1. Create a public GitHub repository, e.g. `vysetv-plugins` under your account (`ayman700-UX`).
2. Upload `repo.json` and `egydead.js` to its root (same folder, file names unchanged).
3. The link to paste on the TV is:

   `https://raw.githubusercontent.com/ayman700-UX/vysetv-plugins/main/repo.json`

   (branch `main`; on `master` replace `main`). Alternative CDN that also works:
   `https://cdn.jsdelivr.net/gh/ayman700-UX/vysetv-plugins@main/repo.json`

Whenever `egydead.js` changes, upload the new file and bump `"version"` in `repo.json` (e.g. `"1"` -> `"2"`); VyseTV re-downloads only the plugins whose version changed.

## 2. Install on the TV

1. Open **Settings -> Sources -> Addons**.
2. Paste the `repo.json` link into the link field (hint: `... or a repo.json`) and install.
3. The repo shows up under **Your addons** as `Egydead for VyseTV` (marked Plugins). Its plugin log is on that addon's page.

## 3. Settings to make it behave the way you asked

**Settings -> Sources -> Addons**
- Turn **Streaming mode OFF** (the note and switch sit at the top of the Addons part). With Streaming mode on, VyseTV plays only its own servers and ignores addons/plugins for sources.
- Leave **Sources mode -> "Use your own sources only"** OFF, otherwise the built-in film scrapers (Cinejoy, RiveStream, CNO...) are hidden too.
- Switch off or remove the source addons you don't want: **Knaben**, **Usenet** (and Torrentio if present). Their toggles are on each addon's page.

**Settings -> Playback**
- **Disable Torrent & Debrid sources**: ON. Removes P2P/debrid torrent links everywhere.
- **Streaming mode**: OFF (same switch as on the Addons part).
- **Hide CAM / TS copies**: ON (keeps cam rips out of the source list).
- **Auto-swap stalled sources**: ON (jumps to the next source if a link stalls).
- **Quality and sound -> Preferred quality**: `1080p` (or `720p`). The plugin itself never returns anything above 1080p and drops links under 720p.
- **Quality and sound -> Preferred subtitle language / Auto subtitles**: Arabic (or your pick). The plugin's links are the site's streams; Arabic subtitles on Egydead releases are usually muxed into the file or follow the source's own player.

**Settings -> Sources -> Built-in sources**
- Turn OFF the film sources you don't want (the long built-in list) and keep only: **Cinejoy**, **RiveStream**, **CNO**, one of **CinemaOS / 4Movies**, plus **Egydead** from the Plugins addon (plugins show as sources once the repository is installed).

## 4. Use it

Open any film or series -> sources list. Egydead entries appear as:

`Egydead StreamRuby`, `Egydead Uqload`, `Egydead Vidara`, `Egydead StreamHG`, `Egydead VOE`, `Egydead Mixdrop`, `Egydead DoodStream`

sorted 1080p first, then 720p. `804p (source)` releases are labelled 1080p (the site's own 1080p class), `720p` stays 720p; anything below 720p is dropped. HLS links are preferred for the Mali-450 box.

How it resolves a title:
1. Searches the site (`/?s=`), matches the film by title + year, or a series episode by its `-sXXeYY` URL / derived episode URL / season page.
2. POSTs the watch page with `View=1` to get the server buttons.
3. If there is a MegaMax iframe, requests its Inertia `streams` partial to list every mirror per quality.
4. Resolves supported embed hosts to direct URLs in parallel: StreamRuby, Uqload, Vidara, VOE, Mixdrop, DoodStream, and the StreamHG/EarnVids/VidHide packed player.

Known limits (site-side, not bugs):
- Some titles only offer hosts that are dead or JS-walled for guests (e.g. expired EarnVids links, `hgcloud.to` obfuscated loader, `playmogo.com` Cloudflare challenge, `mixdrop.top` obfuscated player). For those the plugin may return nothing, or fewer links, while the other sources still work.
- Live test results (Node harness, Dec 2026): Air Force One Down 8 links, Dune Part Two 8, Breaking Bad S05E16 6, S03E02 6, Oppenheimer 1, The Last of Us S02E07 1; Haunted by Her Name 0 (all its hosts dead at test time).
- MovieBox was evaluated and left out: its old host `net79.cc` no longer resolves, and the current H5 API returns only a 23-second placeholder MP4 for guest/unnamed clients on every title (and empty streams on its web play endpoint). Not worth shipping a plugin that plays 23 seconds.

## Updating the plugin

Run from the PC with Node (the harness lives outside this folder):

```
node C:\Users\ayman\AppData\Local\Temp\opencode\edtest.mjs air
```

Cases: `air`, `dune`, `bb`, `bb3`, `tlou`, `opp`, `haunted`. After editing `egydead.js`, bump `version` in `repo.json` and re-upload both files.
