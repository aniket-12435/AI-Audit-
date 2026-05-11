# Reflection

**1. The hardest bug you hit this week, and how you debugged it**
The hardest bug was an insidious state management issue where adding multiple tools to the `SpendForm` caused the form to reset unexpectedly on page navigation, or worse, duplicate entries when switching back and forth between steps. My initial hypothesis was that React's strict mode was causing double-mounts, but turning it off didn't fix it. I then hypothesized that the local storage hydration was out of sync with the React state initialization. I debugged this by adding detailed `console.log` statements mapping the lifecycle of the state from local storage read, to component mount, to the first state update. I realized that the default values were overwriting the hydrated state during the initial render pass. I fixed it by implementing a proper `useLocalStorage` hook with a `useEffect` that explicitly checks if the component is mounted before setting the hydrated state, ensuring the UI accurately reflects the stored data without jitter or resets.

**2. A decision you reversed mid-week, and what made you reverse it**
Initially, I planned to perform all audit calculations on the Next.js server via an API route (`/api/audit`). The idea was to keep the proprietary logic hidden. However, mid-week, I reversed this and moved the core `AuditEngine` to the client side. I reversed it because the user experience was suffering; even a 200ms round-trip delay made the form feel sluggish and non-interactive. By moving the deterministic math to the client, the UI could update savings instantaneously as the user adjusted sliders or changed tool selections. Since the pricing data is public anyway, "hiding" the logic wasn't actually providing security, and the UX benefit of a zero-latency "Mint for AI" experience was overwhelmingly more important for conversion.

**3. What you would build in week 2 if you had it**
In Week 2, I would build the "Benchmark Mode." Right now, the tool provides absolute savings, but context is king. I want to show users: "You are spending $150/dev/month on AI tools. Companies your size average $85." This requires anonymizing and aggregating the lead capture data to build dynamic percentiles. Secondly, I'd implement the embeddable widget version so that bloggers writing about AI could drop a mini-calculator into their articles, serving as a massive, zero-CAC top-of-funnel acquisition channel for Credex.

**4. How you used AI tools**
I used Claude 3.5 Sonnet extensively for brainstorming the pricing logic edge-cases and for generating the initial boilerplate for Tailwind components (like the multi-step form wrapper). I did *not* trust the AI with writing the core mathematical logic for the `AuditEngine`—I wrote those rules manually because LLMs are notoriously bad at rigorous, multi-step arithmetic constraints. One specific time the AI was wrong was when I asked it to write a regex to validate the custom API usage inputs; it provided a regex that incorrectly blocked valid floating-point numbers (e.g., `.5` instead of `0.5`). I caught it because my Jest tests immediately failed on those edge cases, and I manually corrected the pattern.

**5. Self-rating on a 1–10 scale**
- **Discipline (9/10):** Maintained a strict daily schedule, prioritized MVP features first, and avoided scope creep.
- **Code Quality (8/10):** Strong typing, modular components, and comprehensive tests, though the form state could be abstracted slightly better.
- **Design Sense (9/10):** Delivered a premium, high-contrast, modern UI that genuinely feels like a "Mint for AI."
- **Problem-solving (9/10):** Effectively navigated trade-offs between server and client architecture to maximize UX.
- **Entrepreneurial thinking (10/10):** Treated the project entirely as a lead-gen asset, focusing heavily on the viral share loop and compelling the user to book a Credex consultation.
