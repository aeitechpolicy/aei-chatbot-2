## December 11, 2026 technical handoff and AI onboarding follow-up

- Website suite: **59 passed across 13 suites**; production build **compiled successfully** in the same clean Node 24 validation environment.
- The focused backend Admin suite passed **3 checks** after the guide-data update. Local browser verification confirmed the Guided learning section and a downloaded context file containing the technical reference and prompt, with no local preview password.
- The added export check verifies that the teaching prompt and technical reference are included while configuration values are excluded. The in-app export is a text context file, not source-code access or a model request.
- Backend runtime code is unchanged by this follow-up; the guide data includes technical and guided-learning sections. The 205 passing backend checks recorded below cover the prepared Admin/review changes.
- The technical reference and plain-language quick start were rendered and visually inspected. The portable kit is a selected public source snapshot, not a full library checkout; full backend tests require omitted historical fixtures/data.
- PR #30 is a prepared release. No production credential, database, model setting, hosting service or live deployment changed during this follow-up.

## December 10, 2026 Admin handoff verification

Prepared from main `1cb4dc4a8acb8ccf052f11c7d032d5dc21355357`. Application code matches the PR #29 baseline; no unpublished relevance/workspace concept is included.

- Node 24.22.3: backend suite **205 passed, 0 failed** (`cd backend && npm test`).
- Website suite: **58 passed across 13 suites** (`cd frontend && CI=true npm test -- --watchAll=false --runInBand`).
- Production website build: **compiled successfully** (`cd frontend && CI=true npm run build`).
- New checks cover the stable owner identity, old-login retirement, unchanged numbered demo credentials, Admin-only guide/Version 1, durable review notes/statuses, input validation and guided demo entry.
- Existing Postgres tests run against the bundled local test database. No production Neon changes or paid model/search requests were made.
- A stalled first dependency environment was replaced by a clean temporary installation; the passing results above are from that environment.
- Existing non-blocking output includes outdated browser-data/dependency notices and a React test act warning. No dependency upgrade is part of this release.

Post-deployment account checks on Render/Vercel, actual provider availability and current library completeness remain separate manual release gates. The December 7 harvest was incomplete.

# Validation record


## Focused answers and optional AEI tech feed — November 29, 2026

- Backend: 202 tests passed, zero failures. Includes actual-result clarification, cross-mode topic scope, punctuation-normalized repeat filtering, source validation, private history/account isolation, public widget-only route, and unchanged authentication on private APIs.
- Frontend: 56 tests passed across twelve suites. New feed checks cover no iframe before a click, a theme-only iframe URL without session data, a link fallback on timeout, source-window/origin verification for ready messages, and refusal to load a same-origin third-party wrapper.
- Production build: compiled successfully with the existing Render API origin and no dependency or lockfile changes. The website and backend retain their normal separate deployment origins.
- External availability: the public X timeline returned HTTP 429 in the test environment. The embed’s availability is therefore not claimed; the profile link and neutral fallback are deliberate. The account is fixed to @AEItech, as linked from AEI’s technology policy page.
- Clarification remains deterministic and happens before a model or web-search request. Prompt instructions request shorter, more focused answers; actual live-model quality still requires a maintainer’s review. No paid live model/search requests were sent for this release.
- No product Latest updates, What’s new, or walkthrough announcement text was added. No credentials, model choices, hosting plans, collection data, or existing private chats were changed.

## Answer-first reading and multi-mode clarification — November 20, 2026

