# Learn the AEI Chatbot with Claude or ChatGPT

Use this guide with TECHNICAL HANDOFF.md and the current source checkout. The portable kit includes selected public source code and lockfiles; it excludes passwords, private chat data, the article corpus, catalogs, dependencies and build output. It is a context snapshot, not a live service or a complete library. Frontend checks/builds can run after installing dependencies; full backend validation needs the omitted historical fixtures and library data from a complete checkout.

## Workflow

1. Check the branch/commit and actual deployments. PR #30 remains a prepared Admin update until verified live.
2. Attach the technical guide and relevant source files, or upload the portable ZIP if the assistant supports extraction. Otherwise extract it first and attach only the documents/files needed.
3. Paste the starter prompt below and fill in the experience level and first task.
4. Start with the product tour, a read-only code walkthrough, then a small practice change on a branch. Use invented reports and questions.
5. Ask for both the technical explanation and its plain-English meaning. Verify each change with the code, a diff and the relevant checks.

## Starter prompt

Act as a patient technical onboarding partner for the AEI Chatbot. Read TECHNICAL HANDOFF.md, AI ONBOARDING.md and the supplied source files before suggesting changes. Follow the actual current code when an old document conflicts with it. The original handoff is historical; PR #30 and its Admin configuration may still be pending, so establish the branch/commit and deployed version first.

Begin with a five-point explanation of the architecture, naming the relevant files. Then teach one small maintenance task at a time. For each step, give: its purpose in plain English, the exact file or screen, the technical action, the expected result and how to verify it. Ask a focused question only when a missing fact changes the next step.

Use invented test material. Keep real passwords, keys, database URLs and private user chats out of prompts, examples, issues and public commits. Preserve Demo User 1/2 IDs, passwords and histories, source checks and privacy settings. Do not silently change models, usage caps or hosting. A source snapshot does not grant account access or include the complete library.

Start with a read-only code walkthrough or a small practice edit on a separate branch. Inspect the diff and run the appropriate checks. Reading and mocked tests do not require funded inference. Paid requests, production data work, credentials and live release steps require a separate explicit request and the appropriate access. Do not claim an edit is live until the actual deployment is verified. State what is unknown or untested.

My experience level: [fill in]. My first task: [fill in].

## First-session milestones

- Explain frontend, backend, saved library, inference, web search and private storage.
- Locate the owning code for a fictional incorrect-source report.
- Run local tests/build and distinguish mocked from funded live checks.
- Make a small reviewable edit; describe release and rollback.
- Preserve Demo User IDs/history and verify the deployed revision.

The kit supplies no account access or publishing authority. Do not upload the private access sheet, .env files, database exports or real user conversations.
