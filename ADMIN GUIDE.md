# AEI Chatbot Admin Guide

Checked December 11, 2026. Prepared release; verify deployment before treating the Admin cleanup as live.

This guide contains no passwords or API keys. Use the separate private access sheet.

## Start here

### A focused handoff of the existing chatbot

This guide covers the current research chatbot and the limited Admin cleanup prepared on December 10, 2026. The proposed research workspace, projects and tool collection are excluded. The four research modes, answer behavior, model settings, provider privacy choices and demo spending controls are retained.

### How the project evolved

Work began with reviewing the inherited chatbot and removing the environment file from the current repository. The subsequent releases added private logins and persistent histories, usable source search and citations, interview/transcript repairs, guided practice, scholar comparison, explicit online research, feedback and model evaluation. The current handoff finishes those existing capabilities. Proposed research-workspace concepts remain separate local demonstrations.

### The first session

1. Open the live chatbot and select Admin. The existing internal account ID remains owner, preserving the former Intern history and usage records.

2. Review Feedback inbox. Separate an incorrect source, retrieval problem, answer wording problem and interface issue before changing code.

3. Open Article Search and inspect a representative source passage, byline, date and AEI link without making a model request.

4. Check the most recent library-refresh report and the actual workflow outcome. A workflow commit or displayed date does not prove a successful refresh.

5. Confirm access to GitHub, Render, Vercel, Neon and Together through the separately held private access sheet. Do not put passwords in this guide.

6. Record the deployed revisions in Render and Vercel before editing. Use a new reviewed branch from the current main branch.

