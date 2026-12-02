# Kept

Update your CV once. Kept shows which job sites still have an old copy, and puts the new one in the upload box for you.

<p>
  <img src="docs/popup-light.png" width="300" alt="Kept popup: your CV at version 1, Mercor and Wellfound current, Upwork and micro1 behind">
  &nbsp;
  <img src="docs/popup-dark.png" width="300" alt="Kept popup in dark mode, on a site's upload page, offering to put version 2 in">
</p>

## Why

If you apply on Mercor, micro1, Wellfound, Upwork and a few others, every change to your CV means going back to each site and uploading it again. After a few rounds you lose track of which site has which copy.

Kept gives every CV you save a version number. For each site you add, it remembers which version that site has. One look tells you where you're behind.

## How it works

1. **Save your CV.** It becomes v1. Next time you change it, save it again and it becomes v2.
2. **Add your sites.** Open the page where a site asks for your CV, click Kept, and add it.
3. **Update.** When a site is behind, open its upload page and click **Put v2 in this page**. Kept finds the upload box and puts your file in it, the same as if you had picked it yourself.
4. **Save on the site, then tell Kept.** Kept never presses save for you. Once you've saved it on the site, click **I saved it** and the site is marked current.

## Privacy

- Your CV stays in your browser's storage. Nothing is sent anywhere, and there's no account.
- Kept has no access to any website on its own. It uses `activeTab`, so it can only touch the page you're on, and only when you click it.
- It never logs in, never stores passwords and never submits forms.

## Run it locally

```bash
npm install
npm run dev            # Chrome, with live reload
npm run dev:firefox    # Firefox
npm run build          # production build in .output/chrome-mv3
```

To load a build by hand: open `chrome://extensions`, turn on Developer mode, click **Load unpacked** and choose `.output/chrome-mv3`.

## Tests

The end-to-end test loads a test build into Chromium and runs the whole flow on local pages that copy the common upload patterns: a plain file input, a hidden input inside a drop area, a drop-only area, and a page with no upload box. It runs in light and dark mode.

```bash
pip install playwright && playwright install chromium
npm run test:e2e
```

The test build (`--mode e2e`) is the only one with access to `localhost`. The production build has no host permissions.

## Built with

WXT, React 19, TypeScript, Tailwind CSS 4, IBM Plex Sans and Mono. Brand rules are in [brand/BRAND.md](brand/BRAND.md).

## Limits

- Some sites build their upload box in unusual ways. If Kept can't find it, it says so, and you can upload the normal way.
- Phone browsers mostly don't support extensions, so Kept is for desktop browsers.
