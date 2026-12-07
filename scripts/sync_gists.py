#!/usr/bin/env python3
"""
Sync public GitHub Gists into Jekyll _snippets/*.md files for CodeSnippets.ca.

Uses Python's standard library only (urllib, json, pathlib, re, os) so it runs
cleanly in GitHub Actions or locally without extra pip dependencies.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

GITHUB_API = "https://api.github.com"

EXT_LANGUAGE_MAP: dict[str, tuple[str, str]] = {
    ".py": ("Python", "python"),
    ".js": ("JavaScript", "javascript"),
    ".mjs": ("JavaScript", "javascript"),
    ".ts": ("TypeScript", "typescript"),
    ".tsx": ("TypeScript", "tsx"),
    ".rs": ("Rust", "rust"),
    ".go": ("Go", "go"),
    ".sh": ("Bash", "bash"),
    ".bash": ("Bash", "bash"),
    ".zsh": ("Bash", "bash"),
    ".sql": ("SQL", "sql"),
    ".rb": ("Ruby", "ruby"),
    ".php": ("PHP", "php"),
    ".c": ("C", "c"),
    ".cpp": ("C++", "cpp"),
    ".java": ("Java", "java"),
    ".yml": ("YAML", "yaml"),
    ".yaml": ("YAML", "yaml"),
    ".toml": ("TOML", "toml"),
    ".json": ("JSON", "json"),
    ".html": ("HTML", "html"),
    ".htm": ("HTML", "html"),
    ".css": ("CSS", "css"),
    ".scss": ("SCSS", "scss"),
    ".xml": ("XML", "xml"),
    ".htaccess": ("Apache", "apache"),
}

IGNORED_COMPANION_FILES = {"readme.md", "notes.md", "license", "license.md"}


def github_get_json(url: str, token: str | None = None) -> Any:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "CodeSnippets.ca-GistSync/1.0",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_user_gists(username: str, token: str | None = None, include_secret: bool = False) -> list[dict[str, Any]]:
    gists: list[dict[str, Any]] = []
    page = 1
    while True:
        endpoint = f"{GITHUB_API}/users/{urllib.parse.quote(username)}/gists?per_page=100&page={page}"
        batch = github_get_json(endpoint, token=token)
        if not batch:
            break
        for gist in batch:
            if not gist.get("public", True) and not include_secret:
                continue
            gists.append(gist)
        if len(batch) < 100:
            break
        page += 1
    return gists


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "snippet"


def parse_description_and_tags(raw_desc: str, fallback_title: str) -> tuple[str, str, list[str], bool]:
    desc = (raw_desc or "").strip()
    tags = [t.lower() for t in re.findall(r"(?<!\w)#([a-zA-Z0-9_-]+)", desc)]
    skip = any(flag in tags for flag in ("nosync", "private", "ignore"))

    cleaned = re.sub(r"(?<!\w)#[a-zA-Z0-9_-]+", "", desc).strip()
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip(" -—:")

    if " — " in cleaned:
        title, summary = cleaned.split(" — ", 1)
    elif " - " in cleaned:
        title, summary = cleaned.split(" - ", 1)
    elif cleaned:
        title = cleaned
        summary = f"Self-contained {fallback_title} code snippet synced from GitHub Gist."
    else:
        title = fallback_title
        summary = f"Self-contained {fallback_title} code snippet synced from GitHub Gist."

    deduped_tags = list(dict.fromkeys(t for t in tags if t not in ("nosync", "private", "ignore")))
    return title.strip(), summary.strip(), deduped_tags, skip


def pick_primary_and_notes(files_dict: dict[str, Any]) -> tuple[dict[str, Any] | None, str]:
    primary = None
    notes = ""

    for fname, meta in files_dict.items():
        if fname.lower() in {"readme.md", "notes.md"}:
            notes = (meta.get("content") or "").strip()
        elif primary is None and fname.lower() not in IGNORED_COMPANION_FILES:
            primary = meta

    if primary is None and files_dict:
        primary = next(iter(files_dict.values()))

    return primary, notes


def detect_language(filename: str, api_language: str | None) -> tuple[str, str]:
    lower_name = filename.lower()
    if lower_name == ".htaccess" or lower_name.startswith("htaccess"):
        return ("Apache", "apache")
    ext = Path(filename).suffix.lower()
    if ext in EXT_LANGUAGE_MAP:
        return EXT_LANGUAGE_MAP[ext]
    if api_language and api_language.strip():
        clean_lang = api_language.strip()
        return clean_lang, slugify(clean_lang)
    return "Plaintext", "plaintext"


def yaml_quote(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def render_snippet_markdown(gist_detail: dict[str, Any]) -> tuple[str, str] | None:
    files_dict = gist_detail.get("files") or {}
    primary, notes = pick_primary_and_notes(files_dict)
    if not primary:
        return None

    filename = primary.get("filename") or "snippet.txt"
    raw_code = (primary.get("content") or "").replace("\r\n", "\n").replace("\r", "\n")
    if not raw_code.strip():
        return None

    # Expand tabs to 4 spaces so YAML block scalars never encounter tab-indentation errors in Ruby Psych
    code = raw_code.expandtabs(4)

    fallback_title = Path(filename).stem.replace("_", " ").replace("-", " ").strip().title() or filename
    title, summary, tags, skip = parse_description_and_tags(gist_detail.get("description") or "", fallback_title)
    if skip:
        return None

    display_lang, rouge_lang = detect_language(filename, primary.get("language"))
    if display_lang.lower() not in tags:
        tags.insert(0, display_lang.lower())

    gist_id = gist_detail["id"]
    gist_url = gist_detail.get("html_url") or f"https://gist.github.com/{gist_id}"
    updated_iso = (gist_detail.get("updated_at") or gist_detail.get("created_at") or "")[:10]

    base_slug = slugify(Path(filename).stem or filename)
    slug = f"{base_slug}-{gist_id[:6]}"

    indented_code = "\n".join(f"  {line}" if line else "" for line in code.rstrip("\n").splitlines())
    tags_yaml = ", ".join(yaml_quote(t) for t in tags)

    front_matter = [
        "---",
        f"title: {yaml_quote(title)}",
        f"description: {yaml_quote(summary)}",
        f"language: {yaml_quote(display_lang)}",
        f"rouge_lang: {yaml_quote(rouge_lang)}",
        f"category: {yaml_quote('GitHub Gist')}",
        f"filename: {yaml_quote(filename)}",
        f"tags: [{tags_yaml}]",
        f"gist_id: {yaml_quote(gist_id)}",
        f"gist_url: {yaml_quote(gist_url)}",
        f"updated: {updated_iso}",
        "synced_from_gist: true",
        "code: |2",
        indented_code,
        "---",
    ]

    body = "\n".join(front_matter) + "\n"
    if notes:
        # Wrap notes in raw tags if they contain Liquid-like braces so Jekyll never tries to evaluate snippet docs
        safe_notes = f"{{% raw %}}\n{notes}\n{{% endraw %}}" if ("{{" in notes or "{%" in notes) else notes
        body += f"\n{safe_notes}\n"

    return f"{slug}.md", body


def sync_gists(username: str, output_dir: Path, token: str | None, include_secret: bool, prune: bool) -> int:
    output_dir.mkdir(parents=True, exist_ok=True)
    summaries = fetch_user_gists(username, token=token, include_secret=include_secret)

    written_files: set[str] = set()
    for summary in summaries:
        detail = github_get_json(summary["url"], token=token)
        rendered = render_snippet_markdown(detail)
        if not rendered:
            continue
        out_name, markdown_text = rendered
        target_path = output_dir / out_name
        written_files.add(out_name)

        if not target_path.exists() or target_path.read_text(encoding="utf-8") != markdown_text:
            target_path.write_text(markdown_text, encoding="utf-8")
            print(f"[updated] {out_name}")
        else:
            print(f"[unchanged] {out_name}")

    if prune:
        for existing in output_dir.glob("*.md"):
            if existing.name in written_files:
                continue
            content = existing.read_text(encoding="utf-8")
            if "synced_from_gist: true" in content:
                existing.unlink()
                print(f"[pruned] {existing.name}")

    print(f"Sync complete: {len(written_files)} gist-backed snippets active in {output_dir}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync GitHub Gists into Jekyll _snippets collection.")
    parser.add_argument("--username", default=os.getenv("GIST_USERNAME", "brandonhimpfen"), help="GitHub username")
    parser.add_argument("--output-dir", default="_snippets", help="Target Jekyll collection directory")
    parser.add_argument("--include-secret", action="store_true", help="Include secret gists when authenticated")
    parser.add_argument("--prune", action="store_true", help="Remove previously synced snippets whose gists were deleted")
    args = parser.parse_args()

    token = os.getenv("GIST_SYNC_TOKEN") or os.getenv("GITHUB_TOKEN")
    try:
        return sync_gists(
            username=args.username,
            output_dir=Path(args.output_dir),
            token=token,
            include_secret=args.include_secret,
            prune=args.prune,
        )
    except urllib.error.HTTPError as exc:
        print(f"GitHub API error {exc.code}: {exc.reason}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
