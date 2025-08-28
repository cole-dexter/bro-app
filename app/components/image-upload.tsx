'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';

interface ImageUploadProps {
  onUpload: (file: File) => Promise<void>;
  currentImageUrl?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function ImageUpload({ 
  onUpload, 
  currentImageUrl, 
  className = '',
  size = 'md'
}: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-32 h-32',
    lg: 'w-40 h-40'
  };

  const handleFileSelect = useCallback((file: File) => {
    setError(null);
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a valid image file (JPG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 5MB to ensure it fits in database)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError('File too large. Please select an image smaller than 5MB.');
      return;
    }

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, []);

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleUpload = async () => {
    if (!previewUrl) return;

    setIsUploading(true);
    setError(null);

    try {
      // Get the file from the file input
      const file = fileInputRef.current?.files?.[0];
      if (!file) {
        setError('No file selected');
        return;
      }

      await onUpload(file);
      
      // Clear preview after successful upload
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayImage = previewUrl || currentImageUrl;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Image Display/Upload Area */}
      <div className="flex flex-col items-center space-y-4">
        {/* Current Image or Preview */}
        {displayImage && (
          <div className="relative">
            <div className={`${sizeClasses[size]} rounded-full overflow-hidden border-4 border-white shadow-lg`}>
              <Image
                src={displayImage}
                alt="Profile preview"
                width={parseInt(sizeClasses[size].split(' ')[0]) * 4}
                height={parseInt(sizeClasses[size].split(' ')[0]) * 4}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Remove button for preview */}
            {previewUrl && (
              <button
                onClick={handleRemoveImage}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                title="Remove image"
              >
                ×
              </button>
            )}
          </div>
        )}

        {/* Upload Area */}
        <div
          className={`${sizeClasses[size]} border-2 border-dashed rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
            isDragOver 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          {!displayImage ? (
            <div className="text-center p-4">
              <div className="text-gray-400 text-2xl mb-2">📷</div>
              <p className="text-xs text-gray-500 text-center">
                {isDragOver ? 'Drop image here' : 'Click or drag image here'}
              </p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, GIF, WebP</p>
            </div>
          ) : (
            <div className="text-center p-4">
              <div className="text-gray-400 text-2xl mb-2">🔄</div>
              <p className="text-xs text-gray-500 text-center">
                {isDragOver ? 'Drop new image here' : 'Click to select new image'}
              </p>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {/* Error Display */}
      {error && (
        <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-lg">
          {error}
        </div>
      )}

      {/* Upload Button */}
      {(previewUrl || (displayImage && !previewUrl)) && (
        <div className="flex space-x-2">
          <button
            onClick={handleUpload}
            disabled={isUploading || !previewUrl}
            className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUploading ? 'Uploading...' : previewUrl ? 'Upload Image' : 'Select New Image'}
          </button>
          {previewUrl && (
            <button
              onClick={handleRemoveImage}
              className="px-4 py-2 bg-gray-600 text-white font-medium rounded-xl hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {/* Help Text */}
      <div className="text-xs text-gray-500 text-center">
        <p>• Drag and drop an image or click to browse</p>
        <p>• Supported formats: JPG, PNG, GIF, WebP</p>
        <p>• Maximum file size: 5MB</p>
      </div>
    </div>
  );
}
