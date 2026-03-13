import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mic, Square, Volume2, Loader2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { clsx } from 'clsx';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';

export function VoiceTutor() {
  const { token } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentTranscript += event.results[i][0].transcript;
          } else {
            currentTranscript += event.results[i][0].transcript;
          }
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onend = () => {
        if (isRecording) {
          setIsRecording(false);
          handleProcessQuestion(transcript);
        }
      };
    }

    if ('speechSynthesis' in window) {
      synthesisRef.current = window.speechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
    };
  }, [isRecording, transcript]);

  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      if (transcript.trim()) {
        handleProcessQuestion(transcript);
      }
    } else {
      setTranscript('');
      setResponse('');
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
        setIsPlaying(false);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsRecording(true);
        } catch (e) {
          console.error("Speech recognition error:", e);
        }
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  const speakResponse = (text: string) => {
    if (!synthesisRef.current) return;
    
    synthesisRef.current.cancel();
    
    // Strip markdown for speech
    const plainText = text.replace(/[*_#`]/g, '');
    
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    synthesisRef.current.speak(utterance);
  };

  const handleProcessQuestion = async (question: string) => {
    if (!question.trim()) return;
    
    setIsProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: question,
        config: {
          systemInstruction: "You are an AI academic tutor. Answer the student's question clearly and concisely, focusing on engineering concepts."
        }
      });
      
      const responseText = response.text || 'Sorry, I could not generate a response.';
      setResponse(responseText);
      speakResponse(responseText);
    } catch (error) {
      console.error(error);
      setResponse('Sorry, I encountered an error processing your question.');
    } finally {
      setIsProcessing(false);
    }
  };

  const stopSpeaking = () => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
      setIsPlaying(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">Voice AI Tutor</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">Ask any engineering question. Get instant, spoken answers.</p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-8 flex flex-col items-center transition-colors"
      >
        
        {/* Microphone Button */}
        <div className="relative mb-8">
          {isRecording && (
            <div className="absolute -inset-4 bg-red-100 dark:bg-red-500/20 rounded-full animate-ping opacity-75"></div>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleRecording}
            className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-colors shadow-lg ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isRecording ? <Square className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
          </motion.button>
        </div>

        <div className="text-center mb-8 h-8">
          {isRecording ? (
            <span className="text-red-500 dark:text-red-400 font-medium animate-pulse">Listening...</span>
          ) : isProcessing ? (
            <span className="text-indigo-600 dark:text-indigo-400 font-medium flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Processing...
            </span>
          ) : (
            <span className="text-zinc-500 dark:text-zinc-400 font-medium">Tap to speak</span>
          )}
        </div>

        {/* Transcript Area */}
        <div className="w-full space-y-6">
          <AnimatePresence>
            {transcript && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl p-6 border border-zinc-100 dark:border-zinc-800 transition-colors"
              >
                <h3 className="text-sm font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2">You asked:</h3>
                <p className="text-lg text-zinc-900 dark:text-zinc-100">{transcript}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {response && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl p-6 border border-indigo-100 dark:border-indigo-500/20 relative transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-sm font-bold text-indigo-400 dark:text-indigo-500 uppercase tracking-wider">Tutor response:</h3>
                  {isPlaying ? (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={stopSpeaking} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1 text-sm font-medium bg-indigo-100 dark:bg-indigo-500/20 px-3 py-1 rounded-full transition-colors">
                      <Square className="w-4 h-4" /> Stop
                    </motion.button>
                  ) : (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => speakResponse(response)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1 text-sm font-medium bg-indigo-100 dark:bg-indigo-500/20 px-3 py-1 rounded-full transition-colors">
                      <Volume2 className="w-4 h-4" /> Listen
                    </motion.button>
                  )}
                </div>
                <div className="prose prose-indigo dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-300">
                  <Markdown
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline && match ? (
                          <SyntaxHighlighter
                            style={vscDarkPlus as any}
                            language={match[1]}
                            PreTag="div"
                            className="rounded-xl my-4 text-sm !bg-zinc-900"
                            {...props}
                          >
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        ) : (
                          <code className={clsx("bg-zinc-200/50 dark:bg-zinc-700/50 px-1.5 py-0.5 rounded-md text-sm font-mono", className)} {...props}>
                            {children}
                          </code>
                        );
                      }
                    }}
                  >
                    {response}
                  </Markdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
