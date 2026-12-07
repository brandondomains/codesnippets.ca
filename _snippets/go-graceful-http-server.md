---
title: "Graceful HTTP Server Shutdown with Signal Context"
description: "Standard-library Go HTTP server configured with explicit read/write/idle timeouts and clean SIGINT/SIGTERM connection draining."
language: "Go"
rouge_lang: "go"
runtime: "Go 1.22+"
category: "Networking"
filename: "server_graceful.go"
tags: [go, http, graceful-shutdown, signals]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-12-02
code: |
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

  func runServer(addr string, handler http.Handler) error {
  	srv := &http.Server{
  		Addr:              addr,
  		Handler:           handler,
  		ReadHeaderTimeout: 5 * time.Second,
  		ReadTimeout:       15 * time.Second,
  		WriteTimeout:      30 * time.Second,
  		IdleTimeout:       60 * time.Second,
  	}

  	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
  	defer stop()

  	errCh := make(chan error, 1)
  	go func() {
  		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
  			errCh <- err
  		}
  	}()

  	select {
  	case err := <-errCh:
  		return err
  	case <-ctx.Done():
  		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
  		defer cancel()
  		log.Println("draining active HTTP connections...")
  		return srv.Shutdown(shutdownCtx)
  	}
  }
---

### Usage Notes

Setting `ReadHeaderTimeout` protects against Slowloris-style header stalls while `srv.Shutdown` lets in-flight requests finish within the 10-second grace window.
