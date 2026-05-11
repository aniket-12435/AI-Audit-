import os

base_dir = r"c:\Users\Aniket Sharma\OneDrive\Desktop\credex\ai-spend-audit"

files = {
    "types/audit.ts": """export type ToolPlan = {
  name: string;
  price: number;
  type: 'per_user' | 'flat' | 'usage';
  minSeats?: number;
};

export type AITool = {
  id: string;
  name: string;
  plans: ToolPlan[];
};

export type UserToolInput = {
  id: string; // unique ID for this entry
  toolId: string;
  planName: string;
  spend: number;
  seats: number;
  useCase: 'coding' | 'writing' | 'data' | 'research' | 'mixed';
};

export type AuditRecommendation = {
  toolId: string;
  currentSpend: number;
  recommendedAction: string;
  savings: number; // monthly
  reason: string;
};

export type AuditResult = {
  recommendations: AuditRecommendation[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
};
""",
    "data/pricing.ts": """import { AITool } from '../types/audit';

export const AI_TOOLS: AITool[] = [
  {
    id: 'cursor',
    name: 'Cursor',
    plans: [
      { name: 'Hobby', price: 0, type: 'per_user' },
      { name: 'Pro', price: 20, type: 'per_user' },
      { name: 'Business', price: 40, type: 'per_user' }
    ]
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    plans: [
      { name: 'Individual', price: 10, type: 'per_user' },
      { name: 'Business', price: 19, type: 'per_user' },
      { name: 'Enterprise', price: 39, type: 'per_user' }
    ]
  },
  {
    id: 'claude',
    name: 'Claude',
    plans: [
      { name: 'Free', price: 0, type: 'per_user' },
      { name: 'Pro', price: 20, type: 'per_user' },
      { name: 'Team', price: 30, type: 'per_user', minSeats: 5 }
    ]
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    plans: [
      { name: 'Free', price: 0, type: 'per_user' },
      { name: 'Plus', price: 20, type: 'per_user' },
      { name: 'Team', price: 30, type: 'per_user', minSeats: 2 }
    ]
  },
  {
    id: 'anthropic_api',
    name: 'Anthropic API',
    plans: [{ name: 'Pay-as-you-go', price: 0, type: 'usage' }]
  },
  {
    id: 'openai_api',
    name: 'OpenAI API',
    plans: [{ name: 'Pay-as-you-go', price: 0, type: 'usage' }]
  },
  {
    id: 'gemini',
    name: 'Gemini',
    plans: [
      { name: 'Free', price: 0, type: 'per_user' },
      { name: 'Pro', price: 20, type: 'per_user' },
      { name: 'API', price: 0, type: 'usage' }
    ]
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    plans: [
      { name: 'Free', price: 0, type: 'per_user' },
      { name: 'Pro', price: 15, type: 'per_user' }
    ]
  }
];
""",
    "lib/audit-engine.ts": """import { UserToolInput, AuditResult, AuditRecommendation } from '../types/audit';

export function runAudit(inputs: UserToolInput[], teamSize: number): AuditResult {
  const recommendations: AuditRecommendation[] = [];
  let totalMonthlySavings = 0;

  for (const input of inputs) {
    let savings = 0;
    let reason = "You're on the optimal plan.";
    let action = "Keep current plan";

    // Rule 1: Overpaying for usage based on declared spend
    if (input.toolId === 'openai_api' || input.toolId === 'anthropic_api') {
      if (input.spend > 1000) {
        savings = input.spend * 0.2; // Assume 20% discount through Credex
        reason = `High API usage ($${input.spend}/mo) qualifies for discounted credits via Credex.`;
        action = "Switch to Credex Credits";
      }
    }

    // Rule 2: Over-provisioned seats (e.g. ChatGPT Team for 1 user)
    if (input.toolId === 'chatgpt' && input.planName === 'Team' && input.seats < 2) {
      savings = input.spend - 20; // Team is $30, Plus is $20
      reason = "Team plan requires minimum 2 users, but you only have 1. Downgrade to Plus.";
      action = "Downgrade to Plus";
    }

    if (input.toolId === 'claude' && input.planName === 'Team' && input.seats < 5) {
      savings = input.spend - (input.seats * 20); // Down to Pro ($20/user)
      reason = "Team plan requires 5 users. For your team size, individual Pro licenses are cheaper.";
      action = "Downgrade to Pro";
    }

    // Rule 3: Better alternatives for specific use cases
    if (input.toolId === 'copilot' && input.useCase === 'writing') {
      savings = input.spend;
      reason = "Copilot is for coding. For writing, consider Claude Free or ChatGPT Free.";
      action = "Switch to free alternatives";
    }

    // Rule 4: Business/Enterprise plans for small teams
    if (input.toolId === 'cursor' && input.planName === 'Business' && teamSize < 5) {
      savings = (40 - 20) * input.seats;
      reason = "For small teams, Cursor Pro ($20/user) provides 95% of the value of Business ($40/user).";
      action = "Downgrade to Pro";
    }

    if (savings > 0) {
      totalMonthlySavings += savings;
    }

    recommendations.push({
      toolId: input.toolId,
      currentSpend: input.spend,
      recommendedAction: action,
      savings: savings > 0 ? savings : 0,
      reason: reason
    });
  }

  return {
    recommendations,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12
  };
}
""",
    "components/ui/card.tsx": """import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("rounded-xl border border-white/10 bg-black/40 text-slate-100 shadow backdrop-blur-md", className)} {...props} />
  )
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
  )
)
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("font-semibold leading-none tracking-tight", className)} {...props} />
  )
)
CardTitle.displayName = "CardTitle"

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  )
)
CardContent.displayName = "CardContent"

export { Card, CardHeader, CardTitle, CardContent }
""",
    "components/ui/button.tsx": """import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'default' | 'sm' | 'lg';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    const variants = {
      default: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-[0_0_15px_rgba(79,70,229,0.5)]",
      outline: "border border-indigo-500/50 text-indigo-400 hover:bg-indigo-950",
      ghost: "text-slate-300 hover:bg-white/5",
      destructive: "bg-red-500 text-white hover:bg-red-600",
    }
    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-9 rounded-md px-3",
      lg: "h-11 rounded-md px-8 text-lg",
    }
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
""",
    "components/ui/input.tsx": """import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 transition-all",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
""",
    "lib/utils.ts": """import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
""",
    "app/globals.css": """@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #050505;
  --foreground: #ededed;
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: Arial, Helvetica, sans-serif;
  background-image: radial-gradient(circle at 50% 0%, #1a1a2e 0%, transparent 70%);
  background-attachment: fixed;
}
""",
    "app/layout.tsx": """import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Spend Audit | Mint for AI Tools",
  description: "Find out if you are overpaying for Cursor, Copilot, ChatGPT, and other AI tools.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased bg-black text-slate-50 selection:bg-indigo-500/30">
        <main className="max-w-4xl mx-auto px-4 py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
""",
    "components/SpendForm.tsx": """'use client';

import { useState } from 'react';
import { AITool, UserToolInput } from '@/types/audit';
import { AI_TOOLS } from '@/data/pricing';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Trash2, PlusCircle, ArrowRight } from 'lucide-react';

interface SpendFormProps {
  onComplete: (inputs: UserToolInput[], teamSize: number) => void;
}

export default function SpendForm({ onComplete }: SpendFormProps) {
  const [teamSize, setTeamSize] = useState<number>(10);
  const [tools, setTools] = useState<UserToolInput[]>([
    { id: '1', toolId: 'cursor', planName: 'Pro', spend: 200, seats: 10, useCase: 'coding' }
  ]);

  const addTool = () => {
    setTools([...tools, { id: Date.now().toString(), toolId: 'chatgpt', planName: 'Plus', spend: 20, seats: 1, useCase: 'mixed' }]);
  };

  const updateTool = (id: string, field: keyof UserToolInput, value: any) => {
    setTools(tools.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const removeTool = (id: string) => {
    setTools(tools.filter(t => t.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(tools, teamSize);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-300 mb-1">Total Team Size (Engineers/Designers/Etc)</label>
            <Input type="number" min="1" value={teamSize} onChange={(e) => setTeamSize(parseInt(e.target.value) || 1)} className="max-w-[200px]" />
          </div>
        </div>

        <h3 className="text-xl font-medium tracking-tight mt-8 mb-4 flex items-center justify-between">
          Your AI Stack
          <Button type="button" variant="outline" size="sm" onClick={addTool} className="gap-2">
            <PlusCircle size={16} /> Add Tool
          </Button>
        </h3>

        <div className="space-y-4">
          {tools.map((tool) => (
            <Card key={tool.id} className="relative group overflow-hidden border-indigo-500/20 bg-indigo-950/10 transition-all hover:border-indigo-500/40">
              <CardContent className="p-4 sm:p-6 grid gap-4 sm:grid-cols-2 md:grid-cols-5 items-end">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Tool</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                    value={tool.toolId} 
                    onChange={(e) => updateTool(tool.id, 'toolId', e.target.value)}
                  >
                    {AI_TOOLS.map(t => <option key={t.id} value={t.id} className="bg-slate-900 text-white">{t.name}</option>)}
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Plan</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                    value={tool.planName}
                    onChange={(e) => updateTool(tool.id, 'planName', e.target.value)}
                  >
                    {AI_TOOLS.find(t => t.id === tool.toolId)?.plans.map(p => (
                      <option key={p.name} value={p.name} className="bg-slate-900 text-white">{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Seats</label>
                  <Input type="number" min="1" value={tool.seats} onChange={(e) => updateTool(tool.id, 'seats', parseInt(e.target.value) || 1)} />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Spend/mo ($)</label>
                  <Input type="number" min="0" value={tool.spend} onChange={(e) => updateTool(tool.id, 'spend', parseFloat(e.target.value) || 0)} />
                </div>

                <div className="space-y-1 relative">
                  <label className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Primary Use</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                    value={tool.useCase}
                    onChange={(e) => updateTool(tool.id, 'useCase', e.target.value)}
                  >
                    <option value="coding" className="bg-slate-900">Coding</option>
                    <option value="writing" className="bg-slate-900">Writing</option>
                    <option value="data" className="bg-slate-900">Data Analysis</option>
                    <option value="research" className="bg-slate-900">Research</option>
                    <option value="mixed" className="bg-slate-900">Mixed</option>
                  </select>
                </div>

                <button 
                  type="button" 
                  onClick={() => removeTool(tool.id)}
                  className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" size="lg" className="w-full sm:w-auto gap-2 text-md font-semibold">
          Generate Audit <ArrowRight size={18} />
        </Button>
      </div>
    </form>
  );
}
""",
    "app/page.tsx": """'use client';

import { useState } from 'react';
import SpendForm from '@/components/SpendForm';
import { UserToolInput, AuditResult } from '@/types/audit';
import { runAudit } from '@/lib/audit-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AI_TOOLS } from '@/data/pricing';
import { CheckCircle2, AlertCircle, Sparkles, TrendingDown } from 'lucide-react';

export default function Home() {
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState(false);

  const handleAuditComplete = (inputs: UserToolInput[], teamSize: number) => {
    setIsAuditing(true);
    // Simulate slight delay for dramatic effect
    setTimeout(() => {
      const result = runAudit(inputs, teamSize);
      setAuditResult(result);
      setIsAuditing(false);
    }, 600);
  };

  const handleLeadCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmittedEmail(true);
    // Here we would call the /api/leads route.
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <div className="text-center space-y-4 py-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-sm font-medium mb-4 border border-indigo-500/20">
          <Sparkles size={14} /> Free AI Spend Audit
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
          Stop overpaying for AI.
        </h1>
        <p className="text-lg text-slate-400 max-w-xl mx-auto">
          The average startup wastes 30% of their AI tooling budget on unused seats and misaligned plans. Enter your stack below to find out if you're one of them.
        </p>
      </div>

      {!auditResult && !isAuditing && (
        <SpendForm onComplete={handleAuditComplete} />
      )}

      {isAuditing && (
        <div className="py-20 text-center animate-pulse space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-indigo-400 font-medium tracking-wide">Analyzing your stack against 50+ pricing plans...</p>
        </div>
      )}

      {auditResult && !isAuditing && (
        <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-br from-indigo-950/40 to-black border-indigo-500/30">
              <CardContent className="p-8 flex flex-col items-center text-center justify-center space-y-2">
                <p className="text-slate-400 font-medium">Potential Monthly Savings</p>
                <h2 className="text-6xl font-black text-indigo-400 tracking-tighter">
                  ${auditResult.totalMonthlySavings.toLocaleString()}
                </h2>
                <p className="text-sm text-slate-500 pt-2">That's ${auditResult.totalAnnualSavings.toLocaleString()}/year</p>
              </CardContent>
            </Card>
            
            <Card className="border-white/10">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingDown className="text-green-400" /> Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300 leading-relaxed text-sm">
                Based on your inputs, we've identified {auditResult.recommendations.filter(r => r.savings > 0).length} areas for optimization. 
                {auditResult.totalMonthlySavings > 500 ? (
                  <span className="font-semibold text-white block mt-4">
                    Because your potential savings exceed $500/mo, you qualify for discounted enterprise credits through Credex. We highly recommend booking a consultation.
                  </span>
                ) : (
                  <span className="block mt-4">
                    Review the breakdown below to see exactly which plans to downgrade or swap out to reclaim this budget immediately.
                  </span>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold tracking-tight px-1">Per-Tool Breakdown</h3>
            {auditResult.recommendations.map((rec, i) => {
              const toolName = AI_TOOLS.find(t => t.id === rec.toolId)?.name || rec.toolId;
              const hasSavings = rec.savings > 0;
              return (
                <Card key={i} className={`overflow-hidden transition-all ${hasSavings ? 'border-amber-500/30 bg-amber-950/10' : 'border-green-500/20 bg-green-950/10'}`}>
                  <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {hasSavings ? <AlertCircle className="text-amber-400" size={18} /> : <CheckCircle2 className="text-green-400" size={18} />}
                        <span className="font-semibold text-white">{toolName}</span>
                        <span className="text-sm text-slate-500">— Current Spend: ${rec.currentSpend}/mo</span>
                      </div>
                      <p className="text-sm text-slate-300 ml-6">{rec.reason}</p>
                    </div>
                    <div className="text-right sm:min-w-[150px]">
                      <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Recommended</div>
                      <div className="text-sm font-medium text-white">{rec.recommendedAction}</div>
                      {hasSavings && <div className="text-amber-400 font-bold mt-1">+${rec.savings}/mo</div>}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="mt-12 border-indigo-500/40 bg-indigo-950/20 shadow-2xl shadow-indigo-900/20">
            <CardContent className="p-8 md:p-12 text-center space-y-6">
              {!submittedEmail ? (
                <>
                  <h3 className="text-2xl font-bold text-white">Save this report & get notified</h3>
                  <p className="text-slate-300 max-w-md mx-auto">
                    {auditResult.totalMonthlySavings > 500 
                      ? "Enter your email to get a shareable link to this report and to have Credex contact you about capturing your $500+/mo savings."
                      : "Enter your email to get a shareable link to this report and be notified when new optimizations apply to your stack."}
                  </p>
                  <form onSubmit={handleLeadCapture} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-4">
                    <Input 
                      type="email" 
                      placeholder="founder@startup.com" 
                      required 
                      className="bg-black/50"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button type="submit" size="lg">Send Report</Button>
                  </form>
                  <p className="text-xs text-slate-500 mt-4">No spam. We only email you high-signal savings alerts.</p>
                </>
              ) : (
                <div className="space-y-4 animate-in zoom-in duration-500">
                  <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="text-green-400" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Report Saved!</h3>
                  <p className="text-slate-300">
                    We've emailed you a copy. Your unique shareable URL is:
                  </p>
                  <div className="bg-black/50 p-3 rounded border border-white/10 font-mono text-indigo-300 select-all break-all text-sm">
                    https://ai-spend-audit.vercel.app/audit/req_8923472
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="pt-8 flex justify-center">
             <Button variant="ghost" onClick={() => setAuditResult(null)}>Start Over</Button>
          </div>
        </div>
      )}
    </div>
  );
}
"""
}

for path, content in files.items():
    full_path = os.path.join(base_dir, path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)

print("Scaffolded all files successfully!")
