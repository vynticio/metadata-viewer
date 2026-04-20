import { useState, useRef } from 'react';

/**
 * FileUpload Component
 * Provides drag-and-drop and click-to-browse file upload functionality
 */
export default function FileUpload({ onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(null);
  const fileInputRef = useRef(null);

  // Accepted file types
  const acceptedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/heic',
    'image/heif',
    'application/pdf',
  ];

  /**
   * Validate file type
   */
  const isValidFileType = (file) => {
    return acceptedTypes.includes(file.type) ||
           file.name.toLowerCase().endsWith('.heic') ||
           file.name.toLowerCase().endsWith('.heif');
  };

  /**
   * Handle file selection
   */
  const handleFileSelection = (file) => {
    if (!isValidFileType(file)) {
      alert('Please select a valid file type: PDF, JPG, PNG, or HEIC');
      return;
    }

    setSelectedFileName(file.name);
    onFileSelect(file);
  };

  /**
   * Handle drag events
   */
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  /**
   * Handle file input change
   */
  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  /**
   * Handle click on drop zone
   */
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Clear selected file
   */
  const handleClear = (e) => {
    e.stopPropagation();
    setSelectedFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        className={`drop-zone ${isDragging ? 'active' : ''}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        {/* Upload Icon */}
        <svg
          className="mx-auto h-12 w-12 text-gray-400 mb-4"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Text */}
        <div className="text-gray-600 dark:text-gray-400">
          {selectedFileName ? (
            <div>
              <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                {selectedFileName}
              </p>
              <button
                onClick={handleClear}
                className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline"
              >
                Choose another file
              </button>
            </div>
          ) : (
            <div>
              <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                Drop your file here
              </p>
              <p className="text-sm mt-2">
                or click to browse
              </p>
              <p className="text-xs mt-2 text-gray-500 dark:text-gray-500">
                Supported: PDF, JPG, PNG, HEIC
              </p>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.heic,.heif,application/pdf,image/jpeg,image/png,image/heic,image/heif"
          onChange={handleFileInputChange}
        />
      </div>
    </div>
  );
}
