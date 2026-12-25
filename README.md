# The Catalyst Club Website

Official website repository for **The Catalyst Club**, built collaboratively by club members.

---

## Club Overview

**The Catalyst Club** is a student-led community focused on building projects, learning modern tools, and shipping real-world ideas together across engineering, design, and creative media.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (Pages Router)
- **UI Library:** React 19
- **Styling:** Global CSS (`src/assets/globals.css`) — easy to extend with Tailwind CSS or CSS Modules
- **Data:** Local structured JSON (`src/data/`)
- **Deployment:** Automatic production deploys from `main` + preview deployments for every Pull Request

---

## Setup Instructions

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (bundled with Node.js)
- **Git**

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/TheCatalystClub/club-website.git
   cd club-website
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Other useful scripts:**
   - `npm run build` — Build the production bundle
   - `npm run start` — Start the production server locally
   - `npm run lint` — Run Next.js ESLint checks

---

## Folder Structure

```text
website/
├── public/
│   ├── images/          # Static photos and banners
│   ├── models/          # 3D models (e.g., .glb / .gltf)
│   └── icons/           # Favicons and SVG icons
│
├── src/
│   ├── components/      # Reusable UI components (Navbar, Footer, cards, buttons)
│   ├── pages/           # Next.js routes (_app.js, index.js, about.js, etc.)
│   ├── sections/        # Page-level layout sections (HeroSection, TeamSection, etc.)
│   ├── hooks/           # Custom React hooks
│   ├── animations/      # Animation helpers / presets
│   ├── assets/          # Stylesheets, fonts, and bundled media
│   ├── data/
│   │   ├── team.json        # Team member profiles
│   │   ├── projects.json    # Club project entries
│   │   └── departments.json # Club departments and leads
│   └── utils/           # Shared config and helper functions
│
├── .gitignore
├── jsconfig.json
├── next.config.mjs
├── package.json
└── README.md
```

---

## Branch Workflow

The `main` branch is **protected** (direct pushes are blocked, and all changes require a Pull Request and review).

### Process

1. **Clone Repository** (or pull latest `main`: `git checkout main && git pull origin main`)
2. **Create Branch** following our naming rules
3. **Build Feature** and test locally (`npm run dev` and `npm run build`)
4. **Commit** with clear, concise messages
5. **Push Branch** to GitHub (`git push -u origin <branch-name>`)
6. **Open Pull Request** targeting `main` (every PR gets a preview deployment for review)
7. **Prateek Reviews** and resolves any feedback threads
8. **Merge into `main`** — merging automatically updates the production site

### Branch Naming Rules

Always use descriptive prefixes:

- `feat/<feature>` — New features or pages (e.g., `feat/home`, `feat/about`, `feat/team`, `feat/navbar`)
- `fix/<issue>` — Bug fixes (e.g., `fix/mobile`)
- `refactor/<area>` — Code cleanup or restructuring (e.g., `refactor/footer`)

Avoid generic branch names such as `new`, `test`, or `branch1`.

---

## Contributing Guidelines

- **Never push directly to `main`.** Always work on a dedicated branch and open a Pull Request.
- **Keep PRs focused.** One feature, fix, or section per branch makes reviews and preview deployments much faster.
- **Update JSON data cleanly.** When adding members, projects, or departments, edit the files in `src/data/` and verify valid JSON formatting.
- **Check before opening a PR:**
  - App runs cleanly with `npm run dev`
  - Production build succeeds with `npm run build`
  - No lint errors with `npm run lint`
  - Responsive layout checked on mobile and desktop
  - Preview deployment link checked once the PR is opened
