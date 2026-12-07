---
title: "Calculate the engagement rate of a Instagram post based upon the number of likes, comments and followers of the user who posted it."
description: "Self-contained Calculate Engagement Rate Instagram Post code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "calculate-engagement-rate-instagram-post.py"
tags: ["python"]
gist_id: "b532bd88ee20c24ff5288584a14b5d15"
gist_url: "https://gist.github.com/brandonhimpfen/b532bd88ee20c24ff5288584a14b5d15"
updated: 2026-05-13
synced_from_gist: true
code: |2
  # Import necessary modules
  import math

  # Define function to calculate engagement rate
  def calc_engagement_rate(likes, comments, followers):
      engagement_rate = ((likes + comments) / followers) * 100
      return round(engagement_rate, 2)

  # Define example values for likes, comments, and followers
  likes = 1000
  comments = 200
  followers = 5000

  # Calculate engagement rate using example values
  engagement_rate = calc_engagement_rate(likes, comments, followers)

  # Print result
  print("Engagement rate: {}%".format(engagement_rate))
---
