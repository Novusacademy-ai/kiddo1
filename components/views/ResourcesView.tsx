import React from 'react';
import { Subject, LearningStyle, FetchedLearningResources, SubjectCurriculumTopic } from '../../types';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import SparklesIcon from '../icons/SparklesIcon';
import VideoCameraIcon from '../icons/VideoCameraIcon';
import CubeIcon from '../icons/CubeIcon';
import ChartBarIcon from '../icons/ChartBarIcon';
import MagnifyingGlassIcon from '../icons/MagnifyingGlassIcon';
import PlayCircleIcon from '../icons/PlayCircleIcon';
import BookOpenIcon from '../icons/BookOpenIcon';
import QuestionMarkCircleIcon from '../icons/QuestionMarkCircleIcon';

interface ResourcesViewProps {
  selectedSubject: Subject;
  selectedLearningStyle: LearningStyle;
  resourceTopicQuery: string; // This will be pre-filled if it's a TopicDetailView
  onResourceTopicQueryChange: (query: string) => void;
  onFetchLearningResources: () => Promise<void>;
  isFetchingResources: boolean;
  fetchedLearningResources: FetchedLearningResources | null;
  resourceFetchError: string | null;
  onPlayVideo: (videoId: string) => void;
  isPreloadedTopic?: boolean; // True if navigating from a specific curriculum topic
  currentTopicDetail?: SubjectCurriculumTopic | null; // Details of the preloaded topic
}

