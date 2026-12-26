# LinkGuard: build plan

> **Paste a link and see what it's hiding.** The first check happens on your device, so the link never leaves it.

"LinkGuard" is a working name. Browser extensions already use it, so consider another before buying a domain.

---

## 1. What makes it different

Large link checkers already exist. VirusTotal compares a link against many security services, and urlscan.io opens the page and records it. Don't try to beat them at detection. Win on these three things:

| Promise | What a visitor sees | What an engineer sees |
|---|---|---|
| **It explains** | The link pulled apart, with the trick highlighted in plain words | A rule engine with a reason for every point |
| **It's private** | The instant check still works in airplane mode | Rust running in the browser through WebAssembly |
| **It's honest** | "No warning signs found", never "safe" | Published accuracy, including what it misses |

### How each visitor experiences it

| Visitor | What they do | What they should remember |
|---|---|---|
| **Recruiter, one minute** | Clicks an example and sees the fake part light up | "I'd send this to my parents" |
| **Hiring manager, five minutes** | Plays the quiz, then forwards a link to the Telegram bot | "One engine, several products" |
| **Engineer, thirty minutes** | Reads how the scanner opens hostile links safely | "They understand security" |

---

## 2. How it uses phishlint

LinkGuard contains **no detection rules of its own**. They all live in phishlint, so one fix improves everything.

| Part | Gets phishlint from |
|---|---|
| Website | npm, running in the browser |
| Telegram bot | npm, running on the server |
| Deep scanner (Rust) | crates.io |

**What phishlint gives you today:** a score from 0 to 100, a verdict, reasons, the real host and the registered domain.

**What it needs first:**
1. Fix the two known misses: `google.com/url?q=https://paypa1.com` and `sites.google.com/view/paypal-login`. An earlier note also listed `paypal.co`, but it uses PayPal's own name servers, so scoring it 0 is correct. Add it to the tests as a link that must **not** be flagged.
   Also decide what to do with brand names on two-letter endings: `paypal.io` and `netflix.co` score 0, while `paypal.xyz` scores 50. Check who owns such names before adding a rule, because brands register many of them.
2. Package the WebAssembly version for npm and test it in a real browser. It has only been tested in Node.
3. Later, return **which characters** triggered each reason. Without that, the site can highlight only the real domain.

---

## 3. Features

### Version 1: instant check, no server needed
- Paste a link and get a verdict with reasons
- **Link X-ray:** the link split into coloured parts, with "You would really go to **secure-login.xyz**"
- Paste a whole message, and every link in it is checked
- **QR codes:** upload or scan one, and it's read on the device
- Example links to try, using invented or harmless addresses
- **"I already clicked it":** short steps on what to do next
- Works offline, on phones, and in light and dark mode
- **Android share button:** share a link from WhatsApp straight to LinkGuard

### Version 2: reach
- **Telegram bot:** forward a message and get a verdict with reasons
- **"Spot the phish" quiz:** 10 links, a score to share, and an explanation after each

### Version 3: deep scan
- Follows redirects and shows each stop
- Domain age: "Registered 3 days ago"
- Certificate details and known-threat lists
- Bot for groups: reacts to suspicious links and replies only to high-risk ones

### Later, only if people ask
- Browser extension, Discord, Slack, public API, page screenshots

### Leaving out on purpose
- Accounts, a public feed of scanned links, and an AI chatbot. They add risk or work without supporting the three promises.

---

## 4. Technology

| Part | Choice | Why |
|---|---|---|
| Website | Next.js, TypeScript, Tailwind | You know it well |
| Instant check | phishlint through WebAssembly, in a Web Worker | Private, fast, and never freezes the page |
| Telegram bot | A webhook route in the same Next.js app | No extra server for versions 1 and 2 |
| Deep scanner | A small Rust service (Axum) | Reuses phishlint directly and builds your Rust skills |
| Database | PostgreSQL, from version 3 only | Short-lived results, rate limits and group settings |
| Hosting | Vercel for the site; a small server for the scanner | The scanner must be kept separate |

