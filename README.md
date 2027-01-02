# ha-addons

[![lint](../../actions/workflows/lint.yml/badge.svg)](../../actions/workflows/lint.yml)

I made these add-ons for my own Home Assistant. Everyone is free to use and change them. Each one
packs [the work of others](#license) and adds what I was missing.

Home Assistant now calls add-ons "apps". Both words mean the same here.

![Three tiles: book covers in Grimmory, a floor plan with a robot vacuum in the kitchen, and the Auto Open switch before and after hiding it](docs/images/add-ons.png)

*What is in this repository. The book covers are drawn for a test library.*

## Add-ons

- [Grimmory](grimmory/README.md) is a library for books and comics, with covers, a reader in the
  browser and an account for each person
- [Matter Hub (area type test)](hamh_raumtyp/README.md) tells Apple Home which room is the kitchen,
  so that you can ask Siri to vacuum only there

This repository also holds a plugin for Homebridge, which you install from npm and not from here:

- [homebridge-ring-secure-video](homebridge-ring-secure-video/README.md) brings the Ring Intercom
  and other Ring devices into Apple Home. It is my copy of a plugin by zmanuel1234, with one more
  setting

## Before you install

- I change the add-ons to fit my own home, so an update can change how one works. Make a backup
  before you update
- Home Assistant builds both add-ons on your device, so an installation takes longer than usual
- There are no guarantees and no fixed times for answers. Report a bug in an add-on in the
  [issues](../../issues), and a bug in Grimmory or Matter Hub itself to its own project

## Installation

You need Home Assistant OS, on a 64-bit ARM device such as the Home Assistant Green, or on a PC with
an Intel or AMD processor.

1. Add this repository to Home Assistant:

   [![Add repository to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FTokahiro%2Fha-addons)

   The button asks for the address of your Home Assistant the first time. To add the repository by
   hand, use `https://github.com/Tokahiro/ha-addons`.
2. Open Settings > Apps > Install app, and choose the add-on.
3. Read the README of the add-on before you start it. Both need a step or a setting first.

## Updates and removal

Updates show up in Home Assistant under Settings. A new version of Grimmory gets here by itself, if
it starts and opens in the sidebar in an automatic test. For Matter Hub, a weekly check opens a pull
request, and I merge it by hand.

To remove an add-on, open it under Settings > Apps and choose Menu > Uninstall.

## Documentation

- [Options and troubleshooting of Grimmory](grimmory/DOCS.md)
- [Changes of the Ring plugin](homebridge-ring-secure-video/CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)

## License

[MIT](LICENSE) for the files in this repository. The programs inside the add-ons have their own
licenses:

- Grimmory is [grimmory-tools/grimmory](https://github.com/grimmory-tools/grimmory), under
  AGPL-3.0. It continues Booklore
- Matter Hub is
  [RiDDiX/home-assistant-matter-hub](https://github.com/RiDDiX/home-assistant-matter-hub), under
  Apache-2.0. It continues the project of t0bst4r
- The Ring plugin is a changed copy of
  [zmanuel1234/homebridge-ring-secure-video](https://github.com/zmanuel1234/homebridge-ring-secure-video),
  under [MIT](homebridge-ring-secure-video/LICENSE)

This repository is not affiliated with Home Assistant, Apple or Ring.
