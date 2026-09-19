# Plant Pal

Create a modern, beginner-friendly web application called "Plant Watering Timer System".

The project is a college Data Structures and Algorithms / Fundamentals of Data Structures project. The purpose is to help users manage their plants and watering schedules.

Design

Use a clean, modern, aesthetic plant-themed interface.

Make it look professional but simple enough for a college project.

Use soft green, white, and light neutral tones.

Use rounded cards, clean typography, subtle shadows, and simple plant-related icons.

Make the website responsive for both desktop and mobile.

Do not make it overly complicated or crowded.

Main Navigation

Create a sidebar/navigation menu with:

🏠 Dashboard

🌿 My Plants

⏰ Watering Schedule

📜 Watering History

Also provide a prominent "+ Add Plant" button.

1. Dashboard

Create a dashboard showing:

Total number of plants

Number of plants that need watering today

Next upcoming watering time

Upcoming watering tasks

Display the information using attractive summary cards.

Add a section called "Upcoming Watering" showing:

Plant name

Watering date

Watering time

Status

If there are no plants yet, show a friendly empty-state message explaining that the user can add their first plant.

2. My Plants

Create a page displaying all saved plants as cards.

Each plant should show:

Plant name

Plant type

Watering frequency

Next watering date

Next watering time

Current status

Include:

🔍 Search plants

Sorting options

Edit button

Delete button

"+ Add Plant" button

3. Add Plant

Create a functional form containing:

Plant Name

Plant Type

Watering Frequency

Next Watering Date

Next Watering Time

Add a "Save Plant" button.

When the user saves a plant:

Validate the required fields.

Add the plant to the plant list.

Show the new plant on the My Plants page.

Update the Dashboard statistics.

Add the watering task to the schedule.

4. Watering Schedule

Create a page that displays watering tasks in chronological order.

Group them into:

Today

Tomorrow

Upcoming

Each task should show:

Plant name

Date

Time

Status

Provide a "Mark as Watered" button.

When a plant is marked as watered:

Update its status.

Add a record to Watering History.

Calculate/display its next watering date based on its watering frequency.

5. Watering History

Create a page showing previous watering activities.

Each record should show:

Plant name

Date

Time

Action/status

Display the most recent watering activity first.

Important Project Requirement

Keep the application structure suitable for a college FDS/DSA project.

We will later demonstrate these concepts:

Array/Vector for storing plant records

Searching for plants

Sorting plants

Queue for watering tasks

Priority Queue for prioritizing upcoming watering tasks

Stack for watering history

For now, create the complete frontend interface and basic functional interactions using clean, maintainable code.

Do not add unnecessary features such as login, payment, advertisements, social media, or external APIs.

Make the first version polished, functional, and easy to understand.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/013de540-6478-51f2-baf2-fa444a3bbe9b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