[Open live chatbot](https://aei-chatbot.vercel.app/)

[Open repository](https://github.com/aeitechpolicy/aei-chatbot-2)

### Accounts and the one-time Admin setup

Set CHATBOT_ADMIN_PASSWORD privately on the Render backend service. Use a unique password containing 16–256 characters. Keep CHATBOT_DEMO_1_PASSWORD and CHATBOT_DEMO_2_PASSWORD unchanged. Once the new Admin variable is configured, the backend accepts Admin, Demo User 1 and Demo User 2; the former RA, original demo and separate tester logins are retired. Until then, legacy variables remain a transition fallback to avoid an accidental lockout.

1. Enter the new Admin password in Render → aei-chatbot → Environment, never in Vercel, GitHub or a chat message.

2. Save it with the release and verify the Admin and both existing Demo User logins after deployment.

3. After verification, remove the obsolete CHATBOT_INTERN_PASSWORD, CHATBOT_RA_PASSWORD, CHATBOT_DEMO_PASSWORD and CHATBOT_TESTER_PASSWORD variables. Do not remove the two numbered Demo User password variables.

4. Keep the former RA and Version 1 demo records in storage. This update does not delete or silently merge those histories.

Relevant files: `backend/utils/pilot.js`, `frontend/src/components/SignIn.js`

### What the account change preserves

Admin uses the existing owner ID, history and model allowances. That account retains the former Intern exemption from app-level question and spending caps, with usage still recorded; provider credit and technical limits still apply. Demo accounts retain their IDs, passwords, separate histories and restrictions. A shared Admin account does not identify which individual performed a review. Database administrators retain technical access to stored data.

### Version 1 is an Admin reference

Only Admin can open Version 1 or request its historical files and separate history. Demo users receive the current interface and proceed from What’s New directly to the guided demo. The frozen Version 1 interface and source collection are a historical baseline, not the maintained research experience.

## Technical reference

### Engineering reference

TECHNICAL HANDOFF.md contains architecture, repo map, API contracts, data producers/consumers, settings, local commands, refresh pipeline and release checks. The original handoff is a historical structural reference; its Llama, staging-runner and storage descriptions are superseded.

Relevant files: `TECHNICAL HANDOFF.md`, `backend/routes/chat.js`, `backend/utils/research.js`, `backend/storage/postgres.js`

### Read the request path

1. Start with frontend/src/components/ChatInterface.js and frontend/src/utils/api.js.

2. Follow backend/server.js authentication into backend/routes/chat.js.

3. Read backend/utils/research.js, questionContext.js and sourceContext.js for evidence selection and answer instructions.

4. Read backend/utils/pilot.js and backend/storage/postgres.js for the ledger and private records.

### Validation commands

Use Node 24. In backend/: npm ci, then npm test. In frontend/: npm ci, then CI=true npm test -- --watchAll=false --runInBand, then CI=true npm run build. Simulated provider replies do not establish current corpus coverage or production readiness.

## How it works

### The research modes

Article Chat retrieves evidence from the saved four-scholar library. Compare Scholars retrieves relevant authored evidence for selected scholars and shows missing evidence. AEI Article Search ranks saved material without an AI-model request. AEI + Web adds explicitly selected AEI-online or wider-web evidence and labels it separately from the library.

### Current collection scope

The saved Scholar Library serves Brent Orrell, Clay Calvert, Shane Tews and Will Rinehart. The collection is incomplete and is not an AEI-wide corpus. AEI-online expansion can retrieve additional identifiable authors; the wider-web choice adds external sources. The absence of a matching result is not proof that an author has never discussed the topic.

### From question to answer

1. Sign-in supplies an authenticated account identity. Requests and saved histories are checked on the server, not only hidden in the interface.

2. The question and relevant recent context determine the search. A short request may first offer deterministic clarification choices; selecting a direction prepares the question and waits for Send.

3. The backend ranks saved material using words, titles and context, deduplicates records and builds bounded source passages. This is retrieval, not training a model on the complete library.

4. For online scope, the configured search connection supplies additional excerpts. Search credits and model charges are separate.

5. Relevant passages and instructions are sent to the configured Together model. The current code sets ordinary answers to Meta Muse Spark Open with low reasoning effort.

6. Reference and quotation checks inspect returned source IDs and long quotations. These checks do not prove that every paraphrase is supported. Source-only fallbacks keep useful passages visible.

7. The answer, selected sources, title and account ownership are saved. Brief preview/copying reuses the answer and its selected material without an additional model request.

Relevant files: `backend/routes/chat.js`, `backend/utils/research.js`, `backend/utils/sourceContext.js`, `backend/utils/scholarComparison.js`, `backend/utils/webSearch.js`

### Private history and feedback

Each account has its own saved history. The app does not give Admin a screen for browsing Demo User conversations. A report shares only the selected answer or source and the submitted explanation. Review status and Admin notes are separate from the original report. Technical administrators of the underlying database have broader access than the app interface.

### Topic updates and news

Followed-topic preferences and matches are stored by account. Due topics are checked at sign-in, at most once per rolling 24 hours; there is no continuously running assistant while everyone is signed out. Manual checks can run sooner and may use search credits. Related News uses its own hourly refresh logic. The optional AEItech X feed loads only on request and may be unavailable.

### Where the application runs

GitHub stores code, saved library material and update workflows. Vercel hosts the React website. Render runs the Node backend. Neon/Postgres stores private histories, usage and feedback. Together supplies model inference, while the backend search connection supplies online research. Existing free hosting has quotas and may sleep. No new hosting plan is part of this handoff.

Relevant files: `frontend/src/App.js`, `backend/server.js`, `backend/storage/postgres.js`, `.github/workflows/biweekly-scrape.yml`

## Fix a report

### A simple review cycle

1. Open Feedback inbox and use Open reports, status filters or search to find the issue.

2. Read the submitted explanation and the reported answer or source. Open the original publication where relevant.

3. Set the review to In progress and record the specific issue. Keep private user material outside public GitHub issues and fixtures.

4. Choose the smallest correction: metadata or source text, retrieval, prompt instructions, source validation or interface presentation.

5. Make a fresh original test that reproduces the behavior without copying a private conversation.

6. After checks pass and the correction is actually deployed, record the change, revision, validation and remaining limits in the Admin review note, then mark the report Resolved.

### Status is a work record

Needs review, In progress and Resolved record the review process. Saving a status does not rewrite an article, change an answer or deploy code. Review notes persist in the existing database. Copy report supports local review; do not paste confidential answer text into a public repository.

### Choose the right layer

1. Incorrect title, byline, publication date or link: inspect the primary article header, recorded metadata and the linked publication. Related-article cards are not bylines.

2. Podcast attribution: distinguish host questions, guest statements, editorial introductions, edited highlights and full transcripts.

3. Irrelevant sources: inspect retrieval terms and ranking before changing a model.

4. Supported sources but an unhelpful answer: refine answer instructions or output format, then review new model outputs.

5. Citation failure: compare the exact selected passages with the output. Do not turn off source checks merely to remove a notice.

6. Display problem: change the relevant React component and styling while preserving the evidence and account rules.

Relevant files: `backend/data`, `backend/knowledge_base`, `backend/utils/research.js`, `backend/utils/sourceContext.js`, `frontend/src/components/MessageList.js`, `frontend/src/components/ArticleSearch.js`

### Record a useful correction

A good review note includes the issue, affected source or component, exact correction, commit or pull request, tests or manual check performed, deployment confirmation and any remaining uncertainty. A note such as “fixed” is not enough for the next maintainer.

## Library upkeep

### Latest verified limitation

The GitHub report dated December 7, 2026 records an incomplete harvest. The author feed lacked all four required scholars, later stages were skipped, and no new or updated pages were published by that run. The report does not certify a current collection. This is documented here as an outstanding operational issue; the handoff cleanup does not change the scraper.

[December 7 recorded workflow](https://github.com/aeitechpolicy/aei-chatbot-2/actions/runs/47925520009)

### Refresh and verify

1. Open GitHub Actions → Biweekly Article Scrape. Inspect the latest actual run, not just a commit message.

2. Read the harvest, import and source report. A partial or blocked stage must remain incomplete.

3. If a catch-up is appropriate, run the existing workflow with a deliberate lookback window. Rechecking old interviews is a separate, longer operation.

4. Review missing scholars, failed pages and ambiguous metadata before accepting imported data.

5. Verify representative new pieces against AEI and inspect both the publication date and the full saved source text.

6. Confirm the resulting data commit reaches the backend. Do not advance a “successful refresh” date manually to hide a failed run.

Relevant files: `.github/workflows/biweekly-scrape.yml`, `backend/scripts/harvest-aei-index.js`, `backend/scripts/import-aei-publications.js`, `backend/data/library-refresh-report.json`, `backend/data/library-scrape-status.json`

### Source completeness

A source needs a verified title, primary byline, publication date, original URL, type and usable saved text. Event dates and publication dates are distinct. A transcript and edited highlights from the same interview are not independent evidence of a recurring theme. Scanned text produced by OCR needs qualification and review. Unresolved fields stay unknown rather than being guessed.

### Keep changes durable

The GitHub library and metadata are the maintained source set. Temporary file edits or uploads on Render Free may disappear after a restart. Use a reviewed source/data change in GitHub for a durable correction, with the existing importer’s protections against weaker metadata.

## Make a revision

### Before editing

1. Confirm the latest GitHub main revision and the actual Render/Vercel deployments. Keep pending local experiments separate.

2. Write down the intended behavior and a small original example that demonstrates the problem.

3. Create a branch from the verified baseline. Keep frontend files inside frontend and server files inside backend.

4. Keep existing Demo User passwords, source-only behavior, account checks and provider privacy choices unchanged unless a separate decision authorizes them.

### Find the relevant code

1. Login and account labels: frontend/src/components/SignIn.js and backend/utils/pilot.js.

2. Modes, Version 1 visibility and Admin navigation: frontend/src/App.js and backend/routes/chat.js.

3. Sources and answer checks: backend/utils/research.js, sourceContext.js and scholarComparison.js.

4. Online evidence: backend/utils/webSearch.js and the backend search configuration.

5. Source cards, messages and search controls: frontend/src/components/MessageList.js, SourceCards.js and ArticleSearch.js.

6. Feedback review: frontend/src/components/FeedbackInbox.js and the authenticated routes in backend/server.js.

7. This guide and its change record: backend/data/admin-handoff.json, returned by the Admin-only guide endpoint.

### Validate and release

1. Run backend tests with Node 24: from backend, npm test.

2. Run website tests: from frontend, CI=true npm test -- --watchAll=false --runInBand. Then run npm run build.

3. Review representative source and citation behavior. Automated formatting checks are not semantic verification.

4. Create a pull request describing the trigger, final behavior and validation. Do not copy private feedback or credentials into it.

5. After merge, verify the backend says Deploy live and the Vercel website deployment succeeds for the intended revision.

6. Check Admin, Demo User 1 and Demo User 2; history separation; demo restrictions; Admin-only Version 1; feedback persistence; guide loading and the ordinary research modes.

7. Use a small paid model or web test only when authorized and funded. Record which checks were simulated and which were live.

### If a release fails

Inspect the failing deployment and logs before retrying paid requests. Restore the previous reviewed application revision if necessary, while preserving current database records and secure account settings. Never roll back to an unprotected pre-login backend to restore availability. Existing sessions may require sign-in after a backend restart.

## Accounts and records

### Private access sheet

The separate editable access sheet has blank spaces for service owners, account emails, access method, private password or vault reference, recovery method and verification date. Complete it manually and store it privately. Do not upload a completed sheet to GitHub or paste credentials into this guide.

### Service access to hand over

1. GitHub: repository access and permission to create reviewed changes.

2. Render: backend service, environment settings, logs and deployment history.

3. Vercel: website project, Git connection, build settings and deployments.

4. Neon: database project, connection ownership and recovery access.

5. Together: organization/project, billing balance, model privacy choices and the chatbot-only key.

6. Web search: the existing search account and billing/credit access, if online research is enabled.

7. Chatbot: Admin and both Demo User login details, supplied privately.

### What this handoff does not certify

No claim is made that every library item is current, that all historical metadata is correct, that every generated claim is supported, or that source checks prevent all misuse. This release does not fine-tune model weights, replace hosting, introduce the discarded research-workspace concept, merge private staff histories or restore a revoked provider key.

### Documentation provenance

The change record is grounded in GitHub pull requests 1–29, current repository documentation and this project discussion. No private conversation content is included. The code baseline is main commit 1cb4dc4a8acb8ccf052f11c7d032d5dc21355357; Vercel reported success for that commit. Render deployment still needs a manual check.

[Verified code baseline](https://github.com/aeitechpolicy/aei-chatbot-2/commit/1cb4dc4a8acb8ccf052f11c7d032d5dc21355357)

## Guided learning

### Get step-by-step help

1. Select Download AI onboarding context and attach that text file to Claude or ChatGPT.

2. Attach the relevant current source files or the separate portable code kit. State the branch/commit and first task.

3. Use the included starter prompt to request an explanation, exact file/action and verification for each step.

4. Start read-only or with a fictional practice report. Keep passwords, keys, private access sheets and real user chats out of attachments.

### What the download contains

The download includes operational context, the technical reference and a teaching prompt. It contains no code bundle, passwords or private chats. The separate portable kit adds selected public source files but omits the full library and catalogs. Downloading the context makes no AI-model request from the chatbot.

## Change record

Dates are Eastern. PRs 1–2 are inherited groundwork; later releases describe the chatbot project work. Merge records do not independently establish deployment.

### 2026-08-06 — Add API-based publication harvester and URL matcher pipeline

Inherited background. Inherited publication-harvesting groundwork, preceding this handoff period.

Implementation: `backend/scripts`, `backend/data`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/1); commit `ab7b4a5e5153c6567a48f8e9923ddaed57fad2b7`.

### 2026-08-21 — AEI index-based retrieval: harvester, matcher, slim index

Inherited background. Inherited index-based retrieval and URL-matching groundwork.

Implementation: `backend/scripts`, `backend/utils/research.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/2); commit `22d892e5c32e8a32eed77603095ed8274c2163d6`.

### 2026-10-28 — Remove the committed environment file and update ignore rules

Verified direct repository cleanup. Repository metadata verifies deletion of backend/.env on October 28 and an ignore-rule update minutes later. Configuration belongs in private hosting settings. Deleting a file does not erase its Git history or revoke a provider credential. No historical secret value is included in this guide.

Implementation: `backend/.env (removed)`, `.gitignore`

[Recorded change](https://api.github.com/repos/aeitechpolicy/aei-chatbot-2/commits?path=backend%2F.env&per_page=20); commit `4fb60e9dbadc1271709d22ea65bf4cd487d205ed`.

### 2026-10-29 — Add private chatbot logins and usage tracking

Merged change. Added private staff logins, authenticated routes, per-account histories, durable storage and usage/cost tracking.

Implementation: `backend/utils/pilot.js`, `backend/server.js`, `backend/storage/postgres.js`, `frontend/src/components/SignIn.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/3); commit `994b6dd99493dcbbdd92e901a9d699c0698a146e`.

### 2026-10-29 — Switch chatbot to Qwen3.8 Flash

Merged change. Changed the then-current ordinary answer model to Qwen3.8 Flash. This is historical; later releases replaced it.

Implementation: `backend/routes/chat.js`, `backend/utils/pilot.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/4); commit `0391378d9f3f12a7dcee12a1525c7a444486e048`.

### 2026-11-10 — Add article search and demo login

Merged change. Added article discovery without a model call and an initial demo account.

Implementation: `frontend/src/components/ArticleSearch.js`, `backend/routes/research.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/5); commit `36bc1ea46924ece7a3ccc4333c64607f3cc0f708`.

### 2026-11-10 — thursday-demo-polish

Merged change. Polished research-mode navigation, scholar presentation, source links and the manual scrape lookback control.

Implementation: `frontend/src/App.js`, `frontend/src/styles/Workspace.css`, `.github/workflows/biweekly-scrape.yml`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/6); commit `ae1a3d99d370db6325c3c43a97e082824baa0545`.

