# From a lecture to a published topic

## Use the visual editor

1. Click **New note**, or open a subject and module and use **New note** there. A saved local draft takes priority. Export any existing draft before using **New draft**.
2. Choose the subject, module and title. Order is a positive integer unique within this module. The title becomes the first slide heading. Set the lecture date, difficulty, importance and comma-separated tags. The editor assigns a stable ID.
3. Choose a template and press **Add slide**. Edit the text on the left. The preview uses the same renderer as the study page. Use the buttons for tables, equations, quizzes and flashcards. Drag slide labels to reorder them or use the arrow buttons. Duplicate or delete the current slide as needed.
4. Choose **Image** and describe the image. Use simple file names. Images persist with the local draft. Imported Markdown references images separately. Attach each original image again with its original name for ZIP or direct save.
5. To edit a published note, expand **More options and published notes** and choose a topic. Alternatively use **Import Markdown**. Keep the stable ID, original filename and date added. Change the title only if you also want a new URL. When replacing a demo with different material, use a new ID to avoid inheriting its progress and clear the demo setting.
6. Check **Include in the next published build** when ready. This sets `published: true` in the export. It does not push any files. **Export Markdown** downloads one file. **Download ZIP** includes the Markdown and referenced images. Extract its contents inside the displayed module folder. On supported secure Chromium browsers, **Save to repository** asks you to select the root SemesterOS folder containing package.json.
7. Run `npm run validate`, preview the topic locally, then `npm run publish:notes`. The [deployment guide](DEPLOYMENT.md) covers the first publication and Git troubleshooting.

## Write Markdown directly

From the project root, create a file for a real lecture. Replace the example filename, ID, dates, order, title and text. Keep the filename simple.

```sh
cd ~/Desktop/SemesterOS
cp -n templates/topic.md content/semester-6/operating-systems/module-1/01-my-topic.md
```

Open the copy in VS Code. Here is a minimal example.

```md
---
id: os-m1-my-topic
title: My topic
subject: operating-systems
module: 1
order: 1
date: 2026-12-17
added: 2026-12-17
updated: 2026-12-17
difficulty: easy
importance: medium
tags: [Lecture]
published: false
---

# My topic

Write one idea in your own words.

<!-- slide -->

## Quick revision

- Add the main fact.
```

Save the file. Change `published` to true when you want to see it in the generated library. A draft is excluded from search, the library, referenced media and the normal publish command. Keep private work outside tracked files, for example in the ignored `drafts/` directory. A Git commit containing a draft can expose it independently of website publication.

| Field | Rule |
| --- | --- |
| id | Required, unique across semesters. Use lowercase letters, digits and hyphens. Keep this stable across edits. |
| title | Required. Generates a URL segment. Filenames are independent of the URL. |
| subject | Optional, inferred from folder. If present use the course code or exact folder name. |
| module, order | Required positive numbers. The module matches the folder. Order is unique among published topics in that module. |
| date | Required date taught in YYYY-MM-DD. Sample dates are placeholders for demonstrations. |
| added, updated | Optional. Default to date, then added respectively. Set updated when editing by hand. The editor stamps it on export. |
| difficulty | easy, medium or hard |
| importance | low, medium or high. This is your judgement, unrelated to past exam frequency. |
| tags | Required YAML list. Use [] for no tags. |
| minutes | Optional positive whole number. Otherwise estimated at 180 words per minute, minimum one minute. |
| published, demo | published must be true or false. demo is optional. Label example material with true. |

Separate slides with `<!-- slide -->` on its own line. Do not leave empty slides. A heading is useful for navigation, revision and search. The URL suffix `?slide=3` opens slide three. The complete six-slide example is [Evolution of IoT](content/semester-6/embedded-systems-iot/module-1/06-evolution-of-iot.md). The other two demos show multiple flashcards and a step reveal.

**Dates and sorting.** The most recently updated list uses updated dates. Syllabus order takes priority when configured. Without an official checklist, order controls navigation. Edited lectures retain progress by ID. Slide position and quiz answers use slide numbers, so review them after major slide reordering.

## Slide recipes

Copy a section from [the 22 templates](templates/slides.md). They cover introduction, definition, explanation, bullets, comparison, architecture, flowchart, derivation, numerical solution, program, image, algorithm, interactive process, exam question, flashcard, quiz, summary, quick revision, mistakes, Q&A, real-world example and memory trick.

**Images.** Put PNG, JPEG, WebP, AVIF or GIF files inside `module-1/assets/` next to the Markdown. Use letters, digits, hyphens and underscores. Write the following on its own line with a meaningful description. Click it to enlarge.

