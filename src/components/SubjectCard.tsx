import React, { useState, useEffect } from 'react';
import { Subject, Topic } from '../types';
import { ProgressBar } from './ProgressBar';
import { 
  Calendar, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Trash2, 
  Edit2,
  CheckCircle2, 
  Circle,
  MoreVertical,
  Timer
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import confetti from 'canvas-confetti';

interface SubjectCardProps {
  subject: Subject;
  onToggleTopic: (subjectId: string, topicId: string) => void;
  onAddTopic: (subjectId: string, title: string) => void;
  onDeleteTopic: (subjectId: string, topicId: string) => void;
  onDeleteSubject: (subjectId: string) => void;
  onUpdateStudiedHours: (subjectId: string, hours: number) => void;
  onEditSubject: () => void;
}

export function SubjectCard({ 
  subject, 
  onToggleTopic, 
  onAddTopic, 
  onDeleteTopic,
  onDeleteSubject,
  onUpdateStudiedHours,
  onEditSubject
}: SubjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [now, setNow] = useState(new Date());

  // Update "now" every minute to keep countdown dynamic
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const completedTopics = subject.topics.filter(t => t.isCompleted).length;
  const totalTopics = subject.topics.length;
  const progress = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

  const getCountdown = () => {
    const target = new Date(subject.targetDate);
    // Set target to end of day for more accurate "days left"
    target.setHours(23, 59, 59, 999);
    
    const diff = target.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (diff < 0) return { text: "Overdue", isCritical: true };
    if (days === 0) return { text: `Today (${hours}h left)`, isCritical: true };
    if (days === 1) return { text: "Tomorrow", isCritical: true };
    if (days < 7) return { text: `${days} days left`, isCritical: true };
    return { text: `${days} days left`, isCritical: false };
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTopicTitle.trim()) {
      onAddTopic(subject.id, newTopicTitle.trim());
      setNewTopicTitle('');
    }
  };

  const handleToggle = (topicId: string, wasCompleted: boolean) => {
    onToggleTopic(subject.id, topicId);
    
    // If this was the last topic to complete
    if (!wasCompleted && completedTopics + 1 === totalTopics && totalTopics > 0) {
      // Multiple bursts for more "enhancement"
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
    }
  };

  const countdown = getCountdown();
  const isFullyCompleted = totalTopics > 0 && completedTopics === totalTopics;

  return (
    <div className={cn(
      "bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group h-full flex flex-col",
      isFullyCompleted && "ring-2 ring-emerald-500/50 border-emerald-500/30"
    )}>
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold tracking-tight">{subject.title}</h3>
            {isFullyCompleted && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3" />
                DONE
              </motion.span>
            )}
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{new Date(subject.targetDate).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{subject.totalHours}h</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={onEditSubject}
            className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-full hover:bg-primary/10"
            title="Edit Subject"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onDeleteSubject(subject.id)}
            className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-full hover:bg-destructive/10"
            title="Delete Subject"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mb-6 space-y-4">
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1",
              countdown.isCritical ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"
            )}>
              <Timer className="w-3 h-3" />
              {countdown.text}
            </span>
            <span className="text-sm font-semibold">{Math.round(progress)}% Topics</span>
          </div>
          <ProgressBar progress={progress} />
        </div>

        <div className="pt-2 border-t border-border/50">
          <div className="flex justify-between items-center mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>Time Goal</span>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-secondary/50 rounded overflow-hidden">
                  <input 
                    type="number"
                    min="0"
                    step="0.5"
                    value={subject.studiedHours}
                    onChange={(e) => onUpdateStudiedHours(subject.id, parseFloat(e.target.value) || 0)}
                    className="w-14 bg-transparent border-none px-2 py-0.5 text-xs font-bold text-center focus:ring-0 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <div className="flex flex-col border-l border-border/50">
                    <button 
                      onClick={() => onUpdateStudiedHours(subject.id, subject.studiedHours + 0.5)}
                      className="px-1 hover:bg-primary hover:text-primary-foreground transition-colors text-[8px]"
                    >
                      ▲
                    </button>
                    <button 
                      onClick={() => onUpdateStudiedHours(subject.id, Math.max(0, subject.studiedHours - 0.5))}
                      className="px-1 border-t border-border/50 hover:bg-primary hover:text-primary-foreground transition-colors text-[8px]"
                    >
                      ▼
                    </button>
                  </div>
                </div>
                <span className="text-xs font-bold text-muted-foreground">
                  / {subject.totalHours}h
                </span>
              </div>
              <div className="w-24 h-1 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
                  style={{ width: `${Math.min(100, (subject.studiedHours / subject.totalHours) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-sm font-medium py-2 px-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors"
      >
        <span>{totalTopics} Topics ({completedTopics} done)</span>
        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 space-y-2">
              {subject.topics.map((topic) => (
                <div 
                  key={topic.id}
                  className="flex items-center justify-between group/item p-2 rounded-lg hover:bg-secondary/30 transition-colors"
                >
                  <button 
                    onClick={() => handleToggle(topic.id, topic.isCompleted)}
                    className="flex items-center gap-3 flex-1 text-left"
                  >
                    <motion.div
                      whileTap={{ scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      {topic.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </motion.div>
                    <span className={cn(
                      "text-sm transition-all",
                      topic.isCompleted && "text-muted-foreground line-through"
                    )}>
                      {topic.title}
                    </span>
                  </button>
                  <button 
                    onClick={() => onDeleteTopic(subject.id, topic.id)}
                    className="opacity-0 group-hover/item:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <form onSubmit={handleAddTopic} className="flex gap-2 mt-4">
                <input 
                  type="text"
                  placeholder="Add a topic..."
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                  className="flex-1 bg-secondary/50 border-none rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
                />
                <button 
                  type="submit"
                  disabled={!newTopicTitle.trim()}
                  className="p-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