### 2026-11-10 — Add automatic chat titles and tighten source checks

Merged change. Added subject-based chat titles and tighter source-reference and quotation checks.

Implementation: `backend/routes/chat.js`, `backend/utils/sourceContext.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/7); commit `5fbd29fadbb4cce6cd6ed95615bbcde4877034f1`.

### 2026-11-12 — Restore original chatbot and update the Scholar Library

Merged change. Preserved a usable historical interface and frozen source collection while updating the maintained library.

Implementation: `frontend/src/components/LegacyFrame.js`, `backend/utils/legacyArchive.js`, `backend/data/version-1-archive.json.gz`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/8); commit `9bea9f1b4eb95e5f0db88b85c86403e277871d0e`.

### 2026-11-12 — article-source-feedback

Merged change. Added reporting of article and online-source issues, including the selected source snapshot and explanation.

Implementation: `frontend/src/components/FeedbackDialog.js`, `backend/routes/research.js`, `backend/utils/feedback.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/9); commit `95a4179fd1aca3ad7f3bb9941af102f721be6e1b`.

### 2026-11-17 — together-error-details

Merged change. Improved provider error diagnostics so failures could be investigated without exposing credentials in interface messages.

Implementation: `backend/utils/providerError.js`, `backend/routes/chat.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/10); commit `a1e4fbcf95d3ecb0306f6e4b3aec5cbc8a218d1e`.

### 2026-11-17 — Add private model testing and streaming support

Merged change. Added streaming support and a separate model-comparison testing workflow.

Implementation: `backend/utils/togetherCompletion.js`, `backend/utils/modelTesting.js`, `frontend/src/components/ModelTester.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/11); commit `7b4d4bec10663c10c63b05014d3a03ae7c599001`.

