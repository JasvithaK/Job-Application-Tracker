Job Application Tracker

## Screenshot

![Job Application Tracker dashboard](screenshots/app-preview.png.jpg)


   # Job Application Tracker

A full-stack MERN application to record, filter, update, and track job applications, statuses, job links, and notes in one place. Built for the Frigga Cloud Labs Software Developer Intern technical assessment.

## Project Overview

This application helps manage job applications from a single dashboard with live status counts, a creation form, search and status filtering, inline status updates, edit/delete actions, external job links, and MongoDB Atlas persistence.

> **Demo data note:** The three sample Hyderabad listings (`Wipro Ltd`, `Genpact`, and `SmartBridge Educational Services Pvt Ltd`) use `[Demo tracker status]` labels for demonstration purposes rather than personal application records.

| Company | Role | Location | Demo Status | Applied Date |
| --- | --- | --- | --- | --- |
| Wipro Ltd | Associate Analyst (ID: 225088) | Hyderabad, Telangana | Offer | 2026-12-19 |
| Genpact | Interns (JR10025124) | 1401-G-India: 14-45, Uppal, STPI, Hyderabad | Interview | 2026-12-19 |
| SmartBridge Educational Services Pvt Ltd | Data Analyst Intern | Gachibowli, Hyderabad, Telangana | Applied | 2026-12-19 |

## Screenshot

![Job Application Tracker dashboard](screenshots/app-preview.png.jpg)

## Features

- **Summary KPI cards:** Displays live counts for `TOTAL` (`3`), `APPLIED` (`1`), `INTERVIEW` (`1`), `OFFER` (`1`), and `REJECTED` (`0`) for the current demo entries
- **Add New Application form:** Captures `Company`, `Job Role`, `Status`, `Location`, `Applied Date`, `Job Link`, and `Notes` (`Add Application` button)
- **Search & status filtering:** Search bar (`Search company, role, or location...`) and filter pills (`All`, `Applied`, `Interview`, `Offer`, `Rejected`)
- **Card management actions:** Inline status dropdown, `Edit`, `Delete`, `View Job` external link (opens saved valid links in a new tab with `rel="noopener noreferrer"`), and `Refresh` button
- **Persistent storage:** Connects Express to MongoDB Atlas so created, updated, and deleted entries persist across reloads

## Tech Stack & Folder Structure

- **Frontend (`client/`):** React + Vite (`src/App.jsx`, `src/App.css`, `src/index.css`, `src/main.jsx`, `index.html`, `vite.config.js`)
- **Backend (`server/`):** Node.js + Express (`server/index.js`) with Mongoose
- **Database:** MongoDB Atlas
- **Preview image (`screenshots/`):** `app-preview.png.jpg`

```text
job-application-tracker/
  client/
    public/
    src/
      assets/
      App.css
      App.jsx
      index.css
      main.jsx
    .gitignore
    index.html
    package.json
    package-lock.json
    README.md
    vite.config.js
  screenshots/
    app-preview.png.jpg
  server/
    index.js
    package.json
    package-lock.json
  .gitignore
  README.md
```

## How to Run Locally

1. Clone this repository and open the `job-application-tracker` folder in VS Code.
2. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Create a `.env` file inside `server/` (excluded from Git via `.gitignore`) with your own MongoDB Atlas connection string:
   ```env
   MONGO_URI=your_mongodb_connection_string
   ```
   `server/index.js` checks for `MONGO_URI` at startup (logging `"Missing MONGO_URI in server/.env"` and exiting with code `1` if missing or if the connection fails), connects via `mongoose.connect(MONGO_URI)`, and starts listening on `PORT` only after MongoDB connects.
4. Start the backend server from inside `server/`:
   ```bash
   node index.js
   ```
5. Open a second terminal, install frontend dependencies, and start the Vite dev server:
   ```bash
   cd client
   npm install
   npm run dev
   ```
6. Open the local URL printed by Vite in your browser.

## Code0 (`frigga.code0`) Usage

1. **Job Link Card Rendering Check (`Chat` — `Fix job link card rendering`)**
   - **Task:** Used the CodeZero `Chat` agent (`Copilot` provider, `Agent: CodeZero`) to inspect `jobLink` handling and verify saved job links render properly on each application card.
   - **How Code0 helped:** Checked `jobLink` consistency across the form, edit handler, card, Mongoose schema, and `POST`/`PUT` routes, confirmed `View Job` renders for saved valid links (opening in a new tab with `rel="noopener noreferrer"`), and ran the client build and lint checks.
   - **What I verified independently:** Reviewed the running dashboard cards to confirm `View Job` appears on all three demo Hyderabad entries, and noted that the client build passed while lint reported an existing `set-state-in-effect` warning in `client/src/App.jsx`.
   - **Outcome:** Confirmed `jobLink` handling is consistent end to end and `View Job` renders properly on saved application cards.

