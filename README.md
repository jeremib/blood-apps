# Blood apps

A searchable directory of open-source projects written in [Blood](https://github.com/anomalyco/blood). The website, the GitHub sync and the tests are all written in Blood too.

```sh
blood run        # http://localhost:8080
blood test
```

Set `SITE_URL` to the public address, such as `https://example.com`, so link previews and canonical links are correct. `PORT` changes the port. `HOST=0.0.0.0` accepts connections from other machines. The server speaks plain HTTP, so put a TLS proxy in front of it before making it public.

## Update the listings

```sh
blood run bloodapps.sync.main
```

This needs the [GitHub CLI](https://cli.github.com), signed in. It searches GitHub for the `blood-lang` and `blood` topics and for projects that say they're written in Blood, and adds projects that [Blood Watch](https://github.com/anomalyco/blood-watch) counts as mostly Blood. It keeps those with at least 3 stars and `.blood` files, reads each one's latest release and README, and rewrites `data/apps.json`. It also updates `data/history.json`, which records when each project was first listed and its stars over the last week, for the New and Trending pages. Restart the server, or deploy again, to show the changes.

To add a project the searches miss, put its `owner/name` in `data/include.json`. It still needs a description and `.blood` files.

### Submissions

The Submit page opens a GitHub issue form. To accept a submission, check the project and add the `approved` label to its issue; this works for issues opened without the form too, as long as they have its "Repository" heading. A workflow then adds it to `data/include.json`, starts a sync and closes the issue. If something is wrong, it says so on the issue and removes the label.

### Screenshots

The sync picks a picture from each README and saves it in two sizes under `static/shots/`. That folder isn't on `main`: run `./worker/shots.sh pull` before a sync or a deploy, and `./worker/shots.sh push` after a sync. To hide a bad picture, add the project to `hide` in `data/screenshots.json`; to choose a better one, add its `repo` and `url` to `use`.

### Featured

The home page features one project a day, in turn, from `data/featured.json`. Pick ones with a good screenshot.

### Categories

New projects get a category guessed from their description. To correct one, or hide it with `skip`, edit `data/categories.json` and sync again.

## Files

| File | What it does |
|---|---|
| `main.blood` | Starts the server |
| `web.blood` | Routes and responses |
| `views.blood` | HTML pages |
| `catalog.blood` | Search, sorting and paging |
| `history.blood` | Remembers when projects were listed and their recent stars |
| `feeds.blood` | RSS, sitemap, `robots.txt` and the README badge |
| `sync.blood` | Reads projects from GitHub |
| `details.blood` | Reads each project's latest release and README |
| `watch.blood` | Reads Blood Watch |
| `readme.blood` | Finds pictures in a README |
| `shots.blood` | Downloads and resizes screenshots |
| `downloads.blood` | Sorts release files by system |
| `classify.blood` | Guesses categories |
| `edge.blood` | WebAssembly exports for Cloudflare |
| `worker/` | Cloudflare Worker that calls them |
| `static/` | Stylesheet, icon and share image |

## Deploy

The site runs on Cloudflare Workers as a WebAssembly module, with `data/apps.json` bundled in:

```sh
brew install llvm lld      # once
npx wrangler@4 login       # once
./worker/shots.sh pull
npx wrangler@4 deploy      # also after each sync
```

`npx wrangler@4 dev --var SITE_URL:` runs the same thing locally. `SITE_URL` in `wrangler.jsonc` is the site's one address: requests to any other host are redirected there. `blood run` doesn't serve the screenshots, so it shows icons in their place.

To run it on your own server instead, run `blood build bloodapps.main -o bloodapps` and copy the binary with `data/` and `static/`. Start it from the folder that holds them.

### Daily sync

`.github/workflows/daily-sync.yml` runs every day at 09:17 UTC: it tests, syncs, commits the data and deploys. It stops without publishing if the listings fall by more than 10%. Start it by hand with `gh workflow run daily-sync.yml`. It commits to `main`, so run `git pull` before you make changes.

It needs two repository secrets: `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` made from Cloudflare's "Edit Cloudflare Workers" template.

## Addresses

| Path | Page |
|---|---|
| `/`, `/page/2` | Every project |
| `/category/ai-agents`, `/category/ai-agents/page/2` | One category |
| `/projects/owner/name` | One project |
| `/new`, `/new/page/2` | Latest projects |
| `/trending` | Most stars gained this week |
| `/submit` | How to get listed |
| `/about` | What a listing means |
| `/badges/owner/name.svg` | README badge for a listed project |
| `/feed.xml` | RSS feed of new projects |
| `/sitemap.xml`, `/robots.txt` | For search engines |
| `/api/listings` | JSON; takes `q`, `category`, `system`, `sort` and `page` |

Search, system and sorting stay in the query string: `/category/ai-agents?q=mcp&system=macos&sort=newest`.