### 2026-11-18 — Improve search and repair podcast sources

Merged change. Repaired interview material, linked podcast episodes and transcript PDFs, distinguished speaker roles and improved the refresh/source-ingestion path.

Implementation: `backend/scripts/import-aei-publications.js`, `backend/utils/research.js`, `backend/data/interview-repair-report.json`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/12); commit `01e2c51fd5f299d5070054baaaa30eb7bed040a6`.

### 2026-11-18 — Improve demo onboarding, add private demo accounts and correct source metadata

Merged change. Added Demo Users 1 and 2 with separate saved histories, guided practice and primary-header source metadata corrections.

Implementation: `backend/utils/pilot.js`, `frontend/src/components/DemoWalkthrough.js`, `backend/data/author-audit.json`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/13); commit `9b99da2bf0f8d4d9560275a67c341a21265f1c1f`.

### 2026-11-18 — Keep useful answers when one passage fails the citation check

Merged change. Preserved useful supported portions of an answer when another passage failed a reference or quotation check.

Implementation: `backend/utils/sourceContext.js`, `frontend/src/components/MessageList.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/14); commit `45090215e34ecc4bdbc0bbae2703b7383a825519`.

### 2026-11-18 — Show related articles directly in source-only replies.

Merged change. Presented related source cards directly when a generated answer could not be retained.

Implementation: `frontend/src/components/MessageList.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/15); commit `362f9904847cceb98c7b6811dc6c80e80168bc68`.

