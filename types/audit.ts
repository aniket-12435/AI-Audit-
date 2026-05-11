export type ToolPlan = {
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
