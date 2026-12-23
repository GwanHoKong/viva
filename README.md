# VIVA — Visual Interface for Version Assistance

Team capstone project · LikeLion at UC Berkeley × 99P Labs · Spring 2026

**[Visit the VIVA project site](https://vivafromlikelionatberkeley.ghkong-works.workers.dev/)** ·
**[Read the project story](https://medium.com/99p-labs/beyond-the-terminal-building-viva-for-vibe-coders-c7285acc068e)** ·
**[Open the canonical VIVA repository](https://github.com/98sean/viva)** ·
**[Browse the VIVA snapshot](viva-desktop/)** ·
**[Browse the Code Compass snapshot](code-compass/)** ·
**[Browse the website source](website/)**

> This is a collaborative team project, not an individual codebase. The source
> folders below are attributed portfolio snapshots; the original repositories
> remain the canonical source for development history and releases.

## Portfolio summary

VIVA is a local-first Electron application that makes Git version control
approachable for people who create software without living in the terminal.
It turns staging, committing, branch management, cloud upload, pulling, and
conflict handling into visible workflows with explicit confirmation before
risky actions. AI is optional and used at bounded points such as commit-message
drafting, natural-language history search, file explanation, untracked-file
review, conflict guidance, and weekly reporting.

The project began as **Code Compass**, a VS Code extension for repository chat,
inline code discussions, ownership, churn, and impact questions. User and
mentor feedback exposed data-access and cold-start limits, leading the team to
pivot from explaining codebases to protecting AI-assisted creators from losing
work. The final architecture became a React interface connected through secure
Electron IPC to local Git services and SQLite storage.

![VIVA in beginner terminology and light mode](viva-desktop/assets/screenshots/viva%20newbiew%20light.png)

## My contribution

My authored VIVA history contains nine commits centered on the **Weekly
Report** feature. I:

- built the first Weekly Report dashboard and its React components;
- added a standalone browser preview and Vitest configuration;
- replaced fixtures with real local Git-log data;
- developed week navigation, summary cards, daily activity, and commit-list views;
- connected the renderer to the main-process Git service and IPC handlers;
- integrated the feature into the main application and sidebar; and
- translated and polished the feature's user-facing English UI.

The current codebase extends that work with AI-generated summaries and a
deterministic local fallback. The official repository preserves the complete
commit-level record, including later team changes.

## Repository contents

| Path | Contents |
|---|---|
| [`code-compass/`](code-compass/) | The team's early VS Code extension prototype |
| [`viva-desktop/`](viva-desktop/) | The VIVA Electron desktop application snapshot |
| [`website/`](website/) | Source for the deployed project case-study website |

## Team

- Sean Lee
- Aaron Ha
- Jonghoon Park
- Yoonha Kim
- Gwan Ho Kong
- Clare Kang

The project was completed in collaboration with LikeLion at UC Berkeley and
99P Labs. Team attribution follows the published project retrospective.

## Product and engineering highlights

- **Safety-first Git:** no silent `git init`, automatic force push, default-branch deletion, or automatic conflict resolution
- **Local-first architecture:** Electron main process, React renderer, SQLite storage, and a secure IPC boundary
- **Human-controlled AI:** staged-diff consent, editable suggestions, bounded context, structured responses, and safe fallbacks
- **Accessible UX:** English and Korean interfaces plus independent beginner and Git-aware terminology modes
- **Team workflows:** explicit collaboration remotes, branch-based uploads, pull previews, and pull-request handoffs
- **Testing and packaging:** Vitest, Testing Library, Electron Builder, and releases for macOS, Windows, and Linux

### Tools

Electron · React · TypeScript · Node.js · simple-git · SQLite · Vitest · OpenAI API · Anthropic API

## Source snapshots

| Stage | Portfolio folder | Canonical repository | Snapshot commit |
|---|---|---|---|
| Code Compass prototype | [`code-compass/`](code-compass/) | [aaron02nj/code-compass](https://github.com/aaron02nj/code-compass) | `b9b9be0` (2026-05-14) |
| VIVA desktop application | [`viva-desktop/`](viva-desktop/) | [98sean/viva](https://github.com/98sean/viva) | `658ffe2` (2026-05-14) |

The snapshots include application source, tests, documentation, presentation
materials, and lockfiles. Nested `.git` directories, installed dependencies,
and build outputs are excluded. VIVA's nested `.github/workflows/` files are
retained for source fidelity, but GitHub runs workflows only from this
portfolio repository's root `.github/workflows/`; official CI and releases
continue in the canonical VIVA repository.

### Website source

The static source for the
[live VIVA case-study site](https://vivafromlikelionatberkeley.ghkong-works.workers.dev/)
is preserved in [`website/`](website/). It requires no build step. The root
[`wrangler.jsonc`](wrangler.jsonc) publishes that directory as Cloudflare
Workers static assets.

## Attribution and licensing

VIVA is distributed under the MIT License included at
[`viva-desktop/LICENSE`](viva-desktop/LICENSE). The Code Compass repository did
not declare a license at the snapshot commit; it is included here only as an
attributed archive of the team's early project stage. Rights to that code
remain with its original authors, and reuse should be cleared with the
canonical repository owner.

## Build and verify

Code Compass:

```bash
cd code-compass
npm ci
npm run compile
```

VIVA:

```bash
cd viva-desktop
npm ci
npm test
npm run typecheck
npm run build
```

### Snapshot verification notes

The Code Compass TypeScript compilation, VIVA type check, and VIVA production
build passed during portfolio integration. VIVA's test runner completed 115
tests successfully; five database/project-setup suites could not initialize
because npm 12 did not install the Electron 29 binary required by
`electron-store`. They are recorded as environment-blocked, not as passing.

An `npm audit --omit=dev` check on December 21, 2026 reported seven runtime
dependency advisories, including a critical advisory affecting the pinned
`simple-git` version and high-severity advisories affecting Electron. The
portfolio preserves the canonical snapshot rather than silently changing team
dependencies. These packages should be upgraded and regression-tested before
using this snapshot as a production build.
