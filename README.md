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

## Connecting phishlint

Until phishlint is on npm, `lib/checker.ts` returns sample reports for the four example links and
"Not checked yet" for everything else. It is the only file that needs to change.

The design and the plan are in `docs/`.
