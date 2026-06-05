# Axioo Forum

A Discourse-inspired community forum prototype for the Axioo IT Clinic team, built with React 18 and Vite 5.

## Run Locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:3000`.

## Features

| Area | Description |
| --- | --- |
| Access | Login/signup gate for Axioo Care Platinum and Gold branch accounts; guests cannot preview forum content. |
| Forum | Topic list, category filters, topic detail pages, replies, bookmarks, drafts, and search. |
| Composer | Discourse-inspired pop-up composer with rich toolbar, preview, inline image/video insertion, attachments, fullscreen, peek, minimize, close, publish, and draft actions. |
| Profile menu | Avatar dropdown with Profile Preferences, Notifications, Drafts, Bookmarks, public profile, admin access, and sign out. |
| Chat | Header chat icon, bottom-right chat popup, vertical resize handle, attachment button for images/documents, and full-screen chat page. |
| Admin settings | Functional Users, Categories, Topics, Customize, Site Settings, and Staff Logs screens. |
| Persistence | Demo data is stored in `localStorage` so changes survive reloads. |
| Theme | Light/dark styling follows the operating system preference. |

## Demo Account

| Username | Password | Role |
| --- | --- | --- |
| `admin` | anything | Admin |

The app starts at the internal login/signup screen. Use `admin` with any password to enter the demo admin account, or create a new Platinum/Gold branch account from Signup.

## Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
axioo-forum/
|-- index.html
|-- vite.config.js
|-- package.json
|-- src/
    |-- main.jsx
    |-- App.jsx
    |-- index.css
```
