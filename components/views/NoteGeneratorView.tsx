import React, { useState } from 'react';
import { Subject, LearningStyle, GeneratedNotes } from '../../types';
import SelectDropdown from '../common/SelectDropdown';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import SparklesIcon from '../icons/SparklesIcon';
import PencilSquareIcon from '../icons/PencilSquareIcon';
import { SUBJECT_COLORS } from '../../constants';

interface NoteGeneratorViewProps {
  selectedSubject: Subject;
  onSelectedSubjectChange: (subject: Subject) => void;
  subjectOptions: Subject[];
  selectedLearningStyle: LearningStyle;
  noteTopic: string;
  onNoteTopicChange: (topic: string) => void;
  noteKeywords: string;
  onNoteKeywordsChange: (keywords: string) => void;
  onGenerateNotes: () => Promise<void>;
  isGeneratingNotes: boolean;
  generatedNotes: GeneratedNotes | null;
  noteGenerationError: string | null;
  setNoteGenerationError: (error: string | null) => void;
}

const SUBJECT_TOPIC_PLACEHOLDERS_NOTES: Record<Subject, string> = {
  [Subject.Maths]: "e.g., Introduction to Calculus, Solving Systems of Equations",
  [Subject.Physics]: "e.g., Special Relativity, Quantum Entanglement",
  [Subject.Chemistry]: "e.g., Organic Synthesis Reactions, Electrochemistry",
  [Subject.Biology]: "e.g., CRISPR Gene Editing, The Human Microbiome",
  [Subject.Coding]: "e.g., Asynchronous JavaScript, Microservices Architecture",
};

// Simple markdown renderer component
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const renderMarkdown = (text: string) => {
    // Simple markdown parsing - you can enhance this
    let html = text
      // Headers
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold text-sky-300 mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold text-sky-300 mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-sky-300 mt-4 mb-2">$1</h1>')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-100">$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em class="italic text-slate-200">$1</em>')
      // Code blocks
      .replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-800 p-3 rounded-md my-2 overflow-x-auto"><code class="text-sm text-green-300">$1</code></pre>')
      // Inline code
      .replace(/`(.*?)`/g, '<code class="bg-slate-700 px-1 py-0.5 rounded text-sm text-green-300">$1</code>')
      // Lists
      .replace(/^\* (.*$)/gim, '<li class="ml-4 text-slate-200">• $1</li>')
      .replace(/^- (.*$)/gim, '<li class="ml-4 text-slate-200">• $1</li>')
      // Line breaks
      .replace(/\n/g, '<br />');

    return { __html: html };
  };

  return (
    <div 
      className="prose prose-sm sm:prose-base prose-invert max-w-none text-slate-200"
      dangerouslySetInnerHTML={renderMarkdown(content)}
    />
  );
};

