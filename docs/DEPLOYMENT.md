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

## Test a branch before it goes live

Every branch other than `main` gets its own test address. The live website does not change.

1. In Cloudflare: **Workers & Pages** > `mantra-mangalya-ui` > **Settings** > **Build** > **Branch control**. Preview builds must be on, and the production branch must be `main`.
2. The preview command is `npx wrangler preview`. It needs the `previews` line in `wrangler.jsonc`.
3. Push to the branch. The address is `https://<branch>-mantra-mangalya-ui.<your-subdomain>.workers.dev`.

Test addresses are hidden from search engines and not counted as visitors, but forms there are saved to the **real** Google Sheet. Use the name "Test" and delete the row afterwards.

To publish, merge the branch into `main`.

## Domain

DNS for mantramangalya.in is managed in Cloudflare. The domain stays registered at Hostinger.

- `mantramangalya.in` and `www` are custom domains of the `mantra-mangalya-ui` Worker.
- `admin` points to GitHub Pages and must stay "DNS only".
- Search engine listing and visitor counts are switched on in `src/config/site.ts`.

## Email wording

Apps Script reads the confirmation email wording from `https://mantramangalya.in/data/email-templates.json`. Until the domain moves, that is the file in the **old** repository. The copy in `public/data/` keeps the emails working after the move. If you change the wording before then, change both.
