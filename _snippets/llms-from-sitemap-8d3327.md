---
title: "Generates llms.txt from sitemap.xml instead of crawling the site."
description: "Self-contained Llms From Sitemap code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "llms_from_sitemap.py"
tags: ["python"]
gist_id: "8d3327353b04cadd161bcf5996a924be"
gist_url: "https://gist.github.com/brandonhimpfen/8d3327353b04cadd161bcf5996a924be"
updated: 2026-05-13
synced_from_gist: true
code: |2
  #!/usr/bin/env python3

  import argparse
  import xml.etree.ElementTree as ET
  from urllib.parse import urlparse

  import requests
  from bs4 import BeautifulSoup


  def fetch_url(url):
      headers = {"User-Agent": "llms-from-sitemap/1.0"}
      response = requests.get(url, headers=headers, timeout=15)
      response.raise_for_status()
      return response.text


  def parse_sitemap(xml_content):
      root = ET.fromstring(xml_content)

      namespace = ""
      if root.tag.startswith("{"):
          namespace = root.tag.split("}")[0] + "}"

      urls = []

      for url in root.findall(f"{namespace}url"):
          loc = url.find(f"{namespace}loc")
          if loc is not None and loc.text:
              urls.append(loc.text.strip())

      return urls


  def get_page_metadata(url):
      try:
          html = fetch_url(url)
          soup = BeautifulSoup(html, "html.parser")

          title = soup.title.string.strip() if soup.title and soup.title.string else url

          meta = soup.find("meta", attrs={"name": "description"})
          description = meta["content"].strip() if meta and meta.get("content") else ""

          return {
              "url": url,
              "title": title,
              "description": description,
          }

      except Exception:
          return {
              "url": url,
              "title": url,
              "description": "",
          }


  def generate_llms_txt(site_name, site_url, pages):
      lines = [
          f"# {site_name}",
          "",
          f"> A structured overview of important pages on {site_name} for large language models and automated agents.",
          "",
          "## Site",
          "",
          f"- Website: {site_url}",
          "",
          "## Pages",
          "",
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
          "",
      ])

      return "\n".join(lines)


  def infer_site_url(sitemap_url):
      parsed = urlparse(sitemap_url)
      return f"{parsed.scheme}://{parsed.netloc}"


  def main():
      parser = argparse.ArgumentParser(
          description="Generate llms.txt from a sitemap.xml file."
      )

      parser.add_argument(
          "sitemap",
          help="URL of the sitemap.xml file"
      )

      parser.add_argument(
          "--name",
          default="Website",
          help="Site name to use in llms.txt"
      )

      parser.add_argument(
          "--output",
          default="llms.txt",
          help="Output filename"
      )

      parser.add_argument(
          "--limit",
          type=int,
          default=100,
          help="Maximum number of sitemap URLs to include"
      )

      args = parser.parse_args()

      site_url = infer_site_url(args.sitemap)

      sitemap_xml = fetch_url(args.sitemap)
      urls = parse_sitemap(sitemap_xml)

      pages = []

      for url in urls[:args.limit]:
          print(f"Reading: {url}")
          pages.append(get_page_metadata(url))

      content = generate_llms_txt(args.name, site_url, pages)

      with open(args.output, "w", encoding="utf-8") as file:
          file.write(content)

      print(f"\nGenerated {args.output} with {len(pages)} pages.")


  if __name__ == "__main__":
      main()
---

**Install dependencies:**

```
pip install requests beautifulsoup4
```

**Run it:**

```
python llms_from_sitemap.py https://example.com/sitemap.xml --name "Example Site"
```

**With a page limit:**

```
python llms_from_sitemap.py https://example.com/sitemap.xml --name "Example Site" --limit 50
```
