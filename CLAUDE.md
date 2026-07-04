# Mr. Cruiser Project Architecture Directives

## Tech Stack
- Backend: Node.js with Express and TypeScript
- Frontend: React / React Native (Expo) with TypeScript

## Core Rules
- **Architecture:** Single-tenant setup optimized exclusively for Mr. Cruiser workflow execution.
- **Code Standards:** Use clean, modular, and functional components. Ensure every function and endpoint is fully documented with TypeScript types and clear comments so the code can easily be refactored into a multi-tenant SaaS later.
- **Source of Truth:** All operational feature requirements, forms, and workflows must match the attached Excel spreadsheet specification exactly.