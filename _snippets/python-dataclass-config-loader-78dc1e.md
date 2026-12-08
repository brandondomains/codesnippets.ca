---
title: "Load application configuration from environment variables using Python dataclasses, with type conversion, defaults, and validation."
description: "Self-contained Python Dataclass Config Loader code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "python-dataclass-config-loader.py"
tags: ["python"]
gist_id: "78dc1e14ccf6404564daf384348d141d"
gist_url: "https://gist.github.com/brandonhimpfen/78dc1e14ccf6404564daf384348d141d"
updated: 2026-12-08
synced_from_gist: true
code: |2

  import os
  from dataclasses import dataclass, fields
  from typing import get_type_hints


  @dataclass
  class Config:
      app_name: str = "my-app"
      environment: str = "development"
      debug: bool = False
      port: int = 8000
      timeout: float = 30.0
      api_key: str | None = None


  def parse_bool(value: str) -> bool:
      normalized = value.strip().lower()

      if normalized in {"1", "true", "yes", "on"}:
          return True

      if normalized in {"0", "false", "no", "off"}:
          return False

      raise ValueError(f"Invalid boolean value: {value!r}")


  def load_config(prefix: str = "APP_") -> Config:
      config_fields = fields(Config)
      type_hints = get_type_hints(Config)
      values = {}

      converters = {
          str: str,
          int: int,
          float: float,
          bool: parse_bool,
      }

      for field in config_fields:
          env_name = f"{prefix}{field.name.upper()}"
          raw_value = os.environ.get(env_name)

          if raw_value is None:
              continue

          field_type = type_hints[field.name]

          if field_type == str | None:
              values[field.name] = raw_value or None
              continue

          converter = converters.get(field_type)

          if converter is None:
              raise TypeError(
                  f"Unsupported configuration type for {field.name}: "
                  f"{field_type}"
              )

          try:
              values[field.name] = converter(raw_value)
          except ValueError as exc:
              raise ValueError(
                  f"Invalid value for {env_name}: {raw_value!r}"
              ) from exc

      return Config(**values)


  def validate_config(config: Config) -> None:
      if not 1 <= config.port <= 65535:
          raise ValueError("APP_PORT must be between 1 and 65535")

      if config.timeout <= 0:
          raise ValueError("APP_TIMEOUT must be greater than zero")

      if config.environment not in {
          "development",
          "testing",
          "production",
      }:
          raise ValueError("Invalid APP_ENVIRONMENT value")


  if __name__ == "__main__":
      config = load_config()
      validate_config(config)

      print(config)
---