### 2026-11-18 — Add Compare Scholars tab and explain source-based answers

Merged change. Made Compare Scholars a distinct category with explicit selection and an explanation of source-based answers.

Implementation: `frontend/src/App.js`, `frontend/src/components/ChatInterface.js`, `backend/utils/scholarComparison.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/16); commit `7ecbfa2c4d25d6032c54ba449aa4108590155a4c`.

### 2026-11-18 — Show before-and-after as a separate welcome screen before the demo

Merged change. Separated the historical before-and-after introduction from the guided practice flow. The current handoff later removes that historical stage for Demo Users.

Implementation: `frontend/src/components/InterfaceChanges.js`, `frontend/src/App.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/17); commit `80bf870a3281f0590412d48d652d42c5baa7347e`.

### 2026-11-18 — Add an Intern-only Muse trial with model-specific cost accounting

Merged change. Added an Intern-only Meta Muse trial with model-specific cost estimates.

Implementation: `backend/utils/modelTesting.js`, `frontend/src/components/ChatInterface.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/18); commit `7aa5f3496c046952da972ad01a9fa0430aed80e3`.

### 2026-11-18 — Budget the Muse trial at five cents with room for visible output

Merged change. Applied a five-cent estimated trial ceiling and more room for visible output. This trial limit was superseded by the later Intern allowance change.

Implementation: `backend/utils/pilot.js`, `backend/utils/modelTesting.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/19); commit `4042476b9ffae73d8aa503f6d412962256048b61`.

