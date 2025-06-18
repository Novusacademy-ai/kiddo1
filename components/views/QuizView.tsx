import React from 'react';
import { Subject, QuizQuestion } from '../../types';
import Button from '../common/Button';
import SelectDropdown from '../common/SelectDropdown';
import LoadingSpinner from '../common/LoadingSpinner';
import SparklesIcon from '../icons/SparklesIcon';
import { SUBJECT_COLORS } from '../../constants';

interface QuizViewProps {
  selectedSubject: Subject;
  onSelectedSubjectChange: (subject: Subject) => void;
  subjectOptions: Subject[];
  quizTopic: string;
  onQuizTopicChange: (topic: string) => void;
  numQuizQuestions: number;
  onNumQuizQuestionsChange: (num: number) => void;
  onGenerateQuiz: () => Promise<void>;
  isGeneratingQuiz: boolean;
  currentQuiz: QuizQuestion[] | null;
  onQuizAnswer: (questionIndex: number, answerIndex: number) => void;
  onSubmitQuiz: () => void;
  quizResults: { score: number; total: number } | null;
  onRetakeQuiz: () => void;
  aiError: string | null;
  setAiError: (error: string | null) => void;
}

const SUBJECT_TOPIC_PLACEHOLDERS: Record<Subject, string> = {
  [Subject.Maths]: "e.g., Quadratic Equations, Trigonometry Basics",
  [Subject.Physics]: "e.g., Newton's Laws, Circuit Analysis",
  [Subject.Chemistry]: "e.g., The Periodic Table, Chemical Bonding",
  [Subject.Biology]: "e.g., Cell Division, Human Anatomy",
  [Subject.Coding]: "e.g., Python Data Structures, JavaScript DOM",
};

