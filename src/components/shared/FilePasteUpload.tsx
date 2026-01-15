import React, { useRef, useState, useEffect } from 'react';
import { 
  HiOutlineUpload, HiX, HiEye, HiPhotograph, HiFilm, HiDocument 
} from 'react-icons/hi';
import { TbFileText } from 'react-icons/tb';

export type FilePasteUploadProps = {
  value?: File[];
  onChange?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  maxFileSize?: number;    // bytes
  maxFiles?: number;
};

const FilePasteUpload: React.FC<FilePasteUploadProps> = ({
  value = [],
  onChange,
  accept,
  multiple = true,
  disabled = false,
  maxFileSize = 20 * 1024 * 1024,
  maxFiles = 10,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>(value);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setFiles(value), [value]);

  const validateFile = (file: File) => {
    if (file.size > maxFileSize) {
      setError(`File too large: ${file.name} (max ${formatSize(maxFileSize)})`);
      return false;
    }
    if (accept && !accept.split(',').some(t => file.type.match(t.trim().replace('*', '.*')))) {
      setError(`Invalid file type: ${file.name}`);
      return false;
    }
    return true;
  };

  const addFiles = (newFiles: File[]) => {
    if (disabled) return;
    setError(null);

    const valid = newFiles.filter(validateFile);
    if (!valid.length) return;

    setFiles(prev => {
      const updated = multiple 
        ? [...prev, ...valid].slice(0, maxFiles)
        : valid.slice(0, 1);

      if (multiple && prev.length + valid.length > maxFiles) {
        setError(`Maximum ${maxFiles} files allowed.`);
      }
      onChange?.(updated);
      return updated;
    });
  };

  // Global paste handler
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles = Array.from(items)
        .filter(item => item.kind === 'file')
        .map(item => item.getAsFile()!)
        .filter(Boolean);

      if (pastedFiles.length) {
        e.preventDefault();
        addFiles(pastedFiles);
      }
    };

    document.addEventListener('paste', handlePaste, true);
    return () => document.removeEventListener('paste', handlePaste, true);
  }, [disabled, multiple, maxFileSize, accept, maxFiles]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    addFiles(Array.from(e.dataTransfer.files));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  const removeFile = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFiles(prev => {
      const updated = prev.filter((_, i) => i !== index);
      onChange?.(updated);
      return updated;
    });
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes, i = 0;
    while (size >= 1024 && i < units.length - 1) { size /= 1024; i++; }
    return `${size.toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/'))  return <HiPhotograph className="h-5 w-5 text-blue-500" />;
    if (type.startsWith('video/'))  return <HiFilm className="h-5 w-5 text-purple-500" />;
    if (type === 'application/pdf') return <TbFileText className="h-5 w-5 text-red-500" />;
    return <HiDocument className="h-5 w-5 text-gray-500" />;
  };

  const openPreview = (file: File) => {
    if (file.type.startsWith('image/')) {
      setSelectedImage(URL.createObjectURL(file));
    } else {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url; a.download = file.name; a.click();
      URL.revokeObjectURL(url);
    }
  };

  const closeModal = () => {
    if (selectedImage) URL.revokeObjectURL(selectedImage);
    setSelectedImage(null);
  };

  return (
    <div className="w-full space-y-5">
      {/* Error - Professional */}
      {error && (
        <div className="rounded-xl bg-gradient-to-r from-red-50 to-red-100/50 px-5 py-4 text-sm text-red-800 border border-red-200 shadow-sm flex items-start gap-3">
          <div className="mt-0.5">
            <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="font-semibold">Upload Error</p>
            <p className="mt-0.5 text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Drop Zone - Professional */}
      <div
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed 
          px-8 py-12 text-center transition-all duration-300 cursor-pointer
          ${disabled 
            ? 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-50' 
            : isDragging 
              ? 'border-blue-600 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg scale-[1.02] ring-4 ring-blue-100' 
              : 'border-gray-300 hover:border-blue-500 hover:bg-gradient-to-br hover:from-blue-50/50 hover:to-indigo-50/50 hover:shadow-md'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          multiple={multiple}
          accept={accept}
          onChange={handleInputChange}
          disabled={disabled}
        />

        <div className={`mb-4 p-4 rounded-full ${isDragging ? 'bg-blue-100' : 'bg-gray-100'} transition-colors duration-300`}>
          <HiOutlineUpload className={`h-10 w-10 ${isDragging ? 'text-blue-600' : 'text-gray-500'} transition-colors duration-300`} />
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          {isDragging ? 'Drop your files here' : 'Upload your files'}
        </h3>

        {/* <p className="text-sm text-gray-600 mb-4">
          {isDragging ? 'Release to upload' : 'Drag & drop files or click to browse'}
        </p> */}

        <div className="flex flex-col gap-2 text-xs text-gray-500">
          {accept && (
            <div className="flex items-center justify-center gap-1.5">
              <span className="font-medium">Supported formats:</span>
              <span className="text-gray-600">{accept.replace(/,/g, ', ')}</span>
            </div>
          )}
          <div className="flex items-center justify-center gap-3">
            <span>Max size: <strong className="text-gray-700">{formatSize(maxFileSize)}</strong></span>
            {multiple && (
              <>
                <span className="text-gray-400">•</span>
                <span>Up to <strong className="text-gray-700">{maxFiles} files</strong></span>
              </>
            )}
          </div>
        </div>

        {/* <div className="mt-5 pt-4 border-t border-gray-200 w-full flex items-center justify-center gap-2 text-xs text-gray-500">
          <span>💡 Quick tip:</span>
          <span>Press</span>
          <kbd className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-semibold shadow-sm">Ctrl + V</kbd>
          <span>to paste files</span>
        </div> */}
      </div>

      {/* File Grid – Professional Layout */}
      {files.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-gray-900">
                Attached Files
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                {files.length}/{multiple ? maxFiles : 1}
              </span>
            </div>
            <button
              onClick={() => { setFiles([]); onChange?.([]); }}
              className="text-sm text-red-600 hover:text-red-700 font-medium hover:underline transition-colors"
            >
              Clear all
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {files.map((file, idx) => {
              const isImage = file.type.startsWith('image/');
              const previewUrl = isImage ? URL.createObjectURL(file) : null;

              return (
                <div
                  key={idx}
                  onClick={() => openPreview(file)}
                  className={`
                    group relative flex flex-col rounded-xl border border-gray-200 bg-white 
                    hover:border-blue-400 hover:shadow-lg transition-all duration-200 
                    overflow-hidden cursor-pointer h-40
                  `}
                >
                  {/* Preview area */}
                  <div className="h-24 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center relative overflow-hidden">
                    {isImage && previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={file.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className="text-gray-400 transition-transform duration-300 group-hover:scale-110">
                        {getFileIcon(file.type)}
                      </div>
                    )}

                    {/* Overlay with icon */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                        <HiEye className="h-7 w-7 text-white drop-shadow-lg" />
                      </div>
                    </div>

                    {/* Remove button */}
                    {!disabled && (
                      <button
                        onClick={e => removeFile(idx, e)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 backdrop-blur-sm hover:bg-red-50 text-gray-600 hover:text-red-600 transition-all shadow-md hover:shadow-lg opacity-0 group-hover:opacity-100"
                        title="Remove file"
                      >
                        <HiX className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Info section */}
                  <div className="flex-1 px-4 py-3 flex flex-col justify-center bg-white">
                    <p className="text-sm font-semibold text-gray-900 truncate mb-0.5">
                      {file.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 font-medium">
                        {formatSize(file.size)}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-400 capitalize">
                        {file.type.split('/')[0] || 'file'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Preview - Professional */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={closeModal}
        >
          <button
            className="absolute right-8 top-8 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-all hover:scale-110 z-10 shadow-xl"
            onClick={closeModal}
            title="Close preview"
          >
            <HiX className="h-6 w-6" />
          </button>
          <img
            src={selectedImage}
            alt="Preview"
            className="max-h-[90vh] max-w-[95vw] rounded-2xl object-contain shadow-2xl ring-1 ring-white/20 animate-in zoom-in-95 duration-300"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default FilePasteUpload;