- Backend: 196 tests passed, zero failures. Covers clarification in Article Chat, Compare Scholars and AEI + Web before any model or search call, fresh/expanded AEI topic-query normalization, publisher date provenance and existing authentication/spending/isolation checks.
- Frontend: 52 tests passed across eleven suites. The new reading-flow check verifies research controls are absent before the answer-end marker is visible, appear afterward, and reset for the next response. Scroll targeting uses the beginning of the new response. Optimized build compiled successfully after resolving hook-dependency/unused-import warnings.
- Browser checks used isolated sample accounts, original practice questions and a prepared summary of a public 2022 article. Verified an existing and a newly returned long answer start at the beginning with research choices hidden; scrolling to the answer end reveals the choices. The clarification card shows three directions, custom text and Skip clarification. No paid provider requests or production histories were used.
- Latest updates now has three pages. The fourth presentation page and decorative source-scope strip were removed. No reading-flow announcement was added and the release-notice key was not advanced. Future announcement additions require Evans's approval.
- The publisher byline lookup now includes publication dates, marking conflicting dates unknown. New source objects use publisher dates with separate provenance from search estimates. Historical policy/program descriptions must identify author/year and avoid implying current availability. Existing stored answers are unchanged.
- Clarification is a limited deterministic heuristic for short/open-ended requests, not full intent recognition. Clear and contextual questions normally proceed directly. Selection/custom reply/skip prepares the question in the composer; Send remains separate. The card itself makes no paid model/search call.
- Actual live search rankings and model interpretation remain unverified by paid calls. Matching query text improves consistency but does not guarantee identical provider rankings. The separate publisher-feed block and library-refresh status are unchanged.


## Online-source separation, manual checks and guide navigation — November 19, 2026

- Final backend run: 193 tests passed, zero failures. Includes exclusion of known library URLs/titles and tracking-link variants, rejection of bylines from related cards, additional-author requirements, publisher-catalog fallback, conflicting/delisted fallback records, external-only wider-web scope, no model call or library search when AEI online finds only an existing library scholar, manual checks during the automatic cooldown, persistent in-flight exclusion and read-acknowledgment preservation in Postgres.
- Final frontend run: 51 tests passed across ten suites. Includes guide-content scroll reset with footer navigation outside the scrolling body, revised practice flow and guidance, and unchanged explicit mode selection. Optimized build compiled successfully. Existing tooling deprecation notices remain non-blocking.
- Browser verification used isolated local accounts and original public-source practice material. Confirmed More below is visible when content overflows, header/footer controls remain visible, moving from a scrolled overview to comparison resets scrollTop to zero, and new practice steps also start at zero. The long explanation and full checklist are expandable. Dark-mode citation notes have blue-gray background/text rather than amber. A manual library check succeeded while the automatic next-check time was still the following day.
- The compressed byline lookup contains 34,111 unambiguous dated publisher entries from 2020 onward and is about 803 KB. It is generated from existing catalog metadata without web or model requests. Current author employment, complete historical coverage and live page availability are not guaranteed. Unknown/new pages can qualify through an identifiable returned publication header. Related-card names do not establish authorship.
- AEI online requests up to six candidates in one basic search, with page text available only for local byline inspection; at most three bounded excerpts reach the model. It does not search each scholar separately or repeat the four-scholar retrieval. Wider-web scope excludes AEI domains in the provider request and checks domains again locally. These policies can produce fewer results; absence of a result is not proof of absence of research.
- No paid model/search request was made during verification. Actual provider response formatting, live retrieval quality, and deployment still require confirmation. The separate AEI library-refresh endpoint remains blocked; this release does not advance the library refresh date or add hosting costs.


## Research workflow and private topic inbox — November 19, 2026

- Final backend run: 185 tests passed, zero failures. Includes authenticated account isolation, persisted rolling 24-hour claims across concurrent requests and database instances, exact waiting-period boundary, failed-check cooldown, no resurrection after deletion, read acknowledgment preservation, staff-only report counts, domain restrictions and contextual follow-ups when moving to AEI online.
- Final frontend run: 50 tests passed across nine suites. Includes explicit research choices with no automatic request, custom clarification, source-scope selection for following and resuming chats, unread-report acknowledgment, manually paced release guidance and the revised nine-step tour.
- Optimized React build: Compiled successfully. No dependency changes. Existing Browserslist age and Node fs.F_OK deprecation notices remain non-blocking.
- Browser verification used isolated local accounts and simulated model/search responses. Verified the demo welcome-to-comparison-to-tour sequence, the original rural-connectivity practice source and coauthors, selected dark-mode navigation contrast, light-mode switching, prepared AEI-online question without submission, private topic inbox and scope-choice dialog, Latest updates and the staff unread-report badge. Screenshots contain only newly written practice material.
- Privacy review: supplied user/demo-user conversations are diagnostic only and are excluded from the new onboarding, tutorial answers, screenshots and public release examples. The preserved before/after images contain empty sample interfaces. Regression cases independently reproduce behavior using synthetic wording/data. No production histories or credentials were opened or changed.
- No paid model or search requests were made for validation. Real answer quality, production storage initialization and live search results still need a deliberate post-deploy check. Existing model, privacy, citation and demo usage settings are unchanged.
- Following a library topic searches the stored library; it does not refresh publisher content. Online checks use existing basic search credits, at most once per followed topic per 24 hours, and do not generate an AI answer. First matches and later unseen URLs are labeled separately; coverage and publication dates are not independently guaranteed.
- The separate publisher-harvest verification failed on AEI feed HTTP 403. No new library/status content was published by that run. A permitted AEI feed/export remains necessary for dependable unattended collection.


