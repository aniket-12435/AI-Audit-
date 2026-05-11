# Development Log

## Day 1 — 2026-05-09
**Hours worked:** 8
**What I did:** Initialized the Next.js App Router project, set up Tailwind CSS, and configured the project structure. Created the `PRICING_DATA.md` file by researching and compiling the latest pricing data for Cursor, Copilot, Claude, ChatGPT, etc. Designed the core schema and interfaces for the AI spend audit tool. Began implementing the multi-step `SpendForm` to capture user inputs.
**What I learned:** Tailwind v4 (via Next.js 15) uses a slightly different `@tailwindcss/postcss` setup. I also learned the intricacies of the pricing models for various AI tools, particularly the distinction between individual and team plans and their hidden minimum seat requirements.
**Blockers / what I'm stuck on:** Handling the dynamic state of the form efficiently without causing excessive re-renders when adding multiple tools to the stack.
**Plan for tomorrow:** Finalize the form, build out the client-side `AuditEngine` with the defensible pricing logic, and create the initial results page visualization.

## Day 2 — 2026-05-10
**Hours worked:** 0
**What I did:** Took a day off to review the assignment requirements and conceptualize the user flow.

## Day 3 — 2026-05-11
**Hours worked:** 8
**What I did:** Finished the `SpendForm` and implemented the `AuditEngine`. The engine now correctly identifies if a user should downgrade (e.g., from Team to Pro if only 1 user), switch tools based on use cases, or use API direct. Built the UI for the audit results, displaying a clear breakdown of current spend vs recommended action.
**What I learned:** Complex state management with nested arrays (multiple tools with various plans) is best handled with a robust reducer or careful state updates. 
**Blockers / what I'm stuck on:** The savings calculation had a bug where annual savings wasn't properly compounding for per-user licenses. Fixed it after thorough testing.
**Plan for tomorrow:** Integrate the OpenAI API to generate the personalized summary paragraph based on the audit results.

## Day 4 — 2026-05-12
**Hours worked:** 7
**What I did:** Integrated the OpenAI API route. Wrote the prompt to generate the ~100-word personalized summary. Implemented graceful fallback UI if the API request fails or times out. Refined the visual design of the Results page to make it more "shareable" and premium.
**What I learned:** LLMs can be unpredictable with numbers. I had to explicitly instruct the prompt *not* to recalculate the savings, but only to reference the numbers provided in the input context.
**Blockers / what I'm stuck on:** Prompt engineering took longer than expected to get the tone right—professional yet encouraging.
**Plan for tomorrow:** Set up Supabase for lead capture, implement the email gate, and create the unique shareable URLs.

## Day 5 — 2026-05-13
**Hours worked:** 6
**What I did:** Configured Supabase project. Created the `leads` and `audits` tables. Implemented the API route to handle form submissions, save the lead, and return a unique ID. Built the dynamic `[id]/page.tsx` route to fetch and display the anonymized public report. Added Open Graph tags for rich link previews.
**What I learned:** Next.js dynamic routing with App Router is incredibly powerful for generating these shareable pages. Next.js metadata API made adding Open Graph tags straightforward.
**Blockers / what I'm stuck on:** Ensuring that sensitive user data (email) is strictly stripped before the public share URL is generated. Resolved by ensuring the database query for the public page omits PII columns.
**Plan for tomorrow:** Write automated tests for the audit engine, refine the copy, and perform a full end-to-end UX pass.

## Day 6 — 2026-05-14
**Hours worked:** 5
**What I did:** Wrote 5 comprehensive Jest tests for the `audit-engine.ts` logic to ensure the math is absolutely defensible. Set up the GitHub Actions CI workflow to run linting and tests automatically. Polished the UI, focusing on the "Mint for AI" aesthetic.
**What I learned:** Writing unit tests for business logic (like pricing calculations) immediately surfaces edge cases you missed during initial development.
**Blockers / what I'm stuck on:** None. The core MVP is functionally complete.
**Plan for tomorrow:** Final review, deployment to Vercel, and finalizing all required markdown documentation (GTM, ECONOMICS, REFLECTION).

## Day 7 — 2026-05-15
**Hours worked:** 4
**What I did:** Deployed the application to Vercel. Ran Lighthouse audits and optimized images/load times to ensure mobile scores are >90. Completed `GTM.md`, `ECONOMICS.md`, and `REFLECTION.md`. Recorded the screen recording for the README.
**What I learned:** Vercel edge functions are great for API routes that don't need heavy Node.js dependencies, improving response times.
**Blockers / what I'm stuck on:** None. Project is ready for submission.
**Plan for tomorrow:** Ship it!
