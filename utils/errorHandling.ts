import { toast } from 'react-hot-toast';

export class AppError extends Error {
  constructor(
    message: string,
    public code?: string,
    public status?: number
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const handleError = (error: unknown) => {
  if (error instanceof AppError) {
    toast.error(error.message);
    return;
  }

  if (error instanceof Error) {
    toast.error(error.message);
    return;
  }

  toast.error('An unexpected error occurred');
  console.error('Unexpected error:', error);
};

export const handleSuccess = (message: string) => {
  toast.success(message);
};

export const handleWarning = (message: string) => {
  toast(message, {
    icon: '⚠️',
  });
}; 