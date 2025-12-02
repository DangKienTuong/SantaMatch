# Bosch Digital Christmas 2025 - Secret Santa Web Application

## Overview
A mobile-friendly Christmas event web application for Bosch Digital BD/SWD Christmas 2025. Designed for company participants to sign up during event check-in and engage in a Secret Santa matching game.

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
│   │   │   ├── register.tsx     # User registration form
│   │   │   ├── login.tsx        # User login form
│   │   │   ├── home.tsx         # User profile page (with edit capability)
│   │   │   ├── your-santa.tsx   # Secret Santa game page
│   │   │   ├── leaderboard.tsx  # Public leaderboard page
│   │   │   ├── admin.tsx        # Admin dashboard with search/filter/export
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
2. **participants** - Event participants (email, name, department, outfit, features, hobbies)
3. **matches** - Secret Santa pairings (santa_id, receiver_id, game completion status)
4. **app_settings** - Global settings (reveal toggle)

## Core Features
1. **User Registration** - Email, full name, department, outfit description, distinguishing features, hobbies
2. **Login** - Email + department combination authentication
3. **24-hour Session** - Auto-login after signup with session persistence
4. **Profile View** - Display registered user information with edit capability (before matching)
5. **Profile Editing** - Users can update outfit, features, and hobbies before being matched
6. **Your Santa Tab** - Only visible to non-admin users when admin enables reveal, shows partner's clues
7. **Email Verification Game** - Text input to guess partner's email and reveal their identity
8. **Public Leaderboard** - Only visible to non-admin users when reveal is enabled
9. **Admin Dashboard** - Total participants, matching status, top 10 fastest completions, Matching Partner column
10. **Admin Controls** - Toggle reveal status, create random matches (excludes admin accounts)
11. **Admin Search/Filter** - Search participants by name/email, filter by department and match status
12. **CSV Export** - Bulk export participants and matches data for event organizers

## Important Design Decisions
- **Reciprocal Matching**: If A is matched with B, then B is also matched with A (mutual pairs, not circular chain)
- **Odd Participant Handling**: If odd number of participants, one receives "special gift from BD/SWD" instead of being matched
- **Couple-based Leaderboard**: Ranks by couple completion time (when BOTH partners finish guessing)
- Admin accounts are excluded from Secret Santa matching - they can manage the event without participating
- "Your Santa" and "Leaderboard" tabs are hidden by default, only visible to regular users when admin enables reveal
- Admins only see "Profile" and "Admin" tabs in navigation
- Email verification uses text input (not multiple choice) for users to guess their Santa's email

## API Endpoints
### Authentication
- `GET /api/auth/user` - Get current user
- `POST /api/register` - Register new participant
- `POST /api/login` - Login with email + department
- `POST /api/logout` - Logout

### Participant
- `GET /api/participants` - Get all participants (authenticated)
- `PUT /api/profile` - Update current user's profile (outfit, features, hobbies)

### Matches
- `GET /api/my-match` - Get current user's match (receiver's perspective)
- `POST /api/complete-game` - Complete the email guessing game
- `GET /api/leaderboard` - Get public leaderboard of completed matches

### Settings
- `GET /api/settings` - Get app settings

### Admin
- `GET /api/matches` - Get all matches (admin only)
- `GET /api/admin/participants` - Get participants with search/filter (admin only)
- `GET /api/admin/departments` - Get list of unique departments (admin only)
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
- Simple login without password (email + department verification)

## Recent Changes
- December 2025: Initial MVP implementation
  - Complete registration and login flow
  - Profile page with user details
  - Your Santa tab with email guessing game
  - Admin dashboard with stats and controls
  - Bottom navigation for authenticated users

## Running the Project
```bash
npm run dev          # Start development server
npm run db:push      # Push schema changes to database
```