## Short topic follow-up and real refresh check — November 19, 2026

79 research/chat checks passed with zero failures after the short-topic prompt refinement. The checks cover the actual prompt path and existing citation, ownership, provider-call and usage behavior using simulated replies. This tests instruction wiring, not model compliance. No paid Together or Tavily call was made. The preceding complete backend run passed all 175 checks; frontend remains unchanged.

GitHub verification-only run #23 (44627687186), on merged commit f71f0a5, failed in 3m 1s. Setup succeeded. The discovery log reports guest_author not accessible (403), followed by missing required Brent Orrell, Clay Calvert, Shane Tews and Will Rinehart identities. Article/import/index steps and Commit changes were skipped; diagnostics/status reporting ran, and Require a complete refresh failed. Source data and refresh status were not published in this verification run. This confirms the publisher-access blocker and visible failure handling, not successful unattended collection. An approved publisher source remains necessary. Run: https://github.com/aeitechpolicy/aei-chatbot-2/actions/runs/44627687186 .

## Source repairs, simple questions and refresh validation — November 19, 2026

All 175 backend tests passed with zero failures on Node 24 using simulated providers and local test servers. Coverage includes reviewed date/byline/provenance preservation, coauthors, exact-title slug matching, scholar aliases and future-tense “will”, guest transcript context, short-question context isolation, relevant topic phrases, focused-source filtering, newer equivalent duplicates, event-agenda exclusion, podcast header dates, modified ordinary pages, missing-header preservation, blocked/HTML feed responses, catch-up windows, fresh-report requirements and incomplete-run watermarks. No paid provider request or production database write was made. Frontend files are unchanged; PR #23's 44 frontend checks and production build remain the latest frontend validation.

Offline real-library checks select five directly relevant technical-debt sources without the student-debt article, and one directly relevant source for a focused follow-up. Everyday Shane/Brent/Will/Clay questions, explicit cross-scholar AI themes and guest first-name transcript retrieval were checked without model generation. These establish retrieval behavior, not live generated-answer accuracy.

The review recovers missing fields for 116 of 117 flagged sources: 97 primary-header publication bylines and 19 event records, plus one additional wrong existing link correction. The original AEI page resolves the tobacco-analogy byline as Clay Calvert. All updated records retain official-page provenance and matching saved-text hashes; events use eventDate separately. The remaining divided-brain event has no verified replacement page. Previously populated historical records were not all reverified, and no new publication harvest or refresh timestamp is claimed.

The workflow YAML parses. The verification-only workflow path, publication guards and fresh reports are locally reviewed; a real GitHub runner/source-access test has not completed. AEI may block public automated requests. The runbook identifies an approved publisher feed/export as the reliable alternative. No claim is made that the refresh is operational until that real test succeeds.

## Final rehearsal attribution corrections — November 18, 2026

154 backend tests, 44 frontend tests and the production build passed. The exact shortened rehearsal question is covered by a regression test, and an offline real-library check now selects a bylined non-interview Shane Tews article. Host-only source coverage is disclosed, source prompts enumerate each requested scholar’s authored source IDs, unknown comparison citations remain rejected, redundant known citation tails are removed, and malformed label asterisks are cleaned only for display. No paid model call is used. Live generated-answer quality remains to be checked.

