# QRP Core

`qrp-core` is the core resource for the QRP roleplay server on FiveM. The manifest targets GTA V (`fx_version` cerulean, `game` gta5), version 1.0.0, author mindevis.

The core keeps the shared theme, the interface scale, and the calls other modules make for the database and the language model. Characters, the menu, the admin panel, items, vehicles, and interiors live in their own resources. The list is in the [repository README](../../../README.md).

## Theme

`nui/theme.css` is the source of the QRP palette and controls. Other modules load it instead of copying colors or control styles.

```html
<link rel="stylesheet" href="nui://qrp-core/nui/theme.css" />
```

Wrap the page in `class="qrp"`. Tokens such as `--qrp-accent`, `--qrp-bg-void`, `--pad`, and `--ctrl-h` are on `:root`.

Start `qrp-core` before the module. In the module manifest:

```lua
dependency 'qrp-core'
```

## Installation

The txAdmin recipe copies this folder to `resources/[qrp]/qrp-core`. Start it from `server.cfg` with the rest of that folder:

```
ensure [qrp]
```

`ensure [qrp]` starts every resource inside `resources/[qrp]`, including `qrp-core`.

## Dependencies

`qrp-database`. The core is the only module that calls it.
