# Selected Streams for Nuvio

A small Nuvio plugin list with **four providers**. It does not bundle or copy their JavaScript files; Nuvio loads each provider directly from its upstream repository.

## Install

In Nuvio TV, open **Settings → Content & Discovery → Plugins → Add Repository** and paste:

```text
https://raw.githubusercontent.com/ssmayka47/my-cloudstream-repo/main/nuvio-streams/manifest.json
```

Use the **Plugins** section, not **Addons**.

## Included providers

| Provider | Best use | Subtitle notes |
|---|---|---|
| **MovieBox (Beta)** | Configurable audio and caption choices, where returned for a title | Set it to **Full** mode and captions to **All** or **Preferred**. Playback remains beta and is not confirmed. |
| **CinemaBox** | Movies and series with English/Arabic catalogue matching | The script attaches subtitle tracks returned by the source API; availability varies by title. |
| **FlixMomo** | English/Arabic-labelled stream source | The script does not attach separate subtitle URLs. |
| **EgyBeest** | Arabic-oriented alternative source | The script does not attach separate subtitle URLs. |

Cineby.mom was removed from this selection because the original Cineby service announced its shutdown in August 2026; a similarly named domain is not proof that the original service or its stream backend is still operating.

### Why EgyDead is not included

The currently available Arabic-Nuvio source tree does not expose a standalone `egydead.js` provider, and its current project notes report EgyDead as blocked by Cloudflare. EgyBeest is included as an Arabic-oriented alternative instead.

## English and Arabic subtitles

For broader subtitle coverage, use the separate **SubDL subtitle addon**. It is an *Addon*, not a plugin:

1. Get a free SubDL API key from [SubDL](https://subdl.com/).
2. Open [SubDL's Nuvio setup page](https://subdl.com/an/plugins/nuvio), enter the key, and select **English** and **Arabic**.
3. Copy the private manifest URL it generates.
4. In Nuvio, go to **Settings → Content & Discovery → Addons** and install that URL.

Keep the generated URL private: it contains your API key. Subtitle matches remain title-dependent.

## Performance and limitations

- Only four providers are enabled; this avoids the 48-source parallel scraper.
- The providers are loaded directly from upstream repositories, so upstream code or domain changes can affect them.
- This is a configuration-only repository. No provider code has been copied or republished here.
- The manifest and remote script URLs were checked, but actual playback has **not** been tested on your Android TV. Use Nuvio's **Test** button on each provider to inspect its diagnostics.

## Upstream sources

- MovieBox: [ArabibZ/nuvio-providers](https://github.com/ArabibZ/nuvio-providers)
- CinemaBox: [mo7AmMeD64/nuvio-plugins](https://github.com/mo7AmMeD64/nuvio-plugins)
- FlixMomo and EgyBeest: [SafaaSalam/Arabic-Nuvio](https://github.com/SafaaSalam/Arabic-Nuvio)

This small manifest is an independent selection of upstream providers, not an official release by Nuvio or the upstream maintainers.
