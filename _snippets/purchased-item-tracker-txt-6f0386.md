---
title: "Python script that will allow you to keep track of items purchased while overseas or traveling. The script will prompt you to enter item details such as the name, price, and quantity. A summary of the entered items will be stored in a text file."
description: "Self-contained Purchased Item Tracker Txt code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "purchased-item-tracker-txt.py"
tags: ["python"]
gist_id: "6f0386db727696389dc227a210edfbc9"
gist_url: "https://gist.github.com/brandonhimpfen/6f0386db727696389dc227a210edfbc9"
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

  # Function to save the purchased items summary to a text file
  def save_summary_to_file():
      filename = input("Enter the filename to save the summary (e.g., summary.txt): ")
      with open(filename, 'w') as file:
          file.write("--- Purchased Items Summary ---\n")
          total_cost = 0
          for item in purchased_items:
              file.write("Name: {}\n".format(item['Name']))
              file.write("Price: {}\n".format(item['Price']))
              file.write("Quantity: {}\n".format(item['Quantity']))
              file.write("------------------------\n")
              total_cost += item['Price'] * item['Quantity']
          file.write("Total Cost: {}\n".format(total_cost))
          file.write("------------------------\n")
      print("Summary saved to {} successfully!".format(filename))

  # Main program loop
  while True:
      print("1. Add an item")
      print("2. Save purchased items summary to a file")
      print("3. Quit")
      choice = input("Enter your choice (1-3): ")

      if choice == '1':
          add_item()
      elif choice == '2':
          save_summary_to_file()
      elif choice == '3':
          print("Thank you for using the travel item tracker. Have a great day!")
          break
      else:
          print("Invalid choice. Please try again.\n")
---
