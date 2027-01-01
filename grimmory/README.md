# Grimmory

A library for your books and comics in Home Assistant. This add-on packs
[Grimmory](https://github.com/grimmory-tools/grimmory), which continues Booklore.

> [!WARNING]
> The add-on does not start at the moment: the start command is missing, and two programs in it want
> the same port. The page in the sidebar would stay empty too. I checked this with Grimmory 3.5.0 in
> January 2027. The rest of this page is for the time after the repair.

![The page All Books in Grimmory, with ten covers](https://raw.githubusercontent.com/Tokahiro/ha-addons/main/docs/images/grimmory.png)

*Grimmory with a test library. The covers are drawn for it.*

## Features

These come from Grimmory:

- Covers, descriptions and ratings from Google Books, Open Library and Amazon, which you can edit
- A reader in the browser for EPUB, PDF and comics, which remembers the page
- An account for each person, with their own shelves and progress
- OPDS for reading apps, and sync with Kobo and KOReader
- A folder for new books: what you put there waits for your review, then moves into the library

The add-on adds the connection to the MariaDB add-on and the mounting of USB, SATA, NVMe and SD
drives.

## Installation

1. Install the official MariaDB add-on. In its options, set a password, add `grimmory` under
   `databases`, and start it. Grimmory needs this database and does not create it.
2. Add this repository and install Grimmory, as in
   [Installation](https://github.com/Tokahiro/ha-addons#installation) in the main README.
3. Start Grimmory, open it on port 6060 of your Home Assistant, and create the first account. This
   account belongs to Grimmory. Your Home Assistant login does not work there.

> [!IMPORTANT]
> Port 6060 is open in your home network by default. Until you create the first account, anyone in
> the network can do it. You can change or close the port in the add-on, under Network.

## Usage

Put your books into `/media/grimmory/books`, and create a library in Grimmory for the folder
`/books`, which is the same folder. New books to review go into `/share/grimmory/bookdrop`.

### Books on another drive

Add the label or the device path of the drive:

```yaml
mounts:
  - MyBooks
  - /dev/sdc1
```

The drive then shows up in Grimmory under `/mnt`, for example as `/mnt/MyBooks` or `/mnt/sdc1`.
Labels are safer, because a device path can change after a restart.

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `mounts` | empty | Drives to mount, by label or device path |
| `books_dir` | `/media/grimmory/books` | The folder that Grimmory sees as `/books` |
| `bookdrop_dir` | `/share/grimmory/bookdrop` | The folder for new books |
| `data_dir` | `/data/grimmory` | Covers and settings of Grimmory |
| `db_name` | `grimmory` | Name of the database |
| `db_host`, `db_port`, `db_user`, `db_password` | `core-mariadb`, `3306`, `grimmory`, empty | Another database server. Used only when Home Assistant offers no MariaDB |

### From Booklore to Grimmory

Grimmory can take over the database of Booklore. Make a backup of the database first, then set
`db_name` to its name, for example `booklore`, before the first start. I have not tested this with
the current version.

## Documentation

- [Troubleshooting](https://github.com/Tokahiro/ha-addons/blob/main/grimmory/DOCS.md#-troubleshooting)
- [Documentation of Grimmory](https://grimmory.org/docs)

## License

The add-on is under [MIT](https://github.com/Tokahiro/ha-addons/blob/main/LICENSE), and Grimmory itself under
[AGPL-3.0](https://github.com/grimmory-tools/grimmory/blob/main/LICENSE). For bugs in the add-on, use
the [issues here](https://github.com/Tokahiro/ha-addons/issues). For Grimmory itself, use
[its own](https://github.com/grimmory-tools/grimmory/issues).
