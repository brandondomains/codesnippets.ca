---
title: "Python script that crawls a site and generates an llms.txt file with key pages."
description: "Self-contained Generate Llms Txt code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "generate_llms_txt.py"
tags: ["python"]
gist_id: "089cba9ddb9dd6ad700053158a9338ba"
gist_url: "https://gist.github.com/brandonhimpfen/089cba9ddb9dd6ad700053158a9338ba"
updated: 2026-05-13
synced_from_gist: true
code: |2
  #!/usr/bin/env python3

  import argparse
  import time
  from collections import deque
  from urllib.parse import urljoin, urlparse, urldefrag

  import requests
  from bs4 import BeautifulSoup


  def normalize_url(url):
      url, _ = urldefrag(url)
      return url.rstrip("/")


  def same_domain(url, base_domain):
      return urlparse(url).netloc == base_domain


  def get_title_and_description(soup):
      title = soup.title.string.strip() if soup.title and soup.title.string else "Untitled"

      meta = soup.find("meta", attrs={"name": "description"})
      description = meta["content"].strip() if meta and meta.get("content") else ""

      return title, description


  def crawl_site(start_url, max_pages=100, delay=0.5):
      parsed = urlparse(start_url)
      base_domain = parsed.netloc

      visited = set()
      queue = deque([normalize_url(start_url)])
      pages = []

      headers = {
          "User-Agent": "llms-txt-generator/1.0"
      }

      while queue and len(visited) < max_pages:
          url = queue.popleft()

          if url in visited:
              continue

          try:
              response = requests.get(url, headers=headers, timeout=10)
              response.raise_for_status()
          except requests.RequestException:
              continue

          content_type = response.headers.get("content-type", "")
          if "text/html" not in content_type:
              continue

          visited.add(url)

          soup = BeautifulSoup(response.text, "html.parser")
          title, description = get_title_and_description(soup)

          pages.append({
              "url": url,
              "title": title,
              "description": description
          })

          for link in soup.find_all("a", href=True):
              next_url = normalize_url(urljoin(url, link["href"]))

              if same_domain(next_url, base_domain) and next_url not in visited:
                  queue.append(next_url)

          time.sleep(delay)

      return pages


  def generate_llms_txt(site_name, site_url, pages):
      lines = [
          f"# {site_name}",
          "",
          f"> This file provides a structured overview of important pages on {site_name} for large language models and other automated agents.",
          "",
          "## Site",
          "",
          f"- Website: {site_url}",
          "",
          "## Pages",
          ""
      ]

      for page in pages:
          if page["description"]:
              lines.append(f"- [{page['title']}]({page['url']}): {page['description']}")
          else:
              lines.append(f"- [{page['title']}]({page['url']})")

      lines.extend([
          "",
          "## Usage",
          "",
          "Automated agents may use this file to understand the structure and key resources of this website.",
          ""
      ])

      return "\n".join(lines)


  def main():
      parser = argparse.ArgumentParser(
          description="Generate an llms.txt file for a website."
      )

      parser.add_argument("url", help="The website URL to crawl")
      parser.add_argument(
          "--name",
          default="Website",
          help="The site name to use in llms.txt"
      )
      parser.add_argument(
          "--output",
          default="llms.txt",
          help="Output filename"
      )
      parser.add_argument(
          "--max-pages",
          type=int,
          default=100,
          help="Maximum number of pages to crawl"
      )
      parser.add_argument(
          "--delay",
          type=float,
          default=0.5,
          help="Delay between requests in seconds"
      )

      args = parser.parse_args()

      pages = crawl_site(args.url, max_pages=args.max_pages, delay=args.delay)
      content = generate_llms_txt(args.name, args.url, pages)

      with open(args.output, "w", encoding="utf-8") as f:
          f.write(content)

      print(f"Generated {args.output} with {len(pages)} pages.")


  if __name__ == "__main__":
      main()
---

**Install dependencies:**

```
pip install requests beautifulsoup4
```

**Run it:**

```
python generate_llms_txt.py https://example.com --name "Example Site" --max-pages 50
```
