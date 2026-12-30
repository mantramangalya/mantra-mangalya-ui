# mantra-mangalya-ui

Website of Kuvempu Mantra Mangalya, in Kannada and English. Built with [Astro](https://astro.build) and hosted on Cloudflare Workers. Forms are saved to the existing Google Sheet through the existing Google Apps Script.

All pages are rebuilt. The steps to move mantramangalya.in here are in `docs/DEPLOYMENT.md`.

## What to edit

| To change                                  | Edit                                      |
| ------------------------------------------ | ----------------------------------------- |
| Email, social links, backend URL, switches | `src/config/site.ts`                      |
| Menu items                                 | `src/config/navigation.ts`                |
| Wedding assistant                          | see `docs/CONTENT-GUIDE.md`               |
| Topics in the query form                   | `src/config/topics.ts`                    |
| Districts in the contact form              | `src/config/districts.ts`                 |
| About page text                            | `src/content/about/kn.yaml` and `en.yaml` |
| Quotes                                     | `src/content/quotes/quotes.yaml`          |
| Labels, buttons and form messages          | `src/i18n/kn.json` and `en.json`          |
| Photos                                     | `src/assets/images/`                      |
| Colours, fonts and text sizes              | top of `src/styles/global.css`            |
| Wording of confirmation emails             | see the note in `docs/DEPLOYMENT.md`      |

Step-by-step help is in [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md). Hosting is in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Run it on your computer

Needs Node.js 22.23.4 or newer.

```sh
npm install
npm run dev        # opens at http://localhost:4321/about/
```

| Command           | What it does                                                  |
| ----------------- | ------------------------------------------------------------- |
| `npm run build`   | Builds the site into `dist/`                                  |
| `npm run preview` | Serves `dist/` as Cloudflare will, with redirects and headers |
| `npm run check`   | Finds type and template errors                                |
| `npm test`        | Tests form rules and the data sent to the backend             |
| `npm run format`  | Tidies the code style                                         |

Forms on your computer send to the **real** Google Sheet.

## Folder structure

```
.github/workflows/   checks that run on every push
docs/                guides
public/              files served as they are (icons, headers, redirects, email wording)
src/
  assets/images/     photos; resized automatically during the build
  components/        about/, assistant/, contact/, layout/ (header, footer), ui/ (shared pieces)
  config/            site settings, menu, form topics
  content/           page text and quotes (YAML)
  i18n/              labels in Kannada and English
  layouts/           page shell: title, search tags, header, footer
  lib/               form rules and backend calls
  pages/             one file per page; each builds both languages
  scripts/           code that runs in the visitor's browser
  styles/            colours, type and shared styles
tests/               automated tests
```

Kannada pages keep today's addresses (`/about/`). English pages are under `/en/` (`/en/about/`).

## Add the next page

1. Create `src/pages/[...locale]/<page>.astro`, using `about.astro` as the pattern.
2. Put its sections in `src/components/<page>/` and its text in `src/content/`.
3. Add it to `src/config/navigation.ts` if it belongs in the menu.
