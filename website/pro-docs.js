/* Pro-mode technical write-ups, one per chapter. Sources: github.com/98sean/viva (src/main/**),
   assets/public/presentation.html, the VIVA team benchmark. Keep claims to what those sources show. */
window.VIVA_DOCS={
origin:{title:'Knowledge layer: what Phase 1 actually was',lede:'A developer-onboarding system for an undocumented codebase, split into an in-editor agent and a history-mining backend.',
sec:[
['1.1','Problem framing',`<p>The brief from Honda Research Institute was an <b>onboarding-latency</b> problem: new engineers on a large, thinly documented repository spend weeks reconstructing intent that no artifact records. Existing tooling (Copilot, code search) optimises for <em>retrieval</em>, which assumes the answer is already written down somewhere.</p>
<p>We scoped five candidate directions before committing: a retrieval-grounded coaching agent, living auto-documentation with four abstraction layers (one-liner → feature → architecture → business impact), a usage-tracking layer, an interactive code map with lineage, and a change digest. The product definition we converged on: <code>a VS Code extension that surfaces full repository context without leaving the editor</code>.</p>`],
['1.2','A taxonomy of repository knowledge',`<p>We separated knowledge by <b>how it can be recovered</b>, because that decides the architecture:</p>
<table><tr><td>Explicit</td><td>Docs, READMEs, docstrings</td><td>Recoverable by search / LLM retrieval</td></tr><tr><td>Structural</td><td>AST, call graph, import edges</td><td>Derivable deterministically by static analysis</td></tr><tr><td>Contextual</td><td>Why a change was made, who owns it</td><td>Only partially in VCS metadata; mostly tacit</td></tr></table>
<p>Explicit and structural knowledge are commodity problems. Contextual knowledge is the hard tail: it needs commit history, review discussion and, ultimately, people. That observation later became one of the reasons we pivoted.</p>`],
['1.3','Phase 1 architecture',`<p><b>Onboarding Buddy</b> (editor side). A VS Code sidebar chat whose agent is aware of the active file. Structure is computed without a model: <code>tree-sitter</code> produces the AST, a <code>NetworkX</code> dependency graph supports right-click impact analysis, and hover cards show a one-line summary, caller count and a bus-factor warning.</p>
<p><b>Usage Tracking</b> (analysis side). A <code>repoknow scan</code> CLI backed by FastAPI. <code>PyDriller</code> mines the git history for churn, ownership and bus factor; <code>CodeQL</code> extracts the static import graph into <code>internal_edges.csv</code>. Files are classified as Core Assets, Stable, Dead Candidates or NonCode and exposed over REST:</p>
<pre>GET /impact            # downstream blast radius of a file
GET /bus-factor-alerts # files owned by ≤ 1 active author
GET /top-imports       # most depended-upon modules</pre>
<p>The heat map on this page colours files by edit frequency from the usage log (hot 6+, warm 2–5, calm 1, dead 0).</p>`]]},
pivot:{title:'Why the architecture could not ship',lede:'The constraints were structural, not a matter of model quality. Each one pointed toward local-first.',
sec:[
['2.1','Constraint analysis',`<p><b>Infrastructure.</b> The mentor guidance was explicit: no spend. With no shared database or server, the system could not aggregate team knowledge, which is the entire value of a knowledge layer. Local SQLite was the ceiling.</p>
<p><b>Cold start.</b> A Q&A layer over tacit knowledge needs seed answers from senior engineers, who are exactly the people least likely to use it; they already use Copilot.</p>
<p><b>Differentiation.</b> "What does this function do?" is now answered well by general-purpose LLMs with the file in context. Structural Q&A had become a commodity.</p>
<p><b>Signal quality.</b> The defensible part (rationale) requires commit messages <em>and</em> PR discussion of consistent quality. In practice that corpus is sparse and noisy.</p>`],
['2.2','Decision log',`<pre>Mar 06  mentor   "a new approach to version control, a new generation of Git"
Apr 02  2754509  First draft
Apr 03  mentor   "How do we make vibe coding easier?" (incl. phone / tablet coders)
Apr 08  b3cf353  Enabled push and pull
Apr 13  c74ac7a  Weekly report, phase 1</pre>
<p>The repository for VIVA starts on Apr 2, one day before the question that framed it. The first week established the git transport (push / pull) before any AI work; the first AI feature landed eleven days in.</p>`],
['2.3','Re-specification',`<table><tr><td>User</td><td>Team engineers</td><td>Vibe coders, designers, writers, students</td></tr><tr><td>Goal</td><td>Faster onboarding</td><td>Version control without Git literacy</td></tr><tr><td>Surface</td><td>VS Code sidebar</td><td>Electron desktop app, plain language</td></tr><tr><td>Prerequisite</td><td>Git + codebase context</td><td>None</td></tr><tr><td>Infra</td><td>Shared DB + server</td><td>Local-only, zero running cost</td></tr></table>
<p>The inversion matters: instead of explaining code to people who can read it, VIVA <b>protects</b> work for people who cannot. Safety becomes the core requirement and AI becomes an optional layer.</p>`]]},
product:{title:'Git without the terminal: how VIVA is built',lede:'An Electron app whose main process owns every Git operation, every secret and every destructive decision.',
sec:[
['3.1','Vocabulary layer',`<p>All user-facing strings live in a term catalog (<code>terms.ts</code>), keyed per concept and resolved along two axes: language (EN / KO) and register (Newbie / Pro). The renderer never hard-codes Git vocabulary, so one toggle re-labels the entire UI without touching behaviour.</p>
<table><tr><td>Save Progress</td><td><code>git add &lt;selected&gt; && git commit</code> via simple-git</td></tr><tr><td>Upload</td><td><code>git push</code> to a configured remote + branch target</td></tr><tr><td>Get Updates</td><td><code>git pull</code>, preceded by Pull Preview</td></tr><tr><td>Pull Preview</td><td><code>git rev-list --count HEAD..&lt;remote&gt;/&lt;branch&gt;</code>, then up to 50 incoming commits</td></tr></table>
<p>Status is kept fresh by a <code>chokidar</code> watcher on the project root (dot-files, including <code>.git</code> internals, ignored) that invalidates a per-project status cache.</p>`],
['3.2','Guardrails',`<p>Errors are typed (<code>GitError { code, message }</code>) and mapped from raw git output, so the UI can render a specific recovery path instead of stderr.</p>
<pre>if (branchMode === 'danger_default_branch' && !dangerConfirmed)
  throw defaultBranchProtectedError()
// "Default branch upload requires danger-mode confirmation."</pre>
<ul><li><b>Default branch.</b> Direct pushes are refused unless danger mode is explicitly confirmed; the recommended flow creates a review branch, pushes with <code>-u</code> and returns a pull-request URL.</li>
<li><b>Branch deletion.</b> The remote's default branch is resolved first and cannot be deleted.</li>
<li><b>Conflicts.</b> <code>:2:</code> / <code>:3:</code> index stages are read for "mine" vs "theirs"; resolution is <code>checkout --ours|--theirs -- &lt;file&gt;</code> + <code>add</code>, per file, with <code>merge --abort</code> always available.</li>
<li><b>Never automated:</b> force push, conflict resolution, and <code>git init</code> on an existing folder.</li></ul>`],
['3.3','Process model and data',`<p>The renderer (React 18 + TypeScript, Vite) talks to the main process only through a preload <code>contextBridge</code>. The main process registers <b>62 <code>ipcMain</code> handlers</b> across git, projects, status, cloud, auth and AI, and is the only place that can touch the filesystem, Git or credentials.</p>
<p><b>Credentials.</b> The GitHub token and AI key are encrypted with Electron <code>safeStorage</code> (OS keychain-backed) and stored base64. The token is injected into the HTTPS URL only as a one-off argument to push, pull and remote-branch delete (<code>https://oauth2:&lt;token&gt;@github.com/…</code>), so it is never written into <code>.git/config</code>.</p>
<p><b>Persistence.</b> In the shipped code, app state is kept in local <code>electron-store</code> JSON stores per concern (projects, preferences, AI summaries, weekly cache, AI settings). Nothing leaves the machine except Git transport and opted-in AI calls. Builds are produced by <code>electron-builder</code> for macOS (dmg), Windows (nsis) and Linux (AppImage).</p>`]]},
ai:{title:'The AI layer: bounded, optional, auditable',lede:'Six features behind one provider abstraction. Every call has a timeout, a consent gate and a non-AI fallback.',
sec:[
['4.1','Feature internals',`<p><b>Providers.</b> An adapter per vendor (OpenAI, Anthropic) behind one interface with <code>generateMessage</code> and <code>generateStructured</code>. The user's key is validated against the vendor's model list; OpenAI defaults to <code>gpt-4.1-mini</code> when available.</p>
<table><tr><td>Auto Commit Message</td><td>Staged diff + paths + change types → one sentence. <code>Promise.race</code> against a 5 s timeout; on timeout the commit proceeds with a deterministic message.</td></tr>
<tr><td>Natural Language Undo</td><td>Retrieval over a 120-commit timeline enriched with stored summaries → one primary match + 0–2 alternates with confidence, then a file-level restore preview.</td></tr>
<tr><td>File Insight</td><td>64 KB read cap, 12 KB snippet; binaries skipped by extension + null-byte scan. Related files are ranked by co-commit (+3 per shared commit), same directory (+2) and name similarity (+1): no model-invented paths.</td></tr>
<tr><td>Untracked Review</td><td>Two-tier: regex rules first (node_modules, dist, venv, __pycache__, .env…), the model only for ambiguous files. ≤ 100 files, 16 with content snippets; timeout 12 s + 220 ms/file, capped at 45 s.</td></tr>
<tr><td>Conflict Resolver</td><td>Opens on <code>status.has_conflicts</code>; optional per-file explanation and a drafted merge message.</td></tr>
<tr><td>Weekly Report</td><td>Narrative from stored summaries + git stats (see 4.2).</td></tr></table>`],
['4.2','Write once, read twice',`<p>Each AI-assisted save persists a structured record:</p>
<pre>AiCommitSummary {
  commit_hash, message, summary, model, fingerprint,
  change_kind: 'feature'|'fix'|'content'|'style'|'config'|'refactor'|'chore'|'mixed',
  areas[], keywords[], user_visible
}</pre>
<p>Two features consume it. <b>Natural Language Undo</b> uses summaries, areas and keywords as the retrieval corpus, which is why it can match "before I changed the upload flow". Restore is non-destructive: it builds a plan from <code>diff --name-status --find-renames</code>, then applies <code>git restore --source=&lt;hash&gt; --staged --worktree</code> in chunks of 150 paths. History is never rewritten.</p>
<p><b>Weekly Report</b> sends summaries plus aggregate stats instead of diffs. Results are cached under a <code>sha256</code> commit signature (hash + whether a summary exists, per commit) together with model and output language, so an unchanged week is never re-billed.</p>`],
['4.3','Degradation and consent',`<p><b>Consent.</b> <code>ai_diff_consent_granted</code> defaults to <code>false</code> per project and is timestamped when granted. No diff content is sent before it.</p>
<table><tr><td>Commit message</td><td>Generic message, save never blocked</td></tr><tr><td>Weekly Report</td><td>Stats-only report</td></tr><tr><td>Untracked Review</td><td>Rules only; unresolved files default to "commit" (the conservative choice)</td></tr><tr><td>File Insight</td><td>Disabled offline</td></tr><tr><td>Undo / Conflicts</td><td>Manual selection still available</td></tr></table>
<p>The design rule: Git is the source of truth and must never wait on a model.</p>`]]},
impact:{title:'Benchmark method and cost model',lede:'How the −69% was measured, what it depends on, and what it does not claim.',
sec:[
['5.1','Payload reduction',`<p><b>Setup.</b> One 10-commit week, summarised two ways. The baseline concatenates full unified diffs into the prompt. VIVA sends the per-save summaries already written at commit time, plus aggregate stats (saves, files changed, lines added / removed, active days).</p>
<table><tr><td></td><td>Diff-based</td><td>VIVA</td><td>Δ</td></tr><tr><td>Input</td><td>~4,200</td><td>1,287</td><td>−69%</td></tr><tr><td>Output</td><td>~300</td><td>107</td><td>−64%</td></tr><tr><td>Total</td><td>~4,500</td><td>1,394</td><td>−69%</td></tr></table>
<p>With the static system prompt served from a provider-side prompt cache, the billed total falls to 1,066 (−76%). The saving is structural: summarisation cost is paid once per save, amortised across every later report and undo query.</p>`],
['5.2','Cost model',`<pre>cost = input_tokens × input_price + output_tokens × output_price</pre>
<p>Applied to the same week across four models at May 2026 list prices: GPT-4o, GPT-5.4, Claude Sonnet 4.6 and Claude Opus 4.7. VIVA lands at $0.004–0.009 per report versus $0.014–0.028 for the diff-based approach.</p>
<p>Savings stay in a narrow 65–69% band across a ~2× price spread. That is the expected signature of a payload-side optimisation: it is multiplicative on token count, so it survives a model change. Caveat: one representative week, not a distribution.</p>`],
['5.3','Release engineering',`<table><tr><td>Tags</td><td>v0.1.0 (May 8) · v0.2.0 release build (May 14)</td></tr><tr><td>Artifacts</td><td>macOS universal dmg · Windows nsis · Linux AppImage</td></tr><tr><td>Stack</td><td>TypeScript 5 · Electron 29 · React 18 · Vite 5 · Vitest</td></tr><tr><td>License</td><td>MIT, public on GitHub</td></tr></table>
<p>The proposed success metrics for the next phase are safety outcomes rather than feature counts: time to a first safe save, share of merges completed without abandonment, and self-reported fear of losing work.</p>`]]},
team:{title:'Delivery cadence from the commit log',lede:'Read straight from git log on the public repository.',
sec:[
['6.1','Team',`<p>Six members, presented without titles. Direction was set at two mentor checkpoints with Honda (Mar 6 and Apr 3); the work itself lived in one shared, open-source repository.</p>`],
['6.2','Cadence',`<pre>git log --since=2026-04-02 --until=2026-05-14 --format=%ad --date=short | uniq -c</pre>
<table><tr><td>Window</td><td>43 days</td></tr><tr><td>Commits</td><td>124</td></tr><tr><td>Active days</td><td>14 (8.9 commits per active day)</td></tr><tr><td>Peak</td><td>25 on Apr 27</td></tr><tr><td>Burst</td><td>Apr 27–30: 60 commits (architecture refactor + test matrix)</td></tr></table>
<p>The shape is bursty rather than uniform: work clustered around integration points, with the largest burst preceding the release builds.</p>`],
['6.3','Partners',`<p>Industry partner: Honda Research Institute · 99P Labs. Mentor: Ryan Lingo. Outputs: an MIT-licensed repository and the article "Beyond the Terminal" on 99P Labs' Medium (May 18, 2026).</p>`]]}
};