2. **Repository Setup & Indexing Check (`Files` & `Code Zero: Show Indexing Status`)**
   - **Task:** Registered `job-application-tracker` in CodeZero's `Files` panel and checked its indexing status before final documentation and submission.
   - **How Code0 helped:** Listed the active workspace repository in `Files` and reported `job application tracker up to date at db46d84` via `Code Zero: Show Indexing Status`.
   - **What I verified independently:** Checked the GitHub repository (`1 Commit` on `main`: `Add project title to README`) and CodeZero `Files` panel to confirm why new local app files remained in the working tree until committed and pushed.
   - **Outcome:** Confirmed CodeZero was synced with the initial committed snapshot (`db46d84`) and ready for the full project commit and push.

3. **Pre-Commit Working-Tree Review (`Git Tree`)**
   - **Task:** Opened `Git Tree` in CodeZero to inspect local working-tree changes before pushing the completed MERN app to GitHub.
   - **How Code0 helped:** Displayed `README.md` as modified (`M`) and `.gitignore`, `client`, `screenshots`, and `server` as untracked entries (`U`), reflecting Git's default summary of untracked directories.
   - **What I verified independently:** Checked individual files under CodeZero's `Files` panel (`screenshots/app-preview.png.jpg`, `server/index.js`, `server/package.json`, `server/package-lock.json`, and `client/` files) and ran `git status`, `git check-ignore -v`, and `git ls-files --cached` in PowerShell.
   - **Outcome:** Confirmed all intended project files were present locally and no `.env` files or `node_modules/` folders were queued for commit.

4. **Backend Environment & `.gitignore` Safety Review (`Chat`)**
   - **Task:** Asked CodeZero `Chat` (read-only, without editing files) to review `MONGO_URI` startup handling in `server/index.js` and confirm `.gitignore` rules for `.env` and `node_modules` across both `client` and `server`.
   - **How Code0 helped:** Verified that `server/index.js` loads `server/.env`, exits with code `1` if `MONGO_URI` is missing or the database connection fails, and listens only after MongoDB connects; also confirmed `.gitignore` excludes `.env` and `node_modules` in both `client` and `server` (with no edits made).
   - **What I verified independently:** Checked `process.env` in `server/index.js` directly (confirming only `MONGO_URI` is used, not `MONGODB_URI`) and verified in PowerShell that `git check-ignore -v` matched `.env`, `server/.env`, `client/.env` (root `.gitignore` line 4: `**/.env`), `server/node_modules` (root `.gitignore` line 2: `**/node_modules/`), and `client/node_modules` (`client/.gitignore` line 10: `node_modules`), while `git ls-files --cached` listed only `README.md`.
   - **Outcome:** Confirmed MongoDB credentials stay strictly local in `server/.env` and excluded from version control.

## Challenges Resolved & Known Minor Notes

- **`ERR_CONNECTION_REFUSED` during local testing:** Resolved by running the Express backend (`node index.js` inside `server/`) and Vite frontend (`npm run dev` inside `client/`) in separate terminal tabs.
- **`fatal: not a git repository` during ignore check:** Occurred when running `git check-ignore` from `Desktop/` instead of `job-application-tracker/`; resolved by running the checks from inside `job-application-tracker/`.
- **`Git Tree` untracked folder summary:** Untracked folders (`client`, `screenshots`, `server`) appeared collapsed in `Git Tree` and could not be previewed by clicking the folder entry; verified individual files via CodeZero `Files` and PowerShell.
- **Minor items left unchanged before submission:**
  - `client/src/App.jsx` shows an existing `set-state-in-effect` ESLint warning (client build passes; left untouched to avoid introducing regressions).
  - Screenshot filename retains a double extension (`screenshots/app-preview.png.jpg`) matching the image link in this `README.md`.
  - Minor UI formatting items in the demo view: the `Job Link` placeholder text clips slightly on desktop width, demo notes use mixed date formats (`12/9/26`, `31 Dec 2026`, `30 Apr 2027`), and the Genpact listing keeps the original plural title `Interns (JR10025124)`.

## Known Limitations
- Runs locally (`localhost`); not publicly deployed yet.
- No user authentication or login in this version.
- Tested with sample Hyderabad-based job entries rather than live job-board scraping.

