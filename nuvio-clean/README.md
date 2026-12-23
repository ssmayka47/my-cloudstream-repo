# Raidzak Nuvio — clean repository

This is a separate, clean Nuvio JavaScript repository. It does not use the old Eclipsia provider scripts or the Arabic Nuvio aggregator.

## Install
Add this manifest in Nuvio TV → Settings → Content & Discovery → Plugins → Add Repository:

```
https://raw.githubusercontent.com/ssmayka47/my-cloudstream-repo/main/nuvio-clean/manifest.json
```

## Providers
- **VixSrc** — movie and TV HLS source.
- **Vidlink** — movie and TV source with encrypted source handling.
- **Vidnest** — movie and TV source with AES-GCM source handling.

## Provenance
The provider implementations are bundled from the public GPL-3.0 project https://github.com/iberiaimm/nuvio-providers (provider source files as retrieved on 2026-12-23). The manifest, repository layout, and installation instructions are maintained separately here. See LICENSE.

## Important
This repository is a clean replacement candidate, not a claim that streams have been verified on your particular Nuvio Android TV build. Third-party sites can change, block requests, or stop serving content at any time.
