# Law Firm Groupware Dashboard

## Overview

This is a web-based groupware application designed for a Korean law firm specializing in traffic accident cases. The system manages consultation reservations, active consultations, cases, court schedules, and client information. It features an AI chatbot integration that helps pre-screen client consultations before attorney review.

The application follows a modern full-stack architecture with:
- **Frontend**: React with TypeScript, using shadcn/ui components and Tailwind CSS
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for client-side routing
- **UI Framework**: Radix UI primitives with custom styling via shadcn/ui

The primary workflow involves clients submitting consultation requests through an AI chatbot, attorneys reviewing and approving/rejecting these reservations, and then managing approved consultations through completion.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Component Structure**: The application uses a component-based architecture with shadcn/ui as the design system foundation. Components are organized into:
- `/client/src/components/ui` - Reusable UI primitives (buttons, cards, dialogs, etc.)
- `/client/src/components` - Business logic components (ActivityFeed, AppSidebar, CalendarWidget, etc.)
- `/client/src/pages` - Route-level page components

**Design System**: Following the "new-york" style variant of shadcn/ui with custom theming. The design emphasizes professional authority with Inter font for UI and structured layouts suitable for legal professionals. The color system uses CSS custom properties for theme switching between light and dark modes.

**State Management**: TanStack Query manages all server state with automatic caching, refetching, and optimistic updates. The query client is configured with:
- No automatic refetching on window focus
- Infinite stale time
- Custom error handling for 401 unauthorized responses

**Routing**: Wouter provides lightweight client-side routing with route definitions in `App.tsx`:
- `/` - Login page
- `/dashboard` - Main dashboard
- `/consultation-reservations` - List of pending consultation requests
- `/consultation-reservations/:id` - Detailed view for approving/rejecting requests
- `/consultations` - List of active consultations
- `/consultations/:id` - Detailed consultation management
- `/cases/unassigned` - Unassigned cases list (미배정사건)
- `/cases/unassigned/:id` - Unassigned case detail with attorney assignment form
- `/cases/requested` - Requested cases list (요청된사건)
- `/cases/requested/:id` - Requested case detail with approve/reject buttons
- `/cases/in-progress` - In-progress cases list (진행중인사건)
- `/cases/completed` - Completed cases list (완료된사건)
- `/engagements` - List of engagements (수임)
- `/engagements/:id/create-contract` - Create engagement contract
- `/engagements/:id/contract` - View engagement contract
- `/settlements` - List of settlements (정산)
- `/settlements/:id/create-document` - Create settlement document
- `/settlements/:id/document` - View settlement document

**Layout Pattern**: Consistent layout across pages using:
- Collapsible sidebar navigation (AppSidebar)
- Fixed header with notifications and theme toggle
- Scrollable main content area
- Responsive grid layouts

### Backend Architecture

**Server Framework**: Express.js server with TypeScript, featuring:
- JSON body parsing with raw body capture for webhook verification
- Request/response logging middleware
- Vite integration for development with HMR