## Demo answer-quality update — November 18, 2026

151 backend tests, 43 frontend tests and the production build passed. Local tests cover ordinary Muse routing and fixed model-specific prices despite stale environment overrides, preserved other-account caps and tester output settings, cross-scholar evidence balance, named-publication context, exact-content deduplication, two-source comparisons with scholar-specific citations, coverage gaps and extractive briefs retaining later scholars and uncertainty. Real-library offline checks retrieve all four scholars for the supplied AI-theme question and a deeper, single-source Greg Oslan transcript excerpt. No paid model or web-search call is used in these checks. Generated-answer quality still needs manual confirmation after deployment.

## Muse low-effort reliability trial — November 18, 2026

145 backend tests, 37 frontend tests and the production build passed. Tests use simulated providers; no paid AI question is authorized as part of these checks. They cover exact SDK serialization of Muse low effort and temperature 1.0, preservation of reported reasoning-token counts, numeric-only failure logs, known finish reasons, distinct output-limit/blank error codes, retained failed-call cost estimates and no automatic retry or saved blank assistant message. A manual live test is needed to establish provider acceptance, reliability, cost and answer quality.

## Intern usage caps and longer answers — November 18, 2026

141 backend tests, 37 frontend tests and the production build passed. Simulated-provider tests cover Intern’s exemption from daily question, per-account, minute and spending caps; accurate usage records; separation from other accounts’ shared allowances in SQLite and PostgreSQL; 16,384-token requests and longer timeouts across Article Chat, Compare Scholars and AEI + Web; and preserved non-Intern caps. No paid AI question is part of this verification.

## Muse five-cent trial validation — November 18, 2026

138 backend tests, 37 frontend tests and the CI build passed. New tests check the exact 4096-token Muse request, full conservative reservation, rejection of invalid output settings and refusal above $0.05 without a usage row or stuck busy state. A short allowed request still works after a refusal. The first live test used 4744 input/1024 output tokens and returned no visible answer; the larger allowance is intended to leave room for visible output. With that same context the revised conservative reservation is $0.04559425. These checks used simulated providers and no additional paid model call. A post-deployment retry remains to be verified.

## Intern-only Muse trial validation — November 18, 2026

136 backend tests and 37 frontend tests passed; the production build passed. New checks verify the exact Muse model/parameters and saved identity, one call with Muse-specific ledger rates despite ordinary-model overrides, refusal of unauthorized/arbitrary model choices before spending, cross-account ownership, unchanged budget enforcement, Intern selection payload and hidden controls for ordinary accounts. The other three tester models remain unchanged. No real AI request was sent during automated validation. A single post-deployment live trial is authorized by the maintainer; its outcome and cost will be recorded separately.

## Three-stage demo introduction validation — November 18, 2026

35 frontend tests passed across seven suites and the production build passed. Tests verify both demo accounts proceeding through What’s new → dedicated before-and-after screen → guided demo, with no optional comparison shortcut. The separate screen supports version selection and Back. Browser checks at desktop and 390×844 phone size showed the comparison immediately on entry, persistent continuation actions inside the viewport, no horizontal overflow and a working transition into the tour. The temporary viewport override was reset. No AI credits or production data writes were used. Backend code was unchanged and backend tests were not repeated.

## Compare Scholars and editorial update validation — November 18, 2026

133 backend tests and 33 frontend tests passed with zero failures; the CI production build passed. New checks cover selected-author retrieval, invalid/duplicate/unknown/fewer-than-two selections rejected before provider use, exactly one provider call, persisted comparison groups, the top-level category and request payload, disabling a one-scholar submission, interactive practice selection and all seven user-paced tour steps without API calls. The local browser check showed the new category, correct selected-name states, two-scholar picker and updated What’s new/tour. All model/search responses were simulated, no production data or credits were used, and there are no new dependencies. Existing non-failing toolchain/React warnings remain. Post-deployment live answer quality still needs a new question.

