import React, { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { coaching } from '../utils/api';
import { Button } from '../components/ui/button';
import { AudioButton } from '../components/ui/audio-button';
import { Progress } from '../components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { GraduationCap, CheckCircle, Volume2, Award } from 'lucide-react';

export const Coaching = () => {
  const [modules, setModules] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [modulesRes, progressRes] = await Promise.all([
        coaching.getModules(),
        coaching.getMyProgress(),
      ]);
      setModules(modulesRes.data.modules);
      setCompletions(progressRes.data.completions);
    } catch (error) {
      toast.error('Failed to load coaching data');
    } finally {
      setLoading(false);
    }
  };

  const isCompleted = (moduleId) => {
    return completions.some((c) => c.module_id === moduleId);
  };

  const handleCompleteModule = async () => {
    if (!selectedModule) return;

    const correctAnswers = selectedModule.quiz_questions.filter(
      (q, idx) => parseInt(quizAnswers[idx]) === q.correct
    ).length;

    const score = Math.round((correctAnswers / selectedModule.quiz_questions.length) * 100);

    if (score < 60) {
      toast.error('You need at least 60% to pass. Please try again!');
      return;
    }

    try {
      await coaching.completeModule({ module_id: selectedModule.id, score });
      toast.success(`Module completed! Score: ${score}%`);
      setSelectedModule(null);
      setQuizAnswers({});
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to complete module');
    }
  };

  const completedCount = completions.length;
  const totalMandatory = modules.filter((m) => m.mandatory).length;

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-lg text-slate-600">Loading modules...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="coaching-page">
        <div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-3">
            Coaching Modules
          </h1>
          <p className="text-slate-600">Learn essential business skills and unlock better loan terms</p>
        </div>

        {/* Progress Card */}
        <div
          className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card"
          data-testid="progress-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-heading font-semibold text-primary">Your Progress</h2>
              <p className="text-sm text-slate-600 mt-1">
                {completedCount} of {totalMandatory} mandatory modules completed
              </p>
            </div>
            <Award className="h-8 w-8 text-secondary" />
          </div>
          <Progress value={(completedCount / totalMandatory) * 100} className="h-3" />
        </div>

        {/* Modules List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {modules.map((module) => {
            const completed = isCompleted(module.id);
            return (
              <div
                key={module.id}
                className={`bg-white dark:bg-surface-dark border rounded-xl p-6 shadow-card ${
                  completed ? 'border-green-300 bg-green-50/50' : 'border-slate-200'
                }`}
                data-testid={`module-${module.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-heading font-semibold text-primary">
                        {module.title}
                      </h3>
                      {module.mandatory && (
                        <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded font-medium">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">{module.duration_minutes} minutes</p>
                  </div>
                  {completed && <CheckCircle className="h-6 w-6 text-green-600" />}
                </div>

                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{module.transcript}</p>

                {!completed ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        className="w-full bg-primary hover:bg-primary/90 text-white"
                        onClick={() => {
                          setSelectedModule(module);
                          setQuizAnswers({});
                        }}
                        data-testid={`start-module-${module.id}`}
                      >
                        <Volume2 className="h-4 w-4 mr-2" />
                        Start Module
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-heading">{module.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6">
                        <div className="bg-slate-50 p-4 rounded-lg">
                          <div className="flex items-center gap-2 mb-3">
                            <AudioButton text={module.transcript} />
                            <span className="text-sm text-slate-600">Play audio lesson</span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{module.transcript}</p>
                        </div>

                        <div>
                          <h4 className="font-semibold text-primary mb-4">Quiz (60% to pass)</h4>
                          <div className="space-y-4">
                            {module.quiz_questions.map((q, idx) => (
                              <div key={idx} className="bg-white p-4 rounded-lg border">
                                <p className="font-medium mb-3">
                                  {idx + 1}. {q.question}
                                </p>
                                <RadioGroup
                                  value={quizAnswers[idx]?.toString()}
                                  onValueChange={(val) =>
                                    setQuizAnswers((prev) => ({ ...prev, [idx]: val }))
                                  }
                                >
                                  {q.options.map((option, optIdx) => (
                                    <div key={optIdx} className="flex items-center space-x-2 mb-2">
                                      <RadioGroupItem value={optIdx.toString()} id={`q${idx}-${optIdx}`} />
                                      <Label htmlFor={`q${idx}-${optIdx}`} className="cursor-pointer">
                                        {option}
                                      </Label>
                                    </div>
                                  ))}
                                </RadioGroup>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Button
                          onClick={handleCompleteModule}
                          className="w-full bg-secondary hover:bg-secondary/90 text-primary h-12 text-lg font-medium"
                          disabled={Object.keys(quizAnswers).length < module.quiz_questions.length}
                          data-testid="submit-quiz"
                        >
                          Submit Quiz
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <div className="flex items-center gap-2 text-green-600 font-medium">
                    <CheckCircle className="h-5 w-5" />
                    Completed
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};