**API Design**: RESTful API endpoints following resource-based routing:
- `GET/POST /api/consultation-reservations` - List and create reservation requests
- `POST /api/consultation-reservations/:id/approve` - Approve a reservation (creates consultation)
- `POST /api/consultation-reservations/:id/reject` - Reject a reservation
- `GET/PATCH /api/consultations` - Manage active consultations
- `GET/POST /api/consultations/:id/note` - Consultation notes CRUD
- `GET/POST/DELETE /api/consultations/:id/files` - File attachments
- `GET/POST /api/cases` - List and create cases
- `GET /api/cases/:id` - Get single case
- `PATCH /api/cases/:id/status` - Update case status
- `PATCH /api/cases/:id` - Update case details
- `POST /api/cases/:id/assign` - Assign case to attorney (changes status to "요청됨")
- `POST /api/cases/:id/approve-assignment` - Approve assignment (changes status to "진행중")
- `POST /api/cases/:id/reject-assignment` - Reject assignment (changes status back to "미배정")
- `GET/POST/PATCH /api/engagements` - Manage engagements
- `POST /api/engagements/:id/contract` - Create/update engagement contract
- `GET /api/engagements/:id/contract` - Get engagement contract data
- `GET/POST/PATCH /api/settlements` - Manage settlements
- `POST /api/settlements/:id/document` - Create/update settlement document
- `GET /api/settlements/:id/document` - Get settlement document data
- `GET /api/cases/:id/complaint` - Get complaint document for a case
- `POST /api/cases/:id/complaint` - Create/update complaint document
- `GET /api/cases/:id/documents` - Get all case documents
- `POST /api/cases/:id/documents` - Upload a case document
- `DELETE /api/cases/:id/documents/:docId` - Delete a case document
- `GET /api/cases/:id/closure-report` - Get closure report for a case
- `POST /api/cases/:id/closure-report` - Create/update closure report

**Data Layer**: Currently using an in-memory storage implementation (`MemStorage`) with interface-based design (`IStorage`) allowing easy swapping to PostgreSQL implementation. The storage layer abstracts:
- User management
- Consultation reservations
- Consultations
- Consultation notes
- File attachments
- Cases (사건) with status-based categorization
- Engagements (수임) with contract management
- Settlements (정산) with document management

**Database Schema** (via Drizzle ORM):
- `users` - Attorney and staff accounts
- `cases` - Legal case management
- `court_dates` - Court appearance scheduling
- `activities` - Activity feed/audit log
- `consultation_reservations` - AI chatbot consultation requests
- `consultations` - Active consultations being managed
- `consultation_notes` - Attorney notes for consultations
- `consultation_files` - Document attachments
- `complaints` - Legal complaint documents for cases
- `case_documents` - Document uploads for active cases
- `closure_reports` - Comprehensive 8-section case closure reports

### Data Flow Patterns

**Consultation Approval Workflow**:
1. Client submits consultation request via AI chatbot (external system)
2. Request appears in consultation reservations list with "대기중" (waiting) status
3. Attorney reviews AI-generated summary and client details
4. On approval: Reservation status → "승인됨", new Consultation record created with status "대기중"
5. On rejection: Reservation status → "거절됨"
6. Approved consultations appear in consultations list for ongoing management

**Case Management Workflow**:
Cases are categorized into exactly 4 status types, each displayed in a separate tab:
1. **미배정사건 (Unassigned)** - Cases not yet assigned to an attorney
2. **요청된사건 (Requested)** - Cases where an attorney has requested assignment
3. **진행중인사건 (In Progress)** - Active cases being handled
4. **완료된사건 (Completed)** - Closed/finished cases

**Case Assignment Workflow**:
1. Unassigned case detail page displays comprehensive case information including:
   - Basic info: case number, case name, client, opponent info, engagement date
   - Consultation content from initial meeting
   - Case background and legal issues
2. User selects an attorney from dropdown and submits assignment request
3. Case status changes from "미배정" → "요청됨", requestedAttorney field is set
4. Requested case detail page shows the same case information plus:
   - Requested attorney name
   - Approve/Reject buttons for the assignment
5. On approval: assignedAttorney is set from requestedAttorney, status → "진행중"
6. On rejection: requestedAttorney is cleared, status returns to "미배정"

**Case Schema**: Extended with detailed fields:
- `caseName` - Descriptive case name
- `opponentInfo` - Information about the opposing party
- `engagementDate` - Date when case was taken on
- `consultationContent` - Summary of initial consultation
- `caseBackground` - Detailed background of the incident
- `legalIssues` - Key legal points and disputes
- `requestedAttorney` - Attorney who requested the case (used during "요청됨" status)
- `assignedAttorney` - Attorney assigned to the case (set when approved to "진행중")