### 2026-11-18 — Remove Intern usage caps and allow longer answers

Merged change. Removed app-level Intern usage caps and allowed longer answers while retaining authentication, usage recording and ordinary-account protections.

Implementation: `backend/utils/pilot.js`, `backend/storage/postgres.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/20); commit `57d3f812221939da3f5d6addf1457d0c461478f9`.

### 2026-11-18 — Use low-effort Muse trials and explain empty answers

Merged change. Set low-effort Muse trials and clearer empty-answer diagnostics without automatic paid retries.

Implementation: `backend/utils/modelTesting.js`, `backend/utils/providerError.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/21); commit `fe1ae05481050dd3dd5e02c649a77670daad62ba`.

### 2026-11-18 — Prepare Muse answers and stronger scholar evidence for the demo

Merged change. Switched ordinary answers to Meta Muse and improved authored scholar evidence, response instructions and brief extraction.

Implementation: `backend/utils/pilot.js`, `backend/utils/sourceContext.js`, `backend/utils/scholarComparison.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/22); commit `9f380bb7c7b29725640f95ec790ddb436cee13e8`.

### 2026-11-18 — Distinguish scholar arguments from podcast hosting in the demo

Merged change. Improved distinctions between authored scholar arguments, podcast hosting and guest statements.

Implementation: `backend/utils/research.js`, `backend/utils/sourceContext.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/23); commit `e8891eeb23a3898d8dda0a0b615a8a257d45a1b0`.

