'use client';

import React, { useState } from 'react';
import { UserToolInput } from '@/types/audit';
import { AI_TOOLS } from '@/data/pricing';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { ArrowRight, Bot, Code2, Sparkles, Terminal, BrainCircuit, Server, Database, Waves, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SpendFormProps {
  onComplete: (inputs: UserToolInput[], teamSize: number) => void;
}

const TOOL_ICONS: Record<string, React.ReactNode> = {
  chatgpt: <Bot size={24} />,
  claude: <BrainCircuit size={24} />,
  gemini: <Sparkles size={24} />,
  copilot: <Terminal size={24} />,
  cursor: <Code2 size={24} />,
  windsurf: <Waves size={24} />,
  openai_api: <Server size={24} />,
  anthropic_api: <Database size={24} />
};

export default function SpendForm({ onComplete }: SpendFormProps) {
  const [teamSize, setTeamSize] = useState<number>(10);
  const [tools, setTools] = useState<UserToolInput[]>([]);

  const toggleTool = (toolId: string) => {
    const existing = tools.find(t => t.toolId === toolId);
    if (existing) {
      setTools(tools.filter(t => t.toolId !== toolId));
    } else {
      const defaultPlan = AI_TOOLS.find(t => t.id === toolId)?.plans[1] || AI_TOOLS.find(t => t.id === toolId)?.plans[0];
      setTools([...tools, {
        id: toolId,
        toolId: toolId,
        planName: defaultPlan?.name || '',
        spend: defaultPlan?.price || 20,
        seats: 1,
        useCase: toolId.includes('api') ? 'coding' : 'mixed'
      }]);
    }
  };

  const updateTool = (toolId: string, field: keyof UserToolInput, value: string | number) => {
    setTools(tools.map(t => t.toolId === toolId ? { ...t, [field]: value } : t));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tools.length === 0) {
      alert("Please select at least one tool to audit.");
      return;
    }
    onComplete(tools, teamSize);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      
      {/* Team Size Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-950/40 to-slate-900/40 border border-white/10 rounded-2xl p-6 sm:p-8 relative overflow-hidden group shadow-xl"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Company Size</h2>
            <p className="text-slate-400 text-sm max-w-sm">Enter your total headcount (engineers, designers, product) so we can benchmark expected vs. actual spend.</p>
          </div>
          <div className="flex-shrink-0">
            <div className="relative">
              <Input 
                type="number" 
                min="1" 
                value={teamSize} 
                onChange={(e) => setTeamSize(parseInt(e.target.value) || 1)} 
                className="w-32 h-14 text-2xl font-bold text-center bg-black/40 border-indigo-500/30 focus:border-indigo-400 pr-12" 
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">seats</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tools Section */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white mb-3">Select Your Stack</h2>
          <p className="text-slate-400">Click on the tools you currently pay for to configure them.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {AI_TOOLS.map((toolDef, index) => {
            const isActive = tools.some(t => t.toolId === toolDef.id);
            const activeTool = tools.find(t => t.toolId === toolDef.id);

            return (
              <motion.div 
                key={toolDef.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className={`overflow-hidden transition-all duration-300 border-2 cursor-pointer ${
                    isActive 
                      ? 'border-indigo-500 bg-indigo-950/20 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                      : 'border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                  onClick={() => !isActive && toggleTool(toolDef.id)}
                >
                  <div className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${isActive ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                        {TOOL_ICONS[toolDef.id] || <Sparkles size={24} />}
                      </div>
                      <div>
                        <h3 className={`font-bold text-lg ${isActive ? 'text-white' : 'text-slate-300'}`}>{toolDef.name}</h3>
                        <p className="text-xs text-slate-500">{toolDef.plans.length} plans available</p>
                      </div>
                    </div>
                    {isActive ? (
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleTool(toolDef.id); }}
                        className="text-indigo-400 hover:text-indigo-300 bg-indigo-500/20 p-2 rounded-full transition-colors"
                      >
                        <CheckCircle2 size={20} />
                      </button>
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-slate-600" />
                    )}
                  </div>

                  <AnimatePresence>
                    {isActive && activeTool && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-indigo-500/20 bg-black/20"
                        onClick={(e) => e.stopPropagation()} // Prevent card click from toggling
                      >
                        <div className="p-5 grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Plan</label>
                            <select 
                              className="flex h-10 w-full rounded-md border border-white/10 bg-black/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white appearance-none"
                              value={activeTool.planName}
                              onChange={(e) => updateTool(toolDef.id, 'planName', e.target.value)}
                            >
                              {toolDef.plans.map(p => (
                                <option key={p.name} value={p.name} className="bg-slate-900">{p.name}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Primary Use</label>
                            <select 
                              className="flex h-10 w-full rounded-md border border-white/10 bg-black/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white appearance-none"
                              value={activeTool.useCase}
                              onChange={(e) => updateTool(toolDef.id, 'useCase', e.target.value)}
                            >
                              <option value="coding" className="bg-slate-900">Coding</option>
                              <option value="writing" className="bg-slate-900">Writing</option>
                              <option value="data" className="bg-slate-900">Data Analysis</option>
                              <option value="research" className="bg-slate-900">Research</option>
                              <option value="mixed" className="bg-slate-900">Mixed</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Active Seats</label>
                            <Input 
                              type="number" 
                              min="1" 
                              value={activeTool.seats} 
                              onChange={(e) => updateTool(toolDef.id, 'seats', parseInt(e.target.value) || 1)} 
                              className="bg-black/50 border-white/10" 
                            />
                          </div>

                          <div>
                            <label className="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Spend/mo ($)</label>
                            <Input 
                              type="number" 
                              min="0" 
                              value={activeTool.spend} 
                              onChange={(e) => updateTool(toolDef.id, 'spend', parseFloat(e.target.value) || 0)} 
                              className="bg-black/50 border-white/10 font-bold text-indigo-300" 
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: tools.length > 0 ? 1 : 0.5 }}
        className="flex justify-center pt-8"
      >
        <Button 
          type="submit" 
          size="lg" 
          className="w-full max-w-md h-14 text-lg font-bold shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] transition-all rounded-xl gap-2 group"
          disabled={tools.length === 0}
        >
          Generate My Audit 
          <ArrowRight className="group-hover:translate-x-1 transition-transform" />
        </Button>
      </motion.div>
    </form>
  );
}
