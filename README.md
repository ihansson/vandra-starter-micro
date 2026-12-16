# Vandra micro site starter

A few pages for a launch, an event or a campaign, with the content kept as files in this repository and edited with [Vandra](https://github.com/ihansson/vandra). There is no account, server or database: the site is a static build you can host anywhere.

It comes with an example site for Tidelight, a made-up festival of light, so you can see every part working before you make it yours.

![The home page of the example site, in the light scheme](screenshots/home-light.png)

| Light | Dark |
| ----- | ---- |
| ![The Studio editing the home page, with the live preview beside it](screenshots/studio-light.png) | ![The same, in the dark scheme](screenshots/studio-dark.png) |
| ![The visit page](screenshots/visit-light.png) | ![The visit page, in the dark scheme](screenshots/visit-dark.png) |

## Start

Vandra is not on npm yet, so this starter uses the packages of a local checkout of the [Vandra repository](https://github.com/ihansson/vandra), which must sit beside it in the same folder (`../vandra-cms`), built with `pnpm build`. Once Vandra is published, the `link:` lines in `package.json` become ordinary versions. You need Node 22.13 or later and pnpm.

```sh
# once, in the folder that holds this starter
git clone https://github.com/ihansson/vandra vandra-cms
(cd vandra-cms && pnpm install && pnpm build)
```

```sh
pnpm install
pnpm studio   # the Studio and API on http://127.0.0.1:4321
pnpm dev      # the site on http://localhost:3000, in a second terminal
pnpm build    # vandra check, then a static build in dist/
```

Open the Studio, choose a page and press Preview: the site shows beside the form, updates as you type, and clicking text on it opens the field it came from.

## Where things are

The whole project fits in a handful of files.

| Path                           | What it is                                                            |
| ------------------------------ | --------------------------------------------------------------------- |
| `schema.ts`                    | The content model: one page type and one settings document            |
| `vandra.config.ts`             | Where content and uploads are kept, and the preview addresses         |
| `content/`                     | Published content, one JSON file per document. Commit it              |
| `public/media/`                | Published uploads. Commit them                                        |
| `.vandra/`                     | Drafts, new uploads and cache, on this machine only. Ignored by git   |
| `src/lib/vandra.ts`            | The queries the site makes. Their types are inferred from `schema.ts` |
| `src/components/Section.astro` | How each kind of section is drawn                                     |
| `src/styles/site.css`          | The whole look, in light and dark                                     |
| `scripts/`                     | The example content and the pictures it uses                          |
| `.mcp.json`                    | Lets a coding agent read and edit content through `vandra mcp`        |

## The content model

A **page** has a title and a slug, a top part (eyebrow, heading, intro, picture and a button) and a list of **sections**, each one a band across the page:

| Section     | For                                                                   |
| ----------- | --------------------------------------------------------------------- |
| `text`      | A heading beside rich text: paragraphs, lists, links and tables       |
| `cards`     | A grid of cards, each with a picture, a label, a title and a sentence |
| `questions` | Questions that open to show their answer                              |
| `callout`   | A coloured band with a heading and a button                           |

**Settings** holds the site's name and description, which page is the home page, the navigation, a button for the top right, the accent colour and the footer line. Change the accent colour in the Studio and the whole site follows.

To add a kind of section, add a member to the `sections` union in `schema.ts` and a branch for it in `Section.astro`. TypeScript tells you if a branch reads a field the schema does not have.

## Make it yours

Edit the pages in the Studio, or ask an agent to over MCP. To start from nothing instead, stop the Studio, delete `content/` and everything in `public/media/` except `.gitkeep`, then create a page and set it as the home page in Settings.

To get the example back, run `pnpm seed -- --reset` with the Studio stopped. `scripts/seed.ts` writes the content the same way an editor would, and `scripts/art.ts` draws the pictures.

## Save, publish, deploy

| Step    | What happens                                | Where the content is                 |
| ------- | ------------------------------------------- | ------------------------------------ |
| Save    | The Studio saves a draft                    | `.vandra/drafts`, on this machine    |
| Publish | The draft is validated and becomes the file | `content/`, as an uncommitted change |
| Deploy  | You commit and push                         | The repository, then the live site   |

Drafts are never committed, so an unfinished page cannot reach the site. Uploads follow the same rule: a new upload waits in `.vandra/assets` and moves into `public/media/` when the first page that uses it is published, so commit `public/media/` together with `content/`.

`pnpm build` runs `vandra check` first, which validates every document and stops the build if one is broken. Any static host can serve `dist/`, such as Netlify, Vercel, Cloudflare Pages, or GitHub Pages with a custom domain. The deploy guides in the [Vandra docs](https://github.com/ihansson/vandra/tree/main/docs) cover each one.

## Screenshots

`screenshots/` holds pictures of the example site and the Studio in light and dark, for the Vandra website. The site does not use them, and a project made from this starter can delete them.

## Licence

MIT. The example pictures were drawn for this starter and can be used freely.
