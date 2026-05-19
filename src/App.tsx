/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Minus,
  Table as TableIcon,
  Grid3X3,
  BrainCircuit,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Zap,
  Shield,
  Search,
  MessageSquare
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

// AI Initialization
const ai = new GoogleGenAI({ apiKey: (import.meta as any).env.VITE_GEMINI_API_KEY as string });

type AnalysisType = 'pros_cons' | 'comparison' | 'swot';

interface AnalysisResult {
  pros: string[];
  cons: string[];
  comparison: { feature: string; optionA: string; optionB: string; }[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  summary: string;
}

export default function App() {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeType, setActiveType] = useState<AnalysisType>('pros_cons');
  const [error, setError] = useState<string | null>(null);

  const analyzeSituation = async () => {
    if (!input.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following situation/decision and provide a multi-faceted decision analysis in JSON format. 
        Situation: "${input}"
        
        The JSON should follow this schema:
        {
          "pros": ["list of advantages"],
          "cons": ["list of disadvantages"],
          "comparison": [
            { "feature": "key factor", "optionA": "pros/impact for option A", "optionB": "pros/impact for option B (the alternative or status quo)" }
          ],
          "swot": {
            "strengths": ["internal strengths"],
            "weaknesses": ["internal weaknesses"],
            "opportunities": ["external opportunities"],
            "threats": ["external threats"]
          },
          "summary": "a brief executive summary and recommendation"
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              pros: { type: Type.ARRAY, items: { type: Type.STRING } },
              cons: { type: Type.ARRAY, items: { type: Type.STRING } },
              comparison: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    feature: { type: Type.STRING },
                    optionA: { type: Type.STRING },
                    optionB: { type: Type.STRING }
                  },
                  required: ["feature", "optionA", "optionB"]
                }
              },
              swot: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  threats: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["strengths", "weaknesses", "opportunities", "threats"]
              },
              summary: { type: Type.STRING }
            },
            required: ["pros", "cons", "comparison", "swot", "summary"]
          }
        }
      });

      const text = (response && (response as any).text) ?? '';
      if (!text.trim()) throw new Error('Empty response from AI');
      const parsedResult = JSON.parse(text.trim());
      setResult(parsedResult);
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de l'analyse. Veuillez réessayer.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-[#FFFFFF] font-sans selection:bg-[#00FF41] selection:text-black overflow-x-hidden">
      {/* Header Section */}
      <header className="border-b border-[#333] px-4 sm:px-8 py-4 sm:py-6 mb-6 sm:mb-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-3">
          <div className="flex flex-wrap items-baseline gap-2 sm:gap-4">
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-none">
              ARBITRAGE
            </h1>
            <span className="text-[#00FF41] text-xs sm:text-lg font-mono tracking-normal opacity-80 flex items-center gap-1 sm:gap-2">
              <BrainCircuit className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden xs:inline">v1.0.4 AI_ENGINE</span>
              <span className="xs:hidden">v1.0.4</span>
            </span>
          </div>
          <div className="text-left sm:text-right hidden sm:block">
            <p className="text-[10px] font-mono uppercase opacity-50 tracking-widest">Decision Intelligence System</p>
            <p className="text-sm font-black flex items-center gap-2 text-[#00FF41] justify-start sm:justify-end">
              <span className="bg-[#00FF41] w-2 h-2 rounded-full animate-pulse"></span>
              PROMPT_READY
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Input Section */}
        {!result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-6 sm:pt-12"
          >
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#1A1A1A] p-6 sm:p-8 border-l-4 border-[#00FF41]">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#888] mb-3 block">Instruction_Manual</label>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black leading-tight tracking-tighter italic">
                  QUEL EST VOTRE <span className="text-[#00FF41]">DILEMME</span> ?
                </h2>
              </div>
              <p className="text-[#888] text-base sm:text-lg font-medium leading-relaxed max-w-md">
                Décrivez votre situation. Notre moteur d'analyse décomposera chaque probabilité pour optimiser votre arbitrage final.
              </p>
            </div>

            <div className="lg:col-span-7 relative flex flex-col">
              <div className="relative w-full">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ex: Acquisition de la Startup 'Nexus AI' vs. Développement Interne ?"
                  className="w-full min-h-[280px] sm:min-h-[300px] p-6 sm:p-8 bg-[#111] border border-[#333] text-xl sm:text-2xl font-bold placeholder:text-[#333] outline-none focus:border-[#00FF41] transition-all resize-none shadow-2xl"
                />
                <button
                  onClick={analyzeSituation}
                  disabled={isAnalyzing || !input.trim()}
                  className="mt-4 w-full sm:w-auto sm:absolute sm:bottom-8 sm:right-8 px-6 sm:px-12 py-4 sm:py-5 bg-white text-black font-black uppercase text-base sm:text-lg tracking-wider flex items-center justify-center gap-3 hover:bg-[#00FF41] transition-all disabled:opacity-30 disabled:cursor-not-allowed group shadow-[4px_4px_0_0_rgba(255,255,255,0.1)] sm:shadow-[8px_8px_0_0_rgba(255,255,255,0.1)] hover:shadow-[4px_4px_0_0_#00FF4133] sm:hover:shadow-[8px_8px_0_0_#00FF4133]"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                      PROCESSING...
                    </>
                  ) : (
                    <>
                      RUN ANALYTICS
                      <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results Section */}
        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Sidebar: Question & SWOT */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-[#1A1A1A] p-5 sm:p-6 border-l-4 border-[#00FF41]">
                <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#888]">Current Inquiry</label>
                  <button
                    onClick={() => { setInput(''); setResult(null); }}
                    className="text-[10px] font-mono text-[#00FF41] hover:underline"
                  >
                    RESET_SYSTEM
                  </button>
                </div>
                <h2 className="text-xl sm:text-2xl font-black leading-tight tracking-tight uppercase break-words">
                  {input}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                <div className="bg-[#222] p-5 flex flex-col justify-between border border-transparent hover:border-[#00FF41] transition-all">
                  <span className="text-[10px] font-black text-[#00FF41] tracking-widest mb-3">FORCES</span>
                  <div className="space-y-1">
                    {(result.swot?.strengths || []).slice(0, 3).map((s, i) => (
                      <p key={i} className="text-[11px] leading-tight font-mono opacity-80 tracking-tighter uppercase break-words">• {s}</p>
                    ))}
                  </div>
                </div>
                <div className="bg-[#222] p-5 flex flex-col justify-between border border-transparent hover:border-[#FF4141] transition-all">
                  <span className="text-[10px] font-black text-[#FF4141] tracking-widest mb-3">FAIBLESSES</span>
                  <div className="space-y-1">
                    {(result.swot?.weaknesses || []).slice(0, 3).map((w, i) => (
                      <p key={i} className="text-[11px] leading-tight font-mono opacity-80 tracking-tighter uppercase break-words">• {w}</p>
                    ))}
                  </div>
                </div>
                <div className="bg-[#222] p-5 flex flex-col justify-between border border-transparent hover:border-[#41A1FF] transition-all">
                  <span className="text-[10px] font-black text-[#41A1FF] tracking-widest mb-3">OPPORTUNITÉS</span>
                  <div className="space-y-1">
                    {(result.swot?.opportunities || []).slice(0, 3).map((o, i) => (
                      <p key={i} className="text-[11px] leading-tight font-mono opacity-80 tracking-tighter uppercase break-words">• {o}</p>
                    ))}
                  </div>
                </div>
                <div className="bg-[#222] p-5 flex flex-col justify-between border border-transparent hover:border-[#FFD741] transition-all">
                  <span className="text-[10px] font-black text-[#FFD741] tracking-widest mb-3">MENACES</span>
                  <div className="space-y-1">
                    {(result.swot?.threats || []).slice(0, 3).map((t, i) => (
                      <p key={i} className="text-[11px] leading-tight font-mono opacity-80 tracking-tighter uppercase break-words">• {t}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Result Display */}
            <div className="lg:col-span-8 flex flex-col">
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-6">
                <div className="hidden sm:block h-[1px] flex-1 bg-[#333]"></div>
                <div className="flex flex-wrap justify-center gap-1">
                  <button
                    onClick={() => setActiveType('pros_cons')}
                    className={`text-[9px] sm:text-[10px] font-mono px-3 sm:px-4 py-1 border transition-all whitespace-nowrap ${activeType === 'pros_cons' ? 'border-[#00FF41] text-[#00FF41] bg-[#00FF41]/10' : 'border-[#333] text-[#888]'}`}
                  >
                    LIST_PROS_CONS
                  </button>
                  <button
                    onClick={() => setActiveType('comparison')}
                    className={`text-[9px] sm:text-[10px] font-mono px-3 sm:px-4 py-1 border transition-all whitespace-nowrap ${activeType === 'comparison' ? 'border-[#00FF41] text-[#00FF41] bg-[#00FF41]/10' : 'border-[#333] text-[#888]'}`}
                  >
                    MATRIX_COMPARISON
                  </button>
                  <button
                    onClick={() => setActiveType('swot')}
                    className={`text-[9px] sm:text-[10px] font-mono px-3 sm:px-4 py-1 border transition-all whitespace-nowrap ${activeType === 'swot' ? 'border-[#00FF41] text-[#00FF41] bg-[#00FF41]/10' : 'border-[#333] text-[#888]'}`}
                  >
                    FULL_SWOT
                  </button>
                </div>
                <div className="hidden sm:block h-[1px] flex-1 bg-[#333]"></div>
              </div>

              <div className="bg-[#111] border border-[#333] flex-1 flex flex-col shadow-2xl overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeType}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1"
                  >
                    {activeType === 'pros_cons' && (
                      <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-[#333] h-full">
                        <div className="flex-1 p-6 sm:p-8 space-y-6">
                          <h3 className="text-lg sm:text-xl font-black uppercase text-[#00FF41] flex items-center gap-2">
                            <Plus className="w-5 h-5" /> AVANTAGES
                          </h3>
                          <ul className="space-y-4">
                            {(result.pros || []).map((p, i) => (
                              <li key={i} className="text-sm sm:text-base font-medium border-l border-[#333] pl-4 py-1 break-words">{p}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="flex-1 p-6 sm:p-8 space-y-6">
                          <h3 className="text-lg sm:text-xl font-black uppercase text-[#FF4141] flex items-center gap-2">
                            <Minus className="w-5 h-5" /> INCONVÉNIENTS
                          </h3>
                          <ul className="space-y-4">
                            {(result.cons || []).map((c, i) => (
                              <li key={i} className="text-sm sm:text-base font-medium border-l border-[#333] pl-4 py-1 break-words">{c}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {activeType === 'comparison' && (
                      <div className="flex flex-col h-full overflow-x-auto">
                        <div className="min-w-[640px]">
                          <div className="grid grid-cols-12 bg-[#1A1A1A] p-4 sm:p-6 border-b border-[#333] font-black text-[10px] sm:text-[12px] uppercase tracking-wider text-[#888]">
                            <div className="col-span-6">Facteur d'Arbitrage</div>
                            <div className="col-span-3 text-center">Option A</div>
                            <div className="col-span-3 text-center text-[#00FF41]">Option B</div>
                          </div>
                          <div className="divide-y divide-[#222]">
                            {(result.comparison || []).map((row, i) => (
                              <div key={i} className="grid grid-cols-12 p-4 sm:p-6 items-center hover:bg-[#1A1A1A] transition-colors">
                                <div className="col-span-6 font-bold tracking-tight text-sm sm:text-base break-words pr-2">{row.feature}</div>
                                <div className="col-span-3 text-center font-mono text-xs sm:text-sm opacity-70 break-words px-1">{row.optionA}</div>
                                <div className="col-span-3 text-center font-mono text-xs sm:text-sm text-[#00FF41] break-words px-1">{row.optionB}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeType === 'swot' && (
                      <div className="p-6 sm:p-8 overflow-x-auto">
                        <div className="min-w-[280px] grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                          <div className="space-y-4">
                            <h4 className="font-black text-[#00FF41] border-b border-[#333] pb-2 text-xs sm:text-sm uppercase">Forces_Interne</h4>
                            <ul className="space-y-2">
                              {(result.swot?.strengths || []).map((s, i) => (
                                <li key={i} className="text-sm opacity-80 break-words">• {s}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-4">
                            <h4 className="font-black text-[#FF4141] border-b border-[#333] pb-2 text-xs sm:text-sm uppercase">Faiblesses_Interne</h4>
                            <ul className="space-y-2">
                              {(result.swot?.weaknesses || []).map((w, i) => (
                                <li key={i} className="text-sm opacity-80 break-words">• {w}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-4">
                            <h4 className="font-black text-[#41A1FF] border-b border-[#333] pb-2 text-xs sm:text-sm uppercase">Opportunités_Externe</h4>
                            <ul className="space-y-2">
                              {(result.swot?.opportunities || []).map((o, i) => (
                                <li key={i} className="text-sm opacity-80 break-words">• {o}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-4">
                            <h4 className="font-black text-[#FFD741] border-b border-[#333] pb-2 text-xs sm:text-sm uppercase">Menaces_Externe</h4>
                            <ul className="space-y-2">
                              {(result.swot?.threats || []).map((t, i) => (
                                <li key={i} className="text-sm opacity-80 break-words">• {t}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Footer Action */}
                <div className="p-6 sm:p-10 flex flex-col sm:flex-row justify-between items-center gap-6 sm:gap-8 border-t border-[#333] bg-[#0A0A0A]">
                  <div className="max-w-xl text-center sm:text-left">
                    <p className="text-[10px] font-mono text-[#00FF41] uppercase tracking-[0.3em] mb-3">AI_EXECUTIVE_SUMMARY</p>
                    <p className="text-base sm:text-lg font-bold leading-snug tracking-tight italic break-words">"{result.summary}"</p>
                  </div>
                  <button
                    onClick={() => { setInput(''); setResult(null); }}
                    className="bg-white text-black px-8 sm:px-10 py-3 sm:py-4 font-black text-sm uppercase hover:bg-[#00FF41] transition-all shadow-[4px_4px_0_0_rgba(255,255,255,0.1)] sm:shadow-[8px_8px_0_0_rgba(255,255,255,0.1)] hover:shadow-none translate-y-0 active:translate-y-1 w-full sm:w-auto text-center"
                  >
                    Nouveau Protocole
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-8 p-4 sm:p-6 bg-[#1A0A0A] border border-[#FF4141] text-[#FF4141] font-mono text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-black uppercase tracking-widest mb-1">SYSTEM_ERROR</p>
              <p className="opacity-80 break-words">{error}</p>
            </div>
          </div>
        )}
      </main>

      {/* Static Footer */}
      <footer className="mt-12 sm:mt-20 border-t border-[#333] py-8 sm:py-12 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 md:gap-12 items-baseline">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#00FF41] animate-pulse"></div>
            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em]">Arbitrage_Protocol_OS</span>
          </div>
          <div className="flex flex-wrap gap-6 sm:gap-10">
            <div className="flex flex-col">
              <span className="text-[8px] sm:text-[9px] font-mono uppercase opacity-30 tracking-widest">Network_Status</span>
              <span className="text-[9px] sm:text-[10px] font-black tracking-widest">SECURE_CHANNEL</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] sm:text-[9px] font-mono uppercase opacity-30 tracking-widest">Analytics_Engine</span>
              <span className="text-[9px] sm:text-[10px] font-black tracking-widest text-[#00FF41]">GEMINI_3_FLASH</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] sm:text-[9px] font-mono uppercase opacity-30 tracking-widest">System_Time</span>
              <span className="text-[9px] sm:text-[10px] font-black tracking-widest uppercase">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
          <div className="md:ml-auto text-left md:text-right opacity-20 font-mono text-[8px] sm:text-[9px] max-w-xs leading-relaxed uppercase">
            Ce système est un assistant automatisé. Toutes les décisions finales incombent à l'opérateur humain via le protocole Arbitrage_00.
          </div>
        </div>
      </footer>
    </div>
  );
}