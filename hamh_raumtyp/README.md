# Matter Hub (area type test)

Lets you send a robot vacuum to one room with Siri. It is
[Home-Assistant-Matter-Hub](https://github.com/RiDDiX/home-assistant-matter-hub) 2.1.1 with two
changes.

Matter Hub shows the devices of Home Assistant in Apple Home and other Matter apps. For a vacuum it
passes on the names of the rooms, but not what kind of room each one is. This build adds the kind,
for example "Kitchen", and takes it from the area in Home Assistant.

It is a test build. In my test, "Sauge Küche" to Siri on an iPhone sent the vacuum to the kitchen
only. A HomePod switched the kitchen lights instead. If you do not need rooms by voice, take the
original.

![A floor plan where the vacuum drives to the kitchen, next to the log lines with the area type of each room](https://raw.githubusercontent.com/Tokahiro/ha-addons/main/docs/images/matter-hub.png)

*The plan is an example. The lines on the right are what the add-on writes to its log for these rooms.*

## Features

- A Matter area type for each room whose name the add-on knows, or that is in your own list
- Apple Home offers only vacuuming, and the robot keeps the cleaning mode that you set on it.
  Without this, Siri asked for "Vacuum & Mop" each time. You can switch it off
- Everything else is as in the original

## Installation

Your vacuum needs its rooms matched to Home Assistant areas, which needs Home Assistant 2026.3 or
later. The original explains it under
[robot vacuums](https://riddix.github.io/home-assistant-matter-hub/devices/robot-vacuum).

1. Stop the original Matter Hub, if you have it, and switch off "Start on boot" there. Both would
   use the same ports.
2. Add this repository and install the add-on, as in
   [Installation](https://github.com/Tokahiro/ha-addons#installation) in the main README.
3. Start it, open "Matter Hub Test" in the sidebar, and create a bridge with Server Mode on and only
   the vacuum in it. Apple Home needs
   [Server Mode](https://riddix.github.io/home-assistant-matter-hub/devices/robot-vacuum) for rooms.
4. Pair the bridge in Apple Home. The add-on does not take over bridges or pairings from the
   original, so remove the old vacuum in Apple Home.

To go back, stop this add-on, start the original, and pair again.

## Usage

Look at the log after the start. It has a line for each room that got a type:

```
hamh_raumtyp: Küche -> areaType Kitchen (47)
```

A room without a line has no type. Give it one with `area_types`. Rooms that you set up as custom
service areas in Matter Hub stay without a type.

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `area_types` | empty | Your own types, as `area_id=Type` with commas between them |
| `vacuum_only` | on | Offers only vacuuming, and leaves the cleaning mode of the robot as it is |

The other options are [those of the original](https://riddix.github.io/home-assistant-matter-hub).

### Area types

The add-on knows common room names in German and English, such as `Küche`, `Flur`, `Bad`, `bedroom`
and `office`. For other rooms, set the type yourself:

```yaml
area_types: "hobby_room=Office,guest_room=Bedroom"
```

You can use these types:

`Bathroom`, `Bedroom`, `Corridor`, `Dining`, `Entrance`, `GuestBathroom`, `GuestBedroom`,
`GuestRoom`, `Hallway`, `KidsBedroom`, `KidsRoom`, `Kitchen`, `LaundryRoom`, `LivingRoom`, `Office`,
`PrimaryBathroom`, `PrimaryBedroom`, `StorageRoom`, `Study`, `Toilet`

`none` leaves a room without a type. A number works too, as the ID from Matter's list of common
areas.

## How it works

[patch.mjs](https://github.com/Tokahiro/ha-addons/blob/main/hamh_raumtyp/patch.mjs) changes the program of the original while Home Assistant builds the add-on.
If a new version of the original no longer fits, the build fails and the old version stays in place.

## License

The add-on is under [MIT](https://github.com/Tokahiro/ha-addons/blob/main/LICENSE), and Matter Hub itself under
[Apache-2.0](https://github.com/RiDDiX/home-assistant-matter-hub/blob/main/LICENSE). Report problems
with this build [here](https://github.com/Tokahiro/ha-addons/issues), and not to the original.