After the explanation and impersonal-copy changes, all 133 backend and 33 frontend tests and the CI build passed again. The browser preview confirmed the answer-generation explanation, active-refinement wording and neutral notice for an existing stored partial answer. Citation diagnostic data and the ability to report an answer remain intact. The revision adds no paid retry or provider request.

## Source-first reply validation — November 18, 2026

All 30 frontend tests passed across five suites, and the CI production build passed. New tests cover old stored fallback messages in Article Chat and AEI + Web, visible inline cards/links, hidden technical diagnostics, feedback controls and no brief button; partial answers retain their omission notice and drawer. A local mock browser check confirmed the saved fallback renders cards directly without the dropdown or quotation warning. No model/search credits, production chat writes, backend changes or new dependencies were used. Existing non-failing React act/toolchain warnings remain.

## Citation check for team testing — November 18, 2026

132 backend tests passed with zero failures using Node 24 and simulated providers. New checks cover known headings, wrapped prose/citation placement, isolation of bullet references, retention of separately cited prose, removal of wrong-source/invented quotes, OCR quote restrictions, outside-link exclusion and saving the partial answer plus warning with exactly one model call/ledger entry. No production model request, private database write or new dependency was needed. No frontend files changed, so the existing frontend build/tests were not repeated for this backend-only patch. The parser does not establish semantic support for every claim. Existing stored answers remain unchanged; a post-deploy live question is still needed.

## Current combined demo validation — November 18, 2026

126 backend tests passed with zero failures. Coverage includes the two demo logins, duplicate/missing-password refusal, cross-account read/delete denial including staff, selected-feedback-only sharing, PostgreSQL history persistence across a new app instance, 100th request allowed and 101st refused, unchanged spending cap, primary-header bylines/dates, related-card/CMS exclusions, cached correction safety and the exact live web-query regression. Existing streaming, storage, ownership, budgets and citation checks remain covered. The tests use simulated providers and local SQLite/PGlite through the real Neon HTTP driver; no live database writes.

27 frontend tests passed across five suites. These cover manual and assisted six-step completion, one-minute timer advances on every step proving that content remains for review, no automatic report submission, the web evidence example, zero practice API calls, every-login What’s New then tour for both numbered demo accounts even when the old seen flag is set, hidden staff details, search, citation/brief/report controls and the large numbered return-to-help reminder and screenshot. The existing non-failing React act warning remains. The production CI build passed with existing toolchain/browser-data notices. No dependency or lockfile changes.

Local Chrome checks at 1440px and 390px completed all six steps with user-controlled Next, including Next inside the brief and feedback dialogs, opened the outside-source passage, restarted/skipped, reopened What’s New on reload, and verified no horizontal overflow, browser errors, staff controls or practice API writes. The before/after images were captured from the preserved original renderer/CSS and current workspace using sample sessions; the original animation was allowed to finish in the capture. The revised reminder screenshot was captured from the actual local toolbar and inspected at desktop and 390px phone width. Frontend tests and the CI build were rerun after the pacing changes; backend code is unchanged from the 126-test combined checkpoint. No paid requests were made for this revision. The comparison has manual selection and pause/play; reduced motion prevents automatic playback.

The cached-page metadata audit checked 410 entries on 396 distinct public AEI pages. 167 entries changed: 166 bylines and 26 publication dates (overlapping). The included report records all verified and unavailable entries. 991 entries had no matching page snapshot and were not audited; 107 standalone transcript records were excluded. It does not prove every historical byline is correct. No article body, frozen Version 1 source or private database content was changed by the correction. A real local Greg Oslan query returned six relevant sources, Shane Tews alone as the highlights author, the November 12 publication date, no Greg Walden event and intact speaker labels.

The user requested a live AEI + Web test. One completed ordinary GLM response recorded an estimated $0.00070 model cost, separate from web-search usage. It did not establish a recent spectrum development from the regulation/job results; it correctly qualified them and linked AEI passages separately. This exposed an instruction-heavy query; the new query/exclusion behavior is checked locally but requires a post-publication live quality check. No API keys/passwords were read and no account, privacy, hosting or payment settings were changed. The practice tour itself makes no paid calls.

