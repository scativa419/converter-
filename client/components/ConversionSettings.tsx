'use client';

import React from 'react';

interface ConversionOptions {
  format: string;
  audioBitrate?: string;
  videoResolution?: string;
}

interface ConversionSettingsProps {
  options: ConversionOptions;
  setOptions: (options: ConversionOptions) => void;
  isAudio: boolean;
}

export default function ConversionSettings({ options, setOptions, isAudio }: ConversionSettingsProps) {
  const audioFormats = ['mp3', 'wav', 'aac', 'flac', 'ogg'];
  const videoFormats = ['mp4', 'avi', 'mkv', 'mov', 'webm'];
  const bitrates = ['128k', '192k', '256k', '320k'];
  const resolutions = ['640x360', '1280x720', '1920x1080'];

  return (
    <div className="bg-white border rounded-lg p-6 space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Target Format</label>
        <div className="grid grid-cols-5 gap-2">
          {(isAudio ? audioFormats : [...videoFormats, ...audioFormats]).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setOptions({ ...options, format: fmt })}
              className={`py-2 px-3 text-sm font-medium rounded-md border ${
                options.format === fmt
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {fmt.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {options.format && audioFormats.includes(options.format) && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Audio Bitrate</label>
          <select
            value={options.audioBitrate}
            onChange={(e) => setOptions({ ...options, audioBitrate: e.target.value })}
            className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {bitrates.map((br) => (
              <option key={br} value={br}>{br}</option>
            ))}
          </select>
        </div>
      )}

      {!isAudio && videoFormats.includes(options.format) && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Video Resolution</label>
          <select
            value={options.videoResolution}
            onChange={(e) => setOptions({ ...options, videoResolution: e.target.value })}
            className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Keep Original</option>
            {resolutions.map((res) => (
              <option key={res} value={res}>{res}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
