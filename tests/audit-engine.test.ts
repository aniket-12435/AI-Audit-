import { runAudit } from '../lib/audit-engine';
import { UserToolInput } from '../types/audit';

describe('Audit Engine', () => {
  it('calculates correct downgrade savings for oversized team plans', () => {
    const inputs: UserToolInput[] = [
      { id: '1', toolId: 'cursor', planName: 'Business', seats: 2, spend: 80, useCase: 'coding' }
    ];
    const result = runAudit(inputs, 2);
    expect(result.totalMonthlySavings).toBe(40); // 2 seats * ($40 - $20)
    expect(result.recommendations[0].recommendedAction).toBe('Downgrade to Pro');
  });

  it('identifies cheaper alternative for writing use-cases', () => {
    const inputs: UserToolInput[] = [
      { id: '2', toolId: 'copilot', planName: 'Individual', seats: 1, spend: 10, useCase: 'writing' }
    ];
    const result = runAudit(inputs, 1);
    expect(result.totalMonthlySavings).toBe(10);
    expect(result.recommendations[0].recommendedAction).toBe('Switch to free alternatives');
  });

  it('flags retail pricing when credits are applicable', () => {
    const inputs: UserToolInput[] = [
      { id: '3', toolId: 'openai_api', planName: 'Pay-as-you-go', seats: 1, spend: 1500, useCase: 'mixed' }
    ];
    const result = runAudit(inputs, 10);
    expect(result.totalMonthlySavings).toBe(300); // 20% of 1500
    expect(result.recommendations[0].recommendedAction).toBe('Switch to Credex Credits');
  });

  it('returns optimal status when no savings are found', () => {
    const inputs: UserToolInput[] = [
      { id: '4', toolId: 'claude', planName: 'Pro', seats: 1, spend: 20, useCase: 'writing' }
    ];
    const result = runAudit(inputs, 1);
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.recommendations[0].recommendedAction).toBe('Keep current plan');
  });

  it('correctly aggregates total monthly and annual savings', () => {
    const inputs: UserToolInput[] = [
      { id: '5', toolId: 'chatgpt', planName: 'Team', seats: 1, spend: 30, useCase: 'mixed' },
      { id: '6', toolId: 'copilot', planName: 'Individual', seats: 1, spend: 10, useCase: 'writing' }
    ];
    const result = runAudit(inputs, 1);
    expect(result.totalMonthlySavings).toBe(20); // 10 from chatgpt (downgrade to Plus), 10 from copilot
    expect(result.totalAnnualSavings).toBe(240); // 20 * 12
  });
});
