# Plant Watering Timer System

## Goal
Build a polished, beginner-friendly plant scheduling app that demonstrates the core data-structure workflows expected in a college FDS/DSA project.

## What will be built
- A responsive app shell with a collapsible plant-themed sidebar and prominent Add Plant action.
- Dashboard summary cards, upcoming watering list, and a helpful empty state.
- My Plants page with searchable, sortable plant cards plus edit and delete actions.
- Add/Edit Plant form with required-field validation.
- Watering Schedule grouped into Today, Tomorrow, and Upcoming, ordered chronologically.
- Watering History ordered newest first.
- “Mark as Watered” behavior that records history and schedules the next watering date.

## Data and behavior
- Store plant and watering history data in the browser so entries survive refreshes without requiring accounts or an online database.
- Model plants as an array, use array search/sort operations, derive a chronological task queue, prioritize the nearest watering tasks, and treat history as a newest-first stack.
- Include a small set of understandable starter plants while preserving a clear empty state if all plants are removed.

## Visual direction
- Soft green, white, and light neutral palette with restrained borders and shadows.
- Rounded but compact cards, clear typography, simple line icons, generous spacing, and uncluttered layouts.
- Mobile navigation remains accessible and all controls adapt cleanly to narrow screens.

## Technical details
- Use the existing TanStack Start and Tailwind setup.
- Keep app state and scheduling helpers in focused modules, with reusable controls and page components.
- Add unique metadata for every page and verify the main workflows in desktop and mobile views.