const NoteGeneratorView: React.FC<NoteGeneratorViewProps> = ({
  selectedSubject,
  onSelectedSubjectChange,
  subjectOptions,
  selectedLearningStyle,
  noteTopic,
  onNoteTopicChange,
  noteKeywords,
  onNoteKeywordsChange,
  onGenerateNotes,
  isGeneratingNotes,
  generatedNotes,
  noteGenerationError,
  setNoteGenerationError,
}) => {
  const subjectSelectOptions = subjectOptions.map(s => ({ value: s, label: s }));
  const topicPlaceholder = SUBJECT_TOPIC_PLACEHOLDERS_NOTES[selectedSubject] || `Key concepts for ${selectedSubject}`;
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = () => {
    if (generatedNotes?.notes) {
      navigator.clipboard.writeText(generatedNotes.notes).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(err => {
        console.error('Failed to copy notes: ', err);
      });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-sky-400 flex items-center justify-center">
            <PencilSquareIcon className="w-8 h-8 mr-3 text-sky-400" />
            AI Note Generator
        </h2>
        <p className="text-slate-400 text-sm mt-1">
            Generate personalized notes for any topic in your selected subject and learning style ({selectedLearningStyle}).
        </p>
      </div>

      {noteGenerationError && (
        <div className="mb-4 p-3 bg-red-600 border border-red-700 text-white rounded-md shadow-lg max-w-2xl mx-auto">
          <strong className="font-semibold">Note Generation Error:</strong> {noteGenerationError}
          <button onClick={() => setNoteGenerationError(null)} className="ml-4 text-sm underline">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Input Form Column */}
        <div className="p-5 sm:p-6 bg-slate-800 rounded-xl shadow-xl space-y-4 border border-slate-700/70">
            <SelectDropdown<Subject>
                label="Subject for Notes"
                id="notes-subject"
                options={subjectSelectOptions}
                value={selectedSubject}
                onChange={onSelectedSubjectChange}
                getOptionLabel={(val) => val}
                labelClassName="block text-sm font-medium text-slate-300 mb-1"
                selectClassName={`w-full ${SUBJECT_COLORS[selectedSubject]?.replace('hover:', '').replace('text-slate-800', 'text-white') || 'bg-slate-700 text-white'} border border-slate-600 rounded-md shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm transition-colors`}
            />
            <div>
                <label htmlFor="note-topic" className="block text-sm font-medium text-slate-300 mb-1">Topic</label>
                <input
                    id="note-topic"
                    type="text"
                    value={noteTopic}
                    onChange={(e) => onNoteTopicChange(e.target.value)}
                    placeholder={topicPlaceholder}
                    className="w-full p-2.5 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-sky-500 focus:border-sky-500 placeholder-slate-500"
                    disabled={isGeneratingNotes}
                />
            </div>
            <div>
                <label htmlFor="note-keywords" className="block text-sm font-medium text-slate-300 mb-1">
                    Keywords/Key Points <span className="text-slate-400 text-xs">(Optional)</span>
                </label>
                <textarea
                    id="note-keywords"
                    value={noteKeywords}
                    onChange={(e) => onNoteKeywordsChange(e.target.value)}
                    placeholder="e.g., Main formulas, specific events, core arguments..."
                    rows={3}
                    className="w-full p-2.5 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-sky-500 focus:border-sky-500 placeholder-slate-500"
                    disabled={isGeneratingNotes}
                />
            </div>
            <Button 
                onClick={onGenerateNotes} 
                disabled={isGeneratingNotes || !noteTopic.trim()} 
                leftIcon={isGeneratingNotes ? <LoadingSpinner size="sm" color="primary"/> : <SparklesIcon className="w-5 h-5"/>} 
                className="w-full"
            >
                {isGeneratingNotes ? 'Generating Notes...' : 'Generate Notes with AI'}
            </Button>
        </div>

        {/* Output Column */}
        <div className="p-5 sm:p-6 bg-slate-800 rounded-xl shadow-xl border border-slate-700/70 min-h-[300px] flex flex-col">
            {isGeneratingNotes && !generatedNotes && (
                <div className="flex-grow flex flex-col items-center justify-center text-slate-400">
                    <LoadingSpinner size="md" color="primary" />
                    <p className="mt-3">Generating your personalized notes...</p>
                </div>
            )}

            {!isGeneratingNotes && !generatedNotes && !noteGenerationError && (
                 <div className="flex-grow flex flex-col items-center justify-center text-center text-slate-400 p-4">
                    <PencilSquareIcon className="w-12 h-12 mb-3 text-slate-500"/>
                    <h3 className="text-lg font-semibold text-slate-300 mb-1">Your AI-Generated Notes Will Appear Here</h3>
                    <p className="text-sm">Fill in the subject and topic on the left, then click "Generate Notes" to get started.</p>
                </div>
            )}
            
            {generatedNotes && (
            <div className="flex-grow">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xl font-semibold text-sky-300">{generatedNotes.title}</h3>
                    <Button 
                        onClick={handleCopyToClipboard} 
                        variant="secondary" 
                        size="sm" 
                        className="!px-3 !py-1.5"
                        disabled={copied}
                    >
                        {copied ? 'Copied!' : 'Copy Notes'}
                    </Button>
                </div>
                {generatedNotes.summary && (
                    <p className="text-sm italic text-slate-400 mb-3 border-l-2 border-sky-500 pl-3 py-1 bg-slate-700/50 rounded-r-md">
                        <strong>Summary:</strong> {generatedNotes.summary}
                    </p>
                )}
                <div className="bg-slate-700/40 p-4 rounded-md overflow-y-auto h-[400px] sm:h-[450px]">
                    <MarkdownRenderer content={generatedNotes.notes} />
                </div>
                {generatedNotes.keywords && generatedNotes.keywords.length > 0 && (
                    <div className="mt-4">
                        <p className="text-xs font-semibold text-slate-400 mb-1">Keywords:</p>
                        <div className="flex flex-wrap gap-1">
                            {generatedNotes.keywords.map(kw => (
                                <span key={kw} className="text-xs bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full">{kw}</span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default NoteGeneratorView;