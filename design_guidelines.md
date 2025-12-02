# Design Guidelines: Bosch Digital Christmas Secret Santa Web Application

## Design Approach
**Reference-Based**: Material Design principles combined with Slack's clean interface aesthetics, adapted for a festive Christmas event application with mobile-first responsive design.

## Color Palette
- **Primary**: #C41E3A (Christmas red) - CTAs, headers, active states
- **Secondary**: #228B22 (forest green) - accents, success indicators
- **Accent**: #FFD700 (gold) - highlights, decorative elements
- **Background**: #F8F9FA (light grey) - page backgrounds
- **Text**: #2C3E50 (dark blue) - body text, headings
- **Success**: #34C759 (green) - confirmations, completion states

## Typography
- **Font Stack**: Inter (primary) / Roboto (fallback)
- **Hierarchy**:
  - H1: 32px bold (mobile: 24px)
  - H2: 24px semibold (mobile: 20px)
  - H3: 20px semibold (mobile: 18px)
  - Body: 16px regular
  - Small: 14px regular
  - Button text: 16px medium

## Layout System
- **Spacing Units**: Tailwind utilities - p-4 (16px), p-2 (8px), p-6 (24px), p-8 (32px)
- **Container**: max-w-md for mobile-first forms, max-w-4xl for dashboard
- **Card Padding**: p-4 (16px) standard
- **Border Radius**: rounded-lg (8px) for all cards and inputs
- **Gaps**: gap-4 between form fields, gap-6 between sections

## Component Library

### Navigation
- Mobile-first bottom tab bar with icons and labels
- Tabs: Home/Profile, Your Santa Claus, Admin (if authorized)
- Active state: Christmas red background with white icon/text
- Fixed positioning for easy thumb access

### Forms (Registration & Login)
- Stacked single-column layout
- Full-width input fields with clear labels above
- Input styling: border-2 border-gray-300, focus:border-[#C41E3A], rounded-lg, p-3
- Text areas for outfit description, features, hobbies (min-height: 80px)
- Department field: simple text input (not dropdown)
- Submit buttons: full-width, bg-[#C41E3A], white text, p-3, rounded-lg

### Cards
- White background, rounded-lg (8px), shadow-md
- 16px internal padding
- Use for: user profile display, partner information, dashboard stats
- Festive touches: subtle gold border-top (border-t-2 border-[#FFD700]) on key cards

### Toggle Controls (Admin)
- Large, prominent toggle switch for "reveal status"
- Material Design inspired: track with sliding circle
- Active state: Christmas red, Inactive: gray-300
- Clear label positioning above toggle

### Email Verification Game Interface
- Display partner's outfit/features/hobbies in a card at top
- Multiple choice email buttons below (3-4 options)
- Button styling: border-2, p-3, rounded-lg, full-width
- Correct answer: transition to green with checkmark
- Wrong answer: brief red flash, stay selectable

### Admin Dashboard
- Grid layout for stats cards (grid-cols-1 md:grid-cols-3)
- Large number displays: text-3xl bold in Christmas red
- Top 10 list: numbered cards with participant names and timestamp
- Gold medal icon for #1, silver for #2, bronze for #3

### Buttons
- Primary: bg-[#C41E3A], white text, full-width on mobile
- Secondary: border-2 border-[#C41E3A], text-[#C41E3A], bg-white
- Disabled: opacity-50
- Standard height: p-3

## Festive Christmas Theme Elements
- Subtle snowflake icons as decorative accents in corners
- Christmas ornament bullets for lists
- Santa hat icon in header/logo area
- Gentle green pine branch dividers between major sections
- Gold star accents for achievements/completion states

## Images
**No large hero image required** - This is a functional event app, not a marketing site. Focus on clean, card-based UI with festive decorative elements rather than photography.

## Responsive Behavior
- Mobile-first: single column, full-width components
- Tablet (md:): Allow 2-column grid for dashboard stats
- Desktop: max-w-4xl centered container, maintain mobile-friendly proportions
- Bottom navigation transforms to side navigation on desktop (optional enhancement)

## Animation Guidelines
Minimal, purposeful animations only:
- Form submission: brief loading spinner
- Email game reveal: smooth 0.3s fade-in for correct answer
- Tab transitions: 0.2s ease