import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Upload, FileText, Search, Plus, X } from 'lucide-react';
import Markdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { clsx } from 'clsx';
import { GoogleGenAI, Type } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';

export function NotesVault() {
  const { token } = useAuth();
  const [notes, setNotes] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedNote, setSelectedNote] = useState<any | null>(null);

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);

  useEffect(() => {
    fetchNotes();
    fetchSubjects();
  }, [token]);

  const fetchNotes = async () => {
    const res = await fetch('/api/notes', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setNotes(data);
  };

  const fetchSubjects = async () => {
    const res = await fetch('/api/subjects', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setSubjects(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !subjectId) return;

    setUploading(true);
    try {
      // 1. Get AI Summary
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        try {
          const base64Data = (reader.result as string).split(',')[1];
          let mimeType = 'application/pdf';
          if (file.type.startsWith('image/')) mimeType = file.type;
          else if (file.type.startsWith('audio/')) mimeType = file.type;

          const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: {
              parts: [
                {
                  inlineData: {
                    data: base64Data,
                    mimeType: mimeType
                  }
                },
                {
                  text: `Analyze this academic material (lecture notes, board photo, or audio recording).
                  Extract and return a JSON object with the following structure:
                  {
                    "summary": "A concise summary of the main topics covered.",
                    "key_formulas": "A list of key formulas, equations, or definitions.",
                    "exam_topics": "Key topics that are highly likely to appear in exams.",
                    "predicted_questions": "3-5 predicted exam questions based on this material."
                  }`
                }
              ]
            },
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  summary: { type: Type.STRING },
                  key_formulas: { type: Type.STRING },
                  exam_topics: { type: Type.STRING },
                  predicted_questions: { type: Type.STRING }
                },
                required: ['summary', 'key_formulas', 'exam_topics', 'predicted_questions']
              }
            }
          });

          const aiData = JSON.parse(response.text || '{}');
          setAiResult(aiData);

          // 2. Save Note
          const noteFormData = new FormData();
          noteFormData.append('file', file);
          noteFormData.append('title', title);
          noteFormData.append('subject_id', subjectId);
          noteFormData.append('summary', aiData.summary || '');
          noteFormData.append('key_formulas', aiData.key_formulas || '');
          noteFormData.append('exam_topics', aiData.exam_topics || '');
          noteFormData.append('predicted_questions', aiData.predicted_questions || '');

          await fetch('/api/notes', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: noteFormData
          });

          fetchNotes();
          setIsUploading(false);
          setFile(null);
          setTitle('');
          setSubjectId('');
          setAiResult(null);
        } catch (error) {
          console.error('AI Error:', error);
        } finally {
          setUploading(false);
        }
      };
    } catch (error) {
      console.error(error);
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Batch Vault</motion.h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsUploading(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Upload Note
        </motion.button>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes.map((note, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            key={note.id} 
            className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-colors"
            onClick={() => setSelectedNote(note)}
          >
            <div className="flex justify-between items-start mb-4">
              <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-lg">
                {note.subject_code}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {new Date(note.created_at).toLocaleDateString()}
              </span>
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2 line-clamp-2">{note.title}</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 mb-4">{note.summary}</p>
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                {note.uploader_name.charAt(0)}
              </div>
              {note.uploader_name}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {isUploading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-md border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Upload Note</h2>
                <button onClick={() => setIsUploading(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Subject</label>
                  <select
                    required
                    value={subjectId}
                    onChange={e => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="">Select a subject</option>
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.code} - {sub.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">File (Photo, PDF, Audio)</label>
                  <input
                    type="file"
                    required
                    onChange={handleFileChange}
                    className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={uploading}
                  className="w-full py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {uploading ? 'Processing with AI...' : 'Upload & Summarize'}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Note Detail Modal */}
      <AnimatePresence>
        {selectedNote && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-lg mb-2 inline-block">
                    {selectedNote.subject_code}
                  </span>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{selectedNote.title}</h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Uploaded by {selectedNote.uploader_name} on {new Date(selectedNote.created_at).toLocaleDateString()}</p>
                </div>
                <button onClick={() => setSelectedNote(null)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">Summary</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300">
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
                    >{selectedNote.summary}</Markdown>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">Key Formulas</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300">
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
                    >{selectedNote.key_formulas}</Markdown>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">Exam Topics</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300">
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
                    >{selectedNote.exam_topics}</Markdown>
                  </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-500/10 p-6 rounded-xl border border-amber-200 dark:border-amber-500/20">
                  <h3 className="text-lg font-bold text-amber-900 dark:text-amber-400 mb-2">Predicted Exam Questions</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-amber-800 dark:text-amber-300">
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
                            <code className={clsx("bg-amber-200/50 dark:bg-amber-700/50 px-1.5 py-0.5 rounded-md text-sm font-mono", className)} {...props}>
                              {children}
                            </code>
                          );
                        }
                      }}
                    >{selectedNote.predicted_questions}</Markdown>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
