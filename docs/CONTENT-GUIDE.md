# Content guide

You can make all of these changes on github.com: open the file, select the pencil icon, edit and commit. Once Cloudflare is connected, the site updates by itself. If something is wrong in the file, the build stops and the live site stays as it was.

## Change text on the About page

Open `src/content/about/kn.yaml` (Kannada) or `en.yaml` (English) and change the words only. Keep the names before each colon and the spaces at the start of each line.

To add a paragraph, copy an existing one, including its `- >-` line:

```yaml
paragraphs:
  - >-
    First paragraph.
  - >-
    New paragraph.
```

## Add a quote

In `src/content/quotes/quotes.yaml`, copy a whole block and give it a new `id`:

```yaml
- id: quote-7
  author:
    kn: ಕುವೆಂಪು
    en: Kuvempu
  text:
    kn: |-
      ಮೊದಲ ಸಾಲು
      ಎರಡನೇ ಸಾಲು
    en: |-
      First line
      Second line
```

## Replace a photo

Upload the new photo to `src/assets/images/about/` with the **same file name** as the old one. Sizes for phones and computers are made during the build, and location data is left out of the published copies. The original stays in the repository, so remove location data first if the repository is public.

## Change the Guidance pages

| What                     | Where                                                   |
| ------------------------ | ------------------------------------------------------- |
| Wedding steps            | `src/content/guidance/steps.yaml`                       |
| Questions and answers    | `src/content/guidance/faq.yaml`                         |
| Marriage code            | `src/content/guidance/marriage-code/kn.yaml`, `en.yaml` |
| Videos                   | `src/content/guidance/videos.yaml`                      |
| Wedding photos           | add or delete files in `src/assets/images/gallery/`     |
| Venues, guests, comments | the Google Sheet; the website shows changes by itself   |

The numbers on the Guidance page ("19 photos", "22 questions") are counted automatically.

Remove the location from phone photos before adding them, because it can show where a family lives.

After changing the marriage code, the Word file updates by itself. The PDF needs one more step on a
computer with Chrome: `npm run build && npm run pdf`. The tests fail if this is forgotten.

## Change the wedding assistant

| What                                  | Where                                                    |
| ------------------------------------- | -------------------------------------------------------- |
| Steps and timings of the wedding plan | `src/content/assistant/plan.yaml` (`due` is days before) |
| Answers to typed questions            | `src/content/guidance/faq.yaml`                          |
| Menu, planner questions, buttons      | `assistant` in `src/i18n/kn.json` and `en.json`          |
| Venues and guests                     | the Google Sheet                                         |

The assistant does not use AI. It compares the typed words with each question and its `keywords` in
`faq.yaml`. When people ask something in other words, add those words to `keywords`.

A plan sent with "Send to our team" arrives in the Queries tab like any other query.

## Change the Community page

Messages from couples and other people are in the **CommunityMessages** tab of the Google Sheet.

| Column  | What to write                                                             |
| ------- | ------------------------------------------------------------------------- |
| Section | `Couple` or `Person`                                                      |
| Message | Press Alt + Enter for a new line. Text inside "double quotes" shows bold. |
| Photo   | A file name from `public/images/community/`, or a full `https://` link    |
| Enabled | `Y` shows the message, `N` hides it                                       |

If only one language is filled in, both languages show it. The couple photos at the top of the page
are the files in `src/assets/images/couples/`.

The Apps Script backend sends them to the website with `?action=messages`.

## Change the Home page

- Well-known couples: `src/content/home/celebrities.yaml`
- Films and events: `src/content/home/mainstream.yaml`
- Their photos: `src/assets/images/home/`, with the entry's `id` as the file name
- Introduction, core ideals and quotes come from the About page files.
- The picture for Google and shared links: `public/kuvempu-mantra-mangalya.jpg` (1200 x 630)

## Add a file to Downloads

1. Upload it to a folder inside `src/assets/downloads/`.
2. In `src/content/downloads/downloads.yaml`, copy a block under `items` and change the file name and titles.

Images get a preview automatically. For Word and PDF files, also upload a small picture and name it under `preview`.

## Change a label, button or message

Edit `src/i18n/kn.json` and `src/i18n/en.json`. Both files need the same entries.

## Change an email address, link or form topic

- Links and email: `src/config/site.ts`
- Districts: `src/config/districts.ts`. `en` is what the Google Sheet stores in the Place column.
- Form topics: `src/config/topics.ts`. Change only the `kn` and `en` labels; `value` is what the Google Sheet stores.
