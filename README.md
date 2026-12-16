# SemesterOS

**Learn daily. Revise effortlessly.**

A personal, static study workspace for Abhishek’s B.Tech Electronics and Computer Engineering programme, APJ Abdul Kalam Technological University, 2024 Scheme, graduating in 2028. Semester 6 starts with six subjects and four modules each. Three labelled demonstrations in Embedded Systems and IoT, Module 1 illustrate the workflow. Their metadata is illustrative. They do not represent lecture attendance, official syllabus coverage or prior university questions.

## Start here on a Mac

1. Open Terminal with Spotlight. Run `git --version`. If Git is missing, run `xcode-select --install` and finish the Apple installer.
2. Install Node.js **24 LTS** from [Node.js downloads](https://nodejs.org/en/download). Choose the macOS installer. It includes npm. Close and reopen Terminal. If you already use nvm, run `nvm install 24 && nvm use 24`.
3. Open [Visual Studio Code](https://code.visualstudio.com/), choose **File → Open Folder** and select **Desktop → SemesterOS**. Open **Terminal → New Terminal**.
4. Run these commands. The initial install needs internet access. It creates `package-lock.json` if missing. Keep that file in Git.

```sh
cd ~/Desktop/SemesterOS
node --version
npm --version
git --version
npm install
npm run dev
```

Open the Local URL Vite prints, normally [localhost:5173](http://localhost:5173). Keep Terminal open. Stop the server with Control+C. On later days just run `npm run dev`. On a fresh checkout with a committed lockfile use `npm ci` to install exactly those versions.

**Local preview.** The original working folder includes an optional `Preview.html` snapshot. Open it beside its existing `src` and `public` folders for a first look without npm. It uses locally available compatibility libraries, hash navigation and basic text matching. It has no deployment, service worker or live content discovery. It is ignored by Git. Do your actual studying on one stable origin because browser storage is separate for the preview, development server and deployed site.

## Study

- Start with **Start topic**. Open a subject for its four modules. Select a module name to open the topic list. The adjacent chevron expands a preview.
- Use **←**, **→**, **Space**, **Home**, **End**, **F**, **Esc** and **B**. Swipe horizontally outside tables, code and controls. Switch to continuous reading or quick revision in the mode menu. Use the notebook icon for private annotations. The copy icon shares the current slide.
- Open search with **⌘K** or **Ctrl+K**. Arrow keys move between results. Return opens a result. Esc closes it.
- Select **Mark complete** after studying. This also flags the topic for revision. Revising or marking it mastered clears the flag. Bookmarking, difficulty and completion are separate choices. A completed module has at least one uploaded topic and all its uploaded topics completed.
- Open **Revision**, choose a scope and a format, optionally check individual topics, then start. Read continuously to print a set. Wait for diagrams, images and equations to finish loading before printing. In the print dialog choose **Save as PDF**. Print layouts use light backgrounds. A long summary can span pages.
- **Settings** contains your first name, heatmap preference, backups and offline library. Heatmap intensity reflects recorded visits to slides and revision actions by local date. No sample activity is created. The hero percentage shows position in the deck. Course percentages count completed uploaded notes.

## Add a note

1. Choose **New note**. Select the subject and module, enter a title, check the order and date, then add slides. The editor saves one local draft per semester. Export it before replacing it.
2. Check **Include in the next published build**. Download Markdown or a ZIP with images. Copy the file or extracted contents into the displayed module folder. A compatible browser can write to the selected SemesterOS folder directly.
3. Preview locally. After the one-time [GitHub setup](DEPLOYMENT.md), run `npm run publish:notes`.

For exact examples, metadata, checklists, revision formats and changing subjects see [Content guide](CONTENT_GUIDE.md). For code changes and tests see [Contributing](CONTRIBUTING.md).

## Data and offline use

All published notes are static website files. Keep confidential material out of the repository and the published notes. The browser holds progress, topic bookmarks, quiz results, revision history, personal annotations, settings and the editor draft. There is no account, sync service, server database, client API key or GitHub token.

**Back up before clearing browser data or changing devices.** In Settings choose **Export progress**. Store the JSON somewhere safe. It includes annotations. **Back up notes** additionally saves a readable annotation-only copy. Use **Import progress** with a full progress export to restore it, replacing existing progress after confirmation. Editor drafts need separate Markdown or ZIP exports. Theme and display preferences are local. Browser eviction, private browsing, switching profiles or changing origin can make stored data unavailable.

In a production build, visit online and wait for the service worker to install. Select **Settings → Offline library → Download**. The app also caches previously requested notes. Install through the browser’s Install app option or Safari’s Share → Add to Home Screen. Reopen online after updates and refresh downloads for edited subjects. Versioned assets and content hashes prevent changed files from reusing stale content. Finish saving or export the draft before accepting the visible update.

## How the project fits together

| Location | Purpose |
| --- | --- |
| `content/semester-6/` | Academic configuration and editable Markdown |
| `templates/` | Reusable note and slide examples |
| `scripts/content.mjs` | Discovers notes, checks metadata and images, emits catalog, single-topic files and search index |
| `src/markdown.ts`, `src/model.ts` | Shared Markdown validation, metadata and revision classification |
| `src/Slide.tsx`, `src/Rich.tsx` | Shared rendering, educational interactions and lazy rich media |
| `src/data.ts`, `src/draft.ts` | Local progress, backup parsing, IndexedDB draft and file exports |
| `vite.config.ts`, `scripts/pages.mjs`, `scripts/worker.js` | File watching, static routes and production PWA |
| `.github/workflows/deploy.yml` | Build, verification and GitHub Pages deployment |

The dashboard reads catalog metadata. A topic fetches its own JSON file. Search loads Fuse.js and the text index when opened. Whole-module reading loads the selected material together. Routes use React Router with the Vite base. Generated directories are disposable.

## Typography and palette

The original archives are unchanged. The working extraction in `.font-work/` and the ZIPs stay out of Git.

| Archive and inspected font | Use |
| --- | --- |
| `Quicksand_Complete.zip` → `Quicksand-Variable.woff2` | Quicksand 300–700 normal, wordmark, headings, slide titles and fallback. SIL OFL 1.1 notice in `src/assets/fonts/OFL.txt` and the built site. |
| `Author_Complete.zip` → `Author-Variable.woff2`, `Author-VariableItalic.woff2` | Author 200–700 upright and italic, navigation, controls, notes and prose. Supplied ITF FFL v2 permits self-hosting on your own site and restricts redistribution. The unchanged binaries are ignored by Git. See [deployment](DEPLOYMENT.md) for optional CI setup. |
| `milker.zip` → `Milker.otf` | Regular 400. The supplied personal-use notice gives no clear web distribution grant. Excluded. |
| No supplied monospace | System monospace for course codes, Markdown and code. KaTeX supplies its own local math fonts. |

Font CSS is generated in `src/assets/fonts/active.css` and imported in `src/main.tsx`. Only Quicksand is preloaded. Author loads when both local WOFF2 files exist. With Quicksand alone there is no synthetic italic. The build never contacts a font CDN. To restore Author locally, copy the two original files from the archive’s Fonts/WEB/fonts folder, then restart the dev server.

`src/theme.ts` is the colour source. Each family has DEFAULT = 500. 100 is darkest and 900 lightest. The generator exposes raw Tailwind names such as `bg-ghost_white-500` and semantic utilities such as `bg-paper`, `text-ink`, `text-muted`, `bg-primary`, `text-onPrimary`, `border-line` and `text-link`. Corresponding CSS properties are `--page`, `--paper`, `--panel`, `--ink`, `--muted`, `--line`, `--link`, `--primary`, `--onPrimary`, `--important`, `--onImportant`, `--error` and `--onError`. Course accents are `--os`, `--dcn`, `--fds`, `--esi`, `--dt`, `--dm`. The first and second entries in each semantic pair are light and dark. System mode is applied in the document head and tracks OS changes.

## Limits and verification

The starting workspace had fonts only. It had no Git remote. The authoring environment blocked registry access and browser/server startup. A production install, lockfile, real-browser checks, installed PWA, live deployment and Lighthouse scores need verification on a connected machine. See [Contributing](CONTRIBUTING.md) for commands. The local preview is a convenience snapshot and does not establish production readiness.
# semesterOS
