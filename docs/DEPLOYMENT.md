# Deployment

## 1. Put the code on GitHub

Create an empty repository named `mantra-mangalya-ui` on GitHub (no README, licence or .gitignore). In this folder run:

```sh
git remote add origin https://github.com/mantramangalya/mantra-mangalya-ui.git
git push -u origin main
```

GitHub Desktop also works: File > Add local repository, choose this folder, then Publish repository.

## 2. Connect Cloudflare

In the Cloudflare dashboard, open **Workers & Pages**, create an application, and connect this GitHub repository.

| Setting        | Value                 |
| -------------- | --------------------- |
| Name           | `mantra-mangalya-ui`  |
| Build command  | `npm run build`       |
| Deploy command | `npx wrangler deploy` |

The name must match `name` in `wrangler.jsonc`. The site then opens at `https://mantra-mangalya-ui.<your-subdomain>.workers.dev`, and every push to `main` publishes again.

## 3. Test

- Open About and Contact in both languages on a phone.
- Send one query and one call back request, check both rows in the Google Sheet, then delete them.
- Check that the confirmation email arrives.

## Move mantramangalya.in here

All pages are rebuilt. Before moving the domain, check every page on the workers.dev address, and make sure the messages from the Google Sheet show on Community.

1. In `src/config/site.ts`, set `allowSearchEngines` to `true` and `analytics.enabled` to `true`.
2. Move the domain's DNS to Cloudflare and add it to this Worker as a custom domain.
3. In Google Search Console, submit `https://mantramangalya.in/sitemap-index.xml` and ask Google to index the Home page again. Google then starts to pick up the picture of Kuvempu; this can take days or weeks.

## Email wording

Apps Script reads the confirmation email wording from `https://mantramangalya.in/data/email-templates.json`. Until the domain moves, that is the file in the **old** repository. The copy in `public/data/` keeps the emails working after the move. If you change the wording before then, change both.
