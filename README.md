# Math LMS

**Live app**: https://hlcmathlms.vercel.app

## Development

You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Painted artwork

Painted pictures are optional. Until one is listed in `src/lib/art.ts`, the site draws the carved-wood version.

1. **Navigation icons.** Crop each round icon from the reference sheet to a square. Export a 256 × 256 PNG with the area outside the ring transparent. Name them `dashboard.png`, `courses.png`, `homework.png`, `leaderboard.png`, `mistake-vault.png`, `badges.png`, `shop.png`, `gacha.png` and `signout.png`, and put them in `public/art/nav/`. Then list them in `ART.nav`, keyed by route, for example `"/courses": "/art/nav/courses.png"`.
2. **Banner scenes** (the shopkeeper, the wizard with the scroll, the badge shelf). Export only the picture inside the frame, about 1600 × 600, as JPG or WebP, with no text. Put them in `public/art/banners/` and list them in `ART.banners`. The site adds the carved frame and the title.
3. **Wizard.** Remove the white background, export a PNG about 800 × 800, save it as `public/art/wizard.png`, and set `wizard: "/art/wizard.png"`.
4. **Chests.** One closed and one half open, on a transparent background, the same size and position in both files: `public/art/chest-closed.png` and `public/art/chest-open.png`.