The system uses strict validation with shared constants (`CASE_STATUSES` in `shared/schema.ts`) to ensure data integrity:
- POST requests default to "미배정" status if not specified
- Empty strings and invalid status values are rejected
- Strict mode prevents extra fields in API requests
- Both route and storage layers validate against the same 4 allowed statuses

**In-Progress Case Detail Page**:
For cases with "진행중" status, a comprehensive detail page provides:
1. **Basic Information**: Case number, name, type, assigned attorney, client, opponent info, engagement date
2. **Case Overview**: Consultation content, case background, legal issues
3. **Case Progress**: Court schedule display and three main action dialogs:
   - **Complaint Dialog**: 6-section form for drafting legal complaints (plaintiff/defendant info, claims, cause of action with incident details/damages/calculation/liability, evidence, attachments)
   - **Document Upload Dialog**: Manage litigation documents with document type categorization and URL-based storage
   - **Closure Report Dialog**: Comprehensive 8-section tabbed interface for case closure documentation:
     - Section 1: Basic information (read-only, fetched from case data)
     - Section 2: Case overview (background and legal issues summary)
     - Section 3: Progress result (detailed case progression)
     - Section 4: Judgment summary (result, key points, awarded amount, attachments)
     - Section 5: Client communication and follow-up actions
     - Section 6: Financial settlement and total cost
     - Section 7: Internal evaluation (for firm review)
     - Section 8: Attachments list

**Optimistic Updates**: Mutations invalidate relevant query keys to trigger automatic refetches, ensuring UI consistency after state changes.

### Authentication & Authorization

**Current State**: Mock authentication - login redirects to dashboard without validation

**Planned Implementation**: Session-based authentication using:
- `connect-pg-simple` for PostgreSQL session storage
- Express session middleware
- Role-based access control (attorney, staff roles defined in user schema)

### Error Handling

- Client-side: Toast notifications for user-facing errors
- API errors: JSON responses with error messages
- 404 handling: Custom not-found page component
- Query errors: TanStack Query error boundaries and retry logic

### Performance Optimizations

- Vite build system for optimal bundling and tree-shaking
- Code splitting by route
- TanStack Query caching reduces redundant API calls
- Tailwind CSS purging removes unused styles
- Lazy loading of heavy components (charts, modals)

## External Dependencies

### UI Components & Styling
- **@radix-ui/* packages** - Accessible, unstyled UI primitives for complex components (dialogs, dropdowns, tooltips, etc.)
- **shadcn/ui** - Pre-built component library built on Radix UI with Tailwind styling
- **Tailwind CSS** - Utility-first CSS framework for styling
- **class-variance-authority** - Type-safe variant management for components
- **Lucide React** - Icon library

### Data Fetching & State
- **@tanstack/react-query** - Server state management, caching, and synchronization
- **Wouter** - Lightweight routing library

### Forms & Validation
- **react-hook-form** - Form state management
- **@hookform/resolvers** - Form validation resolvers
- **zod** - Schema validation (used with drizzle-zod for type-safe schema validation)
- **drizzle-zod** - Generates Zod schemas from Drizzle tables

### Database & ORM
- **PostgreSQL** - Primary database (via @neondatabase/serverless for Neon DB compatibility)
- **Drizzle ORM** - Type-safe SQL query builder and schema management
- **drizzle-kit** - CLI tools for migrations and schema management

### Charts & Visualization
- **recharts** - Chart library for performance metrics and win rate visualizations

### Date Handling
- **date-fns** - Date manipulation and formatting

### Development Tools
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety across frontend and backend
- **esbuild** - Fast JavaScript bundler for production builds
- **@replit/vite-plugin-*** - Replit-specific development tools (error overlay, cartographer, dev banner)

### Backend Dependencies
- **Express** - Web server framework
- **connect-pg-simple** - PostgreSQL session store for express-session (authentication)

### Font Resources
- **Google Fonts** - Inter (primary UI font), Merriweather (document titles), DM Sans, Fira Code, Geist Mono, Architects Daughter