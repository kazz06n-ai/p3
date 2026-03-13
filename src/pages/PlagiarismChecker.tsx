import { useState } from 'react';
import { ShieldAlert, CheckCircle, AlertTriangle, FileText, Loader2, Search } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import Markdown from 'react-markdown';

interface AnalysisResult {
  aiProbability: number;
  plagiarismProbability: number;
  summary: string;
  detailedAnalysis: string;
}

export function PlagiarismChecker() {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `
You are an advanced plagiarism and AI-content detection system. Analyze the following text and provide a detailed report.
Return the result strictly as a JSON object with the following structure:
{
  "aiProbability": <number between 0 and 100 representing the likelihood of AI generation>,
  "plagiarismProbability": <number between 0 and 100 representing the likelihood of plagiarism from existing sources>,
  "summary": "<A short 1-2 sentence summary of your findings>",
  "detailedAnalysis": "<A detailed markdown-formatted analysis explaining why you gave these scores, pointing out specific patterns, lack of citation, or AI-like phrasing>"
}

Text to analyze:
"""
${text}
"""
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      if (response.text) {
        const parsedResult = JSON.parse(response.text) as AnalysisResult;
        setResult(parsedResult);
      } else {
        throw new Error('No response generated');
      }
    } catch (err) {
      console.error('Analysis failed:', err);
      setError('Failed to analyze the text. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score < 30) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20';
    if (score < 70) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';
    return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20 shadow-sm">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">Plagiarism & AI Checker</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">Verify the originality of assignments and documents.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col h-[600px] transition-colors duration-200">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50 flex items-center gap-2">
            <FileText className="w-5 h-5 text-zinc-500" />
            <h2 className="font-semibold text-zinc-700 dark:text-zinc-300">Document Text</h2>
          </div>
          <div className="flex-1 p-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the text you want to check here (minimum 50 words recommended)..."
              className="w-full h-full resize-none outline-none bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
          </div>
          <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50 flex justify-between items-center">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {text.trim().split(/\s+/).filter(w => w.length > 0).length} words
            </span>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAnalyze}
              disabled={isAnalyzing || text.trim().length < 10}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Check Originality
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col h-[600px] transition-colors duration-200">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-zinc-500" />
            <h2 className="font-semibold text-zinc-700 dark:text-zinc-300">Analysis Report</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-zinc-500 dark:text-zinc-400 space-y-4"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse"></div>
                    <Search className="w-12 h-12 animate-bounce text-indigo-500 relative z-10" />
                  </div>
                  <p className="font-medium animate-pulse">Scanning billions of sources...</p>
                </motion.div>
              ) : error ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-red-500 space-y-4"
                >
                  <AlertTriangle className="w-12 h-12" />
                  <p className="font-medium">{error}</p>
                </motion.div>
              ) : result ? (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className={clsx("p-4 rounded-2xl border flex flex-col items-center justify-center text-center space-y-2 transition-colors", getScoreColor(result.aiProbability))}>
                      <span className="text-sm font-bold uppercase tracking-wider opacity-80">AI Content</span>
                      <span className="text-4xl font-black">{result.aiProbability}%</span>
                    </div>
                    <div className={clsx("p-4 rounded-2xl border flex flex-col items-center justify-center text-center space-y-2 transition-colors", getScoreColor(result.plagiarismProbability))}>
                      <span className="text-sm font-bold uppercase tracking-wider opacity-80">Plagiarism</span>
                      <span className="text-4xl font-black">{result.plagiarismProbability}%</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Summary</h3>
                    <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                      {result.summary}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Detailed Analysis</h3>
                    <div className="prose prose-zinc dark:prose-invert max-w-none text-sm leading-relaxed">
                      <Markdown>{result.detailedAnalysis}</Markdown>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 space-y-4"
                >
                  <ShieldAlert className="w-16 h-16 opacity-20" />
                  <p className="font-medium text-center max-w-xs">Enter text and click "Check Originality" to see the analysis report.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
