import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Marks() {
  const { token } = useAuth();
  const [marks, setMarks] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  // Form state
  const [subjectId, setSubjectId] = useState('');
  const [examType, setExamType] = useState('internal1');
  const [marksObtained, setMarksObtained] = useState('');
  const [totalMarks, setTotalMarks] = useState('');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    const [marksRes, subjectsRes] = await Promise.all([
      fetch('/api/marks', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/subjects', { headers: { Authorization: `Bearer ${token}` } })
    ]);
    const marksData = await marksRes.json();
    const subjectsData = await subjectsRes.json();
    setMarks(marksData);
    setSubjects(subjectsData);
  };

  const handleAddMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || !examType || !marksObtained || !totalMarks) return;

    await fetch('/api/marks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        subject_id: subjectId,
        exam_type: examType,
        marks_obtained: parseFloat(marksObtained),
        total_marks: parseFloat(totalMarks)
      })
    });

    fetchData();
    setIsAdding(false);
    setSubjectId('');
    setExamType('internal1');
    setMarksObtained('');
    setTotalMarks('');
  };

  // Group marks by subject
  const groupedMarks = marks.reduce((acc: any, mark: any) => {
    if (!acc[mark.subject_code]) {
      acc[mark.subject_code] = {
        name: mark.subject_name,
        exams: []
      };
    }
    acc[mark.subject_code].exams.push(mark);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Marks & CGPA Tracker</motion.h1>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Marks
        </motion.button>
      </div>

      {/* Marks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(groupedMarks).map(([code, data]: [string, any], index) => {
          const totalObtained = data.exams.reduce((sum: number, e: any) => sum + e.marks_obtained, 0);
          const totalMax = data.exams.reduce((sum: number, e: any) => sum + e.total_marks, 0);
          const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

          return (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={code} 
              className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-colors"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-lg">
                  {code}
                </span>
                <span className={`text-lg font-bold ${percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : percentage >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                  {percentage.toFixed(1)}%
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-4 truncate" title={data.name}>{data.name}</h3>
              
              <div className="space-y-2">
                {data.exams.map((exam: any) => (
                  <div key={exam.id} className="flex justify-between items-center text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400 capitalize">{exam.exam_type.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">{exam.marks_obtained} / {exam.total_marks}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
        {Object.keys(groupedMarks).length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full text-center py-12 text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 border-dashed transition-colors">
            No marks recorded yet. Click "Add Marks" to get started.
          </motion.div>
        )}
      </div>

      {/* Add Marks Modal */}
      <AnimatePresence>
        {isAdding && (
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
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Add Marks</h2>
                <button onClick={() => setIsAdding(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAddMarks} className="space-y-4">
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
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Exam Type</label>
                  <select
                    required
                    value={examType}
                    onChange={e => setExamType(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="internal1">Internal 1</option>
                    <option value="internal2">Internal 2</option>
                    <option value="internal3">Internal 3</option>
                    <option value="midterm">Mid Term</option>
                    <option value="final">Final Exam</option>
                    <option value="assignment">Assignment</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Marks Obtained</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={marksObtained}
                      onChange={e => setMarksObtained(e.target.value)}
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Total Marks</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={totalMarks}
                      onChange={e => setTotalMarks(e.target.value)}
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                >
                  Save Marks
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
