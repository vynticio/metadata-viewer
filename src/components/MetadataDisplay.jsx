import { useState } from 'react';
import { organizeMetadata } from '../utils/formatters';

/**
 * MetadataDisplay Component
 * Displays extracted metadata in organized sections
 */
export default function MetadataDisplay({ metadata, fileName, fileType }) {
  const [copiedValue, setCopiedValue] = useState(null);

  // Organize metadata into sections
  const sections = organizeMetadata(metadata, fileType);

  /**
   * Copy value to clipboard
   */
  const handleCopy = async (value, key) => {
    try {
      // Convert value to string for clipboard
      const textToCopy = typeof value === 'string' ? value : String(value);
      await navigator.clipboard.writeText(textToCopy);
      setCopiedValue(key);
      setTimeout(() => setCopiedValue(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  /**
   * Download metadata as JSON
   */
  const handleDownloadJSON = () => {
    const jsonString = JSON.stringify(metadata, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName || 'metadata'}_metadata.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  /**
   * Render metadata value
   */
  const renderValue = (value, key) => {
    // Handle Google Maps URL as a link
    if (key === 'View on Google Maps' && typeof value === 'string' && value.startsWith('http')) {
      return (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          Open in Google Maps
        </a>
      );
    }

    // Handle other values
    return <span>{String(value)}</span>;
  };

  if (metadata.error) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="metadata-card">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-yellow-500 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
              Could Not Extract Metadata
            </h3>
            <p className="text-gray-600 dark:text-gray-400">{metadata.error}</p>
            {metadata.fileName && (
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-4">
                File: {metadata.fileName}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header with download button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Metadata
        </h2>
        <button
          onClick={handleDownloadJSON}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download JSON
        </button>
      </div>

      {/* Metadata sections */}
      <div className="metadata-card">
        {Object.entries(sections).map(([sectionName, sectionData]) => (
          <div key={sectionName} className="metadata-section">
            <h3 className="metadata-section-title">{sectionName}</h3>
            <div className="metadata-table">
              {Object.entries(sectionData).map(([key, value]) => (
                <div key={key} className="metadata-row group">
                  <div className="metadata-key">{key}</div>
                  <div className="metadata-value flex justify-between items-center">
                    <div className="flex-1">{renderValue(value, key)}</div>
                    <button
                      onClick={() => handleCopy(value, `${sectionName}-${key}`)}
                      className="ml-2 p-1 opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                      title="Copy to clipboard"
                    >
                      {copiedValue === `${sectionName}-${key}` ? (
                        <svg
                          className="w-4 h-4 text-green-600 dark:text-green-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {Object.keys(sections).length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            No metadata found in this file.
          </div>
        )}
      </div>
    </div>
  );
}
