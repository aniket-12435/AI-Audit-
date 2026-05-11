# LLM Prompts

## Core Audit Summary Prompt

**Model used:** `gpt-4o` (or `claude-3-haiku` as an alternative)

**The Prompt:**
```text
You are an expert SaaS procurement analyst and AI strategist. Review the following JSON data representing a company's current AI tool spend and the optimizations identified by our audit engine.

Write a 100-word personalized executive summary addressed to the user. The summary must:
1. Acknowledge their current stack and primary use case.
2. Highlight the most significant area of overspend or inefficiency.
3. State the total potential monthly and annual savings.
4. End with a strong, single-sentence recommendation to capture these savings (specifically mentioning Credex if savings > $500/mo).

Tone: Professional, incisive, and encouraging. Do not be overly polite or use fluff.

CRITICAL RULES:
- DO NOT recalculate the savings. ONLY use the exact numbers provided in the JSON.
- DO NOT invent new tools or recommendations not present in the JSON.
- KEEP IT UNDER 100 WORDS.

Audit JSON:
{audit_data}
```

## Why I wrote it this way:
1. **Persona specification:** Setting the persona ("expert SaaS procurement analyst") immediately tunes the tone to be authoritative rather than generic assistant.
2. **Strict constraints:** LLMs notoriously hallucinate math. The `CRITICAL RULES` explicitly block the model from trying to be "smart" and altering the defensible numbers calculated by the TypeScript engine.
3. **Length limit:** Bounding the word count ensures the summary fits cleanly on the results page without breaking the visual hierarchy.

## What I tried that didn’t work:
Initially, I passed the raw form input to the LLM and asked it to *calculate* the savings and write the summary simultaneously. This was a disaster. The LLM would confidently state that $20 x 10 users = $2000, or suggest tools that didn't exist. I learned that the LLM must only be used for *formatting and synthesizing* the output of a deterministic math engine, never for the math itself.
