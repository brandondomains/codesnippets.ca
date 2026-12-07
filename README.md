# CodeSnippets.ca

Curated static index and interactive workbench of self-contained code snippets, utilities, and shell recipes—powered by Jekyll, build-time Rouge syntax highlighting, and automated GitHub Gist synchronization.

## Local Development

```bash
bundle install
bundle exec jekyll serve --livereload
```

## Syncing from GitHub Gists

Run the sync script locally (requires Python 3.10+, zero external pip packages):

```bash
python3 scripts/sync_gists.py --username brandonhimpfen --prune
```

Optional environment variable `GITHUB_TOKEN` (or `GIST_SYNC_TOKEN` in GitHub Actions) increases the GitHub REST API rate limit from 60 to 5,000 requests/hour and allows reading secret gists if desired (`--include-secret`).

### Gist Conventions

- **Description format:** `Title — Short summary of what the snippet solves.` (split on ` — ` or ` - `).
- **Tags:** Include hashtags anywhere in the Gist description (e.g. `#python #retry #stdlib`) or include a `tags:` line in an optional `README.md` file inside the Gist.
- **Opt-out:** Add `#nosync` or `#private` to a Gist description to skip syncing it to the public site.
