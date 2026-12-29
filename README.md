# CareBinder

A caregiver-focused medical organizer that simplifies managing family health data. CareBinder helps you manage medication schedules, track doses, securely store health records, and organize care team information all in an offline-capable, privacy-first application.

## 🚀 Key Features

- **Multi-Profile Support**: Manage care for yourself, children, parents, or others from a single app.
- **Medication Management**: Add medications with complex schedules (e.g., daily, specific days) or as-needed (PRN). 
- **Dose Tracking & Adherence**: Log when doses are taken, skipped, or snoozed. Visualize 7-day and 30-day adherence.
- **Secure Local Records**: Upload and store health documents securely. All records are encrypted at rest using WebCrypto AES-GCM and stored locally in your browser.
- **Care Team Sharing**: Manage a care team with role-based access control (Manager, Contributor, Viewer) via simulated secure invites.
- **Offline-First PWA**: Built as a Progressive Web App (PWA). It works without an internet connection and can be installed on your desktop or mobile home screen.
- **Emergency Card**: An offline-accessible emergency medical profile with allergies, conditions, and contacts.

## 🛠️ Technology Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4 & Lucide React icons
- **Local Database**: Dexie.js (IndexedDB wrapper)
- **Validation**: Zod
- **Testing**: Vitest
- **PWA Integration**: vite-plugin-pwa

## 💻 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/knarayanareddy/CareBinder.git
   cd CareBinder
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally

Start the development server with hot module replacement (HMR):

```bash
npm run dev
```

The app will typically be available at `http://localhost:5173/` or `http://localhost:5175/`.

### Building for Production

To create an optimized production build (includes PWA service worker generation):

```bash
npm run build
```

You can preview the production build locally using:

```bash
npm run preview
```

### Checks

Requires Node.js 22.12 or newer. The main local checks are:

```bash
npm run typecheck   # TypeScript
npm test            # Vitest unit and contract tests
npm run build       # Production PWA build
npm run check       # typecheck + tests + build
```

GitHub Actions runs `npm ci`, typecheck, tests and build on pushes and pull requests using SHA-pinned actions. Dependabot checks GitHub Actions and npm weekly.

## 🔒 Privacy & Security Note

This application is a **prototype**, not a HIPAA/GDPR-compliant product.

- **Local-first data:** Profiles, medications, dose events, record metadata, emergency cards, tasks and appointments are stored in the browser's IndexedDB (Dexie).
- **Encrypted document files:** Uploaded document files are encrypted with AES-256-GCM before local storage. The device key is generated in the browser and kept in `localStorage` for convenience; a production build should protect it with user credentials or platform key storage. Signing out keeps the key so existing encrypted records can still be opened after signing back in.
- **Firestore sync:** When Firebase environment variables are configured and you sign in, the app also writes profile documents and subcollections (medications, schedules, dose events, records metadata, emergency cards, care team, invites, tasks, appointments) to Firebase Firestore so invited care team members can share data. This synced metadata is currently stored in **plaintext**, not end-to-end encrypted. Uploaded document blobs are encrypted locally and may be stored in Firebase Storage. Firestore security rules require the creator to be the profile owner, keep `ownerId` immutable, and limit care-team/invite changes to owners and managers.
- **Local export is plaintext:** The Export Data screen downloads unencrypted JSON for the active profile. Treat exported files as sensitive health data.
- **Demo constraints:** True production security requires end-to-end encrypted sync with user-held keys, passphrase recovery, key rotation, consent management, server-side authorization review, security auditing, and legal review.

### Setup

Copy `.env.example` to `.env` and fill in Firebase web config values if you want authentication and cloud sync. Without them the local app still starts, but Firebase sign-in and cloud sync are unavailable.