This combined update is prepared locally and is not production until merged/deployed. New demo passwords and any existing limit overrides must be set by the maintainer. A local pass does not establish live account activation, perfect citations, comprehensive library currency or absence of all security risks.

## PR #12 combined update validation — November 18, 2026

The source repair checked 590 distinct public AEI pages and produced 421 source files: 312 updated existing files plus 107 podcast transcripts and two new verified episode/article pages. All output sources have recorded publication dates. All explicitly selected podcast PDFs were downloaded and parsed. Of the 107 podcast transcripts, 79 required local text recognition; 19 sources retain uncertain printed/recognized speaker labels. Exact OCR wording has not been manually reviewed line by line. Ordinary answers using an OCR-only direct quotation fail the citation check; the sources and briefs carry an OCR qualification.

Twelve event/conference PDF links were retained for separate metadata review rather than mislabelled as podcast transcripts. Four malformed filename-derived URL candidates were corrected and verified. Ten shared PDFs have multiple episode pages with different publication dates; all are recorded, and the earliest verified page is selected without guessing a recording date. Fifteen other event/press files remain outside this interview scope.

Real retrieval checks returned the Greg Oslan full transcript with speaker labels and the Brent Orrell/Bojan Tunguz transcript under Brent's scope, without inventing a Brent byline or moving its collection. A spectrum query correctly retained edited highlights where no transcript link was available. Tests additionally cover first-name labels resolved only from a unique printed participant list, timestamp labels, panel agendas, exact name variations, scholar-as-guest retrieval, shared-PDF deduplication and alias-date handling.

- 115 backend checks passed, zero failures, with Node 24. Tests used simulated model/search replies, temporary local data, SQLite and PGlite behind the real Neon HTTP driver. Local test servers required the permitted network-enabled execution environment; no production model requests or private database writes were used.
- 21 frontend checks passed across four suites. These cover existing account/navigation behavior, model comparison, article search, date qualifications, interview format/participants, episode links, citation passages and brief previews. An existing non-failing React act timing warning remains in App tests.
- The production website build passed with CI=true. Existing toolchain deprecation and browser-data notices remain. No new Node dependencies or lockfile changes were made.
- The workflow YAML parsed and its GitHub-hosted runner, transcript-reader step and manual refresh_interviews input were checked. The workflow has not run on GitHub with these changes.
- A local browser check at 1440px desktop and 390px phone width displayed the transcript citation/episode link, showed no horizontal overflow or browser errors, and confirmed Article Search added no model submission. All displayed answers were simulated.

New backend coverage includes production-URL fetching, author-feed completeness guards, feed diagnostics, topic-focused web search, Eastern relative windows, RFC/ISO dates, exclusion of old/undated/future news, no-model generation when no dated result remains, exact speaker/continuation preservation, multi-guest ambiguity, unrelated PDF rejection, bounded official PDF downloads, name-variant flags, speaker context in long excerpts, same-URL enriched-copy preference, linked-format retrieval, failure-safe PDF fallback, description-only exclusion and bounded partial-import reporting. Existing login/ownership, persistence, atomic spending reservations, streaming, usage and citation checks still pass.

The real Greg Oslan AEI pair was inspected using public source pages/API. The episode is dated November 5 and the edited highlights November 12. The linked nine-page PDF was downloaded successfully using the importer’s actual request settings and converted with the same pdftotext interface used in the workflow. The extractor returned roughly 29,000 characters with Shane Tews/Greg Oslan turns. One printed “Greg Osland” label is flagged against the episode header rather than silently changed. This is one real-source verification, not a corpus-wide transcript audit.

