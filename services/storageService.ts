import { supabase } from '../authUtils';

// Helper function to check if a file type is allowed
const isAllowedFileType = (file: File, bucketId: string): boolean => {
  const allowedTypes: { [key: string]: string[] } = {
    'avatars': ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    'documents': [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv'
    ],
    'course-materials': [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'video/mp4',
      'video/webm',
      'audio/mpeg',
      'audio/wav'
    ],
    'assignments': [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv',
      'image/jpeg',
      'image/png'
    ],
    'course-thumbnails': ['image/jpeg', 'image/png', 'image/webp'],
    'temp-uploads': [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'text/plain'
    ]
  };

  return allowedTypes[bucketId]?.includes(file.type) ?? false;
};

// File upload to Supabase Storage
export const uploadFile = async (
  bucket: string,
  path: string,
  file: File
): Promise<{ path: string; url: string }> => {
  if (!isAllowedFileType(file, bucket)) {
    throw new Error(`File type ${file.type} is not allowed for bucket ${bucket}`);
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true
    });

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return {
    path: data.path,
    url: publicUrl
  };
};

// Download file from Supabase Storage
export const downloadFile = async (
  bucket: string,
  path: string
): Promise<Blob> => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .download(path);

  if (error) throw error;
  return data;
};

// Delete file from Supabase Storage
export const deleteFile = async (
  bucket: string,
  path: string
): Promise<void> => {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);

  if (error) throw error;
};

// List files in a bucket/folder
export const listFiles = async (
  bucket: string,
  folder?: string
): Promise<{ name: string; id: string; created_at: string; last_accessed_at: string; metadata: any }[]> => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .list(folder || '');

  if (error) throw error;
  return data;
};

// Get public URL for a file
export const getPublicUrl = (
  bucket: string,
  path: string
): string => {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return data.publicUrl;
};

// Create a signed URL for temporary access
export const createSignedUrl = async (
  bucket: string,
  path: string,
  expiresIn: number = 3600 // 1 hour default
): Promise<string> => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (error) throw error;
  return data.signedUrl;
}; 