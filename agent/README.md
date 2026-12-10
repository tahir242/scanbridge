# @scanbridge/agent

![ScanBridge: scan paper straight into your web app. A drop-in web component and a local agent; works with React, Next.js, Vue, vanilla JS, Express, Flask, PHP and Laravel.](https://raw.githubusercontent.com/tahir242/scanbridge/main/docs/images/social-preview.png)

The local scanning agent for [ScanBridge](https://github.com/tahir242/scanbridge): a small HTTP service that runs on the computer the scanner is connected to and lets paired websites scan through [NAPS2](https://www.naps2.com). It listens on `127.0.0.1:17821` only and has no runtime dependencies.

Web apps use it through the [`@scanbridge/client`](https://www.npmjs.com/package/@scanbridge/client) web component. Server code can use it with a token (the [PHP SDK](https://github.com/tahir242/scanbridge#core-php), for example).

## Most users don't need npm

The easiest way to install the agent is the **single executable** from the [latest release](https://github.com/tahir242/scanbridge/releases/latest), with no Node.js needed. Opening it installs the agent for the current user without administrator rights, runs it in the background and starts it at every login. On Windows it appears in *Settings → Apps* for uninstalling. Guides: [Windows](https://github.com/tahir242/scanbridge/blob/main/docs/installation-windows.md) · [macOS](https://github.com/tahir242/scanbridge/blob/main/docs/installation-macos.md) · [Linux](https://github.com/tahir242/scanbridge/blob/main/docs/installation-linux.md).

Install from npm if you already have Node.js 18.17+ and want to run the agent yourself:

```bash
npm install -g @scanbridge/agent
scanbridge-agent start
```

Either way, the computer also needs [NAPS2](https://www.naps2.com/download) 8.x. The agent finds it automatically, or use `--naps2 <path>`.

Verified on Windows with real scanners (WIA and TWAIN). macOS and Linux are implemented and tested in CI against a NAPS2 simulator, but not yet with a real scanner.

## Commands

```text
scanbridge-agent [command] [--config <file>] [--port <port>] [--naps2 <path>] [--log-level debug|info|warn|error]

  start [--background]          Start the agent (the default under npm)
  status                        Installed? Running? NAPS2 found?
  doctor                        Check NAPS2 and list scanners for every driver
  origins add <origin>          Allow a website to pair (e.g. https://app.example.com)
  origins remove <origin> | origins list
  token create --name <n>       Create a token for a server/CLI client (printed once)
  token list | token revoke <id>
  config path                   Print the configuration file path
  install / uninstall           Install or remove the single executable (not the npm package)
  version
```

## Security

- Binds to the loopback address only, and refuses anything else unless explicitly configured.
- Each website must pair once with a 6-digit code shown on this computer (in the console and as a desktop notification). Restrict who may ask with `scanbridge-agent origins add`.
- Options that would read or write arbitrary paths, block, or open a window are never accepted from clients.
- Processes are started with argument arrays, never through a shell.

Details: [docs/security.md](https://github.com/tahir242/scanbridge/blob/main/docs/security.md).

## Configuration and REST API

The configuration file location, limits, feature switches and the full REST API are described in [docs/agent.md](https://github.com/tahir242/scanbridge/blob/main/docs/agent.md).

## Links

- [GitHub repository](https://github.com/tahir242/scanbridge)
- [Releases and downloads](https://github.com/tahir242/scanbridge/releases/latest)
- [Issues](https://github.com/tahir242/scanbridge/issues)

MIT licence.
