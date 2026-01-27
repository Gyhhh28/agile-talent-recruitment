'use client';

import { useState, useRef } from 'react';

export default function UploadResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setMessage('');
    }
  };

  // Handle file upload
  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file); // Must match backend field name

    try {
      const response = await fetch('/api/uploads', { // Ensure route matches backend folder
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setMessage('Resume uploaded successfully!');
        setFile(null);

        // Reset the file input so the same file can be re-selected if needed
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        const data = await response.json();
        setMessage(data.error || 'Upload failed.');
      }
    } catch (error) {
      console.error(error);
      setMessage('Upload failed due to network error.');
    }
  };

  return (
    <div style={{
      maxWidth: '500px',
      margin: '2rem auto',
      padding: '1rem',
      border: '1px solid #ccc',
      borderRadius: '8px'
    }}>
      <h1>Upload Resume</h1>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
        style={{ marginTop: '1rem' }}
      />

      <button
        onClick={handleUpload}
        style={{
          display: 'block',
          marginTop: '1rem',
          padding: '0.5rem 1rem',
          borderRadius: '4px',
          backgroundColor: '#3b82f6',
          color: '#fff',
          border: 'none',
          cursor: 'pointer'
        }}
      >
        Upload
      </button>

      {message && (
        <p style={{
          marginTop: '1rem',
          color: message.includes('success') ? 'green' : 'red'
        }}>
          {message}
        </p>
      )}
    </div>
  );
}
