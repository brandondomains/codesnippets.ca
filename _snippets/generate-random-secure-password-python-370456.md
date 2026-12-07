---
title: "You may use the following Python script to generate a random secure password. The random secure password may include lowercase letters, uppercase letters, numbers and special characters. By default the length of the password is 15 characters. You may change the length of the password on line 14."
description: "Self-contained Generate Random Secure Password Python code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "generate-random-secure-password-python.py"
tags: ["python"]
gist_id: "370456982e3e2ece9e6713c6c235a401"
gist_url: "https://gist.github.com/brandonhimpfen/370456982e3e2ece9e6713c6c235a401"
updated: 2026-05-13
synced_from_gist: true
code: |2
  import random
  import string

  def generate_password(length):
      # Define a string of all possible characters for the password
      characters = string.ascii_letters + string.digits + string.punctuation

      # Generate a random password with the specified length
      password = ''.join(random.choice(characters) for i in range(length))

      return password

  # Generate a password with length 15
  password = generate_password(15)
  print(password)
---
