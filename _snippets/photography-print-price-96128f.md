---
title: "A simple command-line tool to calculate photographic print pricing based on size, edition, reputation, and production costs. Useful for photographers, galleries, and pricing experiments."
description: "Self-contained Photography Print Price code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "photography-print-price.py"
tags: ["python"]
gist_id: "96128fbc436da86d07350a2435bb9f26"
gist_url: "https://gist.github.com/brandonhimpfen/96128fbc436da86d07350a2435bb9f26"
updated: 2026-05-13
synced_from_gist: true
code: |2
  #!/usr/bin/env python3
  """
  Photo Print Price Calculator (CLI)

  Calculate the price of a photographic print based on size, edition,
  reputation, production costs, and subject value.

  Formula Overview:
  - Base price scales with area (square inches converted to square feet)
  - Size multiplier increases price for larger prints
  - Edition multiplier increases price for larger editions
  - Reputation and subject value act as multipliers
  - Production and framing costs are added at the end

  Usage:
      python print_price.py <size> <edition_size> <reputation_factor> <production_cost> <framing_cost> <subject_value>

  Example:
      python print_price.py 16 50 1.5 200 200 0

  Expected Output:
      $840.80
  """

  import argparse


  def calculate_price(size, edition_size, reputation_factor, production_cost, framing_cost, subject_value):
      """
      Calculate the final price of a photographic print.

      Parameters:
      - size (float): Print size in inches (assumes square for simplicity)
      - edition_size (int): Number of prints in the edition
      - reputation_factor (float): Photographer reputation multiplier
      - production_cost (float): Cost to produce the print
      - framing_cost (float): Cost of framing
      - subject_value (float): Subject/artistic value multiplier

      Returns:
      - float: Final calculated price
      """

      # Convert square inches to square feet (144 sq in = 1 sq ft)
      base_area = (size * size) / 144

      # Size multiplier (increases price for larger prints)
      size_multiplier = 1 + (0.1 * (size - 10))

      # Edition multiplier (larger editions increase total pricing weight)
      edition_multiplier = 1 + (0.2 * (edition_size - 1))

      # Core price before costs
      price = base_area * size_multiplier * edition_multiplier

      # Apply artistic and reputation multipliers
      price *= subject_value * reputation_factor

      # Add fixed costs
      price += production_cost + framing_cost

      return price


  def main():
      parser = argparse.ArgumentParser(
          description="Calculate the price of a photographic print"
      )

      parser.add_argument("size", type=float, help="Print size in inches (assumes square)")
      parser.add_argument("edition_size", type=int, help="Size of the limited edition")
      parser.add_argument("reputation_factor", type=float, help="Photographer reputation multiplier")
      parser.add_argument("production_cost", type=float, help="Production cost in dollars")
      parser.add_argument("framing_cost", type=float, help="Framing cost in dollars")
      parser.add_argument("subject_value", type=float, help="Subject value multiplier")

      args = parser.parse_args()

      price = calculate_price(
          args.size,
          args.edition_size,
          args.reputation_factor,
          args.production_cost,
          args.framing_cost,
          args.subject_value,
      )

      print("${:.2f}".format(price))


  if __name__ == "__main__":
      main()
---
