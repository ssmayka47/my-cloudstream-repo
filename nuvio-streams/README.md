# Selected Eclipsia Streams for Nuvio

A curated four-provider selection for Nuvio. Unlike the previous version, the JavaScript provider files are now stored inside this repository instead of being downloaded from external Codeberg URLs.

## Install

In Nuvio TV, open **Settings → Content & Discovery → Plugins → Add Repository** and paste:

```text
https://raw.githubusercontent.com/ssmayka47/my-cloudstream-repo/main/nuvio-streams/manifest.json
```

Use **Plugins**, not **Addons**. For an existing installation, refresh this repository. If it still shows zero providers, remove the repository from Nuvio and add the same URL again.

## Included providers

| Provider | Source website | Notes |
|---|---|---|
| **Mavonyx (MovieBox)** | MovieBox | Multiple audio variants and external captions where provided by the source. |
| **Karnis (Castle)** | Castle | Selectable audio and subtitle tracks when provided. |
| **Vornix (VegaMovies)** | VegaMovies | Higher-quality links; audio labels depend on each release. |
| **Hexion (111477)** | 111477 | Multilingual stream metadata where available. |

The `contentLanguage` values describe broad provider coverage. They do not guarantee that every title has a particular audio language or subtitle.

## Source and maintenance

The four Eclipsia JavaScript files are local copies from the public Eclipsia Nuvio source snapshot at https://github.com/alifa69/eclipsia-nuvio. That mirror states that Eclipsia migrated its active development to Codeberg, so these files are a pinned snapshot and will **not** automatically receive upstream updates. The included `LICENSE` file retains the upstream GPL-3.0 license.

Eclipsia recommends setting a TMDB API key under **Settings → Integrations → TMDB Enrichment** for more reliable matching.

This is an independent selection, not an official release by Nuvio or Eclipsia. The additional Arabic Nuvio provider is copied from SafaaSalam/Arabic-Nuvio (GPL-3.0), pinned at its current public source revision. It is a broad fallback aggregator; it may return no result for titles unavailable in its source sites or blocked in your region. Actual stream availability and playback have not been tested on your Android TV.
