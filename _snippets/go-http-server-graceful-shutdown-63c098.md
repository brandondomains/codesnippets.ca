---
title: "Production-ready Go HTTP server starter with signal handling, graceful shutdown, configurable timeouts, and clean resource management."
description: "Self-contained Go Http Server Graceful Shutdown code snippet synced from GitHub Gist."
language: "Go"
rouge_lang: "go"
category: "GitHub Gist"
filename: "go-http-server-graceful-shutdown.go"
tags: ["go"]
gist_id: "63c098be1344c7d36ce769233710741a"
gist_url: "https://gist.github.com/brandonhimpfen/63c098be1344c7d36ce769233710741a"
updated: 2026-12-08
synced_from_gist: true
code: |2

  package main

  import (
      "context"
      "errors"
      "log"
      "net/http"
      "os"
      "os/signal"
      "syscall"
      "time"
  )

  func main() {
      mux := http.NewServeMux()

      mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
          w.WriteHeader(http.StatusOK)
          _, _ = w.Write([]byte("OK"))
      })

      mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
          _, _ = w.Write([]byte("Hello, world!"))
      })

      server := &http.Server{
          Addr:              ":8080",
          Handler:           mux,
          ReadHeaderTimeout: 5 * time.Second,
          ReadTimeout:       15 * time.Second,
          WriteTimeout:      30 * time.Second,
          IdleTimeout:       60 * time.Second,
      }

      // Listen for termination signals.
      ctx, stop := signal.NotifyContext(
          context.Background(),
          os.Interrupt,
          syscall.SIGTERM,
      )
      defer stop()

      serverErrors := make(chan error, 1)

      // Start the HTTP server.
      go func() {
          log.Printf("HTTP server listening on %s", server.Addr)

          err := server.ListenAndServe()
          if !errors.Is(err, http.ErrServerClosed) {
              serverErrors <- err
              return
          }

          serverErrors <- nil
      }()

      // Wait for either a termination signal or server failure.
      select {
      case err := <-serverErrors:
          if err != nil {
              log.Fatalf("HTTP server failed: %v", err)
          }
          return

      case <-ctx.Done():
          log.Println("Shutdown signal received")
      }

      // Allow active requests to complete.
      shutdownCtx, cancel := context.WithTimeout(
          context.Background(),
          10*time.Second,
      )
      defer cancel()

      if err := server.Shutdown(shutdownCtx); err != nil {
          log.Printf("Graceful shutdown failed: %v", err)

          // Force-close connections if the timeout expires.
          if closeErr := server.Close(); closeErr != nil {
              log.Printf("Forced shutdown failed: %v", closeErr)
          }
      }

      // Wait for the server goroutine to finish.
      if err := <-serverErrors; err != nil {
          log.Printf("HTTP server stopped with error: %v", err)
      }

      log.Println("HTTP server stopped")
  }
---
