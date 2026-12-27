# LinkGuard

Paste a link and see whether it looks like phishing. The check happens on your device.

```
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |
| `npm test` | Runs the unit tests |
| `npm run build` | Builds the site |
| `npm run test:browser` | Runs the browser tests on that build, using the installed Google Chrome |

## How it works

- **Checks:** every rule lives in [phishlint](https://github.com/NahomT23/phishlint), which runs in the
  browser. `lib/checker.ts` is the only file that calls it.
- **Messages:** `lib/find-links.ts` finds the links in pasted text, and the riskiest is shown first.
- **QR codes:** `lib/read-qr.ts` reads them from a picture, on the device.
- **Offline and sharing:** `public/sw.js` saves the site for use with no connection. Once LinkGuard is
  installed on Android, it also receives links from the share menu. It runs only in the built site, not in
  `npm run dev`.

The design and the plan are in `docs/`.
