'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FileUpload from '@/components/FileUpload';
import ConversionSettings from '@/components/ConversionSettings';
import ProgressTracker from '@/components/ProgressTracker';

const API_BASE_URL = 'http://localhost:5000/api';

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [options, setOptions] = useState({
    format: '',
    audioBitrate: '192k',
    videoResolution: '',
  });
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'completed' | 'failed'>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [outputFileName, setOutputFileName] = useState('');

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setStatus('idle');
    setProgress(0);
    setError('');

    // Auto-select first format based on file type
    if (file.type.startsWith('audio/')) {
      setOptions(prev => ({ ...prev, format: 'mp3' }));
    } else if (file.type.startsWith('video/')) {
      setOptions(prev => ({ ...prev, format: 'mp4' }));
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setOptions({ format: '', audioBitrate: '192k', videoResolution: '' });
    setStatus('idle');
    setProgress(0);
    setError('');
  };

  const handleConvert = async () => {
    if (!selectedFile || !options.format) return;

    setStatus('uploading');
    setProgress(0);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const uploadRes = await axios.post(`${API_BASE_URL}/upload`, formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          setProgress(percentCompleted);
        },
      });

      const { fileId } = uploadRes.data;

      setStatus('processing');
      setProgress(0);

      const convertRes = await axios.post(`${API_BASE_URL}/convert`, {
        fileId,
        options,
      });

      const { jobId, outputFileName } = convertRes.data;
      setOutputFileName(outputFileName);

      // Poll for status
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await axios.get(`${API_BASE_URL}/status/${jobId}`);
          const { state, progress: jobProgress } = statusRes.data;

          if (state === 'completed') {
            setProgress(100);
            setStatus('completed');
            clearInterval(pollInterval);
          } else if (state === 'failed') {
            setStatus('failed');
            setError('Conversion failed on server');
            clearInterval(pollInterval);
          } else {
            setProgress(jobProgress || 0);
          }
        } catch (err) {
          console.error('Polling error:', err);
          setStatus('failed');
          setError('Lost connection to server');
          clearInterval(pollInterval);
        }
      }, 1000);

    } catch (err: any) {
      console.error('Conversion error:', err);
      setStatus('failed');
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  const handleDownload = () => {
    if (outputFileName) {
      window.open(`${API_BASE_URL}/download/${outputFileName}`);
    }
  };

  const isAudio = selectedFile?.type.startsWith('audio/') || false;

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Multimedia Converter
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Fast, reliable, and high-quality file conversion.
          </p>
        </div>

        <FileUpload
          onFileSelect={handleFileSelect}
          selectedFile={selectedFile}
          onClear={handleClear}
        />

        {selectedFile && status !== 'completed' && status !== 'processing' && status !== 'uploading' && (
          <div className="space-y-6">
            <ConversionSettings
              options={options}
              setOptions={setOptions}
              isAudio={isAudio}
            />
            <button
              onClick={handleConvert}
              disabled={!options.format}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Convert Now
            </button>
          </div>
        )}

        <ProgressTracker
          status={status}
          progress={progress}
          error={error}
          onDownload={handleDownload}
          outputFileName={outputFileName}
        />
      </div>
    </main>
  );
}
