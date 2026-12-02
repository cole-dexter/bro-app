'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';

interface ImageUploadProps {
  onUpload: (file: File) => Promise<void>;
  currentImageUrl?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: { classes: 'w-24 h-24', px: 96 },
  md: { classes: 'w-28 h-28', px: 112 },
  lg: { classes: 'w-36 h-36', px: 144 },
};

export default function ImageUpload({
  onUpload,
  currentImageUrl,
  className = '',
  size = 'md',
}: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    setError(null);

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG, GIF, or WebP image.');
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('Image must be smaller than 5MB.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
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

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragOver(false);
      const file = event.dataTransfer.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect]
  );

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);

    try {
      await onUpload(selectedFile);
      setPreviewUrl(null);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayImage = previewUrl || currentImageUrl;
  const { classes, px } = sizeMap[size];

  return (
    <div className={`space-y-4 ${className}`}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          isDragOver
            ? 'border-[var(--ink)] bg-[var(--accent-soft)]/50'
            : 'border-[var(--mist-strong)] bg-[var(--paper)] hover:border-[var(--ink-soft)]'
        }`}
      >
        {displayImage ? (
          <div className={`mb-3 overflow-hidden rounded-full ring-2 ring-white ${classes}`}>
            <Image
              src={displayImage}
              alt="Profile preview"
              width={px}
              height={px}
              className="h-full w-full object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--paper-subtle)] text-[var(--ink)]">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
        )}

        <p className="text-sm font-semibold text-[var(--ink)]">
          {isDragOver ? 'Drop image here' : 'Click to choose or drag an image'}
        </p>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          JPG, PNG, GIF, or WebP up to 5MB
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-center text-xs font-semibold text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      {selectedFile && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUpload}
            disabled={isUploading}
            className="btn-primary flex-1 rounded-xl py-2.5 text-sm"
          >
            {isUploading ? 'Uploading...' : 'Upload photo'}
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={isUploading}
            className="btn-ghost text-sm"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
