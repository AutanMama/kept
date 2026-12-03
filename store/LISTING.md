# Chrome Web Store listing

Copy each field into the Chrome Web Store developer dashboard.

## Package

Upload `.output/kept-0.1.0-chrome.zip` (made with `npm run zip`).

## Store listing

**Name:** Kept

**Summary** (132 characters max):
Update your CV once. Kept shows which job sites still have an old copy and puts the new one in for you.

**Description:**

You change your CV, then go back to Wellfound, Mercor, LinkedIn and the rest to upload it again. After a few rounds you lose track of which site has which copy.

Kept gives every CV you save a version number and remembers which version each job site has. One look tells you where you're behind.

HOW IT WORKS
1. Save your CV. It becomes v1. Changed something? Save it again and it's v2.
2. Tick the job sites you use, or add any site from its upload page.
3. Click Update all. Kept opens each site that's behind, finds the upload box and puts your new CV in. You check and save.

If a site wants you signed in first, Kept tells you. Sign in, press Retry and it carries on. The first time it finds a site's real upload page, it remembers it.

PRIVATE BY DESIGN
• No account and no server. Your CV stays in your browser.
• Kept asks for access only to the job sites you add.
• It never logs in for you, never stores passwords and never submits a form.

Free and open source: github.com/AutanMama/kept

**Category:** Productivity (Workflow & planning)
**Language:** English

**Images:**
- Icon: `public/icon/128.png`
- Screenshots (1280×800): `store/screenshot-1-sites.png`, `store/screenshot-2-update-all.png`, `store/screenshot-3-pick-sites.png`
- Small promo tile (440×280): `store/promo-small-440x280.png`

**Website:** the Vercel address of the landing page
**Support URL:** https://github.com/AutanMama/kept/issues

## Privacy practices

**Single purpose:**
Keep the user's CV up to date on the job sites they choose, by tracking which CV version each site has and putting the newest version into each site's upload box.

**Permission justifications:**
- `storage`: saves the user's CV versions and their list of job sites in the browser.
- `unlimitedStorage`: CV files are PDFs or Word documents and Kept keeps the last five, which can pass the default storage limit.
- `activeTab`: puts the CV into the upload box of the page the user is on, when they click Kept there.
- `scripting`: runs the short script that places the CV file into a site's upload box.
- Optional host permissions (`*://*/*`): requested one site at a time, only for the job sites the user adds, so Update all can open those sites and put the CV in. Kept never asks for all sites at once.

**Remote code:** No, Kept does not use remote code.

**Data usage:** leave every data type unticked. Kept stores the CV and site list only on the user's device and never sends them anywhere, which the store does not count as collecting.

Then tick the three statements: data is not sold, not used for anything unrelated to the single purpose, and not used for credit or lending.

**Privacy policy URL:** the landing page address + `/privacy`
