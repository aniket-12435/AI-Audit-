# AI Spend Audit

A free web app that serves as the "Mint for AI tool spend," helping startups and engineering managers identify overspending on AI tools like Cursor, GitHub Copilot, and Claude. It provides instant, actionable audits to optimize plans, surface cheaper alternatives, and calculate total potential savings.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   Copy `.env.local.example` to `.env.local` and add your keys:
   - `OPENAI_API_KEY`: For generating personalized audit summaries
   - `NEXT_PUBLIC_SUPABASE_URL`: For storing lead captures and shareable results
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon key

3. Run locally:
   ```bash
   npm run dev
   ```

4. Deploy:
   Deploy seamlessly on Vercel by connecting your GitHub repository.

## Decisions (Trade-offs)

1. **Next.js App Router vs Pages Router**: Chose App Router for server components, streamlined API routes, and better SEO/Open Graph support out of the box, despite the slightly steeper learning curve compared to older React paradigms.
2. **Tailwind CSS + shadcn/ui primitives**: Selected for rapid, consistent, and highly customizable UI development. Trade-off is verbose class names in components, but the visual quality and development speed are worth it.
3. **Supabase vs Custom Postgres**: Used Supabase for rapid backend setup (Postgres + auto-generated APIs + Edge Functions) to meet the MVP timeline, avoiding the overhead of managing a direct database connection and schema migrations manually.
4. **OpenAI API vs Hardcoded Summary**: Used OpenAI to generate the personalized summary (as required) for a dynamic feel, but implemented a solid fallback if the API fails, ensuring the core functionality is never blocked by external API issues.
5. **Client-side vs Server-side Audit Engine**: Decided to run the primary audit logic on the client-side for an instant, responsive user experience without network latency, only using the server for the AI summary and lead capture/saving the final report.

## Links

- **Deployed URL**: [Insert Deployed URL Here]
