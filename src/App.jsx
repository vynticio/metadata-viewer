import { useState } from 'react';
import FileUpload from './components/FileUpload';
import MetadataDisplay from './components/MetadataDisplay';
import { extractImageMetadata } from './utils/extractImageMetadata';
import { extractPdfMetadata } from './utils/extractPdfMetadata';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Handle file selection and extract metadata
   */
  const handleFileSelect = async (file) => {
    setSelectedFile(file);
    setLoading(true);
    setError(null);
    setMetadata(null);

    try {
      let extractedMetadata;

      // Determine file type and extract metadata accordingly
      if (file.type.startsWith('image/') || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
        extractedMetadata = await extractImageMetadata(file);
      } else if (file.type === 'application/pdf') {
        extractedMetadata = await extractPdfMetadata(file);
      } else {
        throw new Error('Unsupported file type');
      }

      setMetadata(extractedMetadata);
    } catch (err) {
      console.error('Error processing file:', err);
      setError(err.message || 'Failed to extract metadata from the file');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset and upload another file
   */
  const handleReset = () => {
    setSelectedFile(null);
    setMetadata(null);
    setError(null);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Metadata Explorer
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Upload an image or PDF to view comprehensive metadata including EXIF data, GPS location, camera settings, and document properties.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
            All processing happens locally in your browser. Your files are never uploaded to any server.
          </p>
        </header>

        {/* Main Content */}
        <main>
          {!metadata && !loading && (
            <FileUpload onFileSelect={handleFileSelect} />
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 dark:border-blue-400 mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Extracting metadata...
              </p>
            </div>
          )}

          {error && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                <div className="flex">
                  <svg
                    className="h-6 w-6 text-red-600 dark:text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800 dark:text-red-300">
                      Error
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-2">
                      {error}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Try Another File
                </button>
              </div>
            </div>
          )}

          {metadata && !loading && (
            <>
              <MetadataDisplay
                metadata={metadata}
                fileName={selectedFile?.name}
                fileType={selectedFile?.type}
              />

              <div className="text-center mt-8">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Upload Another File
                </button>
              </div>
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-gray-500 dark:text-gray-500">
          <p>
            Built with React, Vite, Tailwind CSS, exifr, and pdf-lib
          </p>
          <p className="mt-2">
            Privacy-focused • Client-side processing • No data collection
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
