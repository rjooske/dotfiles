// Generates the Karabiner app switch rule. Run with `node scripts/gen-karabiner-app-switch.ts`.

import { writeFileSync } from "node:fs";

type App = { keyCode: string; path: string };

const apps: App[] = [
  { keyCode: "o", path: "/Applications/Firefox.app" },
  { keyCode: "i", path: "/Applications/kitty.app" },
  { keyCode: "n", path: "/Applications/Obsidian.app" },
  { keyCode: "y", path: "/Applications/LINE.app" },
  { keyCode: "w", path: "/Applications/WhatsApp.app" },
  { keyCode: "d", path: "/Applications/Discord.app" },
  { keyCode: "m", path: "/System/Applications/Mail.app" },
  { keyCode: "p", path: "/System/Applications/Preview.app" },
  { keyCode: "b", path: "/Applications/Bitwarden.app" },
  { keyCode: "semicolon", path: "/System/Library/CoreServices/Finder.app" },
];

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const from = (keyCode: string) => ({
  key_code: keyCode,
  modifiers: { mandatory: ["fn"] },
});

const rule = {
  description: "Switch to app, or cycle its windows if already frontmost",
  // Karabiner uses the first matching manipulator, so the frontmost check must
  // come before the unconditional open.
  manipulators: apps.flatMap(({ keyCode, path }) => [
    {
      conditions: [
        {
          type: "frontmost_application_if",
          // Matched against the frontmost app's executable, which lives inside
          // the bundle.
          file_paths: [`^${escapeRegex(path)}/`],
        },
      ],
      from: from(keyCode),
      to: [{ key_code: "grave_accent_and_tilde", modifiers: ["left_command"] }],
      type: "basic",
    },
    {
      from: from(keyCode),
      to: [{ software_function: { open_application: { file_path: path } } }],
      type: "basic",
    },
  ]),
};

const out = new URL(
  "../home/.config/karabiner/assets/complex_modifications/app_switch.json",
  import.meta.url,
);
writeFileSync(
  out,
  JSON.stringify({ title: "App switch", rules: [rule] }, null, 2) + "\n",
);
