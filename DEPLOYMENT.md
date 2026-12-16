# Publish SemesterOS on GitHub Pages

## One-time setup

1. Follow [the local installation steps](README.md). Sign in to [GitHub](https://github.com) and create a **new empty repository** named SemesterOS. Public repositories support the free Pages workflow. Do not initialise with a README, licence or .gitignore. Public files and Git history are visible to anyone. Check notes and image rights first.
2. In the repository open **Settings → Actions → General**. Allow GitHub-owned actions, including checkout, setup-node, upload-pages-artifact and deploy-pages. In **Settings → Pages → Build and deployment → Source** choose **GitHub Actions**. If Pages is unavailable until the first push, enable it afterwards and rerun the workflow.
3. Open Terminal. Replace the username and Git identity with your own. Git will ask you to sign in when you push. Use your usual GitHub credential manager, GitHub CLI browser sign-in or SSH. No credentials belong in project files or the frontend.

```sh
cd ~/Desktop/SemesterOS
npm install
npm run check
npm test
npm run build
git init -b main
git config user.name "Your Name"
git config user.email "YOUR_GITHUB_EMAIL"
git remote add origin https://github.com/YOUR_USERNAME/SemesterOS.git
git add .gitignore .nvmrc .github README.md CONTENT_GUIDE.md DEPLOYMENT.md CONTRIBUTING.md
git add package.json package-lock.json tsconfig.json index.html vite.config.ts playwright.config.ts
git add public scripts src templates tests content
git diff --cached --stat
git status --short
```

4. Review every staged file. Remove anything private with `git rm --cached -- path/to/new-file` before the initial commit. Keep ZIPs, .env, preview snapshots, draft notes, personal backups, Author binaries and local tooling out of Git. The initial content folder contains only the supplied curriculum and examples. Commit the lockfile produced by npm install.
5. Push the site.

```sh
git commit -m "Set up SemesterOS and Semester 6 notes"
git push -u origin main
```

6. Open the **Actions** tab and choose **SemesterOS Pages**. The build must pass validation, TypeScript, tests, generation, Vite and Chromium checks before deployment. The deploy job shows your Pages link. It is normally `https://YOUR_USERNAME.github.io/SemesterOS/`. Test a topic, copy its slide link, paste it into a new tab and refresh.
7. On your own stable site, choose **Settings → Download** for study subjects. Check the app in flight mode after completing the first online visit.

The project path is derived from the GitHub repository name with its original case. User-site repositories ending in .github.io use the root. For a custom domain at the root change the PAGES_BASE step to set /. The build emits physical index files for each known route and a 404 fallback. Failing builds do not replace the live deployment. Repository contents are read-only during builds. Only the deploy job receives Pages and identity token write permission.

The pipeline uses `npm ci`. A checkout lacking a lockfile first resolves one temporarily. This fallback can pick different package versions. Commit the generated lockfile on the first push to make installs reproducible.

## Optional Author font on your own Pages site

The supplied Author licence permits use on your own site while restricting font redistribution through repositories. Keep the binaries unmodified and ignored by Git. Quicksand is bundled under the OFL and handles all text if Author is missing. To enable both faces, use your own licensed copy and four repository **Settings → Secrets and variables → Actions → New repository secret** entries. These keep binaries out of source control. The deployed font files are served to browsers as webfonts. Secrets do not make website assets private.

Run one line at a time from the project root. Paste the clipboard into the corresponding secret before running the next command. Base64 is split to stay below the individual secret size limit.

```sh
base64 -i src/assets/fonts/Author-Variable.woff2 | tr -d '\n' | cut -c 1-30000 | pbcopy
# AUTHOR_REGULAR_A
base64 -i src/assets/fonts/Author-Variable.woff2 | tr -d '\n' | cut -c 30001- | pbcopy
# AUTHOR_REGULAR_B
base64 -i src/assets/fonts/Author-VariableItalic.woff2 | tr -d '\n' | cut -c 1-30000 | pbcopy
# AUTHOR_ITALIC_A
base64 -i src/assets/fonts/Author-VariableItalic.woff2 | tr -d '\n' | cut -c 30001- | pbcopy
# AUTHOR_ITALIC_B
```

Rerun the deployment after configuring all four. Skip this section if you prefer the one-family build.

## Daily routine

Save your Markdown and any images into the editor’s displayed folder. Update the updated field for hand edits. Then run the following commands.

```sh
cd ~/Desktop/SemesterOS
npm run publish:notes -- --dry-run
npm run publish:notes
```

The dry run shows the eligible files. The normal command validates, checks main against origin/main, skips drafts and unreferenced assets, stages eligible changes, creates a topic-based commit, pushes and prints a deployment link. It stops on pre-staged changes, unsynchronised commits, curriculum edits, deletion without replacement or likely secrets. Review the dry run. Pattern checks cannot detect every possible private detail. It does not publish a browser draft directly.

## Manual alternative

Use this when you need to update curriculum JSON, change the app, intentionally remove a topic or handle an unusual rename. Run the exact-file alternative if the folder contains drafts.

```sh
npm run validate
git status --short
git add content/
git diff --cached --stat
git diff --cached
git commit -m "Add Evolution of IoT notes"
git push
```

For one file use `git add -- content/semester-6/embedded-systems-iot/module-1/06-evolution-of-iot.md`. Add only the referenced image paths too. Git adds drafts in tracked directories when staging an entire folder. Never commit sensitive data.

## Fix a failed update

- **Command missing** — reopen Terminal after installing Node 24 and Git. Confirm `node -v`, `npm -v`, `git --version` and `pwd`.
- **Dependency failure** — check internet access. On a clean locked checkout retry `npm ci`. If package.json changed intentionally run `npm install` and commit the updated lockfile.
- **Validation failure** — open the first path in the message. Check YAML indentation, dates, IDs, fences, order, image filenames and letter case. Fix it and rerun `npm run validate`.
- **Push rejected** — inspect `git status` and `git log --oneline -5`. On a clean branch with no local commits use `git pull --ff-only`. For a failed network push, review the local commit then retry `git push`. Never force push to recover a note.
- **Actions failed** — open the red step, reproduce its first error locally and push a correction. A green build with a failed deploy usually needs Pages source set to GitHub Actions or a permitted github-pages environment. Use **Re-run failed jobs** after correcting settings.
- **Missing assets or a stale page** — check the exact Pages base, folder case and latest Actions run. Accept the update notification after exporting unsaved drafts. Avoid clearing browser storage without backups.

To undo a published content commit, start from a clean main branch, identify its hash and replace COMMIT_HASH below. This preserves Git history.

```sh
git status
git log --oneline -8
git revert --no-edit COMMIT_HASH
npm run validate
git push
```

See GitHub’s [Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [deployment action](https://github.com/actions/deploy-pages) for the hosting workflow.
