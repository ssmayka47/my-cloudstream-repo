# Selected Eclipsia Streams for Nuvio

A curated four-provider selection from the Eclipsia Nuvio collection. This repository keeps only the manifest; Nuvio downloads each provider script directly from Eclipsia's Codeberg source.

## Install

In Nuvio TV, open **Settings → Content & Discovery → Plugins → Add Repository** and paste:

```text
https://raw.githubusercontent.com/ssmayka47/my-cloudstream-repo/main/nuvio-streams/manifest.json
```

Use **Plugins**, not **Addons**. After updating an existing installation, open the repository and choose **Refresh** so Nuvio downloads the new provider list.

## Included providers

| Provider | Upstream source | Notes |
|---|---|---|
| **Mavonyx (MovieBox)** | MovieBox | Supports multiple audio variants and requests external caption tracks when the source API provides them. |
| **Karnis (Castle)** | Castle | Has language-track selection and attaches subtitle tracks returned by the source. |
| **Vornix (VegaMovies)** | VegaMovies | Focuses on higher-quality links; audio language depends on the release. |
| **Hexion (111477)** | 111477 | Multilingual stream metadata; actual languages depend on the title and available releases. |

I interpreted your “MovieVix” reference as **Mavonyx**, the Eclipsia provider mapped to MovieBox. If you meant a different provider name, tell me and I can swap it in.

## Language and subtitles

The `contentLanguage` field describes the provider's broad content coverage. It does **not** guarantee that every stream has English audio or Arabic/English subtitles. Mavonyx and Karnis contain explicit subtitle-track retrieval; subtitle availability remains title-dependent. Audio options also vary by release.

Eclipsia's project documentation recommends configuring a TMDB API key under **Settings → Integrations → TMDB Enrichment** for more reliable matching.

## Scope and limitations

- Four providers are enabled; the ShowBox/Pynvix entry is left out because its script requires a FebBox UI token.
- The provider scripts are not copied into this repository. They are loaded from the upstream Eclipsia Codeberg project.
- I have checked the provider names and code structure against the public Eclipsia source snapshot, but I cannot run actual playback tests on your Android TV from here.
- Upstream websites, APIs, mirrors and stream availability can change independently of this manifest.

## Upstream

- Eclipsia website and install guidance: https://eclipsia.codeberg.page/
- Eclipsia provider source: https://codeberg.org/eclipsia/nuvio-plugin

This is an independent selection, not an official release by Nuvio or Eclipsia.
