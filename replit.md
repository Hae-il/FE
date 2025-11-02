# Law Firm Groupware Dashboard

## Overview

This project is a web-based groupware application designed for a Korean law firm specializing in traffic accident cases. Its primary purpose is to streamline the management of consultation reservations, active consultations, legal cases, court schedules, and client information. A key feature is the integration of an AI chatbot for pre-screening client consultations, which are then reviewed by attorneys. The system aims to provide a comprehensive, modern, and efficient platform for legal professionals to manage their workflow from initial client contact to case completion, enhancing productivity and client service.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with React and TypeScript, leveraging shadcn/ui components and Tailwind CSS for a professional "new-york" style design. Server state management is handled by TanStack Query for caching and efficient data fetching, while Wouter provides lightweight client-side routing. The application features a consistent layout with a collapsible sidebar and responsive grid designs.

### Backend Architecture

The backend utilizes an Express.js server with TypeScript, providing a RESTful API. It currently uses an in-memory storage implementation with an interface-based design for easy migration to PostgreSQL. The API supports comprehensive CRUD operations for consultation reservations, consultations, cases, engagements, and settlements.

### Data Flow Patterns

The system implements a structured workflow for:
-   **Consultation Approval**: Client requests via AI chatbot, attorney review and approval/rejection, leading to active consultations.
-   **Case Management**: Cases progress through distinct statuses: Unassigned, Requested, In Progress, and Completed, each with specific UI and workflow actions.
-   **Case Assignment**: Attorneys can request and be assigned cases, with approvals managed through specific status transitions.
-   **In-Progress Case Details**: A comprehensive view for active cases allows for drafting legal complaints, uploading documents, and generating detailed closure reports.

### Data Layer

The application is designed to use PostgreSQL with Drizzle ORM for type-safe schema management. Key database schemas include users, cases, court dates, activities, consultation reservations, consultations, notes, files, complaints, case documents, and closure reports.

### Authentication & Authorization

Currently uses mock authentication. Planned implementation involves session-based authentication with PostgreSQL session storage and role-based access control.

### Error Handling

Client-side toast notifications for errors, JSON error responses from the API, and custom 404 pages are implemented.

## External Dependencies

### UI Components & Styling
-   **@radix-ui/* packages**: Accessible, unstyled UI primitives.
-   **shadcn/ui**: Component library built on Radix UI with Tailwind styling.
-   **Tailwind CSS**: Utility-first CSS framework.
-   **Lucide React**: Icon library.

### Data Fetching & State
-   **@tanstack/react-query**: Server state management.
-   **Wouter**: Lightweight routing library.

### Forms & Validation
-   **react-hook-form**: Form state management.
-   **zod**: Schema validation.
-   **drizzle-zod**: Generates Zod schemas from Drizzle tables.

### Database & ORM
-   **PostgreSQL**: Primary database (via @neondatabase/serverless for Neon DB compatibility).
-   **Drizzle ORM**: Type-safe SQL query builder.
-   **drizzle-kit**: CLI tools for migrations.

### Charts & Visualization
-   **recharts**: Chart library.

### Date Handling
-   **date-fns**: Date manipulation.

### Development Tools
-   **Vite**: Build tool and dev server.
-   **TypeScript**: Type safety.

### Backend Dependencies
-   **Express**: Web server framework.
-   **connect-pg-simple**: PostgreSQL session store for express-session.