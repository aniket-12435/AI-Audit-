import { UserToolInput, AuditResult, AuditRecommendation } from '../types/audit';
import { AI_TOOLS } from '../data/pricing';

export function runAudit(inputs: UserToolInput[], teamSize: number): AuditResult {
  const recommendations: AuditRecommendation[] = [];
  let totalMonthlySavings = 0;

  for (const input of inputs) {
    let savings = 0;
    let reason = "You're on the optimal plan.";
    let action = "Keep current plan";
    
    // Find expected pricing
    const toolDef = AI_TOOLS.find(t => t.id === input.toolId);
    const planDef = toolDef?.plans.find(p => p.name === input.planName);
    const expectedSpend = planDef ? planDef.price * input.seats : input.spend;

    // Rule 0: General Overpayment / Unused Seats
    if (planDef && input.spend > expectedSpend + 10) { // $10 buffer for taxes
      savings = input.spend - expectedSpend;
      reason = `You are paying $${input.spend} but ${input.seats} seats of ${input.planName} should only cost $${expectedSpend}. You likely have inactive/unused seats.`;
      action = "Remove inactive seats";
    }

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
