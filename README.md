# Clear Notifications on Focus

A GNOME Shell extension that removes an app's notifications from the message
tray when you switch to one of that app's windows.

Slack on Linux, and Microsoft Teams installed as a PWA, never withdraw a
notification after you read the message, so the tray (Super+V) fills up with
messages you have already seen. With this extension, switching to Slack clears
Slack's notifications, and switching to Teams clears Teams'.

GNOME Shell 46 to 51, Wayland or X11.

> [!WARNING]
> **AI-generated code, no accountability.** This extension was written by an
> AI assistant. It is provided as is, without warranty of any kind, and the
> author accepts no responsibility or liability for anything that results from
> installing or using it. Read the code before you install it, and use it at
> your own risk.

## Install

```sh
git clone https://github.com/stefanmo/gnome-focus-clear.git
cd gnome-focus-clear
make install
```

Then log out and back in (on Wayland GNOME only discovers new extensions at
login), and enable it:

```sh
gnome-extensions enable focus-clear@stefanmo.github.io
```

or switch it on in the Extensions app.

Uninstall with `make uninstall`.

## What it clears

| App | Matched by |
|-----|------------|
| Slack (Flatpak, deb, rpm, snap) | the window and the notification source both say "Slack" |
| Microsoft Teams as a PWA in Chrome, Chromium, Edge, Brave or Vivaldi | the window title says "Microsoft Teams", the notification comes from the browser and its text contains the Teams host (`teams.microsoft.com`, `teams.cloud.microsoft`, `teams.live.com`) |

It clears **all** of that app's notifications when you switch to it, not only
the ones for the conversation you open. A notification that arrives while the
app's window is already focused stays until you switch away and back.

## Adding an app

Edit the `RULES` list at the top of `extension.js`. Each rule has:

- `window`: a regex tested against the focused window's app id, WM_CLASS and title
- `source`: a regex tested against the notification source's app id and title
- `body` (optional): a regex tested against the notification's title and body.
  PWAs need it: a Chromium browser sends every site's notifications under one
  browser source, with the site's host in the body.

To see what to match on, set `DEBUG = true`, reinstall, log in again, and watch:

```sh
journalctl -f -o cat /usr/bin/gnome-shell | grep focus-clear
```

Each focus change logs the window and every notification in the tray.

Changes to an installed extension also take effect only after logging out and
back in on Wayland. A `make install` overwrites your edits, so keep them in your
clone.

## License

GPL-2.0-or-later.