```md
![Describe the relationship shown](assets/my-diagram.png)
```

**Tables, equations and code.** GFM tables scroll on narrow screens. Put inline math between single dollar signs and a display equation on its own between double dollar signs. For multiline TeX, a math fence is also available.

```md
| Parameter | First | Second |
| --- | --- | --- |
| Value | A | B |

An inline variable is $x$.

$$
x = \\frac{a}{b}
$$

~~~python
print("Example")
~~~
```

**Diagrams.** Use Mermaid syntax in a fenced block. Give each node a useful label and describe the diagram in prose. Avoid raw HTML, link actions, configuration directives and remote images. Preview the rendering before publishing. The build checks fences and file references. Browser rendering checks Mermaid and TeX syntax.

```md
~~~mermaid
flowchart LR
 A[Input] --> B[Processing]
 B --> C[Output]
~~~

~~~steps
First stage
Next stage
Last stage
~~~
```

**Active recall.** For a quiz, the first line is the question. Prefix exactly one choice with an asterisk and space. For flashcards or expandable answers, use the first line for the prompt and the rest for the answer. For solutions, write a line per step.

```md
~~~quiz
Question text?
First distractor
* Correct choice
Second distractor
~~~

~~~flashcard
Question
Answer
~~~

~~~answer
Show explanation
Add the explanation here.
~~~

~~~solution
First step
Second step
~~~
```

**Callouts.** Use a Markdown blockquote beginning with `>`. Headings with Definition, Important, Exam or Common mistakes trigger corresponding styles. Revision uses slide headings and block types. Use Quick revision, Summary, Definition, Algorithm, Worked example or Important exam question for those specific filters. Flashcards, quizzes, diagrams, math and tables are detected from their syntax. Each matching slide retains its surrounding explanation. A quick summary must be written by you.

## Exam sources

Use an optional `exams` mapping inside the YAML, keyed by the one-based slide number. The following is a schema illustration. Replace every placeholder with verified information before saving. There are no invented exam records in the library.

```yaml
exams:
  3:
    kind: previous
    year: EXAM_YEAR
    month: EXAM_MONTH
    courseCode: EXACT_COURSE_CODE
    number: QUESTION_NUMBER
    marks: ACTUAL_MARKS
    module: MODULE_NUMBER
    source: SOURCE_URL_OR_CITATION
    scheme: APPLICABLE_SCHEME
```

Use numbers for marks, module and year. Allowed kinds are `previous`, `model`, `repeated`, `important`, `numerical` and `question`. For repeated questions cite the sources. Three and nine mark filters depend on explicit marks. If writing AI practice material set `ai: true` and use a practice kind such as question. Every demonstration quiz here is AI-authored practice. Never attach previous-paper provenance to generated practice. Preserve attribution and include only material you may publish.

## Extend the curriculum

- **New module** — create a folder like `module-5` under the subject. Copy a module.json into it. Set number to 5, name to your supplied navigation label and syllabus to an empty list until confirmed.
- **New subject** — create a lowercase hyphenated folder in the semester. Copy an existing subject.json. Set order, name, abbr, code, credits, icon and accent. Choose Monitor, Network, ChartColumn, Cpu, Lightbulb or ShieldAlert. Choose os, dcn, fds, esi, dt or dm. Add module folders. Use optional syllabusCredits for the official notation.
- **New semester** — add `content/semester-7/semester.json` using Semester 6 as the model. Update number and any changed programme fields. Add subjects and modules. The selector discovers the new term. Future terms use an extra semester segment in their URLs.
- **Official syllabus** — replace each empty syllabus array with ordered objects such as `[{"id":"stable-topic-id","title":"Official title"}]`. Use these same IDs in the notes. When a checklist is present the generator rejects unlisted published IDs. Reconcile or remove demos first. The labels supplied for modules are navigation aids. An empty checklist never implies zero official topics.

For 20 official topics, ten uploaded notes and five completed notes, coverage is 10/20 = 50%, uploaded completion is 5/10 = 50%, and overall completion is 5/20 = 25%. Subject-level syllabus figures wait until every module has a checklist.

Use manual Git commits for curriculum configuration changes. The daily script deliberately limits itself to notes and referenced images.

## Advanced components

A trusted repository `.mdx` file can use registered, standalone `<Flashcard>`, `<Answer>` or `<Steps>` blocks with the opening tag on one line, content on following lines and closing tag on its own line. This is a restricted MDX subset. Imports, JSX expressions and scripts never execute. The visual editor works with plain Markdown. Add any future interactive component as reviewed React code in the renderer and register its block name. Never evaluate user-provided JavaScript.
