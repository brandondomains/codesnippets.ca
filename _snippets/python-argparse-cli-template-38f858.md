---
title: "Reusable Python command-line application template using argparse, with subcommands, flags, positional arguments, validation, and help output."
description: "Self-contained Python Argparse Cli Template code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "python-argparse-cli-template.py"
tags: ["python"]
gist_id: "38f858421316e49e687d7d9fc27ffbda"
gist_url: "https://gist.github.com/brandonhimpfen/38f858421316e49e687d7d9fc27ffbda"
updated: 2026-12-08
synced_from_gist: true
code: |2

  #!/usr/bin/env python3

  import argparse
  import logging
  import sys
  from pathlib import Path


  def configure_logging(verbose: bool) -> None:
      level = logging.DEBUG if verbose else logging.INFO

      logging.basicConfig(
          level=level,
          format="%(levelname)s: %(message)s",
      )


  def build_parser() -> argparse.ArgumentParser:
      parser = argparse.ArgumentParser(
          prog="mycli",
          description="A reusable Python command-line application.",
          formatter_class=argparse.ArgumentDefaultsHelpFormatter,
      )

      parser.add_argument(
          "-v",
          "--verbose",
          action="store_true",
          help="Enable verbose logging.",
      )

      subparsers = parser.add_subparsers(
          dest="command",
          required=True,
          help="Available commands.",
      )

      # Process command
      process_parser = subparsers.add_parser(
          "process",
          help="Process an input file.",
          formatter_class=argparse.ArgumentDefaultsHelpFormatter,
      )

      process_parser.add_argument(
          "input",
          type=Path,
          help="Path to the input file.",
      )

      process_parser.add_argument(
          "-o",
          "--output",
          type=Path,
          default=Path("output.txt"),
          help="Path to the output file.",
      )

      process_parser.add_argument(
          "--format",
          choices=("text", "json", "csv"),
          default="text",
          help="Output format.",
      )

      process_parser.add_argument(
          "--dry-run",
          action="store_true",
          help="Preview the operation without writing output.",
      )

      # Info command
      subparsers.add_parser(
          "info",
          help="Display application information.",
      )

      return parser


  def handle_process(args: argparse.Namespace) -> int:
      if not args.input.is_file():
          logging.error("Input file does not exist: %s", args.input)
          return 1

      logging.info("Processing: %s", args.input)
      logging.debug("Output: %s", args.output)
      logging.debug("Format: %s", args.format)

      if args.dry_run:
          logging.info("Dry run enabled. No files will be modified.")
          return 0

      # Add application-specific processing here.
      logging.info("Processing completed.")
      return 0


  def handle_info() -> int:
      print("mycli 1.0.0")
      print("A reusable Python command-line application.")
      return 0


  def main(argv: list[str] | None = None) -> int:
      parser = build_parser()
      args = parser.parse_args(argv)

      configure_logging(args.verbose)

      if args.command == "process":
          return handle_process(args)

      if args.command == "info":
          return handle_info()

      parser.error(f"Unsupported command: {args.command}")


  if __name__ == "__main__":
      try:
          sys.exit(main())
      except KeyboardInterrupt:
          logging.error("Operation interrupted.")
          sys.exit(130)
---
