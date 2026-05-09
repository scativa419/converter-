'use client';

import React from 'react';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface ProgressTrackerProps {
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
  onDownload?: () => void;
  outputFileName?: string;
}

export default function ProgressTracker({
  status,
  progress,
  error,
  onDownload,
  outputFileName,
}: ProgressTrackerProps) {
  if (status === 'idle') return null;

  return (
    <div className="bg-white border rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {status === 'uploading' || status === 'processing' ? (
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
          ) : status === 'completed' ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
          <span className="font-medium text-gray-900">
            {status === 'uploading'
              ? 'Uploading file...'
              : status === 'processing'
              ? 'Converting...'
              : status === 'completed'
              ? 'Conversion complete!'
              : 'Conversion failed'}
          </span>
        </div>
        <span className="text-sm font-medium text-gray-700">{Math.round(progress)}%</span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full transition-all duration-300 ${
            status === 'failed' ? 'bg-red-600' : 'bg-blue-600'
          }`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {status === 'completed' && onDownload && (
        <div className="pt-2">
          <button
            onClick={onDownload}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md font-medium hover:bg-green-700 transition-colors"
          >
            Download {outputFileName || 'Converted File'}
          </button>
        </div>
      )}

      {status === 'failed' && error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
