import React, { useState, useEffect } from 'react';
import { LearningStyle, UserProfileUpdateData } from '../../types';
import Button from '../common/Button';
import SelectDropdown from '../common/SelectDropdown';
import { LEARNING_STYLE_DESCRIPTIONS } from '../../constants';
import PencilIcon from '../icons/PencilIcon';
import ArrowLeftOnRectangleIcon from '../icons/ArrowLeftOnRectangleIcon';
import LoadingSpinner from '../common/LoadingSpinner';
import CheckCircleIcon from '../icons/CheckCircleIcon';

interface ProfileViewProps {
  user: {
    name: string;
    email: string;
  };
  currentLearningStyle: LearningStyle;
  learningStyleOptions: LearningStyle[];
  onUpdateProfile: (data: UserProfileUpdateData) => Promise<{ success: boolean; message?: string }>;
  onLogout: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  currentLearningStyle,
  learningStyleOptions,
  onUpdateProfile,
  onLogout,
}) => {
  const [editedName, setEditedName] = useState(user.name);
  const [editedLearningStyle, setEditedLearningStyle] = useState(currentLearningStyle);
  const [isEditingName, setIsEditingName] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setEditedName(user.name);
  }, [user.name]);

  useEffect(() => {
    setEditedLearningStyle(currentLearningStyle);
  }, [currentLearningStyle]);

  const handleSaveChanges = async () => {
    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    const updateData: UserProfileUpdateData = {};
    if (editedName !== user.name) {
      updateData.name = editedName;
    }
    if (editedLearningStyle !== currentLearningStyle) {
      updateData.learningStyle = editedLearningStyle;
    }

    if (Object.keys(updateData).length === 0) {
      setErrorMessage("No changes to save.");
      setIsLoading(false);
      return;
    }

    const result = await onUpdateProfile(updateData);
    setIsLoading(false);
    if (result.success) {
      setSuccessMessage(result.message || "Profile updated successfully!");
      setIsEditingName(false); // Close edit mode on successful save
    } else {
      setErrorMessage(result.message || "Failed to update profile.");
    }
  };

  const userInitials = user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'L';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold text-sky-400">User Profile</h2>
        <p className="text-slate-400">Manage your account settings and preferences.</p>
      </div>

      {successMessage && <div className="p-3 bg-green-600/80 border border-green-500 text-white rounded-md text-sm">{successMessage}</div>}
      {errorMessage && <div className="p-3 bg-red-600/80 border border-red-500 text-white rounded-md text-sm">{errorMessage}</div>}

      <div className="bg-slate-800 p-6 sm:p-8 rounded-xl shadow-xl border border-slate-700/70 space-y-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500 flex items-center justify-center text-2xl sm:text-3xl font-semibold text-white border-4 border-emerald-400">
            {userInitials}
          </div>
          <div>
            {isEditingName ? (
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="text-xl sm:text-2xl font-semibold bg-slate-700 text-slate-100 p-2 rounded-md focus:ring-sky-500 focus:border-sky-500"
                autoFocus
              />
            ) : (
              <h3 className="text-xl sm:text-2xl font-semibold text-slate-100">{user.name}</h3>
            )}
            <p className="text-sm text-slate-400">{user.email}</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsEditingName(!isEditingName)} 
            className="ml-auto !p-2"
            aria-label={isEditingName ? "Cancel name edit" : "Edit name"}
          >
            <PencilIcon className="w-5 h-5" />
          </Button>
        </div>

        <div className="border-t border-slate-700 pt-6">
          <label htmlFor="learning-style-profile" className="block text-md font-medium text-slate-200 mb-2">
            Preferred Learning Style
          </label>
          <SelectDropdown<LearningStyle>
            id="learning-style-profile"
            options={learningStyleOptions}
            value={editedLearningStyle}
            onChange={(style) => setEditedLearningStyle(style)}
            getOptionLabel={(val) => val}
            selectClassName="w-full bg-slate-700 border border-slate-600 text-slate-100 rounded-md shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          />
          <p className="text-xs text-slate-400 mt-2">
            {LEARNING_STYLE_DESCRIPTIONS[editedLearningStyle]}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-700">
          <Button
            onClick={handleSaveChanges}
            variant="primary"
            size="md"
            className="w-full sm:w-auto"
            disabled={isLoading || (editedName === user.name && editedLearningStyle === currentLearningStyle)}
            leftIcon={isLoading ? <LoadingSpinner size="sm" color="primary" /> : <CheckCircleIcon className="w-5 h-5" />}
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button
            onClick={onLogout}
            variant="danger"
            size="md"
            className="w-full sm:w-auto"
            leftIcon={<ArrowLeftOnRectangleIcon className="w-5 h-5" />}
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
