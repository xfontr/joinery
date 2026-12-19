---
name: github-issue
description: Draft and file a GitHub issue with the shape that fits its kind — task (user story + acceptance criteria), bug (repro steps + expected/actual), or spike (decision + question). Use when asked to open, file, or create a GitHub issue.
---

# Creating a GitHub issue

Three kinds, three body shapes. `gh issue create` does the actual filing once the body and label
are drafted.

## 0. Don't read the repo

Draft straight from what the user said. If you can't draft without seeing a specific file, ask
before reading it.

## 1. Pick the kind

Ask if it isn't obvious from the request.

| Kind | When | Label |
| --- | --- | --- |
| Task | A regular unit of work — no bug, no open question | `enhancement` |
| Bug | Something that works today works incorrectly | `bug` |
| Spike | A decision has to get made before work can start | `spike` (+ `question` if it's a genuinely open call, e.g. #26) |

## 2. Pick the area and the board

Every issue gets one **area label** for the folder the work lives in: `app:<name>`,
`package:<name>`, `infra:<name>`, or `repo` for repo-wide work. An app's deploy work takes the app's
label. Every issue goes on the one board, `Joinery`; a finite effort is a milestone, not a board.

## 3. The templates

### Task

Title: short imperative, sentence case, no trailing period — "Develop contact view", not
"Developing the contact view.".

```markdown
**User story:** As a <role>, I want <capability>, so that <benefit>.

**Acceptance criteria:**
- [ ] <criterion>
- [ ] <criterion>

**Blocked by:** #<n>
```

Drop the `Blocked by` line entirely if nothing blocks it — don't leave it empty.

### Bug

Title: the symptom, not the fix — "Contact form submits twice", not "Fix double form submit".

```markdown
**Description:** <what's broken and where, one or two sentences>

**Steps to reproduce:**
1. <step>
2. <step>

**Expected behaviour:** <what should happen>

**Actual behaviour:** <what happens instead>
```

### Spike

A decision framed as a real choice, plus what waits on it:

```markdown
**Decision needed.** <context: what's planned or assumed, and what it's in tension with>

**Question:** <the actual question, framed as a choice between named options>

**Blocks:** <the work waiting on this decision, or "nothing yet">
```

## 4. File it

Show the user the draft first; filing notifies watchers.

```sh
gh issue create --title "<title>" --body "<body>" --label "<kind>" --label "<area>" --project "Joinery"
```

Add `--milestone` only when the user names one. Report the number and URL it prints.
