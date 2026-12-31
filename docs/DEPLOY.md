# Putting LinkGuard online

The site goes on Vercel's free Hobby plan, as the build plan suggests. Vercel builds Next.js sites with no
extra setup, and LinkGuard needs no database, no secret keys and no environment variables. Hobby is for
personal, non-commercial use only.

A plain file host such as GitHub Pages isn't enough: it can't send the security headers set in
`next.config.ts`.

## 1. Release to `main`

Vercel publishes whatever is on `main`.

1. Merge the open feature pull requests into `development`.
2. Open a pull request from `development` into `main`, and wait for its checks to pass.
3. Merge it with a **merge commit**, not a squash.

## 2. Create the site (once)

1. Sign in at <https://vercel.com> with the GitHub account that owns the repository, on the Hobby plan.
2. Choose **New Project** and import `NahomT23/linkguard`. If it isn't listed, give Vercel access to that
   one repository when GitHub asks.
3. Leave every setting as it is. The framework should say **Next.js**, and there are no environment
   variables to add.
4. Press **Deploy**, then copy the address from the project's **Domains** list. Use that one, not the
   longer address of a single deployment, which can ask visitors to sign in.

"LinkGuard" is already used by browser extensions, so consider another name before buying a domain.

## 3. Check the live site

Open the address in a private window, to make sure that it doesn't ask you to sign in. Then run the browser
tests against it, using your own address:

```
SITE_URL=https://your-address.vercel.app npm run test:browser
```

These include the privacy test and the test with no connection.

## 4. Check it on an Android phone

Step 2 of the plan is done only when this works on a real phone.

1. Open the site in Chrome and wait a few seconds, so it can save itself for offline use.
2. In Chrome's menu, choose **Add to Home screen**, then **Install**.
3. In WhatsApp, hold a message that has a link, then choose **Share** and **LinkGuard**. The verdict should
   appear by itself. LinkGuard can take a minute to show up in the share menu after installing.
4. Turn on airplane mode, open LinkGuard from its icon and check a link.
5. Tap the QR button and take a photo of a QR code.
6. Check a link by typing. The keyboard should close and the verdict should be visible.

## 5. Show it

Add the address to the top of `README.md`, to the repository's **About** box on GitHub, and to your
portfolio card.

## Later releases

Merging into `main` updates the live site. Every pull request also gets its own preview address. To undo a
bad release, open the project's **Deployments** on Vercel and roll back to the previous one.
