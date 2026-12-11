# AEI Chatbot Technical Handoff

Checked December 11, 2026. [Prepared Admin release: PR #30](https://github.com/aeitechpolicy/aei-chatbot-2/pull/30). Confirm merge and deployments separately.


## 1. System and deployment boundary


### Baseline

Technical reference for the existing chatbot plus the prepared Admin handoff in PR #30. Verified base main: 1cb4dc4a8acb8ccf052f11c7d032d5dc21355357. Initial prepared code commit: 1dd995c60d88b1a46b9aa9f1c8e34663bd5048f7. PR #30 was open and unmerged when this revision was prepared; deployment and password migration must be checked separately.


### Components

| Component | Location | Responsibility |

| --- | --- | --- |

| React 19 / react-scripts 5 | Vercel; frontend/ | Authenticated research UI, source cards, tours and staff tools. |

| Node 24 / Express 4 | Render; backend/server.js | Authentication, retrieval, model/search calls and API authorization. |

| Neon / Postgres | backend/storage/postgres.js | Persistent private chats, usage, feedback and topic/review records. |

| Together inference | backend/utils/togetherCompletion.js | Ordinary model: meta-models/Muse-Spark-Open-816B-A42B; low reasoning effort, temperature 1.0. |

| Online search / public feeds | backend/utils/webSearch.js; relatedNews.js | Explicit AEI-online/wider-web research; separate public-news cache. |

| Saved library and refresh jobs | GitHub; backend/knowledge_base/ and data/ | Four-scholar source collection and importer reports. |


### Collection

Brent Orrell, Clay Calvert, Shane Tews and Will Rinehart. Library retrieval does not scrape AEI live during an ordinary Article Chat request. AEI-online and wider-web modes retrieve separate online excerpts. The application does not fine-tune model weights.


## 2. Repository map


### Request and UI owners

| Path (frontend paths relative to frontend/src) | Purpose |

| --- | --- |

| frontend/src/App.js; components/SignIn.js | Session UI, account options, modes, Admin navigation and Version 1 visibility. |

| components/ChatInterface.js; MessageList.js; SourceCards.js | Question input, clarification, answers, citations, evidence and brief preview. |

| components/ArticleSearch.js; ResearchFlow.js; TopicInbox.js | Saved search, explicit mode expansion and followed-topic updates. |

| components/FeedbackDialog.js; FeedbackInbox.js; AdminHandoff.js | Reporting, review workflow and maintainer onboarding. |

| backend/server.js; utils/pilot.js | Auth boundary, environment configuration, sessions, ledger and review routes. |

| backend/routes/chat.js; utils/research.js; sourceContext.js | Chat orchestration, retrieval, evidence assembly and response checks. |

| utils/questionContext.js; scholarComparison.js; interviewSources.js | Follow-up context, scholar-specific evidence and speaker/type distinctions. |

| utils/webSearch.js; onlineSources.js; routes/inbox.js | Online scope, source preparation and due-topic checks. |

| backend/storage/postgres.js; utils/chatManager.js | Postgres production storage and local filesystem chat adapter. |


### Documentation source

backend/data/admin-handoff.json supplies the signed-in Admin guide. ADMIN GUIDE.md and the maintainer handbook preserve the release history. TECHNICAL HANDOFF.md is the concise engineering reference. AI ONBOARDING.md contains the teaching prompt and safe context-sharing instructions.


## 3. Request lifecycle and contracts


### Ordinary answer

1. POST /api/auth/login accepts account and password; subsequent API requests carry Authorization: Bearer <session token>.

2. POST /api/chat/new creates an account-owned chat. POST /api/chat/:chatId/message submits message, mode and the relevant scholar/scope choices.

3. questionContext.js resolves topic/context. Eligible short requests can return clarification before a paid model call. The user still selects Send.

4. research.js loads saved text, catalog and metadata, ranks candidates, deduplicates evidence and prepares bounded excerpts. Ordinary context uses the last six stored messages, not all previous chats.

5. sourceContext.js / scholarComparison.js provide source IDs and attribution instructions. Explicit online mode additionally calls the search connection and labels web evidence separately.

6. pilot.js reserves estimated usage before inference; togetherCompletion.js consumes streaming output. No automatic paid retry is performed.

7. Reference and quotation checks can retain, shorten or replace generated text with source cards. Store the resulting answer, sources, title and account ownership, then finalize the usage row.


### Mode values

Saved-library chat uses mode=archive. Scholar comparison uses mode=compare and comparisonScholars. Online research uses mode=web with the selected online scope. Article Search is a separate deterministic GET endpoint. Do not confuse the historical internal string archive with a user-facing collection name.

Relevant files: `backend/routes/chat.js`, `backend/utils/questionContext.js`, `backend/utils/sourceContext.js`


### Principal endpoints

| Route | Contract |

| --- | --- |

| GET /api/health | Public liveness only; does not prove database, library or provider readiness. |

| GET /api/auth/session; POST /api/auth/logout | Validate a signed-in identity / revoke the current session. |

| GET /api/chat/history; GET or DELETE /api/chat/:chatId | Account-scoped history and chat operations. |

| GET /api/research/search?q=…&scholar=…&from=…&to=…&sort=… | Saved search; up to 12 results; sort relevance or newest. |

| GET /api/research/status; GET /api/research/related-news | Library metadata / cached related public news. Admin receives extra refresh detail. |

| POST /api/chat/:chatId/feedback; POST /api/research/feedback | Report the selected answer/source, not an entire private conversation. |

| GET /api/feedback; GET /api/feedback/status; PUT /api/feedback/:id/review | Staff report list/unread count; Admin-only review status and note. |

| GET /api/admin/handoff; GET /api/usage; GET /api/usage.csv | Admin reference and staff usage views; not demo endpoints. |

| GET/POST/DELETE /api/inbox… | Account-private followed topics, read markers and checks. |


## 4. Data and persistence


### Source artifacts

| File (data/ is under backend/) | Produced by | Consumed for |

| --- | --- | --- |

| backend/data/aei-index.json | harvest-aei-index.js | Full catalog; Git LFS; offline matching/index work. |

| data/aei-authors.json; matches.json | Harvester / match-txt-to-urls.js | Author mapping and catalog-to-file matches. |

| data/aei-index-slim.json | build-slim-index.js | Small runtime catalog input; do not load the full catalog into the request path. |

| backend/articleMetadata.json | Backfill / publication importer / reviewed repairs | Byline, title, date, URL, format and interview provenance. |

| knowledge_base/<Scholar>/*.txt | Publication importer / reviewed source changes | Saved article and transcript text used for retrieval. |

| data/library-refresh-report.json; library-scrape-status.json | library-refresh-status.js / workflow | Stage outcomes, failure details and successful-refresh watermark. |

| data/version-1-archive.json.gz | Frozen historical export | Admin-only original interface/source snapshot. |


### Private records

With DATABASE_URL, the Postgres adapter stores aei_pilot_chats, aei_pilot_usage, aei_pilot_feedback, aei_pilot_source_feedback and aei_pilot_private_items. The initializer creates the expected schema/functions. Review notes use private_items under owner / feedback-review, with status new, in_progress or resolved and a note up to 2,000 characters. Read markers are separate feedback-read items.


### Local storage and durability

Without DATABASE_URL, local development uses SQLite usage/feedback plus a filesystem chat adapter under the private data directory. This is not a production backup. On Render, an ephemeral CHATBOT_DATA_DIR does not provide durable storage. File Manager uploads/edits may disappear on free-service restarts; durable library corrections belong in reviewed GitHub data/source changes.


## 5. Configuration and account migration


### Environment variables

| Setting | Location | Meaning |

| --- | --- | --- |

| CHATBOT_ADMIN_PASSWORD | Render backend; secret | New unique 16–256-character Admin password. Enables the three-account configuration. |

| CHATBOT_DEMO_1_PASSWORD / CHATBOT_DEMO_2_PASSWORD | Render backend; secret | Existing numbered demo credentials. Preserve both values and IDs. |

| DATABASE_URL | Render backend; secret | Private Neon connection string; retain the existing database. |

| TOGETHER_API_KEY / TAVILY_API_KEY | Render backend; secret | Inference / optional online search. Never use frontend-prefixed variables for secrets. |

| CHATBOT_ALLOWED_ORIGINS | Render backend; non-secret | Comma-separated frontend origins; include the actual Vercel site and deliberate preview/local origins as needed. |

| REACT_APP_API_URL | Vercel frontend; public | Backend origin. Local default: http://localhost:3001. |

| CHATBOT_DAILY_QUESTIONS / CHATBOT_PERSON_DAILY_QUESTIONS / CHATBOT_DAILY_ESTIMATE_USD | Render backend; optional | Defaults: 100 shared attempts/day, 100 per account/day and $0.50 estimated shared daily allowance for non-owner accounts. Days use UTC. |

| CHATBOT_DATA_DIR / PORT | Backend runtime | Local data path / listener port. Render sets its service port. |


### Migration invariants

Admin retains account ID owner, its previous Intern history and app-level cap exemption. Demo IDs remain demo1/demo2. Adding CHATBOT_ADMIN_PASSWORD retires the RA, original-demo and separate tester logins; their records are not deleted or merged. Until the new variable exists, the former Intern password remains the owner fallback. Verify all three logins before removing obsolete legacy password variables.


### Session and access boundary

Passwords are hashed at startup; signed bearer sessions last up to eight hours. Restarting the backend invalidates existing sessions. Version 1 requests (?version=1) require owner and use a separate owner:version-1 chat namespace. The app does not expose other accounts’ chats to Admin. Database owners still have technical access to stored data.


### Limits are application settings

Ordinary demo output allowance: 4,096 tokens; Admin: 16,384. Technical input, abuse-throttle and single-active-answer guards remain. Code-pinned model prices are estimates, not a statement of current provider billing. A three-model comparison costs multiple inference requests; do not enable new models or privacy options as an onboarding step.


## 6. Local setup and validation


### Prerequisites

Use Node 24 and the committed npm lockfiles. A full repository checkout plus Git LFS is needed for the full catalog. The portable onboarding kit intentionally omits the corpus and private runtime data; it supports code review and frontend checks/builds. Full backend validation requires omitted historical fixtures and library data; it does not certify a complete live library.


### Install and run

1. Clone the repository and check out the intended reviewed revision. Confirm the deployed revision independently.

2. For a complete checkout: install Git LFS from its official source, then run git lfs install and git lfs pull. Confirm aei-index.json is real JSON rather than an LFS pointer before running catalog scripts.

3. In backend/: npm ci. In frontend/: npm ci. Do not regenerate lockfiles merely to get started.

4. Create an ignored backend/.env with unique local-only login passwords. Keep production credentials in their existing private hosting settings. Without model/search keys, saved-search and mocked tests remain useful.

5. Terminal 1: cd backend && npm start. Terminal 2: cd frontend && npm start. Open http://localhost:3000. Health: http://localhost:3001/api/health.

6. Checks: cd backend && npm test; cd frontend && CI=true npm test -- --watchAll=false --runInBand; cd frontend && CI=true npm run build.


### Recorded verification

The prepared Admin update passed 205 backend and 59 website checks, a production build and local guide/review/demo-visibility checks. Inference and search test replies were simulated. These results do not verify production credentials, provider credit, Render deployment or complete library coverage.


## 7. Library refresh and source repair


### Pipeline and scripts

| Script / module under backend/ | Role |

| --- | --- |

| harvest-aei-index.js --modified-after=<ISO> | Incremental catalog discovery; preserve existing entries when a feed is incomplete. |

| match-txt-to-urls.js knowledge_base | Match saved files to catalog records; emit matched/ambiguous/unmatched reports. |

| fetch-missing-articles.js | Fetch new/modified served-scholar content through the importer. |

| import-aei-publications.js; interviewTranscripts.js | Primary-header extraction, explicit episode/PDF links, transcript parsing and bounded OCR. |

| build-slim-index.js | Rebuild the small runtime catalog after source/catalog changes. |

| library-refresh-status.js | Record stage outcomes; advance the success watermark only when warranted. |


### Workflows

biweekly-scrape.yml runs a Monday 08:00 UTC schedule gated by ISO-week parity, plus manual dispatch. Current code uses GitHub-hosted Ubuntu 24.04 and public production sources, rather than the original handoff’s self-hosted staging runner. Manual inputs include lookback_days, refresh_interviews and verify_only. harvest.yml and backfill-metadata.yml are separate manual maintenance paths; inspect their current definitions before use.


### Current blocker

The December 7, 2026 report records an incomplete harvest: the author feed lacked all four served scholars and downstream stages were skipped. It did not publish new source pages. Inspect the actual run and report; do not advance a refresh date to imply completeness. Together credits do not unblock a website access/feed problem.


### Repair procedure

Check the publication’s primary header, original URL, date, text coverage and speaker attribution. Related-article cards are not bylines. A transcript, episode description and edited highlights are distinct formats; paired interview versions are not independent evidence of a recurring theme. Save reviewed repairs in GitHub, reindex where required and test retrieval with an original synthetic question.


## 8. Feedback, revision and release


### Triage and edit

1. Open Admin → Feedback inbox. Filter Needs review / In progress / Resolved and read only the submitted material.

2. Classify the issue: metadata/text; retrieval; answer instructions; quotation/reference validation; presentation; deployment/configuration.

3. Set In progress. Record the affected source/component. Make an original reproduction that contains no private demo-user conversation.

4. Create a branch from current main. Edit the owning layer from the repo map; avoid model, hosting, account and privacy changes outside the task.

5. Run the relevant checks and review the diff. A review status is not a source correction or a deployment.

6. Open a pull request. After merge, confirm Render and Vercel deploy the intended revision, then verify Admin/demo access and review persistence. Record the commit and result before marking Resolved.


### Troubleshooting

| Symptom | First check |

| --- | --- |

| Login setup / 503 | Check password lengths, uniqueness and owner configuration; confirm the new variable reached the running Render service. |

| 401 after a deployment | Sign in again; server restarts invalidate sessions. Do not remove authentication to restore access. |

| 403 for a model | Inspect the sanitized provider message and model availability/privacy requirements; avoid repeated paid attempts. |

| Unknown cost / blank answer | Use the ledger and provider request ID. Do not claim zero cost or retry automatically. |

| Missing or stale article | Check source text, metadata, index and the latest refresh report. A catalog record is not full text. |

| Feedback review fails | Check storage readiness and owner permissions. Retain the original report; do not paste it into public issues. |


### Rollback

Revert the reviewed application change through GitHub or the hosting deployment controls while retaining the current database and secure environment settings. Avoid reverting to an unauthenticated historical backend. Confirm both frontend/backend compatibility after rollback.


### Historical reference

The original six-page Chatbot Handoff Doc.pdf is a structural reference, not the current operational specification: Llama is historical; primary retrieval is now research.js; production private records use Neon; authentication and Admin permissions are newer; the staging/self-hosted refresh description has been superseded. The full PR-by-PR project history remains in ADMIN GUIDE.md and the earlier maintainer handbook.