const QuizView: React.FC<QuizViewProps> = ({
  selectedSubject,
  onSelectedSubjectChange,
  subjectOptions,
  quizTopic,
  onQuizTopicChange,
  numQuizQuestions,
  onNumQuizQuestionsChange,
  onGenerateQuiz,
  isGeneratingQuiz,
  currentQuiz,
  onQuizAnswer,
  onSubmitQuiz,
  quizResults,
  onRetakeQuiz,
  aiError,
  setAiError,
}) => {
  const subjectSelectOptions = subjectOptions.map(s => ({ value: s, label: s }));
  const quizTopicPlaceholder = SUBJECT_TOPIC_PLACEHOLDERS[selectedSubject] || `e.g., Core concepts for ${selectedSubject}`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <h2 className="text-2xl sm:text-3xl font-semibold text-sky-400">Take a Quiz</h2>
      
      {aiError && ( 
            <div className="mb-4 p-3 bg-red-600 border border-red-700 text-white rounded-md shadow-lg">
              <strong className="font-semibold">Quiz Error:</strong> {aiError}
              <button onClick={() => setAiError(null)} className="ml-4 text-sm underline">Dismiss</button>
            </div>
      )}

      {!currentQuiz && !quizResults && (
        <div className="p-6 bg-slate-800 rounded-xl shadow-xl space-y-4 max-w-2xl mx-auto">
            <SelectDropdown<Subject>
                label="Quiz Subject"
                id="quiz-subject-view"
                options={subjectSelectOptions}
                value={selectedSubject} 
                onChange={onSelectedSubjectChange} 
                getOptionLabel={(val) => val}
                labelClassName="block text-sm font-medium text-slate-300 mb-1"
                selectClassName={`w-full ${SUBJECT_COLORS[selectedSubject]?.replace('hover:', '').replace('text-slate-800', 'text-white') || 'bg-slate-700 text-white'} border border-slate-600 rounded-md shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm transition-colors`}
            />
            <div>
              <label htmlFor="quiz-topic-view" className="block text-sm font-medium text-slate-300 mb-1">Quiz Topic</label>
              <input
                id="quiz-topic-view"
                type="text"
                value={quizTopic}
                onChange={(e) => onQuizTopicChange(e.target.value)}
                placeholder={quizTopicPlaceholder}
                className="w-full p-2.5 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-sky-500 focus:border-sky-500 placeholder-slate-500"
              />
            </div>
            <div>
              <label htmlFor="num-questions-view" className="block text-sm font-medium text-slate-300 mb-1">Number of Questions</label>
              <input
                id="num-questions-view"
                type="number"
                value={numQuizQuestions}
                onChange={(e) => onNumQuizQuestionsChange(Math.max(1, Math.min(10, parseInt(e.target.value, 10))))}
                min="1" max="10"
                className="w-full p-2.5 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
            <Button onClick={onGenerateQuiz} disabled={isGeneratingQuiz || !quizTopic.trim()} leftIcon={isGeneratingQuiz ? <LoadingSpinner size="sm" color="primary" /> : <SparklesIcon className="w-5 h-5"/>} className="w-full sm:w-auto">
              {isGeneratingQuiz ? 'Generating Quiz...' : 'Generate Quiz'}
            </Button>
        </div>
      )}

      {isGeneratingQuiz && <div className="flex justify-center p-4"><LoadingSpinner size="md" color="primary" /></div>}
      
      {currentQuiz && !quizResults && (
        <div className="space-y-6 mt-6 p-4 sm:p-6 bg-slate-800 rounded-xl shadow-xl max-w-3xl mx-auto">
          <h3 className="text-xl sm:text-2xl font-semibold text-sky-300">Quiz on: {quizTopic || "Selected Topic"} ({selectedSubject})</h3>
          {currentQuiz.map((q, qIndex) => (
            <div key={qIndex} className="p-4 border border-slate-700 rounded-md bg-slate-750/70">
              <p className="font-medium text-slate-100 mb-3">{qIndex + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt, oIndex) => (
                  <label key={oIndex} className={`block p-3 rounded-md border-2 cursor-pointer transition-all duration-150 ease-in-out ${
                    q.userAnswerIndex === oIndex ? 'bg-sky-500 border-sky-400 text-white shadow-md ring-2 ring-sky-300' : 'bg-slate-600/80 border-slate-500 hover:bg-slate-500/80 hover:border-slate-400 text-slate-200'
                  }`}>
                    <input
                      type="radio"
                      name={`question-${qIndex}`}
                      checked={q.userAnswerIndex === oIndex}
                      onChange={() => onQuizAnswer(qIndex, oIndex)}
                      className="mr-3 sr-only" 
                      aria-labelledby={`option-label-${qIndex}-${oIndex}`}
                    />
                    <span id={`option-label-${qIndex}-${oIndex}`}>{String.fromCharCode(65 + oIndex)}. {opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <Button onClick={onSubmitQuiz} variant="primary" size="lg" className="w-full mt-4" disabled={currentQuiz.some(q => q.userAnswerIndex === undefined)}>Submit Quiz</Button>
        </div>
      )}

      {quizResults && (
        <div className="mt-6 p-6 bg-green-700/90 text-white rounded-xl shadow-xl max-w-2xl mx-auto border border-green-600">
          <h3 className="text-2xl sm:text-3xl font-bold text-center">Quiz Results!</h3>
          <p className="text-xl text-center mt-2">You scored {quizResults.score} out of {quizResults.total} for the quiz on <span className="font-semibold">{quizTopic || selectedSubject}</span>.</p>
          <p className="text-4xl text-center mt-4 font-bold">
            {((quizResults.score / quizResults.total) * 100).toFixed(0)}%
          </p>
          <Button onClick={onRetakeQuiz} className="w-full mt-6 !bg-green-800 hover:!bg-green-900 text-white !border-green-700">
            Take Another Quiz
          </Button>
          <div className="mt-6 space-y-4">
            <h4 className="text-lg font-semibold">Review Your Answers:</h4>
            {currentQuiz?.map((q, qIndex) => (
               <div key={qIndex} className={`p-3 rounded-md border ${q.userAnswerIndex === q.correctOptionIndex ? 'bg-green-600/80 border-green-500' : 'bg-red-500/80 border-red-400'}`}>
                 <p className="font-medium mb-1">{qIndex + 1}. {q.question}</p>
                 <p className="text-sm">Your answer: <span className={q.userAnswerIndex !== q.correctOptionIndex ? 'font-bold' : ''}>{q.options[q.userAnswerIndex!] || "Not answered"}</span></p>
                 {q.userAnswerIndex !== q.correctOptionIndex && <p className="text-sm">Correct answer: <span className="font-semibold">{q.options[q.correctOptionIndex]}</span></p>}
               </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizView;
