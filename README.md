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

This needs the [GitHub CLI](https://cli.github.com), signed in. It searches GitHub for the `blood-lang` and `blood` topics and for projects that say they're written in Blood, keeps those with at least 3 stars, checks each for `.blood` files, and rewrites `data/apps.json`. Restart the server to show the changes.

To add a project the searches miss, put its `owner/name` in `data/include.json`. It still needs a description and `.blood` files.

New projects get a category guessed from their description. To correct one, or hide it with `skip`, edit `data/categories.json` and sync again.

## Files

| File | What it does |
|---|---|
| `main.blood` | Starts the server |
| `web.blood` | Routes and responses |
| `views.blood` | HTML pages |
| `catalog.blood` | Search, sorting and paging |
| `sync.blood` | Reads projects from GitHub |
| `classify.blood` | Guesses categories |
| `static/` | Stylesheet and icon |

To deploy, run `blood build bloodapps.main -o bloodapps` and copy the binary with `data/` and `static/`. Start it from the folder that holds them.

## Addresses

| Path | Page |
|---|---|
| `/`, `/page/2` | Every project |
| `/category/ai-agents`, `/category/ai-agents/page/2` | One category |
| `/projects/owner/name` | One project |
| `/about` | How to get listed |
| `/api/listings` | JSON; takes `q`, `category`, `sort` and `page` |

Search and sorting stay in the query string: `/category/ai-agents?q=mcp&sort=newest`.
