# Engage X-Mas 2025 - BD/SWD Christmas Event

## Overview
A mobile-friendly Christmas event check-in web application for BD/SWD Christmas 2025. Participants check in with a simple 2-field registration (Code + Distinguishing Features) and engage in a Secret Santa matching game.

## Current State
**Status**: MVP Complete - Ready for Testing

## Tech Stack
- **Frontend**: React + TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon)
- **State Management**: TanStack React Query
- **Routing**: Wouter

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Shadcn UI components
│   │   │   └── bottom-nav.tsx   # Bottom navigation bar
│   │   ├── hooks/
│   │   │   ├── useAuth.ts       # Authentication hook
│   │   │   └── use-toast.ts     # Toast notifications
│   │   ├── lib/
│   │   │   ├── queryClient.ts   # React Query setup
│   │   │   ├── utils.ts         # Utility functions
│   │   │   └── authUtils.ts     # Auth utilities
│   │   ├── pages/
│   │   │   ├── landing.tsx      # Landing page for unauthenticated users
│   │   │   ├── register.tsx     # User check-in form (Code + Features)
│   │   │   ├── login.tsx        # User login form (Code only)
│   │   │   ├── home.tsx         # User profile page (with edit capability)
│   │   │   ├── your-santa.tsx   # Secret Santa game page
│   │   │   ├── leaderboard.tsx  # Public leaderboard page
│   │   │   ├── admin.tsx        # Admin dashboard with search/export
│   │   │   └── not-found.tsx    # 404 page
│   │   ├── App.tsx              # Main app with routing
│   │   └── index.css            # Global styles
│   └── index.html
├── server/
│   ├── db.ts                    # Database connection
│   ├── index.ts                 # Server entry point
│   ├── routes.ts                # API routes
│   └── storage.ts               # Database storage interface
├── shared/
│   └── schema.ts                # Database schema & types
└── design_guidelines.md         # UI/UX design guidelines
```

## Database Schema
### Tables
1. **sessions** - Session storage for authentication
2. **participants** - Event participants (code, distinguishingFeatures, isAdmin, createdAt)
3. **matches** - Secret Santa pairings (santa_id, receiver_id, game completion status)
4. **app_settings** - Global settings (reveal toggle)

## Core Features
1. **User Check-in** - Simple 2-field registration: Code (unique identifier) + Distinguishing Features
2. **Login** - Code-only authentication (no password required)
3. **24-hour Session** - Auto-login after check-in with session persistence
4. **Profile View** - Display registered user information with edit capability
5. **Profile Editing** - Users can update distinguishing features before being matched
6. **Your Santa Tab** - Only visible to non-admin users when admin enables reveal, shows partner's clues
7. **Code Guessing Game** - Text input to guess partner's code and reveal their identity
8. **Public Leaderboard** - Only visible to non-admin users when reveal is enabled
9. **Admin Dashboard** - Total participants, matching status, top 10 fastest completions
10. **Admin Controls** - Toggle reveal status, create random matches (excludes admin accounts)
11. **Admin Search** - Search participants by code, filter by match status
12. **CSV Export** - Bulk export participants and matches data for event organizers

## Important Design Decisions
- **Code-based Identification**: Code serves as the unique identifier, stored in UPPERCASE for consistency
- **Case Normalization**: All code comparisons use toUpperCase() to ensure case-insensitive matching
- **Reciprocal Matching**: If A is matched with B, then B is also matched with A (mutual pairs)
- **Odd Participant Handling**: If odd number of participants, one receives "special gift from BD/SWD"
- **Couple-based Leaderboard**: Ranks by couple completion time (when BOTH partners finish guessing)
- Admin accounts are excluded from Secret Santa matching
- "Your Santa" and "Leaderboard" tabs are hidden by default, only visible when admin enables reveal
- Admins only see "Profile" and "Admin" tabs in navigation

## API Endpoints
### Authentication
- `GET /api/auth/user` - Get current user
- `POST /api/register` - Register/check-in new participant
- `POST /api/login` - Login with code only
- `POST /api/logout` - Logout

### Participant
- `GET /api/participants` - Get all participants (authenticated)
- `PUT /api/profile` - Update current user's profile (distinguishing features only)

### Matches
- `GET /api/my-match` - Get current user's match (receiver's perspective)
- `POST /api/complete-game` - Complete the code guessing game
- `GET /api/leaderboard` - Get public leaderboard of completed matches

### Settings
- `GET /api/settings` - Get app settings

### Admin
- `GET /api/matches` - Get all matches (admin only)
- `GET /api/admin/participants` - Get participants with search/filter (admin only)
- `GET /api/admin/export/participants` - Export participants as CSV (admin only)
- `GET /api/admin/export/matches` - Export matches as CSV (admin only)
- `POST /api/admin/toggle-reveal` - Toggle reveal status
- `POST /api/admin/create-matches` - Create random Secret Santa pairs

## Design Theme
- **Primary Color**: #C41E3A (Christmas red)
- **Secondary Color**: #228B22 (Forest green)
- **Accent Color**: #FFD700 (Gold)
- **Font**: Inter / Roboto
- **Style**: Mobile-first, card-based layout, festive Christmas theme

## User Preferences
- Mobile-first responsive design
- Clean Material Design inspired UI
- Festive but professional appearance
- Simple code-only authentication (no password required)

## Recent Changes
- December 2025: Simplified registration system
  - Reduced to 2-field registration (Code + Distinguishing Features)
  - Renamed from "Register" to "Check-in" for event context
  - Login now uses only Code (no secondary field required)
  - Updated branding to "Engage X-Mas 2025 - BD/SWD Christmas Event"
  - Code-based guessing game instead of email-based
  - Case normalization: all codes stored/compared in uppercase

## Running the Project
```bash
npm run dev          # Start development server
npm run db:push      # Push schema changes to database
```
