---
title: "Go: Minimal HTTP Client with Timeout"
slug: go-minimal-http-client-timeout
filename: http_client.go
language: Go
lang_badge: go
category: HTTP
difficulty: Beginner
lines: 28
runtime: "Go >= 1.21"
tags: ["go", "http", "timeout", "context"]
description: "A compact Go HTTP GET helper with context cancellation, client timeout, and status verification."
gist_url: https://gist.github.com/brandonhimpfen/go-minimal-http-client-timeout
featured: false
code: |
  package httpx
  
  import (
  	"context"
  	"fmt"
  	"io"
  	"net/http"
  	"time"
  )
  
  var defaultClient = &http.Client{Timeout: 10 * time.Second}
  
  func FetchBytes(ctx context.Context, url string) ([]byte, error) {
  	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
  	if err != nil {
  		return nil, err
  	}
  	resp, err := defaultClient.Do(req)
  	if err != nil {
  		return nil, err
  	}
  	defer resp.Body.Close()
  
  	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
  		return nil, fmt.Errorf("unexpected status %d for %s", resp.StatusCode, url)
  	}
  	return io.ReadAll(resp.Body)
  }
---

Never rely on `http.Get()` in production services because `http.DefaultClient` has no timeout and can hang goroutines indefinitely on stalled connections.
