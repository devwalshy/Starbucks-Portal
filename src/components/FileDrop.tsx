import { useCallback, useRef, useState } from 'react';

interface FileDropProps {
  onFileAccepted: (file: File) => void;
  accept?: string;
}

export default function FileDrop({ onFileAccepted, accept }: FileDropProps): JSX.Element {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const [file] = files;
      onFileAccepted(file);
    },
    [onFileAccepted],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer?.files ?? null);
      }}
      style={{
        border: `2px dashed ${isDragging ? '#00704a' : '#d1d5db'}`,
        borderRadius: '12px',
        padding: '2rem',
        textAlign: 'center',
        background: isDragging ? 'rgba(0, 112, 74, 0.08)' : '#ffffff',
        cursor: 'pointer',
      }}
    >
      <p style={{ margin: 0, fontWeight: 600 }}>Drop PDF or CSV here</p>
      <p style={{ margin: '0.5rem 0 0', color: '#4b5563' }}>or click to browse files</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(event) => handleFiles(event.target.files)}
      />
    </div>
  );
}
