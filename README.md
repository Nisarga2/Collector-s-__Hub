# Collector's Hub

Collector's Hub is a polished React + TypeScript web app for discovering collectible listings, engaging with a community feed, and managing a personal collection in one elegant experience.

## What the app includes
- A full marketplace experience with search, category, condition, rarity, price, location, seller, and sorting controls
- A detailed listing view with seller insight, recommendations, compare selection, and recently viewed history
- A community feed with post search, category filters, like and save actions, and social-style cards
- A personal collection manager with Owned, Wishlist, and Selling sections, search, category filters, sorting, moving items between lists, and removal actions
- A dashboard overview with collection metrics, inventory balance, and recent activity tracking
- A fast keyboard-driven quick-actions palette that can be opened with Ctrl/Cmd + K
- Light and dark theme switching with persisted preferences
- Responsive layouts that work smoothly across mobile, tablet, and desktop screens

## Extra features added
- Quick actions command palette for fast navigation
- Activity feed on the dashboard to show recent actions
- Compare flow for selecting and reviewing up to three listings together
- Persistent filters and theme preferences using local storage
- Recently viewed items for easier return to previously explored listings
- Helpful empty states, loading skeletons, and toast-style feedback for actions
- Duplicate prevention and clear success/warning feedback for collection updates

## Setup instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local Vite URL shown in the terminal.

## Build
```bash
npm run build
```

## Test
```bash
npm test
```

## Assumptions made
- The app uses mock data rather than a real backend or authentication system
- Collection actions are client-side only and are persisted in the browser
- Images are loaded from Unsplash URLs to provide a polished demo experience

## Main technologies used
- React
- TypeScript
- Vite
- React Router DOM
- Framer Motion
- Material UI
- Recharts
