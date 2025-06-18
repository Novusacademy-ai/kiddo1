import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadFile } from '@/services/storageService';
import { handleError, handleSuccess } from '@/utils/errorHandling';

interface FileUploadProps {
  bucket: string;
  path: string;
  onUploadComplete?: (url: string) => void;
  allowedTypes?: string[];
  maxSize?: number;
  className?: string;
}

export const FileUpload = ({
  bucket,
  path,
  onUploadComplete,
  allowedTypes,
  maxSize = 5 * 1024 * 1024, // 5MB default
  className = '',
}: FileUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      if (file.size > maxSize) {
        handleError(new Error(`File size exceeds ${maxSize / 1024 / 1024}MB limit`));
        return;
      }

      try {
        setIsUploading(true);
        const { url } = await uploadFile(bucket, path, file);
        handleSuccess('File uploaded successfully');
        onUploadComplete?.(url);
      } catch (error) {
        handleError(error);
      } finally {
        setIsUploading(false);
      }
    },
    [bucket, path, maxSize, onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: allowedTypes ? Object.fromEntries(allowedTypes.map(type => [type, []])) : undefined,
    maxSize,
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
        ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}`}
    >
      <input {...getInputProps()} disabled={isUploading} />
      {isUploading ? (
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2">Uploading...</span>
        </div>
      ) : (
        <div>
          <p className="text-gray-600">
            {isDragActive
              ? 'Drop the file here'
              : 'Drag and drop a file here, or click to select'}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Max file size: {maxSize / 1024 / 1024}MB
          </p>
        </div>
      )}
    </div>
  );
}; 