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
| **MovieBox (Beta)** | Configurable audio, including English and Arabic options where available | Set the provider to **Full** mode and captions to **All** or **Preferred**. Availability varies by title. This provider is still beta. |
| **Cineby.mom** | English-oriented HLS results | The current script returns no separate subtitle URLs. Embedded HLS tracks may be available, but are not guaranteed. |
| **FlixMomo** | English/Arabic-labelled streams | The current script returns no separate subtitle URLs. Use a subtitle addon when needed. |
| **EgyBeest** | Arabic-oriented fallback | The current script returns no separate subtitle URLs. |

### Why EgyDead is not included

The currently available Arabic-Nuvio source tree does not expose a standalone `egydead.js` provider, and its current project notes report EgyDead as blocked by Cloudflare. EgyBeest is included as an Arabic-oriented alternative instead.

## English and Arabic subtitles

For broader subtitle coverage, use the separate **SubDL subtitle addon**. It is an *Addon*, not a plugin:

1. Get a free SubDL API key from [SubDL](https://subdl.com/).
2. Open [SubDL's Nuvio setup page](https://subdl.com/an/plugins/nuvio), enter the key, and select **English** and **Arabic**.
3. Copy the private manifest URL it generates.
4. In Nuvio, go to **Settings → Content & Discovery → Addons** and install that URL.

Keep the generated URL private: it contains your API key. SubDL can supply subtitles independently of which provider supplied the video; a match is still title-dependent.

## Performance and limitations

- Only four providers are enabled; this avoids the 48-source parallel scraper.
- The providers are fetched from their upstream repositories, so an upstream code or domain change can affect them without a change to this manifest.
- This is a configuration-only repository. No provider code has been copied or republished here.
- The manifest and remote script URLs were checked, but actual playback has **not** been tested on your Android TV. In particular, MovieBox remains beta; the earlier ad-only behavior you reported is not claimed to be fixed.

## Upstream sources

- MovieBox: [ArabibZ/nuvio-providers](https://github.com/ArabibZ/nuvio-providers)
- Cineby.mom, FlixMomo and EgyBeest: [SafaaSalam/Arabic-Nuvio](https://github.com/SafaaSalam/Arabic-Nuvio)

This small manifest is an independent selection of upstream providers, not an official release by Nuvio or the upstream maintainers.
