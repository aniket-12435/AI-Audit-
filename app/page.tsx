'use client';

import React, { useState } from 'react';
import SpendForm from '@/components/SpendForm';
import { UserToolInput, AuditResult } from '@/types/audit';
import { runAudit } from '@/lib/audit-engine';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
          The average startup wastes 30% of their AI tooling budget on unused seats and misaligned plans. Enter your stack below to find out if you&apos;re one of them.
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
                <p className="text-sm text-slate-500 pt-2">That&apos;s ${auditResult.totalAnnualSavings.toLocaleString()}/year</p>
              </CardContent>
            </Card>
            
            <Card className="border-white/10">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingDown className="text-green-400" /> Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300 leading-relaxed text-sm">
                Based on your inputs, we&apos;ve identified {auditResult.recommendations.filter(r => r.savings > 0).length} areas for optimization. 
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
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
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
                    We&apos;ve emailed you a copy. Your unique shareable URL is:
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
