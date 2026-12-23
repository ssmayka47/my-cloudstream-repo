# My curated Nuvio plugin repository

This repository exposes two separate entry points. They are different plugin formats and should be added to Nuvio as separate repository URLs.

## CloudStream extensions (.cs3)

Manifest: `plugins.json`

`https://raw.githubusercontent.com/ssmayka47/my-cloudstream-repo/main/plugins.json`

This list contains the existing CloudStream DEX extensions, including the current MovieBox v52. It is kept separate from the native provider below.

## Native Nuvio JavaScript provider

Manifest: `manifest.json`

`https://raw.githubusercontent.com/ssmayka47/my-cloudstream-repo/main/manifest.json`

This currently exposes one isolated test provider: **MovieBox (Native JS Test) v1.2.1**, sourced from [SA7ANI/cb-providers](https://github.com/SA7ANI/cb-providers). The manifest points to a local compatibility fork at `plugins/moviebox-native.js`, with the upstream GPL-3.0 license preserved.

The native MovieBox test is intentionally a separate entry. Do not remove or overwrite the existing CloudStream MovieBox v52 until the native provider has been tested on-device.

## Validation

The manifest structure and provider entry were checked against Nuvio TV's native scraper manifest model. No on-device playback test has been performed yet.


### MovieBox v1.2.1 local changes

- Restored the actual upstream client version code after removing an unverified max-int spoof.
- Uses `play-info/v2` first and omits season/episode query parameters for movies.
- Rejects known placeholder/ad URLs, uses the documented resource/v2 mirror endpoint, and sends isVip=true to resource-position/v2 recovery.
- Original CloudStream MovieBox v52 remains unchanged.
