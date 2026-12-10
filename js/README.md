# @scanbridge/client

![ScanBridge: scan paper straight into your web app. A drop-in web component and a local agent; works with React, Next.js, Vue, vanilla JS, Express, Flask, PHP and Laravel.](https://raw.githubusercontent.com/tahir242/scanbridge/main/docs/images/social-preview.png)

**Scan paper documents from the browser into any web app.** A drop-in `<scanbridge-scanner>` web component and a small JavaScript SDK for [ScanBridge](https://github.com/tahir242/scanbridge), powered by [NAPS2](https://www.naps2.com). Free and open source (MIT).

Users scan with their own scanner, fix the pages (crop, straighten, rotate, reorder) and the finished PDF is uploaded to your server like any other file. It is a standard web component, tested with React, Next.js, Vue and plain HTML, and it works with any backend that accepts a file upload. No browser plugin, no per-seat licence, no cloud service.

![Scanning a page, editing it and saving it to an Express app](https://raw.githubusercontent.com/tahir242/scanbridge/main/docs/images/demo.gif)

## How it works

The browser cannot talk to a scanner directly. Each user runs the **ScanBridge agent**, a small program that installs itself when opened and listens only on `127.0.0.1`. The web component talks to the agent, the agent drives NAPS2, and the finished document goes from the user's computer straight to your server.

Your users need two downloads, both free: [NAPS2](https://www.naps2.com/download) and the [ScanBridge agent](https://github.com/tahir242/scanbridge/releases/latest). When either is missing, the scanner shows install steps with the right links.

Verified on Windows with real scanners (WIA and TWAIN). macOS and Linux are implemented and tested in CI against a NAPS2 simulator, but not yet with a real scanner.

## Install

```bash
npm install @scanbridge/client
```

```js
import '@scanbridge/client/ui'; // registers <scanbridge-scanner>, in the browser only
```

Or without npm, one tag in any HTML page:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/tahir242/scanbridge@v1.3.0/js/src/scanbridge-ui.js"></script>
```

## Use

```html
<scanbridge-scanner upload-url="/api/upload"></scanbridge-scanner>
```

The scanner posts the document to `upload-url` as `multipart/form-data` in the field `document` and shows your JSON reply's `error.message` if the upload fails.

**Fill a file input in your own form** instead of uploading:

```html
<input type="file" id="receipt" name="receipt">
<scanbridge-scanner target-input="#receipt" attach-label="Use this scan" simple></scanbridge-scanner>
```

**Handle the files in your own code** (your existing endpoint, S3, extra fields…):

```js
const scanner = document.querySelector('scanbridge-scanner');
scanner.setAttribute('save-label', 'Save to claim');
scanner.saveHandler = async (files, { signal }) => {
  const form = new FormData();
  form.append('file', files[0]);
  const res = await fetch('/documents', { method: 'POST', body: form, signal });
  if (!res.ok) throw new Error('The server refused the document.');
  return res.json();
};
scanner.addEventListener('scanbridge:saved', () => scanner.reset());
```

### Frameworks

`<scanbridge-scanner>` is a standard custom element, so it works anywhere. Tested examples:

| Stack | Example |
|---|---|
| React (Vite) | [examples/react](https://github.com/tahir242/scanbridge/tree/main/examples/react): a typed `<ScanBridgeScanner>` wrapper with `onUploaded`, `onSaved`, `onError`, `onSave` props |
| Next.js (App Router) | [examples/nextjs](https://github.com/tahir242/scanbridge/tree/main/examples/nextjs): the wrapper as a client component that imports the element inside `useEffect` (custom elements cannot render on the server), plus an upload route |
| Vue 3 | [examples/vue](https://github.com/tahir242/scanbridge/tree/main/examples/vue): set `compilerOptions.isCustomElement` for the tag, listen with `@scanbridge:saved` |
| Vanilla JS | [examples/vanilla](https://github.com/tahir242/scanbridge/tree/main/examples/vanilla): a normal form with a "Scan it instead…" `<dialog>`, no build step |
| Express | [examples/express](https://github.com/tahir242/scanbridge/tree/main/examples/express): an upload route that checks the file's content |

```tsx
// React / Next.js, with the wrapper from examples/react
<ScanBridgeScanner uploadUrl="/api/upload" onUploaded={(d) => console.log(d.response)} />
```

```vue
<!-- Vue -->
<scanbridge-scanner upload-url="/api/upload" @scanbridge:uploaded="onUploaded" />
```

### Your backend

Accept `POST` `multipart/form-data` with the file in `document` (`document[0]`, `document[1]`… for several; rename with `upload-field`). Reply `2xx` with JSON, or `{ "error": { "message": "…" } }` on failure. With `csrf-token`, the token is sent as the `_token` field and the `X-CSRF-Token` header. Check the file's content on the server and store it under a name you generate.

## Main attributes

| Attribute | Default | |
|---|---|---|
| `upload-url` | none | Where to upload. Without it, only *Download* is offered. |
| `upload-field` | `document` | Multipart field name. |
| `target-input` | none | CSS selector of an `<input type="file">` to fill instead of uploading. |
| `save-label` | none | Shows a main button that passes the document to `element.saveHandler`. |
| `simple` | off | Guided layout for non-technical users: numbered steps, plain labels, always one PDF. |
| `csrf-token` | none | Sent as `X-CSRF-Token` and `_token`. |
| `format` | `pdf` | `pdf`, `jpg`, `png`, `tiff`. |
| `dpi`, `source` | `300`, `glass` | Initial settings. |
| `ocr` | off | Language codes such as `eng` turn OCR on. |
| `theme` | `auto` | `light`, `dark`, `auto`. |
| `agent-url` | `http://127.0.0.1:17821` | Agent address. |

All attributes: [docs/javascript.md](https://github.com/tahir242/scanbridge/blob/main/docs/javascript.md).

**Methods:** `getFiles()`, `upload()`, `attach()`, `reset()`. **Events** (bubbling): `scanbridge:uploaded` (`detail.response`), `scanbridge:saved`, `scanbridge:attached`, `scanbridge:scanned`, `scanbridge:error` (`detail.code`, `detail.message`) and more.

## Without the UI

`ScanBridgeClient` drives the agent directly, for your own interface:

```js
import { ScanBridgeClient, uploadFiles } from '@scanbridge/client';

const client = new ScanBridgeClient();
const status = await client.status(); // { reachable, paired, naps2, ... }
if (!status.paired) {
  const { pairingId } = await client.requestPairing();
  await client.confirmPairing(pairingId, prompt('Code shown by the agent'));
}
const session = await client.createSession();
await session.scan({ driver: 'wia', source: 'feeder', dpi: 300 });
const result = await session.export({ format: 'pdf' });
await uploadFiles('/api/upload', result.files);
```

## Security

The agent listens only on `127.0.0.1`. Each website must be paired once with a 6-digit code shown on the user's computer, and you can restrict which sites may ask. Details: [docs/security.md](https://github.com/tahir242/scanbridge/blob/main/docs/security.md).

## Links

- [GitHub repository](https://github.com/tahir242/scanbridge): full docs, PHP and Laravel SDKs, examples
- [Agent downloads](https://github.com/tahir242/scanbridge/releases/latest)
- [Issues](https://github.com/tahir242/scanbridge/issues)

MIT licence.
