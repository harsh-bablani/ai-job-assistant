"use client";

import { useState } from 'react';
import { uploadResume } from '../utils/api';
import Loader from './Loader';

export default function ResumeInput({ onResumeParsed }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setFile(null);
      setError('Please upload a valid PDF file.');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const parsed = await uploadResume(file);
      onResumeParsed(parsed);
    } catch (err) {
      console.error(err);
      setError('Failed to process resume. Ensure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Upload Your Resume</h2>
        <p className="text-gray-500 dark:text-gray-400">PDF format. We'll extract your skills and match you with the best jobs.</p>
      </div>

      <div className="mt-6 flex flex-col items-center justify-center w-full">
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span></p>
          </div>
          <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
        </label>
      </div>

      {file && <p className="mt-4 text-sm text-center text-blue-600 font-medium">{file.name}</p>}
      {error && <p className="mt-4 text-sm text-red-600 text-center">{error}</p>}

      <button onClick={handleUpload} disabled={!file || loading} className="mt-6 w-full btn-primary py-3 rounded-xl flex items-center justify-center disabled:opacity-50">
        {loading ? <Loader /> : 'Process Resume ✨'}
      </button>
    </div>
  );
}