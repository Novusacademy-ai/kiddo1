import React from 'react';
import { LearningStyle } from '../../types';
import { LEARNING_STYLE_DESCRIPTIONS } from '../../constants';
import SelectDropdown from '../common/SelectDropdown';
import LightBulbIcon from '../icons/LightBulbIcon';

interface LearningStyleWidgetProps {
  currentStyle: LearningStyle;
  onStyleChange: (style: LearningStyle) => void;
  options: LearningStyle[];
}

const LearningStyleWidget: React.FC<LearningStyleWidgetProps> = ({ currentStyle, onStyleChange, options }) => {
  return (
    <div className="bg-slate-800 p-4 sm:p-5 rounded-xl shadow-lg border border-slate-700/80">
      <div className="flex items-center mb-3">
        <LightBulbIcon className="w-6 h-6 text-yellow-400 mr-3" />
        <h4 className="text-md sm:text-lg font-semibold text-slate-100">Learning Style</h4>
      </div>
      
      <div className="mb-3">
        <SelectDropdown<LearningStyle>
            id="dashboard-learningstyle-select"
            options={options}
            value={currentStyle}
            onChange={onStyleChange}
            getOptionLabel={(val) => val}
            selectClassName="w-full bg-slate-700 border border-slate-600 text-slate-100 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
      </div>
      
      <p className="text-xs sm:text-sm text-slate-400 mb-4 h-16 sm:h-12 overflow-y-auto">
        {LEARNING_STYLE_DESCRIPTIONS[currentStyle]}
      </p>
      
      {/* <Button variant="ghost" size="sm" className="w-full !border-slate-600 hover:!bg-slate-700/70">
        Retake Assessment
      </Button> */}
    </div>
  );
};

export default LearningStyleWidget;