# 🌿 Plant Pal — Plant Watering Timer System

A modern and beginner-friendly web application for managing plants, watering schedules, and watering history.

Plant Pal is developed as a college **Fundamentals of Data Structures (FDS)** project to demonstrate how data structures and algorithms can be applied to a real-world problem.

---

## 🌱 Project Overview

Remembering when to water multiple plants can become difficult, especially when each plant has a different watering frequency.

**Plant Pal** provides a simple way to:

- Add and manage plants
- Set watering schedules
- Search and sort plants
- View upcoming watering tasks
- Mark plants as watered
- Maintain watering history
- Prioritize upcoming watering tasks

The application combines a simple plant-care interface with core **FDS/DSA concepts**.

---

## 🎯 Objectives

- Create an easy-to-use plant watering management system.
- Maintain plant records efficiently.
- Organize watering tasks according to their scheduled time.
- Demonstrate searching and sorting techniques.
- Demonstrate Queue, Priority Queue, and Stack concepts.
- Build a practical real-world application using data structures.

---

## ✨ Main Features

### 🏠 Dashboard

The dashboard provides an overview of the garden, including:

- Total number of plants
- Plants requiring watering today
- Next watering time
- Upcoming watering tasks
- Garden insights
- Watering streak
- Garden tips
- Watering reminders

---

### 🌿 My Plants

Manage all saved plants from one place.

Features include:

- Add plants
- View plant details
- Search plants by name or type
- Sort plants
- Edit plant details
- Delete plants
- View watering frequency
- View next watering date and time
- View current plant status

---

### ➕ Add Plant

Users can add a plant by entering:

- Plant name
- Plant type
- Watering frequency
- Next watering date
- Next watering time

After saving, the plant automatically appears in the plant list and watering schedule.

---

### ⏰ Watering Schedule

The watering schedule organizes tasks according to their watering time.

Tasks are grouped into:

- ⚠️ Overdue
- 🌱 Today
- 🌤️ Tomorrow
- 📅 Upcoming

The schedule also displays the **priority order** of watering tasks.

Users can mark a plant as watered, which updates the watering information and records the activity in watering history.

---

### 📜 Watering History

Watering History stores previous watering activities.

Each record contains information such as:

- Plant name
- Date
- Time
- Watering action/status

The newest watering activity is displayed first.

---

## 🧠 FDS / DSA Concepts Used

The project demonstrates the following data structures and algorithms:

| FDS / DSA Concept | Application in Plant Pal |
|---|---|
| **Array / Vector** | Stores plant records |
| **Searching** | Finds plants by name or type |
| **Sorting** | Arranges plants by name or watering time |
| **Queue** | Organizes watering tasks in scheduled order |
| **Priority Queue** | Gives earlier watering tasks higher priority |
| **Stack** | Maintains watering history with the newest activity first |

---

## 🔄 How Plant Pal Works

```text
                ┌─────────────────┐
                │    Add Plant    │
                └────────┬────────┘
                         ↓
                ┌─────────────────┐
                │  Plant Records  │
                │ Array / Vector  │
                └────────┬────────┘
                         ↓
             ┌───────────┴───────────┐
             ↓                       ↓
        Searching                 Sorting
             │                       │
             └───────────┬───────────┘
                         ↓
                ┌─────────────────┐
                │ Watering Tasks  │
                └────────┬────────┘
                         ↓
                ┌─────────────────┐
                │ Priority Queue  │
                └────────┬────────┘
                         ↓
                  Mark as Watered
                         ↓
                ┌─────────────────┐
                │    History      │
                │     Stack       │
                └─────────────────┘

## 🛠️ Technology Used
Frontend: React + TypeScript
Routing: TanStack Router
Styling: CSS / Tailwind CSS
Icons: Lucide Icons
Development: Lovable
Version Control: Git & GitHub
GitHub
📱 Interface

## Plant Pal uses a botanical, minimal interface with:

🌿 Plant-inspired visual design
🤍 Clean cards
🟢 Soft green theme
📱 Responsive layout
✨ Subtle animations
🔎 Easy navigation
♿ Accessible interface elements
👩‍💻 Team

## Team Members

Samaruddhi Nimbalkar
Saloni Solanki

Guide: CB Sharma

Academic Year: 2026–27

## 🚀 Future Scope

The project can be extended in the future with:

Mobile application support
Weather-based watering suggestions
IoT-based automatic plant watering
Soil moisture sensor integration
More advanced plant-care recommendations
Cloud synchronization
VGitHub
📱 Interface

Plant Pal uses a botanical, minimal interface with:

🌿 Plant-inspired visual design
🤍 Clean cards
🟢 Soft green theme
📱 Responsive layout
✨ Subtle animations
🔎 Easy navigation
♿ Accessible interface elements
👩‍💻 Team

Team Members

Samaruddhi Nimbalkar
Saloni Solanki

Guide: CB Sharma

Academic Year: 2026–27

🚀 Future Scope

The project can be extended in the future with:

Mobile application support
Weather-based watering suggestions
IoT-based automatic plant watering
Soil moisture sensor integration
More advanced plant-care recommendations
Cloud synchronization
GitHub
📱 Interface

Plant Pal uses a botanical, minimal interface with:

🌿 Plant-inspired visual design
🤍 Clean cards
🟢 Soft green theme
📱 Responsive layout
✨ Subtle animations
🔎 Easy navigation
♿ Accessible interface elements
👩‍💻 Team

Team Members

Samaruddhi Nimbalkar
Saloni Solanki

Guide: CB Sharma

Academic Year: 2026–27

🚀 Future Scope

The project can be extended in the future with:

Mobile application support
Weather-based watering suggestions
IoT-based automatic plant watering
Soil moisture sensor integration
More advanced plant-care recommendations
Cloud synchronization

## 🌱 Project Goal

Care • Grow • Repeat

Plant Pal demonstrates how fundamental data structures can be used to solve a simple real-world plant-care problem through an interactive web application.
