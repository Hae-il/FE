# Design Guidelines: Law Firm Groupware Dashboard

## Design Approach
**Selected Approach**: Design System-Based (Hybrid of Linear + Notion)
**Justification**: As a professional productivity tool for legal professionals, the dashboard prioritizes clarity, efficiency, and data organization over visual flourishes. The interface draws from Linear's clean aesthetics and Notion's information organization patterns.

## Core Design Principles
- **Professional Authority**: Convey trustworthiness and competence through refined typography and structured layouts
- **Information Density Balance**: Present critical data prominently while maintaining breathing room
- **Hierarchical Clarity**: Use size, weight, and spacing to establish clear information hierarchy
- **Efficient Navigation**: Minimize clicks to common actions with persistent sidebar and quick-access patterns

---

## Typography System

**Primary Font**: Inter (Google Fonts) - optimized for UI readability
**Secondary Font**: Merriweather (Google Fonts) - for formal legal document titles

**Hierarchy**:
- Dashboard Title: 28px/font-bold
- Section Headers: 20px/font-semibold
- Card Titles: 16px/font-semibold
- Body Text: 14px/font-normal
- Metadata/Labels: 12px/font-medium uppercase tracking-wide
- Numbers/Stats: 32px/font-bold (for key metrics)

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Micro spacing (within components): p-2, gap-2
- Standard spacing (between elements): p-4, gap-4, mb-6
- Section spacing: p-6, p-8
- Generous breathing room: py-8, my-8

**Grid Structure**:
- Sidebar: Fixed 240px width (w-60)
- Main content area: Flex-grow with max-w-7xl container
- Dashboard grid: 3-column layout on desktop (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Widget cards: Responsive with consistent gap-6

---

## Component Library

### Navigation Components

**Sidebar Navigation**:
- Fixed left sidebar spanning full viewport height
- Logo/firm name at top (h-16 with p-4)
- Navigation sections grouped with dividers
- Icons (Heroicons) + text labels for menu items
- Active state: Bold weight with subtle left border (border-l-4)
- Hover state: Slight background treatment
- Menu groups: Dashboard, Cases, Calendar, Documents, Clients, Reports, Settings

**Top Header Bar**:
- Fixed height h-16 with shadow-sm
- Left: Breadcrumb navigation
- Right: Search bar (w-64), notifications icon (with badge), user avatar with dropdown
- Search: Rounded input with search icon prefix

### Dashboard Widgets

**Stat Cards** (Key Metrics):
- Compact height with p-6 padding
- Large number display (text-3xl font-bold)
- Label below (text-sm uppercase tracking-wide)
- Optional trend indicator (arrow icon + percentage)
- Cards for: Total Active Cases, Cases This Month, Upcoming Deadlines, Success Rate

**Case List Widget**:
- Table-style layout with alternating row treatment
- Columns: Case Number, Client Name, Type, Status Badge, Assigned Attorney, Next Action
- Status badges: Pill-shaped with appropriate semantic meaning
- Row height: py-3 with hover state
- "View All Cases" link at bottom

**Calendar Widget** (Upcoming Court Dates):
- List format with date markers on left (w-16)
- Event details on right with time, case reference, location
- Today's date highlighted
- Limited to 5-7 upcoming events with "View Full Calendar" action

**Activity Feed**:
- Timeline-style vertical layout with connecting lines
- Avatar icons on left (w-10 h-10)
- Activity description with timestamp
- Activity types: Case assigned, Document uploaded, Status changed, Court date scheduled
- Limit to 8-10 recent items

**Quick Actions Panel**:
- Grid of 4-6 action cards (grid-cols-2 gap-4)
- Icon (size-8) + label structure
- Actions: New Case, Search Cases, Upload Documents, Client Portal, Generate Report, Team Directory
- Each card with p-4, centered content, hover lift effect

**Attorney Performance Summary** (if applicable):
- Horizontal card with metrics in columns
- Personal stats: Cases Assigned, Cases Closed This Month, Win Rate, Avg. Case Duration
- Small chart visualization option (simple bar or line chart)

### Form & Input Elements

**Search Bar**:
- Rounded-lg with pl-10 (for icon), h-10
- Placeholder: "Search cases, clients, documents..."
- Focus state with ring treatment

**Dropdown Menus**:
- Rounded corners with shadow-lg
- Menu items with py-2 px-4, hover background
- Dividers between logical groups

**Status Badges**:
- Rounded-full with px-3 py-1
- Semantic variations: Active, Pending, Closed, In Court, Settlement
- Text size text-xs font-medium

**Date Pickers & Filters**:
- Inline filter buttons at top of relevant widgets
- Small text (text-sm) with px-3 py-1
- Options: Today, This Week, This Month, All

### Data Display

**Tables**:
- Clean borders with border-b on rows
- Header row with uppercase labels (text-xs font-semibold)
- Cell padding: px-6 py-4
- Sortable columns with arrow indicators
- Pagination at bottom (showing "1-20 of 156 cases")

**Charts/Visualizations**:
- Use Chart.js or Recharts for simple bar/line charts
- Case volume over time, case types distribution, success rates by category
- Subtle grid lines, clean axes, minimal decorative elements

---

## Layout Structure

**Overall Page Layout**:
```
[Sidebar 240px] [Main Content Area (flex-grow)]
                [Header Bar - full width]
                [Dashboard Grid - max-w-7xl mx-auto]
                  [Row 1: 4 Stat Cards in grid-cols-4]
                  [Row 2: Case List (col-span-2) + Calendar Widget]
                  [Row 3: Activity Feed + Quick Actions]
                  [Row 4: Attorney Performance (full width)]
```

**Spacing Flow**:
- Header to content: mt-16 (to clear fixed header)
- Main container: p-8
- Between widget rows: gap-6
- Within cards: p-6
- Card header to content: mb-4

---

## Icons
**Library**: Heroicons (via CDN)
**Usage**:
- Navigation: home, briefcase, calendar, document-text, users, chart-bar, cog
- Actions: plus, magnifying-glass, bell, arrow-right
- Status: check-circle, clock, exclamation-triangle
- Size: w-5 h-5 for inline, w-6 h-6 for standalone, w-8 h-8 for quick actions

---

## Accessibility & Interactions
- Focus states: ring-2 with appropriate offset
- All interactive elements have clear hover states
- Keyboard navigation support throughout
- ARIA labels for icon-only buttons
- Consistent tab order following visual hierarchy
- Form inputs with associated labels (even if visually hidden)

---

## No Images Required
This is a data-driven dashboard application with no hero images or large visuals. All content is functional UI components, data displays, and navigation elements.