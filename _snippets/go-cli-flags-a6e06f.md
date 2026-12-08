---
title: "Reusable Go command-line argument parsing example using the standard flag package, with typed flags, defaults, validation, and positional arguments."
description: "Self-contained Go Cli Flags code snippet synced from GitHub Gist."
language: "Go"
rouge_lang: "go"
category: "GitHub Gist"
filename: "go-cli-flags.go"
tags: ["go"]
gist_id: "a6e06f24ee5c13ecaabc26300dd80a42"
gist_url: "https://gist.github.com/brandonhimpfen/a6e06f24ee5c13ecaabc26300dd80a42"
updated: 2026-12-08
synced_from_gist: true
code: |2

  package main

  import (
      "flag"
      "fmt"
      "os"
  )

  type Config struct {
      Name    string
      Output  string
      Port    int
      Verbose bool
      DryRun  bool
  }

  func parseFlags() (Config, error) {
      var config Config

      flag.StringVar(
          &config.Name,
          "name",
          "my-app",
          "Application name",
      )

      flag.StringVar(
          &config.Output,
          "output",
          "output.txt",
          "Output file path",
      )

      flag.IntVar(
          &config.Port,
          "port",
          8080,
          "Server port",
      )

      flag.BoolVar(
          &config.Verbose,
          "verbose",
          false,
          "Enable verbose output",
      )

      flag.BoolVar(
          &config.DryRun,
          "dry-run",
          false,
          "Preview without making changes",
      )

      flag.Parse()

      if config.Port < 1 || config.Port > 65535 {
          return config, fmt.Errorf(
              "port must be between 1 and 65535",
          )
      }

      if config.Output == "" {
          return config, fmt.Errorf("output path cannot be empty")
      }

      return config, nil
  }

  func run(config Config, args []string) error {
      if config.Verbose {
          fmt.Printf("Application: %s\n", config.Name)
          fmt.Printf("Output: %s\n", config.Output)
          fmt.Printf("Port: %d\n", config.Port)
          fmt.Printf("Dry run: %t\n", config.DryRun)
      }

      if len(args) == 0 {
          return fmt.Errorf("provide at least one input argument")
      }

      for _, arg := range args {
          if config.DryRun {
              fmt.Printf("Would process: %s\n", arg)
              continue
          }

          fmt.Printf("Processing: %s\n", arg)
      }

      return nil
  }

  func main() {
      config, err := parseFlags()
      if err != nil {
          fmt.Fprintf(os.Stderr, "Error: %v\n", err)
          os.Exit(1)
      }

      if err := run(config, flag.Args()); err != nil {
          fmt.Fprintf(os.Stderr, "Error: %v\n", err)
          os.Exit(1)
      }
  }
---
