"use client";

import { useState, useCallback } from 'react';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';
import ResumeInput from '../components/ResumeInput';
import { fetchJobs, matchJobs } from '../utils/api';

export default function Home() {
  const [skill, setSkill] = useState('developer');
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState([]);
  const [parsedResume, setParsedResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('upload'); // 'upload', 'jobs', 'matches'
  const [error, setError] = useState('');

  const handleResumeParsed = useCallback((parsed) => {
    setParsedResume(parsed);
    setCurrentView('jobs');
  }, []);

  const handleFetchJobs = async () => {
    setLoading(true);
    setError('');
    try {
      const fetchedJobs = await fetchJobs(skill);
      if (fetchedJobs.error) {
        setError(`Jobs API: ${fetchedJobs.error}`);
        setJobs(fetchedJobs.jobs || []);
      } else {
        setJobs(fetchedJobs);
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to fetch jobs. Make sure backend is running on port 5000.';
      setError(`Jobs API: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleMatchJobs = async () => {
    if (!parsedResume || jobs.length === 0) return;

    console.log('🎯 Starting job matching...', {
      resumeSkills: parsedResume.skills,
      jobsCount: jobs.length,
      sampleJob: jobs[0]?.title
    });

    setLoading(true);
    setError('');
    try {
      const matched = await matchJobs(parsedResume.skills, jobs);
      console.log('✅ Matching response:', {
        matchedCount: matched.length,
        topMatch: matched[0]?.title,
        topScore: matched[0]?.score,
        topMatchedSkills: matched[0]?.matchedSkills
      });
      setMatches(matched);
      setCurrentView('matches');
    } catch (err) {
      console.error('❌ Matching failed:', err);
      setError('Matching failed. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="max-w-4xl mx-auto text-center mb-16">
        <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
          AI Job Assistant
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed">
          Upload your resume, find perfect job matches powered by AI semantic matching and skill analysis.
        </p>
      </div>

      {/* Skill Input & Controls */}
      <div className="max-w-4xl mx-auto mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-center">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Job Skill/Title
              </label>
              <input
                type="text"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="e.g. frontend developer, data scientist"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div className="flex gap-3 flex-wrap justify-center">
              <button 
                onClick={handleFetchJobs}
                disabled={loading}
                className="btn-primary px-8 whitespace-nowrap"
              >
                {loading ? <Loader /> : '🔍 Find Jobs'}
              </button>
              <button 
                onClick={handleMatchJobs}
                disabled={!parsedResume || jobs.length === 0 || loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-8 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                🎯 Match Jobs
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Content */}
      {currentView === 'upload' && !parsedResume && (
        <ResumeInput onResumeParsed={handleResumeParsed} />
      )}

      {loading && (
        <div className="max-w-4xl mx-auto">
          <Loader />
        </div>
      )}

      {error && (
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-6 rounded-2xl">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        </div>
      )}

      {/* Jobs Grid */}
      {(jobs.length > 0 || matches.length > 0) && (
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {matches.length > 0 ? '🎯 Matched Jobs' : '💼 Available Jobs'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {matches.length > 0 
                ? `Found ${matches.length} jobs ranked by skill match with your resume`
                : `Found ${jobs.length} jobs for "${skill}". Upload your resume to see personalized matches!`
              }
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {matches.length > 0 ? (
              matches.map((job, index) => (
                <JobCard key={`match-${index}`} job={job} />
              ))
            ) : matches.length === 0 && parsedResume ? (
              <div className="col-span-full text-center py-12">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8 max-w-md mx-auto">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Perfect Matches Found</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Try searching for different job titles or check if your resume skills match the job descriptions.
                  </p>
                  <button 
                    onClick={() => setCurrentView('jobs')}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-xl transition-colors"
                  >
                    View All Jobs
                  </button>
                </div>
              </div>
            ) : jobs.length > 0 ? (
              jobs.slice(0, 6).map((job, index) => (
                <div key={`job-${index}`} className="opacity-60">
                  <JobCard job={{...job, score: 0, matchedSkills: []}} />
                </div>
              ))
            ) : null}
          </div>
        </div>
      )}

      {/* Stats */}
      {parsedResume && (
        <div className="max-w-4xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-2xl">
            <h3 className="text-lg font-bold mb-2">Detected Role</h3>
            <p className="text-2xl font-black">{parsedResume.role}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-2xl shadow-2xl">
            <h3 className="text-lg font-bold mb-2">Experience</h3>
            <p className="text-2xl font-black">{parsedResume.experience} years</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-2xl shadow-2xl">
            <h3 className="text-lg font-bold mb-2">Skills Found</h3>
            <p className="text-2xl font-black">{parsedResume.skills.length}</p>
          </div>
        </div>
      )}

      {/* Summary */}
      {parsedResume && parsedResume.summary && (
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Resume Summary</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{parsedResume.summary}</p>
          </div>
        </div>
      )}

      {/* Detected Skills */}
      {parsedResume && parsedResume.skills && parsedResume.skills.length > 0 && (
        <div className="max-w-4xl mx-auto mt-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Detected Skills</h3>
            <div className="flex flex-wrap gap-3">
              {parsedResume.skills.map((skill, index) => (
                <span 
                  key={index}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 text-blue-900 dark:text-blue-100 rounded-full font-medium text-sm hover:shadow-md transition-shadow"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