The bot is in TypeScript rather than Rust, which I suggested earlier. That lets its Telegram code move into the shared `channels` package for Remindly.

```
apps/web/          site, quiz and Telegram webhook
packages/telegram/ message handling, ready to share with Remindly
services/scanner/  Rust service that opens links safely
infra/             Docker files
docs/              design notes and threat model
```

---

## 5. How a check works

```
Paste a link
   |
   v
phishlint in the browser  --> instant verdict (nothing sent)
   |
   | only if the person presses "Deep scan"
   v
API --> isolated scanner --> redirects, age, certificate, threat lists
   |
   v
Updated verdict, with each new finding added
```

**Rules for the verdict**
- A deep scan can **raise** the risk. It never lowers it, because scam sites often show scanners a harmless page.
- A threat list match means high risk.
- A failed lookup shows "couldn't check", never a pass.
- Run phishlint on every redirect stop, not just the first link.

---

## 6. The hard part: opening hostile links safely

A public service that opens any link can be tricked into attacking its own network. This is called SSRF, and solving it well is your strongest security story.

| Danger | Protection |
|---|---|
| Link points to a private address | Allow only public IP addresses, for both IPv4 and IPv6 |
| Address changes between check and connection | Resolve once, check it, then connect to **that exact IP** |
| A redirect leads somewhere private | Turn off automatic redirects and recheck every stop |
| Cloud server secrets | Block metadata addresses in code **and** in the firewall |
| Endless or huge responses | At most 10 stops, 5 seconds each, 15 in total, 256 KB read |
| Odd protocols | Only `http` and `https`, on ports 80 and 443 |
| Scanner gets broken into | Separate container, no secrets, read-only, no access to the database |
| Used to attack others | Limits per visitor and per target site |

**Also warn people before a deep scan:** opening a link can use up a one-time login, confirm an address or unsubscribe someone. Never deep scan automatically.

**Known limit:** the scanner follows normal and `meta refresh` redirects, but not ones made by JavaScript.

---

## 7. Outside services

Checked on 26 December 2026. Read the current terms before using each one.

| Service | Used for | Watch out for |
|---|---|---|
| RDAP | Domain age | Free, but `.io`, `.co` and `.de` aren't in the official directory. Show "unknown" |
| Google Safe Browsing | Known threats | Non-commercial use only, and requires credit and warning text. A paid product needs Web Risk |
| URLhaus | Malware links | Needs a free key; it covers malware more than phishing |

Lookups can send the link, or part of it, to another company. Say so next to the button.

---

## 8. Telegram bot

- **Forwarded message:** finds every link and replies with verdicts and the main reason.
- **Several links:** one reply, riskiest first.
- **Hidden links:** checks the real address behind linked text, and warns if the text shows a different site.
- **Safe replies:** writes links as `example[.]com` with previews off, so nobody taps one by mistake.
- **Groups:** needs admin rights, or privacy mode turned off, to see ordinary messages. Explain this when it joins.
- **Security:** verify Telegram's secret header, ignore repeated updates, and never store message text.

---

## 9. Site safety and quality

- Show pasted links as plain text. Never make them clickable or load anything from them.
- Keep links out of analytics, logs and error reports.
- Put shared results after `#` in the address, so the server never receives them.
- Use a strict Content Security Policy that allows WebAssembly.
- Don't rely on colour alone: use icons and words too.

| Area | Target |
|---|---|
| Instant check | Under 50 ms on a mid-range phone, once loaded |
| WebAssembly size | Under 500 KB compressed; measure it in step 0 |
| Accessibility | WCAG 2.2 AA |
| Deep scan | 95% finish within 10 seconds |

