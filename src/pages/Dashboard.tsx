import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Calendar, GraduationCap, TrendingUp, AlertCircle, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Link } from 'react-router';
import { GoogleGenAI } from '@google/genai';
import { motion } from 'motion/react';
import { format, isPast, isToday } from 'date-fns';

export function Dashboard() {
  const { user, token } = useAuth();
  const [attendance, setAttendance] = useState<any[]>([]);
  const [studyPlan, setStudyPlan] = useState<string>('');
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    const [attRes, tasksRes] = await Promise.all([
      fetch('/api/attendance/summary', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/tasks', { headers: { Authorization: `Bearer ${token}` } })
    ]);
    const attData = await attRes.json();
    const tasksData = await tasksRes.json();
    setAttendance(attData);
    setTasks(tasksData);
  };

  const toggleTask = async (taskId: number, currentStatus: boolean) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ is_completed: !currentStatus })
    });
    fetchData();
  };

  const generateStudyPlan = async () => {
    setLoadingPlan(true);
    try {
      const marksRes = await fetch('/api/marks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const marksData = await marksRes.json();

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `
        Create a 7-day study plan for an engineering student based on their current performance:
        Attendance: ${JSON.stringify(attendance)}
        Marks: ${JSON.stringify(marksData)}
        Tasks/Deadlines: ${JSON.stringify(tasks.filter(t => !t.is_completed))}
        
        Focus on subjects with low attendance or low marks. Provide a day-by-day plan.
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      
      setStudyPlan(response.text || 'Could not generate study plan.');
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingPlan(false);
    }
  };

  const lowAttendanceSubjects = attendance.filter(s => s.percentage < 75 && s.total_classes > 0);
  const pendingTasks = tasks.filter(t => !t.is_completed).slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Here's your academic overview for today.</p>
        </motion.div>
      </div>

      {lowAttendanceSubjects.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-red-800 dark:text-red-300 font-medium">Attendance Warning</h3>
            <p className="text-red-600 dark:text-red-400 text-sm mt-1">
              You are below 75% attendance in: {lowAttendanceSubjects.map(s => s.code).join(', ')}. 
              Consider attending the next classes.
            </p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Attendance</h2>
          </div>
          <div className="space-y-3">
            {attendance.slice(0, 3).map(sub => (
              <div key={sub.id} className="flex justify-between items-center">
                <span className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">{sub.code}</span>
                <span className={`text-sm font-bold ${sub.percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {sub.percentage.toFixed(0)}%
                </span>
              </div>
            ))}
            {attendance.length === 0 && (
              <div className="text-sm text-zinc-500 dark:text-zinc-400">No attendance records yet.</div>
            )}
          </div>
          <Link to="/attendance" className="mt-4 block text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
            View all attendance →
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Deadlines</h2>
          </div>
          <div className="space-y-3">
            {pendingTasks.map(task => {
              const date = new Date(task.due_date);
              const isOverdue = isPast(date) && !isToday(date);
              return (
                <div key={task.id} className="flex items-start gap-2">
                  <button onClick={() => toggleTask(task.id, task.is_completed)} className="mt-0.5 text-zinc-400 hover:text-emerald-500 transition-colors">
                    <Circle className="w-4 h-4" />
                  </button>
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 line-clamp-1">{task.title}</p>
                    <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-zinc-500 dark:text-zinc-400'}`}>
                      {format(date, 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              );
            })}
            {pendingTasks.length === 0 && (
              <div className="text-sm text-zinc-500 dark:text-zinc-400">No upcoming deadlines.</div>
            )}
          </div>
          <Link to="/tasks" className="mt-4 block text-sm text-rose-600 dark:text-rose-400 font-medium hover:underline">
            Manage tasks →
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Recent Notes</h2>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Check the vault for the latest AI-summarized lecture notes.</p>
          <Link to="/notes" className="block text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
            Open Notes Vault →
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Study Planner</h2>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Generate a personalized 7-day revision plan based on your performance.</p>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateStudyPlan}
            disabled={loadingPlan}
            className="w-full py-2 bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl font-medium hover:bg-amber-200 dark:hover:bg-amber-500/20 transition-colors disabled:opacity-50"
          >
            {loadingPlan ? 'Generating...' : 'Generate Plan'}
          </motion.button>
        </motion.div>
      </div>

      {/* Quick Links */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <Link to="/chat" className="flex flex-col items-center justify-center p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors group">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">AI Tutor</span>
        </Link>
        <Link to="/plagiarism" className="flex flex-col items-center justify-center p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors group">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <AlertCircle className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Plagiarism Check</span>
        </Link>
        <Link to="/marks" className="flex flex-col items-center justify-center p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-rose-500 dark:hover:border-rose-500 transition-colors group">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Marks Tracker</span>
        </Link>
        <Link to="/attendance" className="flex flex-col items-center justify-center p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-500 dark:hover:border-amber-500 transition-colors group">
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Calendar className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Attendance</span>
        </Link>
      </motion.div>

      {studyPlan && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
        >
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">Your 7-Day Study Plan</h2>
          <div className="prose prose-zinc dark:prose-invert max-w-none whitespace-pre-wrap text-sm">
            {studyPlan}
          </div>
        </motion.div>
      )}
    </div>
  );
}
