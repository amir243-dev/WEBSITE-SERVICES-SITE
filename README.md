# Amir Abdulsalam — services site

Two pages, one stylesheet, two scripts. No build step, no frameworks, no trackers.

## Run

Open `index.html`. Everything works from disk.

## One thing left to fill

`assets/js/config.js` → `email`. Until it's set, email rows stay hidden and the
composer offers WhatsApp and copy only. Nothing on the page announces the gap.

WhatsApp, portfolio, GitHub and all project links are already written into the HTML,
so they work with JavaScript off.

## Turning animations off

Each effect has one switch in `config.js` under `motion`, and one named block in
`assets/css/site.css`. Set the switch to `false`, or delete the block. Nothing else breaks.

| Switch     | CSS class        | What it does                                                       |
| ---------- | ---------------- | ------------------------------------------------------------------ |
| blueprint  | `.fx-blueprint`  | Faint ruled grid drifting behind the hero                          |
| lines      | `.fx-lines`      | Headline lines rise out of a mask                                  |
| scramble   | `.fx-scramble`   | Kicker decodes from random glyphs                                  |
| diff       | `.fx-diff`       | Hero `website.diff` finds issues, applies fixes, strikes old lines |
| caret      | `.fx-caret`      | Blinking terminal caret                                            |
| progress   | `.fx-progress`   | Scroll hairline under the header                                   |
| reveal     | `.fx-reveal`     | Sections and list children fade up in sequence                     |
| rolls      | `.fx-rolls`      | Section numbers flicker before settling                            |
| milestones | `.fx-milestones` | 30/40/30 bar grows into place                                      |
| rail       | `.fx-rail`       | Lifecycle dots pop, connectors draw                                |
| magnetic   | `.fx-magnetic`   | Primary buttons lean toward the cursor                             |
| toast      | `.fx-toast`      | Copy feedback with a drawn tick                                    |
| mark       | `.fx-mark`       | AA underline draws in                                              |
| dialog     | `.fx-dialog`     | Enquiry panel entrance                                             |

All of them stand down automatically for `prefers-reduced-motion`.

## Private mark export

Not linked anywhere. Open it with either:

- `index.html#mark`
- `Alt` + `Shift` + `A`

PNG 640 / PNG 1024 are full-bleed squares sized for a circular WhatsApp profile crop.
SVG keeps the bordered web mark.

## Deploy

1. Push to `main`.
2. Repo → Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Custom domain

1. Settings → Pages → Custom domain (GitHub creates `CNAME`).
2. Registrar: apex → four GitHub Pages `A` records; `www` → `CNAME` to `<user>.github.io`.
3. Enable Enforce HTTPS.
4. Update `sitemap.xml`, uncomment the `Sitemap:` line in `robots.txt`, uncomment the canonical tag in both pages.
5. Verify in Search Console, submit the sitemap.

## Test

- Enquiry: validation, live preview, WhatsApp send, copy.
- Case studies open/close by mouse, keyboard, and the close button.
- Mobile menu: link click, Escape, outside click.
- Mark export downloads at both sizes.
- 360 / 768 / 1440, keyboard-only pass, Lighthouse mobile.
