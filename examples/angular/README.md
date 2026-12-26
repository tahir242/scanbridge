# ScanBridge + Angular

An Angular app (standalone component) that uploads scans to the Express example.

```bash
# the API: the Express example
cd ../express && npm install && npm start
# this app, in another terminal
cd ../angular && npm install
npm start        # http://localhost:4200, /api is proxied to http://localhost:3000
```

You also need [NAPS2](https://www.naps2.com/download) and the [ScanBridge agent](../../docs/installation-windows.md#2-scanbridge-agent-each-users-computer)
on the computer the scanner is connected to.

- `src/main.ts`: imports `@scanbridge/client/ui` to register the element.
- `src/app/app.ts`: `CUSTOM_ELEMENTS_SCHEMA` and the `scanbridge:uploaded` listener.
- `proxy.conf.json`: proxies `/api` to port 3000.