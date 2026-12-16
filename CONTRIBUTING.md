# Contributing

## Before changing notes

Read [CONTENT_GUIDE.md](CONTENT_GUIDE.md). Keep academic configuration under content. Preserve IDs for edits. Use only lecture notes, verified references and official syllabus material. Never infer an examination year, marks, repetition or question number. Label practice material and demos. Give images meaningful alternative text.

The three examples are teaching demonstrations. Review concepts against your instructor’s materials before relying on them in an examination. The comparison of typical MCU and application MPU integration can be checked against [AWS’s microprocessor and microcontroller comparison](https://aws.amazon.com/compare/the-difference-between-microprocessors-and-microcontrollers/). The examples make no claim about official KTU question coverage.

## Development and verification

Install Node.js 24 and Git as described in the README. On a connected computer, run the following in Terminal from the project root.

```sh
npm install
npm run validate
npm run check
npm test
npx playwright install chromium
PAGES_BASE=/SemesterOS/ npm run build
PAGES_BASE=/SemesterOS/ npm run e2e
PAGES_BASE=/SemesterOS/ npm run preview
```

Open [the production preview](http://localhost:4173/SemesterOS/). Stop that preview before running the browser suite again. Replace /SemesterOS/ with your repository path if needed. The development server intentionally has no service worker. Use a production build to test offline support.

Vitest covers content indexing, metadata and exam validation, slide templates, completion math and contrast. Playwright runs desktop and mobile Chromium against the built site. The example-based journey skips once the Evolution of IoT demo has been replaced. Keep an equivalent test for your own material.

### Manual acceptance checks

1. Start with a fresh test browser profile. Check that no progress is reported. In Settings set a name and confirm it survives refresh.
2. Open each course and expand a module. Check syllabus coverage is absent where the official list is missing. Read an entire module and change sort and filters.
3. Create a disposable note using the editor. Add an image, a comparison, a diagram, an equation, code, a reveal and a quiz. Reorder slides using drag and the keyboard buttons. Reload, export both formats, unzip and verify the paths. Check Markdown re-import. Ensure scripts in a test Markdown file cannot run.
4. Preview the file in a disposable working copy. Change a heading, search for it, follow the result and reload the nested URL. Rename the file keeping its ID and confirm that the same bookmark and progress return. Repeat with an unpublished draft and confirm it is absent from the generated index.
5. Test back and forward, swipe, keyboard shortcuts, completion, mastery, notes and revision history. Export progress before testing reset, then re-import it. Make sure input fields and quiz controls retain normal keys.
6. Check the dashboard, editor, revision and viewer in light, dark and system modes on desktop, iOS Safari, Android Chrome and a tablet. Test OS changes, reduced motion, keyboard-only focus, a screen reader, long headings and 200% browser zoom. Only tables, code, large formulas and diagrams should scroll horizontally.
7. Check DevTools → Network and the rendered fonts inspector. Verify Quicksand for headings, Author for body when installed, system monospace for course codes and KaTeX for typeset math. Check the Pages base on each URL. Confirm there are no remote font requests.
8. Preview a module, single slide and one-page summary in Print. Verify answers, diagrams, wide tables and formulae. Save a PDF and reopen it.
9. Download a subject, wait for service worker activation, then enable Offline in DevTools and reload a nested link. Open another downloaded note. Save a bookmark and confirm it persists. Return online, deploy an edit, wait for an update notification, check draft persistence and refresh any edited downloads.
10. Test a broken metadata file in a temporary branch or copy. Validation must identify the offending file. Test the Git command against a disposable remote before modifying its staging rules.

### Performance targets

Use production Pages over HTTPS with a cold cache, no browser extensions and a current stable Chrome. In Lighthouse use Navigation, default mobile throttling and default desktop settings separately. Run three times for the home page and a representative topic. Record median Performance, Accessibility, Best Practices and SEO plus the Chrome version and date. Targets are 95, 95, 95 and 90 respectively. These are goals. The initial environment did not permit a Lighthouse run. Check that the dashboard does not parse topic files, Mermaid, KaTeX or the editor before use. Background service worker installation can fetch assets for subsequent offline use.

## Code changes

Keep browser inputs as data. Render reviewed, registered components only. Maintain the HTML allowlist, KaTeX trust restrictions, Mermaid strict mode and local image checks. New slide blocks need a renderer, a template, validation, revision classification and tests. Put colour changes in src/theme.ts. Test contrast and print. Do not hand-edit generated catalog files or dist.

Use a separate branch for application changes. Review the diff and commit only intended paths. Push and merge into main after checks. Use [deployment instructions](DEPLOYMENT.md) to publish or roll back. Do not redistribute the supplied Author or Milker font binaries through the repository.
