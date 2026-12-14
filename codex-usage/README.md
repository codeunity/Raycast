# Codex Usage

Show Codex usage for your active ChatGPT account in the macOS menu bar. Click a limit to refresh it. Raycast also refreshes the data every five minutes.

## Setup

1. Install Raycast and the Codex CLI, then sign in with `codex login`.
2. Run `npm ci` and `npm run dev` in this directory.
3. Enable **Codex Usage in Menu Bar** in Raycast. If the CLI is not detected, set **Codex CLI Path** in the command preferences.

Choose the five-hour limit, weekly limit, both, or just the icon. You can show consumed or remaining percentages and a reset countdown.

The extension calls `account/rateLimits/read` through the local Codex app server. Raycast caches the last successful response and shows a warning if a refresh fails.

Run `npm run build` to compile and type-check the extension.

The OpenAI mark comes from [Simple Icons](https://github.com/simple-icons/simple-icons/blob/13.21.0/icons/openai.svg).