const ResourcesView: React.FC<ResourcesViewProps> = ({
  selectedSubject,
  selectedLearningStyle,
  resourceTopicQuery,
  onResourceTopicQueryChange,
  onFetchLearningResources,
  isFetchingResources,
  fetchedLearningResources,
  resourceFetchError,
  onPlayVideo,
  isPreloadedTopic = false,
  currentTopicDetail = null,
}) => {
  const pageTitle = isPreloadedTopic && currentTopicDetail 
    ? `Learning Resources for: ${currentTopicDetail.title}`
    : "Explore Learning Resources";
  
  const subTitle = isPreloadedTopic && currentTopicDetail
    ? `Subject: ${selectedSubject} | Style: ${selectedLearningStyle}`
    : `Find resources for ${selectedSubject}, tailored for a ${selectedLearningStyle} learner.`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="mb-6 text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold text-sky-400">{pageTitle}</h2>
        <p className="text-slate-400 text-sm mt-1">{subTitle}</p>
        {currentTopicDetail?.description && isPreloadedTopic && (
             <p className="text-slate-300 text-sm mt-2 max-w-xl mx-auto italic">"{currentTopicDetail.description}"</p>
        )}
      </div>

      {resourceFetchError && ( 
            <div className="mb-4 p-3 bg-red-600 border border-red-700 text-white rounded-md shadow-lg max-w-2xl mx-auto">
              <strong className="font-semibold">Resource Error:</strong> {resourceFetchError}
            </div>
      )}

      {/* Hide input form if it's a preloaded topic and resources are already fetched/fetching, unless we want to allow refinement */}
      {(!isPreloadedTopic || (!isFetchingResources && !fetchedLearningResources && !resourceFetchError) ) && (
        <div className="p-6 bg-slate-800 rounded-xl shadow-xl space-y-4 max-w-2xl mx-auto">
          <div>
            <label htmlFor="resource-topic-view" className="block text-sm font-medium text-slate-300 mb-1">
              {isPreloadedTopic ? "Refine Topic or Search New" : "Enter a Topic"}
            </label>
            <input
              id="resource-topic-view"
              type="text"
              value={resourceTopicQuery}
              onChange={(e) => onResourceTopicQueryChange(e.target.value)}
              placeholder={`e.g., "Photosynthesis" for ${selectedSubject}`}
              className="w-full p-2.5 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-sky-500 focus:border-sky-500 placeholder-slate-500"
              // disabled={isPreloadedTopic && (isFetchingResources || !!fetchedLearningResources)} // Option to disable if preloaded
            />
          </div>
          <Button onClick={onFetchLearningResources} disabled={isFetchingResources || !resourceTopicQuery.trim()} leftIcon={isFetchingResources ? <LoadingSpinner size="sm" color="primary"/> : <SparklesIcon className="w-5 h-5"/>} className="w-full sm:w-auto">
            {isFetchingResources ? 'Fetching Resources...' : 'Fetch Resources'}
          </Button>
        </div>
      )}

      {isFetchingResources && <div className="flex justify-center p-8"><LoadingSpinner size="md" color="primary" /></div>}
      
      {!isFetchingResources && fetchedLearningResources && (
        <div className="space-y-8 mt-6 max-w-3xl mx-auto">
          {/* ... (Video Suggestions, Visual Aids, Further Reading sections remain the same) ... */}
           { (fetchedLearningResources.videoSuggestions && fetchedLearningResources.videoSuggestions.length > 0) && (
            <div className="p-6 bg-slate-800 rounded-xl shadow-xl border border-slate-700/70">
              <h3 className="text-xl font-semibold text-sky-300 mb-4 flex items-center">
                <VideoCameraIcon className="w-6 h-6 mr-2 text-sky-400" /> Video Suggestions
              </h3>
              <ul className="space-y-3">
                {fetchedLearningResources.videoSuggestions.map((video, index) => (
                  <li key={`video-${index}`} className="p-3 bg-slate-700/80 rounded-lg border border-slate-600/70 hover:bg-slate-650/80 transition-colors">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="font-medium text-slate-100 block">{video.titleOrQuery}</span>
                            {video.keywords && video.keywords.length > 0 && (
                            <p className="text-xs text-slate-400 mt-1">Keywords: {video.keywords.join(', ')}</p>
                            )}
                        </div>
                        <div className="flex space-x-2 flex-shrink-0 ml-2 mt-0.5">
                            {video.videoId && (
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => onPlayVideo(video.videoId!)}
                                    title="Watch video in Learnova"
                                    className="!px-2 !py-1 !border-slate-500 hover:!bg-slate-600"
                                >
                                    <PlayCircleIcon className="w-5 h-5 text-sky-400" />
                                </Button>
                            )}
                            <a href={video.searchUrl} target="_blank" rel="noopener noreferrer" title="Search on YouTube">
                                <Button variant="ghost" size="sm" className="!px-2 !py-1 !border-slate-500 hover:!bg-slate-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <title>Search on YouTube</title>
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                </Button>
                            </a>
                        </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          { (fetchedLearningResources.visualAids && fetchedLearningResources.visualAids.length > 0) && (
             <div className="p-6 bg-slate-800 rounded-xl shadow-xl border border-slate-700/70">
              <h3 className="text-xl font-semibold text-sky-300 mb-4 flex items-center">
                {fetchedLearningResources.visualAids[0]?.type.toLowerCase().includes("3d") || fetchedLearningResources.visualAids[0]?.type.toLowerCase().includes("model") || fetchedLearningResources.visualAids[0]?.type.toLowerCase().includes("simulation") ? 
                    <CubeIcon className="w-6 h-6 mr-2 text-sky-400" /> : 
                    <ChartBarIcon className="w-6 h-6 mr-2 text-sky-400" />
                }
                Visual Learning Aids
              </h3>
              <ul className="space-y-3">
                {fetchedLearningResources.visualAids.map((aid, index) => (
                  <li key={`aid-${index}`} className="p-3 bg-slate-700/80 rounded-lg border border-slate-600/70">
                    <p className="font-medium text-slate-100">{aid.type}:</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{aid.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          { (fetchedLearningResources.furtherReading && fetchedLearningResources.furtherReading.length > 0) && (
            <div className="p-6 bg-slate-800 rounded-xl shadow-xl border border-slate-700/70">
              <h3 className="text-xl font-semibold text-sky-300 mb-4 flex items-center">
                <MagnifyingGlassIcon className="w-6 h-6 mr-2 text-sky-400" /> Further Reading Concepts
              </h3>
              <ul className="space-y-2 list-disc list-inside pl-2">
                {fetchedLearningResources.furtherReading.map((reading, index) => (
                  <li key={`reading-${index}`} className="text-slate-300 hover:text-sky-300 transition-colors">
                    <span className="font-medium">{reading.concept}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
           { !(fetchedLearningResources.videoSuggestions && fetchedLearningResources.videoSuggestions.length > 0) &&
             !(fetchedLearningResources.visualAids && fetchedLearningResources.visualAids.length > 0) &&
             !(fetchedLearningResources.furtherReading && fetchedLearningResources.furtherReading.length > 0) &&
             !resourceTopicQuery && // Original condition for initial state
              <div className="p-8 bg-slate-800 rounded-xl shadow-xl text-center border border-slate-700/70">
                <BookOpenIcon className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                <p className="text-slate-400">Enter a topic above and click "Fetch Resources" to discover materials tailored to your learning style and selected subject.</p>
              </div>
           }
           { !(fetchedLearningResources.videoSuggestions && fetchedLearningResources.videoSuggestions.length > 0) &&
             !(fetchedLearningResources.visualAids && fetchedLearningResources.visualAids.length > 0) &&
             !(fetchedLearningResources.furtherReading && fetchedLearningResources.furtherReading.length > 0) &&
             resourceTopicQuery && !isFetchingResources && !resourceFetchError && // Original condition for no results
              <div className="p-8 bg-slate-800 rounded-xl shadow-xl text-center border border-slate-700/70">
                <QuestionMarkCircleIcon className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                <p className="text-slate-400">No specific resources found for "<span className="font-semibold text-sky-300">{resourceTopicQuery}</span>". Try broadening your topic or rephrasing.</p>
              </div>
           }
        </div>
      )}
       {!isFetchingResources && !fetchedLearningResources && !resourceFetchError && !isPreloadedTopic && ( // Modified for initial state of general resources page
         <div className="p-8 bg-slate-800 rounded-xl shadow-xl text-center mt-6 border border-slate-700/70 max-w-2xl mx-auto">
            <BookOpenIcon className="w-16 h-16 mx-auto text-slate-500 mb-4" />
            <h3 className="text-lg font-semibold text-slate-300 mb-2">Unlock Personalized Learning Resources</h3>
            <p className="text-slate-400">
              Enter a specific topic related to <span className="font-semibold text-sky-400">{selectedSubject}</span> in the field above.
              Learnova will then find video suggestions, describe helpful visual aids (like graphs or 3D model concepts),
              and list key terms for further reading, all tailored to your <span className="font-semibold text-sky-400">{selectedLearningStyle}</span> learning style.
            </p>
         </div>
        )}
    </div>
  );
};

export default ResourcesView;