### 2026-11-19 — Repair Scholar Library sources and improve everyday questions

Merged change. Repaired flagged source fields and improved everyday-question handling and refresh-report protections. This did not prove complete collection freshness.

Implementation: `backend/data/source-completeness-repair-report.json`, `backend/utils/research.js`, `.github/workflows/biweekly-scrape.yml`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/24); commit `f71f0a5d7235db89f410eb2e10a68f1c196140fb`.

### 2026-11-19 — Make short topic answers start with a cited definition

Merged change. Refined short-topic responses to begin with a supported plain-language definition.

Implementation: `backend/utils/sourceContext.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/25); commit `276813592aa3bff63dd814e7a7b5c015e7a62926`.

### 2026-11-19 — Add guided research choices and private topic updates

Merged change. Added explicit research-direction choices, private followed-topic updates, report indicators and appearance controls.

Implementation: `frontend/src/components/TopicInbox.js`, `backend/routes/inbox.js`, `frontend/src/styles/Workspace.css`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/26); commit `bec71a63fbded44e22a504616b231ff38b9a67d9`.

### 2026-11-19 — Refine online sources, manual updates and guide navigation

Merged change. Separated additional AEI authors from repeated library material, retained manual topic checks and improved guide navigation.

Implementation: `backend/utils/webSearch.js`, `backend/routes/inbox.js`, `frontend/src/components/ResearchDialog.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/27); commit `720d4b0374fb4c85551e5afec6fbb2a440fb3d94`.

### 2026-11-20 — Prioritize new answers and add no-credit question clarification

Merged change. Opened new answers at their beginning and added no-model-call clarification across Article Chat, comparison and online modes.

Implementation: `frontend/src/components/MessageList.js`, `backend/utils/questionContext.js`, `frontend/src/components/ChatInterface.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/28); commit `115762ea7ee24fe2f78a4e94a4cb28279747e6ec`.

### 2026-11-29 — Focus research answers and add opt-in AEI tech feed

Merged change. Focused ordinary replies, used matching article titles for clarification, reduced repeated follow-ups and added an opt-in AEItech X panel with a fallback link.

Implementation: `backend/utils/sourceContext.js`, `backend/utils/questionContext.js`, `frontend/src/components/AeiTechFeed.js`

[Recorded change](https://github.com/aeitechpolicy/aei-chatbot-2/pull/29); commit `b22ea28a9be2b3536dfb7f735b52b9a27b45a597`.

### 2026-12-10 — Admin access, staff-only Version 1, feedback review and handoff guide

Prepared handoff update. Prepared from the current main code: adds the new Admin password configuration while retaining the owner history, preserves Demo Users 1 and 2, restricts Version 1 to Admin, adds persistent review statuses/notes and this in-app guide. A release and post-deployment checks are still required. No workspace redesign or answer-model change is included. Technical reference, a plain-language quick start and downloadable AI onboarding context support the next maintainer.

Implementation: `backend/utils/pilot.js`, `backend/server.js`, `backend/routes/chat.js`, `frontend/src/App.js`, `frontend/src/components/AdminHandoff.js`, `frontend/src/components/FeedbackInbox.js`
