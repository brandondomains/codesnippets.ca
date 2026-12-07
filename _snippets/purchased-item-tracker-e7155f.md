---
title: "Python script that will allow you to keep track of items purchased while overseas or traveling. The script will prompt you to enter item details such as the name, price, and quantity. It then stores the information in a list and displays a summary of all the items purchased."
description: "Self-contained Purchased Item Tracker code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "purchased-item-tracker.py"
tags: ["python"]
gist_id: "e7155f2105ec5f2a1cd4fad77668e575"
gist_url: "https://gist.github.com/brandonhimpfen/e7155f2105ec5f2a1cd4fad77668e575"
updated: 2026-05-13
synced_from_gist: true
code: |2
  # Initialize an empty list to store purchased items
  purchased_items = []

  # Function to add an item to the purchased_items list
  def add_item():
      name = input("Enter the item name: ")
      price = float(input("Enter the item price: "))
      quantity = int(input("Enter the quantity purchased: "))
      purchased_items.append({'Name': name, 'Price': price, 'Quantity': quantity})
      print("Item added successfully!")
    
  # Function to display the summary of all purchased items
  def display_summary():
      print("\n--- Purchased Items Summary ---")
      total_cost = 0
      for item in purchased_items:
          print("Name:", item['Name'])
          print("Price:", item['Price'])
          print("Quantity:", item['Quantity'])
          print("------------------------")
          total_cost += item['Price'] * item['Quantity']
      print("Total Cost: ", total_cost)
      print("------------------------")
    
  # Main program loop
  while True:
      print("1. Add an item")
      print("2. Display purchased items summary")
      print("3. Quit")
      choice = input("Enter your choice (1-3): ")
      if choice == '1':
          add_item()
      elif choice == '2':
          display_summary()
      elif choice == '3':
          print("Thank you for using the travel item tracker. Have a great day!")
          break
      else:
          print("Invalid choice. Please try again.\n")
---
