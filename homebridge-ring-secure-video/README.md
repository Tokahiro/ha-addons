# @tokahiro/homebridge-ring-secure-video

[![npm](https://img.shields.io/npm/v/@tokahiro/homebridge-ring-secure-video)](https://www.npmjs.com/package/@tokahiro/homebridge-ring-secure-video)

Brings Ring cameras, doorbells and the Ring Intercom into Apple Home, with recording through HomeKit
Secure Video. This is my copy of
[homebridge-ring-secure-video](https://github.com/zmanuel1234/homebridge-ring-secure-video) by
zmanuel1234.

> [!NOTE]
> I keep this copy for my own tests, and it can change or go away at any time. Please use
> [the original](https://www.npmjs.com/package/homebridge-ring-secure-video), unless you need one of
> the differences below.

## Differences from the original

- The setting `hideIntercomAutoOpenSwitch` hides the "Auto Open" switch of a Ring Intercom. While
  that switch is on, each ring opens the door. With the switch hidden, a ring never opens the door,
  and the lock still does
- A switch or sensor that you hide leaves Apple Home at the next start. In the original, it can take
  one start more

![Tiles for a Ring Intercom, on the left with the Auto Open switch, on the right without it](https://raw.githubusercontent.com/Tokahiro/ha-addons/main/docs/images/ring.png)

*A drawing of the tiles in Apple Home, with the switch and without it.*

Everything else is the original, and its new versions come in after a weekly check. The
[changelog](CHANGELOG.md) says which version is inside.

## Installation

You need Homebridge 2, and Node.js 22.19 or later, 24 or 26.

1. In the Homebridge UI, open Plugins, search for `@tokahiro/homebridge-ring-secure-video` and
   install it.
2. Open its settings and sign in to Ring.
3. Restart Homebridge.

Run only one Ring plugin. With two, each device shows up twice. If you already use the original, you
can [switch and keep your pairing](FORK.md#switch-from-homebridge-ring-secure-video), and go back in
the same way.

## Usage

To hide the "Auto Open" switch, turn on "Hide Intercom Auto Open Switch" in the settings. In
`config.json` it looks like this:

```json
{
  "platform": "Ring Secure Video",
  "refreshToken": "your-refresh-token",
  "hideIntercomAutoOpenSwitch": true
}
```

The README of the original explains
[all other settings](https://github.com/zmanuel1234/homebridge-ring-secure-video#important-plugin-options),
[recording](https://github.com/zmanuel1234/homebridge-ring-secure-video#media-configuration) and
[troubleshooting](https://github.com/zmanuel1234/homebridge-ring-secure-video#troubleshooting). It
can be a version ahead of this copy.

> [!WARNING]
> The plugin uses Ring's private interface, which Ring can change or block at any time. Do not rely
> on it for security or emergencies. Your Ring token is in `config.json` as plain text and gives
> access to your Ring account, so remove it before you share the file.

## Documentation

- [Switching, going back and releases](FORK.md)
- [Changelog](CHANGELOG.md)
- [Security](SECURITY.md)

## License

[MIT](LICENSE). The original builds on [homebridge-ring](https://github.com/dgreif/ring) by Dusty
Greif and [homebridge-ring-hksv](https://github.com/trinityhades/homebridge-ring-hksv) by
trinityhades. Report problems with this copy
[here](https://github.com/Tokahiro/ha-addons/issues), and not to any of them.

This plugin is not affiliated with Ring, Amazon, Apple or Homebridge.