Commands, from the relevant app folder:

    node --test test/*.test.js
    CI=true node node_modules/react-scripts/bin/react-scripts.js test --watchAll=false --runInBand
    CI=true node node_modules/react-scripts/bin/react-scripts.js build

Checks ran in temporary source copies because Desktop dependency reads were slow. Packaged source files were byte-compared with the checked copies. Build output, installed dependencies, test credentials and downloaded copyrighted source fixtures are excluded from the ZIP.

No paid inference/search calls, secret reads, payments, privacy changes, production database writes or publishing actions were performed. The maintainer must merge/deploy the update, run and inspect the catch-up refresh, and test actual answer quality with the funded account. Public endpoint access from this Mac does not guarantee access from GitHub-hosted runners. Citation-format checks cannot prove semantic support or correct attribution of every generated claim.

## Historical validation records

The following records describe earlier checkpoints. Their pending-work, cost, model and deployment statements are superseded by the current setup above.

## GLM ordinary-chat follow-up - November 17, 2026

All 59 backend checks passed after switching ordinary chats to GLM-5.3-Flash with low reasoning effort. This includes the real Together SDK stream request with the GLM ID and parameters, both persistent storage implementations, updated per-model cost arithmetic, login and ownership checks, demo behavior, library-only retrieval, experimental web mode, concurrent comparisons and spending limits. The source files packaged below were byte-compared with the temporary source copy used by these checks. No frontend source or dependency/lockfile changed, so the earlier website build and UI checks were not repeated.

The user already obtained one successful live GLM answer through Model Tester. The ordinary-chat switch still needs publication and one live check through an ordinary account. No paid API calls, private key reads, privacy-setting changes or production writes were made in this follow-up. Default estimates are $0.15 input/$0.50 output per million tokens; existing explicit price overrides must be kept consistent with this model. Existing ledger records are unchanged.

The rest of this file is the earlier streaming and comparison validation record.

## November 17, 2026 - Streaming and private model comparisons

59 backend checks passed with zero failures using simulated model replies, local SQLite and PGlite PostgreSQL. The suite covers three requests starting concurrently from identical evidence; one shared web search; partial provider failure; per-model prices; atomic rollback before any paid call when the complete comparison exceeds a limit; unused reservations; allowlisted model IDs; optional unique login passwords; tester isolation from other chats, files and staff reports; normal user/demo behavior; real Together SDK streaming; usage-only final chunks; interrupted streams; and credential-safe error logging.

Nine frontend checks passed in the ModelTester and App suites. These cover a single comparison submission for three selected models; visible successful and failed candidates; clickable source passages and AEI links; switching among the three research modes; direct Article Search without model calls; deselecting models; existing article-search navigation; and login/session behavior. An existing ArticleSearch test emits a React act timing warning while passing.

The initial database fixture used ISO timestamps where the real Neon HTTP wire protocol returns PostgreSQL text timestamps. The fixture was corrected, and the real Neon driver simulation now passes its feedback timestamp assertion. No live database repair was needed or attempted.

Checks ran in temporary source copies because local dependency files were slow to load. Source files were byte-compared against this checkout. Exact dependency versions were imported from the existing package-lock files for the temporary installs; repository package files and lockfiles were unchanged. Dependencies and build output are excluded from the update ZIP.

The production website build passed with CI=true after removing an unused import. Existing build-tool deprecation and browser-data notices remain; no new compile warnings remain. A local browser check passed at 1440px desktop and 390px phone widths, with no horizontal overflow or browser errors. It opened a citation passage, switched into Article Search, and confirmed that searching added no model submission. All preview responses were explicitly simulated.

No production model calls, payments, private credentials, live database writes, or deployment changes were made by these checks. Catalog availability does not establish organization access or actual answer quality. Those require a small live test after publication.

## Historical October 29 validation

The following is the earlier validation record. Its counts and deployment status describe that earlier checkpoint.

Checked October 29, 2026 using Node 24.22.1. This research-search follow-up is local and unpublished, based on deployed Qwen merge 0391378d9f3f12a7dcee12a1525c7a444486e048.

## Research-search follow-up

- **45 backend tests passed**, zero failures. Tests use simulated provider replies, temporary data and local PGlite behind the real Neon HTTP driver. The PostgreSQL module was also rerun after adding structured-source and citation-notice round-trip assertions.
- **11 website tests passed**, zero failures. New checks cover authenticated navigation to article search, no chat/AI request for a search, scope selection, recorded links/excerpts, no matches, archive errors, immediate recent-sample search, and safe numbered citation rendering. Existing sign-in/session/HTML-safety checks still pass.
- **Production website build passed.** Existing build-tool deprecation and stale browser-data notices remain. No dependency or lockfile change was needed. The local preview build used a localhost API override; build output is excluded from the source ZIP and Vercel uses its existing production environment setting.
- Local browser preview: signed into an isolated test account, opened Search articles, selected Shane Tews, searched spectrum broadband, and visibly inspected real saved-archive results and recorded AEI links. Saved screenshot: outputs/Research Search Update/Article search preview.png outside the repository. The preview AI function was disabled, all passwords were disposable local test values, and no real account credentials were used.

Backend checks cover full-text evidence absent from titles/excerpts; stop-word and whole-word handling; no arbitrary results for unmatched queries; AI/artificial-intelligence normalization; scholar scope and broad samples; readable files missing from the slim index; original-wording bounded passages; duplicate URLs; absent metadata; unsafe links/paths/symlinks; unknown citation IDs and unmatched quotations. API checks prove signed-out requests fail, free search needs no model key or AI reservation, General includes sources, no matches avoids the provider, and an archive failure cannot trigger an ungrounded provider fallback.

Existing protections remain covered: private chat ownership, sessions, login limits, shared budgets, request limits, atomic reservations across instances, PostgreSQL persistence/outages, unknown-cost records, Qwen SDK serialization, empty replies and no automatic retries.

Commands from the appropriate app folders:

    node --test test/*.test.js
    node --test test/postgres-storage.test.js
    node node_modules/react-scripts/bin/react-scripts.js test --watchAll=false --runInBand
    node node_modules/react-scripts/bin/react-scripts.js build

## Real saved-archive evaluation

Six local cases checked workforce training, the First Amendment, spectrum/broadband, AI governance, a broad sample and a deliberately nonexistent term. Sources are real saved text; no model was called. The archive exposes 1,530 searchable articles/catalog excerpts, including 1,466 with readable article text, compared with the prior 1,165-record catalog. There are 1,544 saved text files; empty/unusable evidence is excluded. Search uses recorded metadata and marks omissions rather than guessing it.

The first uncached Mac read included slow file hydration; a later process built the index in about a second and cached queries took milliseconds. Standalone process RSS was roughly 200–250 MB. These are local observations, not production latency or memory guarantees. Cold Render behavior and live archive refresh remain unmeasured. Evaluation details are saved in outputs/Research Search Update/Archive evaluation.json outside the repository.

The prompt accepts at most six source excerpts of 2,200 characters each. This bounds source text; it does not guarantee a fixed token count, lower cost on every question or better real-model answers. Source-ID/quotation checks cannot verify semantic support of every claim. Broad samples are not corpus-wide theme frequency analysis.

## Demo User checks on November 10, 2026

All 47 backend tests passed with simulated provider replies. The new tests cover separate login and chat access, denied usage reports and file tools, and usage recording under Demo User in the Intern report. The changed frontend modules passed JSX parsing. The frontend suite and build were stopped while loading local dependencies. Check the Vercel preview before merging.

## Deployed base checks

PR #3 deployed private logins/storage as 994b6dd; all 28 intended files matched the tested source before merge. User-confirmed live checks passed for both accounts, usage/CSV, private histories and restart persistence. PR #4 deployed Qwen as 0391378; all 10 changed files matched the prepared package. Vercel succeeded, Render was reported live, and the user confirmed post-update sign-in, saved chats and Usage and costs. PR #4's automated statuses were deployment/preview checks; the 32 backend tests for that release ran locally.

The base release backend locked-dependency audit reported zero known vulnerabilities. This is not a complete security audit and the legacy website toolchain still needs maintenance. This follow-up adds no dependencies.

## Remaining live work

Publish and verify this research-search update on both Vercel and Render. Perform free search/scope/no-match/source-link checks after deployment. No new payment, hosting upgrade, real Together key or paid model call is authorized. Keep AI disconnected.

Later, with explicit funding approval, test Qwen's actual request compatibility, citation support, useful synthesis, short exact quotes, differences between scholars, abstention and token/cost reporting. No real Qwen answer has been evaluated. Do not describe the model or citation system as proven accurate.
