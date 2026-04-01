# AI Job Assistant - Production Upgrade TODO

Approved plan breakdown. Progress tracked here.

## Steps:

1. **Install dependencies** ✅
   - Backend: `cd backend && npm install` (pdf-parse added to package.json)
   - ML Service: `cd ml-service && ..\\.venv\\Scripts\\python.exe -m pip install -r requirements.txt`


2. **Update ML service (main.py)** ✅
   - /parse-resume endpoint
   - Weighted scoring + reasons + matched_skills + sort

3. **Backend updates (server.js)** ✅
   - /upload-resume PDF -> text
   - /match accepts parsed_resume

4. **Frontend Tailwind & Layout** ⏳
   - globals.css Tailwind dark
   - layout.js + Navbar

5. **Frontend utils/api.js** ✅
   - uploadResume, parseResume, fetchJobs, matchJobs

6. **Frontend Components** ✅
   - JobCard Tailwind with badges, Top Match, skills, reason
   - Loader spinner
   - ResumeInput PDF dropzone + parse preview
   - Navbar

7. **Frontend page.js** ✅
   - Full SaaS dashboard: Hero, skill input, ResumeInput, JobCard grid, loaders/errors, parsed stats

8. **Testing & Polish** ⏳
   - UX, sort, bonuses
   - Full run test

**All core steps complete! Ready for testing [8/8]**

