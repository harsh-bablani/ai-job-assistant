import axios from 'axios';

const BACKEND_URL = 'http://localhost:5000';
const ML_SERVICE_URL = 'http://127.0.0.1:8000';

export const fetchJobs = async (skill) => {
  const response = await axios.get(`${BACKEND_URL}/jobs?skill=${encodeURIComponent(skill)}`);
  return response.data;
};

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  const response = await axios.post(`${BACKEND_URL}/upload-resume`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const matchJobs = async (resumeSkills, jobs) => {
  const response = await axios.post(`${BACKEND_URL}/match`, {
    resumeSkills,
    jobs,
  });
  return response.data;
};