// Clear Notifications on Focus
//
// Slack and browser PWAs (Teams, ...) never withdraw their notifications after
// you read the message, so they pile up in the GNOME message tray. When a
// window matching a rule gets focus, this removes that rule's notifications.
//
// A rule:
//   window: tested against the focused window's app id, WM_CLASS and title
//   source: tested against the notification source's app id and title
//   body:   (optional) tested against the notification's title + body.
//           Needed for PWAs: Chromium-based browsers send every site's
//           notifications under one browser source and put the site's host
//           in the body.
//
// AI-generated code, provided as is, without warranty of any kind. The author
// accepts no responsibility or liability for its use. See README.md.
//
// SPDX-License-Identifier: GPL-2.0-or-later

import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as MessageTray from 'resource:///org/gnome/shell/ui/messageTray.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const BROWSERS = /chrome|chromium|edge|brave|vivaldi/i;

const RULES = [
    {name: 'Slack', window: /slack/i, source: /slack/i},
    {
        name: 'Microsoft Teams (PWA)',
        window: /microsoft teams|crx_cifhbcnohmdccbgoicgdjpfamggdegmo/i,
        source: BROWSERS,
        body: /teams\.(microsoft\.com|cloud\.microsoft|live\.com)/i,
    },
];

// true → log every tray notification on focus, to help write a new rule:
//   journalctl -f -o cat /usr/bin/gnome-shell | grep focus-clear
const DEBUG = false;

function windowKeys(win) {
    const app = Shell.WindowTracker.get_default().get_window_app(win);
    return [app?.get_id(), win.get_wm_class(), win.get_title()].filter(Boolean).join(' ');
}

function sourceKeys(source) {
    return [source.app?.get_id?.(), source.title].filter(Boolean).join(' ');
}

export default class FocusClearExtension extends Extension {
    enable() {
        this._focusId = global.display.connect('notify::focus-window', () => {
            const win = global.display.focus_window;
            if (!win)
                return;
            const keys = windowKeys(win);
            if (DEBUG)
                console.log(`[focus-clear] window="${keys}"`);
            for (const rule of RULES) {
                if (rule.window.test(keys))
                    this._clear(rule);
            }
        });
    }

    disable() {
        if (this._focusId)
            global.display.disconnect(this._focusId);
        this._focusId = null;
    }

    _clear(rule) {
        for (const source of Main.messageTray.getSources()) {
            const sKeys = sourceKeys(source);
            if (DEBUG) {
                for (const n of source.notifications)
                    console.log(`[focus-clear] rule="${rule.name}" source="${sKeys}" title="${n.title}" body="${n.body}"`);
            }
            if (!rule.source.test(sKeys))
                continue;
            for (const n of [...source.notifications]) {
                if (rule.body && !rule.body.test(`${n.title ?? ''}\n${n.body ?? ''}`))
                    continue;
                n.destroy(MessageTray.NotificationDestroyedReason.DISMISSED);
            }
        }
    }
}
