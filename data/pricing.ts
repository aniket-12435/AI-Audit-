import { AITool } from '../types/audit';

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