### Tests that matter most
- **Same answer everywhere:** one list of links gives the same result in Rust, the browser and the bot
- **Privacy:** a browser test fails if an instant check sends any network request
- **Attack suite:** a local hostile server tries private addresses, changing DNS, redirect loops and huge pages
- **Accuracy:** rerun on fresh phishing and popular-site lists for each phishlint release

**Be open about accuracy.** On 22 December, phishlint flagged 81% of one phishing list but only 37% of another, with 1.3% false alarms on popular sites. Publish both numbers. Honesty here will impress an engineer more than one flattering figure.

---

## 10. Docker

The website runs with `npm run dev`. From step 5, one command starts the full system:

```
docker compose up
```

| Service | Job |
|---|---|
| `web` | Site and bot webhook |
| `scanner` | Rust service on its own network, non-root and read-only |
| `db` | PostgreSQL |
| `hostile` | Fake dangerous server, for tests only |

---

## 11. Build order

| # | Step | Done when |
|---|---|---|
| **0** | **phishlint release:** fix the 2 misses, npm package, browser test | Installs from npm and crates.io; false alarms haven't risen |
| **1** | **Instant check:** paste, verdict, X-ray, examples | Live online; the privacy test passes; works in airplane mode |
| **2** | **Everyday use:** messages, QR codes, share button, "I already clicked" | Sharing from WhatsApp works on your Android phone |
| **3** | **Telegram bot:** private chats | Forwarded links, including hidden ones, get a correct reply |
| **4** | **Quiz and first write-up** | Someone non-technical finishes the quiz without help |
| **5** | **Safe scanner:** redirects only | Every attack in the suite is blocked, inside Docker |
| **6** | **Deep scan:** age, certificate, threat lists | Each source can fail without breaking the result |
| **7** | **Group bot** | Quiet on normal links; tested in a real group |

**Add it to your portfolio after step 1**, then update it as you go. Steps 1 to 4 need no server of your own, so it's a complete project even if you stop there. Never put step 6 online before step 5's attack suite passes.

---

## 12. Main risks

| Risk | Answer |
|---|---|
| People trust it too much | Never say "safe", and always show the limits |
| Real brands get flagged | "Report a mistake" button; add each case to phishlint's tests |
| Scammers test links against it | Accept it: the engine is already public, and the rules aren't the only defence |
| Hosting complaints about scanning | Clear user agent, contact page and strict limits |

---

## 13. How to show it

- **Hero demo:** `paypal.com.secure-login.xyz` typed out, then the real domain lights up
- **60-second video:** paste, X-ray, forward to Telegram, deep scan
- **Write-ups:** "Running Rust in the browser so links stay private" and "How I open hostile links safely"
- **CV line:** "Built and published a Rust phishing-link engine, reused in a private in-browser checker, a Telegram bot and an SSRF-hardened scanner."

---

## 14. Building it with Claude Code

Start with phishlint, in its own project:

> Read LINKGUARD-PLAN.md. Do step 0 only, on a new branch: fix the two known misses, add `paypal.co` as a must-not-flag test, then prepare the npm package and a real browser test. Compare accuracy before and after. Don't publish anything.

You publish it yourself, because that needs your npm and crates.io accounts. A published version can't be replaced, so test the packaged files first.

Then, in a new `linkguard` folder:

> Read LINKGUARD-PLAN.md. Build step 1 only, on a new branch. Write the "done when" tests first. Don't copy any detection rules into this project. Show me the results and anything in the plan that was wrong.

---

## Sources

- SSRF: [OWASP prevention guide](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- Google: [Safe Browsing](https://developers.google.com/safe-browsing), [terms](https://developers.google.com/safe-browsing/terms)
- [URLhaus API](https://urlhaus-api.abuse.ch/), [RDAP directory](https://data.iana.org/rdap/dns.json)
- Telegram: [Bot API](https://core.telegram.org/bots/api), [privacy mode](https://core.telegram.org/bots/features#privacy-mode)
- Android share button: [MDN share_target](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/share_target)
