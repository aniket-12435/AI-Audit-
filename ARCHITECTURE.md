# Architecture

## System Diagram

```mermaid
graph TD
    Client[User Browser]
    NextJS[Next.js App Server]
    AuditEngine[Client-side Audit Engine]
    Supabase[(Supabase Postgres)]
    OpenAI[OpenAI API]

    Client -- "1. Enters AI spend data" --> AuditEngine
    AuditEngine -- "2. Calculates savings" --> Client
    Client -- "3. Requests AI summary" --> NextJS
    NextJS -- "4. Sends audit data" --> OpenAI
    OpenAI -- "5. Returns personalized text" --> NextJS
    NextJS -- "6. Sends summary" --> Client
    Client -- "7. Submits email for report" --> NextJS
    NextJS -- "8. Stores lead & report" --> Supabase
    Supabase -- "9. Returns shareable ID" --> NextJS
    NextJS -- "10. Returns unique URL" --> Client
```

## Data Flow

1. **Input**: User fills out the multi-step form detailing their current AI stack (tool, plan, seats, usage).
2. **Evaluation**: The client-side `AuditEngine` takes the user input and compares it against `pricing-logic.ts` to identify misaligned plans, unused seats, or cheaper alternatives.
3. **Summary Generation**: Once the audit is computed, the client sends a POST request to `/api/summary` with the audit results. The server formats a prompt and calls the OpenAI API to generate a ~100-word personalized summary.
4. **Lead Capture**: If the user opts to save the report, they enter their email. The client sends a POST request to `/api/leads`.
5. **Storage**: The Next.js API route validates the input and stores the lead details and the associated audit report JSON into a Supabase PostgreSQL database.
6. **Sharing**: A unique ID is generated for the stored report, allowing the user to share the results via `/audit/[id]`, which dynamically fetches the anonymized report from Supabase.

## Tech Stack Choice

- **Next.js (React)**: Chosen for its seamless blending of client-side interactivity (for the instant audit) and server-side API routes (for secure OpenAI calls and Supabase interactions).
- **TypeScript**: Enforces strict typing for the audit engine logic and pricing data, significantly reducing runtime errors.
- **Tailwind CSS**: Allows for rapid, beautiful, and responsive UI development without switching contexts.
- **Supabase**: Provides a fully managed PostgreSQL database with instant APIs, perfect for quickly storing and retrieving lead data and shareable reports.
- **OpenAI API**: Reliable, fast, and highly capable LLM for generating the personalized text summaries.

## Scaling to 10k audits/day

If this tool needed to handle 10,000 audits per day:
1. **Caching**: I would implement aggressive edge caching (e.g., Vercel Edge Cache or Cloudflare) for the public shareable URLs (`/audit/[id]`), since they are immutable once created.
2. **Rate Limiting**: The current basic rate limiting would need to be upgraded to a robust Redis-based sliding window rate limiter (e.g., Upstash) on the API routes to prevent abuse, especially on the expensive `/api/summary` endpoint.
3. **Asynchronous Processing**: Instead of waiting for the OpenAI API response synchronously, we could process the AI summary asynchronously and stream it to the client, or use webhooks for heavier tasks, ensuring the UI remains snappy.
4. **Database Connection Pooling**: Ensure Supabase connection pooling (PgBouncer) is enabled and properly configured to handle the concurrent write requests for lead capture.
