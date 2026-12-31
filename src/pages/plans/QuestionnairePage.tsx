import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Save,
  Sparkles,
} from 'lucide-react';
import { getLifeEventById } from '@/modules/life-events/eventsData';
import { getQuestionnaireSteps } from '@/modules/life-events/questionnaires';
import { LifeEventId, QuestionnaireAnswers, QuestionnaireQuestion } from '@/types';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { LifeEventIcon } from '@/components/common/LifeEventIcon';
import { useApp } from '@/context/AppContext';
import { addDaysISO, cn } from '@/utils/cn';
import { generateTasksFromAnswers } from '@/modules/action-plans/planGenerator';

export const QuestionnairePage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { drafts, saveDraft, createPlan } = useApp();

  const event = getLifeEventById(eventId as LifeEventId);
  const existingDraft = event ? drafts[event.id] : undefined;

  const [answers, setAnswers] = useState<QuestionnaireAnswers>(existingDraft?.answers ?? {});
  const [stepIndex, setStepIndex] = useState<number>(existingDraft?.stepIndex ?? 0);
  const [planTitle, setPlanTitle] = useState<string>(
    existingDraft?.planTitle ?? (event ? `${event.title} Plan` : '')
  );
  const [targetDate, setTargetDate] = useState<string>(
    existingDraft?.targetDate ?? addDaysISO(21)
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  // Reset form state when navigating directly between life-event questionnaires
  useEffect(() => {
    setAnswers(existingDraft?.answers ?? {});
    setStepIndex(existingDraft?.stepIndex ?? 0);
    setPlanTitle(existingDraft?.planTitle ?? (event ? `${event.title} Plan` : ''));
    setTargetDate(existingDraft?.targetDate ?? addDaysISO(21));
    setErrorMsg(null);
    setIsReviewing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const steps = useMemo(() => {
    if (!event) return [];
    return getQuestionnaireSteps(event.id, answers);
  }, [event, answers]);

  const previewTasks = useMemo(() => {
    if (!event || !isReviewing) return [];
    return generateTasksFromAnswers('preview', event.id, answers);
  }, [event, answers, isReviewing]);

  if (!event) {
    return (
      <Card className="text-center py-12">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Life event not found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Please pick a supported life event category to start your questionnaire.
        </p>
        <Link to="/plans/new" className="mt-4 inline-block">
          <Button>Back to Create New Plan</Button>
        </Link>
      </Card>
    );
  }

  const safeStepIndex = Math.min(stepIndex, Math.max(steps.length - 1, 0));
  const currentStep = steps[safeStepIndex];
  const totalStepsWithReview = steps.length + 1;
  const progressPercent = isReviewing
    ? 100
    : Math.round(((safeStepIndex + 1) / totalStepsWithReview) * 100);

  const setRadioOrSelect = (qId: string, val: string) => {
    setErrorMsg(null);
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const toggleCheckbox = (qId: string, val: string) => {
    setErrorMsg(null);
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? (prev[qId] as string[]) : [];
      const next = current.includes(val)
        ? current.filter((item) => item !== val)
        : [...current, val];
      return { ...prev, [qId]: next };
    });
  };

  const validateCurrentStep = (): boolean => {
    if (!currentStep) return true;
    for (const q of currentStep.questions) {
      if (!q.required) continue;
      const val = answers[q.id];
      const missing =
        val === undefined ||
        (typeof val === 'string' && val.trim() === '') ||
        (Array.isArray(val) && val.length === 0);
      if (missing) {
        setErrorMsg(`Please answer: "${q.prompt}"`);
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setErrorMsg(null);
    if (safeStepIndex < steps.length - 1) {
      setStepIndex(safeStepIndex + 1);
    } else {
      setIsReviewing(true);
    }
  };

  const handlePrevious = () => {
    setErrorMsg(null);
    if (isReviewing) {
      setIsReviewing(false);
    } else if (safeStepIndex > 0) {
      setStepIndex(safeStepIndex - 1);
    }
  };

  const handleSaveProgress = () => {
    saveDraft({
      eventId: event.id,
      answers,
      stepIndex: safeStepIndex,
      planTitle,
      targetDate,
    });
  };

  const handleGeneratePlan = () => {
    const created = createPlan(event.id, answers, planTitle, targetDate);
    navigate(`/plans/${created.id}`);
  };

  const formatAnswerLabel = (q: QuestionnaireQuestion): string => {
    const val = answers[q.id];
    if (!val || (Array.isArray(val) && val.length === 0)) return 'None selected';
    if (Array.isArray(val)) {
      return val
        .map((v) => q.options.find((o) => o.value === v)?.label ?? v)
        .join(', ');
    }
    return q.options.find((o) => o.value === val)?.label ?? val;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${event.accentColor}`}>
            <LifeEventIcon name={event.iconName} className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{event.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isReviewing
                ? 'Review your answers before generating your action plan'
                : `Step ${safeStepIndex + 1} of ${steps.length}: ${currentStep?.title ?? ''}`}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Save className="h-4 w-4" />}
          onClick={handleSaveProgress}
        >
          Save Progress
        </Button>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1.5">
          <span>Questionnaire progress</span>
          <span className="text-primary-700 dark:text-primary-400">{progressPercent}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-primary-700 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <Card padding="lg">
        {!isReviewing && currentStep ? (
          <div className="space-y-7">
            {currentStep.questions.map((q) => (
              <div key={q.id} className="space-y-3">
                <div>
                  <label className="block text-base font-semibold text-slate-900 dark:text-white">
                    {q.prompt}
                    {q.required && <span className="text-red-600 ml-1">*</span>}
                  </label>
                  {q.helperText && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {q.helperText}
                    </p>
                  )}
                </div>

                {q.type === 'radio' && (
                  <div className="grid gap-2.5">
                    {q.options.map((opt) => {
                      const selected = answers[q.id] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRadioOrSelect(q.id, opt.value)}
                          className={cn(
                            'flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors',
                            selected
                              ? 'border-primary-600 bg-primary-50/70 dark:border-primary-500 dark:bg-primary-950/40'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                              selected ? 'border-primary-700 bg-primary-700' : 'border-slate-400'
                            )}
                          >
                            {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {opt.label}
                            </p>
                            {opt.description && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {opt.description}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'checkbox' && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const currentArr = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
                      const checked = currentArr.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => toggleCheckbox(q.id, opt.value)}
                          className={cn(
                            'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors',
                            checked
                              ? 'border-primary-600 bg-primary-50/70 dark:border-primary-500 dark:bg-primary-950/40'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-4 w-4 shrink-0 items-center justify-center rounded border text-white',
                              checked ? 'border-primary-700 bg-primary-700' : 'border-slate-400 bg-white dark:bg-slate-800'
                            )}
                          >
                            {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                          </span>
                          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'select' && (
                  <select
                    value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                    onChange={(e) => setRadioOrSelect(q.id, e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">Select an option...</option>
                    {q.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        ) : (
          /* Review Screen */
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Review & Name Your Plan
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Based on your answers, ChangeMap will generate{' '}
                <strong className="text-primary-700 dark:text-primary-400">
                  {previewTasks.length} personalised tasks
                </strong>{' '}
                with dependency links.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="planTitle" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Plan title
                </label>
                <input
                  id="planTitle"
                  type="text"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="targetDate" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Target completion date
                </label>
                <input
                  id="targetDate"
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 dark:border-slate-800 dark:divide-slate-800">
              {steps.flatMap((s) => s.questions).map((q) => (
                <div key={q.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3 text-sm">
                  <span className="text-slate-600 dark:text-slate-400">{q.prompt}</span>
                  <span className="font-medium text-slate-900 dark:text-white sm:text-right">
                    {formatAnswerLabel(q)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 dark:border-slate-800">
          {safeStepIndex === 0 && !isReviewing ? (
            <Link to="/plans/new">
              <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Change Event
              </Button>
            </Link>
          ) : (
            <Button
              variant="outline"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={handlePrevious}
            >
              Previous
            </Button>
          )}

          {isReviewing ? (
            <Button
              size="lg"
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={handleGeneratePlan}
            >
              Generate Action Plan
            </Button>
          ) : (
            <Button
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={handleNext}
            >
              {safeStepIndex === steps.length - 1 ? 'Review Answers' : 'Next'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
