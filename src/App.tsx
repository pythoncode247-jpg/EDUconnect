import React, { useState, useEffect } from 'react';
import { Subject, Topic, Theme } from './types';
import { SubjectCard } from './components/SubjectCard';
import { SubjectModal } from './components/SubjectModal';
import { ProgressBar } from './components/ProgressBar';
import { 
  Plus, 
  Moon, 
  Sun, 
  LayoutDashboard, 
  BookOpen, 
  CheckCircle,
  Clock,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const STORAGE_KEY = 'studyflow_data';
const THEME_KEY = 'studyflow_theme';

export default function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [theme, setTheme] = useState<Theme>('light');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Load data
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      setSubjects(JSON.parse(savedData));
    }

    const savedTheme = localStorage.getItem(THEME_KEY) as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
  }, [subjects]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const addSubject = (title: string, targetDate: string, totalHours: number) => {
    const newSubject: Subject = {
      id: crypto.randomUUID(),
      title,
      targetDate,
      totalHours,
      studiedHours: 0,
      topics: [],
      color: `hsl(${Math.random() * 360}, 70%, 50%)`
    };
    setSubjects([...subjects, newSubject]);
  };

  const updateSubject = (title: string, targetDate: string, totalHours: number) => {
    if (editingSubject) {
      setSubjects(subjects.map(s => {
        if (s.id === editingSubject.id) {
          return { ...s, title, targetDate, totalHours };
        }
        return s;
      }));
      setEditingSubject(null);
    } else {
      addSubject(title, targetDate, totalHours);
    }
  };

  const deleteSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const addTopic = (subjectId: string, title: string) => {
    setSubjects(subjects.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          topics: [...s.topics, { id: crypto.randomUUID(), title, isCompleted: false }]
        };
      }
      return s;
    }));
  };

  const toggleTopic = (subjectId: string, topicId: string) => {
    setSubjects(subjects.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          topics: s.topics.map(t => t.id === topicId ? { ...t, isCompleted: !t.isCompleted } : t)
        };
      }
      return s;
    }));
  };

  const deleteTopic = (subjectId: string, topicId: string) => {
    setSubjects(subjects.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          topics: s.topics.filter(t => t.id !== topicId)
        };
      }
      return s;
    }));
  };

  const updateStudiedHours = (subjectId: string, hours: number) => {
    setSubjects(subjects.map(s => {
      if (s.id === subjectId) {
        return { ...s, studiedHours: Math.max(0, hours) };
      }
      return s;
    }));
  };

  const calculateOverallProgress = () => {
    const totalTopics = subjects.reduce((acc, s) => acc + s.topics.length, 0);
    const completedTopics = subjects.reduce((acc, s) => acc + s.topics.filter(t => t.isCompleted).length, 0);
    return totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;
  };

  const totalHours = subjects.reduce((acc, s) => acc + s.totalHours, 0);
  const overallProgress = calculateOverallProgress();

  const handleOpenAddModal = () => {
    setEditingSubject(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">StudyFlow</h1>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="p-2 hover:bg-secondary rounded-full transition-colors"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button 
              onClick={handleOpenAddModal}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              New Subject
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Dashboard Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Overall Completion</span>
              <LayoutDashboard className="w-5 h-5 text-primary" />
            </div>
            <div className="space-y-4">
              <div className="text-4xl font-black">{Math.round(overallProgress)}%</div>
              <ProgressBar progress={overallProgress} />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Total Subjects</span>
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div className="text-4xl font-black">{subjects.length}</div>
            <p className="text-xs text-muted-foreground mt-2">Active curriculum</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-2xl p-6 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-muted-foreground">Study Commitment</span>
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div className="text-4xl font-black">{totalHours}h</div>
            <p className="text-xs text-muted-foreground mt-2">Estimated total time</p>
          </motion.div>
        </section>

        {/* Subjects Grid */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            My Subjects
            <span className="text-sm font-normal text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
              {subjects.length}
            </span>
          </h2>
        </div>

        {subjects.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No subjects yet</h3>
            <p className="text-muted-foreground mb-6">Start by adding your first subject to track.</p>
            <button 
              onClick={handleOpenAddModal}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-bold hover:opacity-90 transition-opacity"
            >
              Add Your First Subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {subjects.map((subject) => (
                <motion.div 
                  key={subject.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <SubjectCard 
                    subject={subject}
                    onToggleTopic={toggleTopic}
                    onAddTopic={addTopic}
                    onDeleteTopic={deleteTopic}
                    onDeleteSubject={deleteSubject}
                    onUpdateStudiedHours={updateStudiedHours}
                    onEditSubject={() => handleOpenEditModal(subject)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <SubjectModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={updateSubject}
        initialData={editingSubject}
      />
    </div>
  );
}
