require("dotenv").config(); // Load FIRST

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const OpenAI = require('openai');

const upload = multer({ storage: multer.memoryStorage() });

// Debug: Check env vars loaded
console.log('🔐 OpenAI Key loaded:', !!process.env.OPENAI_API_KEY);
console.log('🔐 RapidAPI Key loaded:', !!process.env.RAPIDAPI_KEY);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ENV Variables
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

// 🔹 Health Check Route
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});


// 🔹 Fetch Jobs from RapidAPI JSearch
app.get("/jobs", async (req, res) => {
  const { skill } = req.query;
  if (!skill) return res.status(400).json({ error: "skill is required" });

  if (!RAPIDAPI_KEY) {
    console.error("RAPIDAPI_KEY is missing in .env");
    return res.status(500).json({ error: "RapidAPI key missing" });
  }

  try {
    const response = await axios.get(
      `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(skill)}%20jobs&page=1&num_pages=1&country=us&date_posted=all`,
      {
        headers: {
          'x-rapidapi-host': 'jsearch.p.rapidapi.com',
          'x-rapidapi-key': RAPIDAPI_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    const jobs = (response.data.data || []).map(job => ({
      title: job.job_title || 'Unknown title',
      company: job.employer_name || 'Unknown company',
      location: `${job.job_city || 'Remote'}, ${job.job_country || 'US'}`,
      description: job.job_description || '',
      apply_link: job.job_apply_link || '#'
    }));

    return res.json(jobs);
  } catch (error) {
    const status = error.response?.status;
    const errData = error.response?.data || error.message;
    console.error("Error fetching jobs:", status, errData);

    if (status === 401 || status === 403) {
      const msg = errData?.message || "RapidAPI authentication failed. Check RAPIDAPI_KEY in .env.";
      const fallbackJobs = [
        {
          title: 'Senior Data Analyst',
          company: 'Tech Corp',
          location: 'New York, NY',
          description: 'Looking for experienced data analyst with Python, SQL, Tableau, and machine learning skills. Must have experience with data visualization and statistical analysis.',
          apply_link: '#'
        },
        {
          title: 'Data Scientist',
          company: 'AI Solutions Inc',
          location: 'San Francisco, CA',
          description: 'Join our team to work with Python, TensorFlow, pandas, and scikit-learn. Experience with machine learning and data analysis required.',
          apply_link: '#'
        },
        {
          title: 'Business Intelligence Analyst',
          company: 'Data Insights LLC',
          location: 'Austin, TX',
          description: 'Seeking analyst proficient in SQL, Power BI, Excel, and data modeling. Experience with reporting and dashboard creation preferred.',
          apply_link: '#'
        },
        {
          title: 'Junior Data Analyst',
          company: 'StartupXYZ',
          location: 'Remote',
          description: 'Entry-level position requiring Python, SQL, and basic data analysis skills. Great opportunity for growth in data field.',
          apply_link: '#'
        }
      ];
      return res.status(status).json({ error: msg, jobs: fallbackJobs });
    }

    return res.status(500).json({ error: "Failed to fetch jobs" });
  }
});


// 🔹 Match Jobs using Custom Logic
app.post("/match", (req, res) => {
  const { resumeSkills, jobs } = req.body;

  console.log('🔍 Matching request:', {
    resumeSkillsCount: resumeSkills?.length || 0,
    jobsCount: jobs?.length || 0,
    sampleSkills: resumeSkills?.slice(0, 3) || []
  });

  if (!resumeSkills || !jobs) {
    return res.status(400).json({ error: "resumeSkills and jobs required" });
  }

  const totalSkills = resumeSkills.length;
  const matchedJobs = jobs.map(job => {
    const desc = job.description.toLowerCase();
    const title = job.title.toLowerCase();

    // Check both description and title for skill matches
    const matchedSkills = resumeSkills.filter(skill => {
      const skillLower = skill.toLowerCase();
      return desc.includes(skillLower) || title.includes(skillLower);
    });

    const score = totalSkills > 0 ? matchedSkills.length / totalSkills : 0;

    return {
      ...job,
      score,
      matchedSkills
    };
  });

  matchedJobs.sort((a, b) => b.score - a.score);

  console.log('✅ Matching complete:', {
    totalJobs: matchedJobs.length,
    topScore: matchedJobs[0]?.score || 0,
    topMatchedSkills: matchedJobs[0]?.matchedSkills?.length || 0
  });

  res.json(matchedJobs);
});

const improvedParser = (text) => {
  const lower = text.toLowerCase();
  
  // Comprehensive skills list
  const allSkills = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'php', 'ruby',
    'react', 'vue', 'angular', 'svelte', 'next', 'nuxt',
    'node', 'express', 'django', 'flask', 'fastapi', 'spring', 'rails',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ansible',
    'sql', 'postgres', 'mysql', 'mongodb', 'redis', 'elasticsearch',
    'git', 'jenkins', 'gitlab', 'github', 'circleci', 'travis',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn',
    'data science', 'analytics', 'tableau', 'power bi', 'pandas', 'numpy',
    'devops', 'ci/cd', 'agile', 'scrum', 'linux', 'windows', 'macos',
    'rest api', 'graphql', 'websocket', 'oauth', 'jwt', 'security',
    'testing', 'jest', 'pytest', 'mocha', 'selenium', 'cypress',
    'oop', 'functional programming', 'design patterns', 'microservices',
    'html', 'css', 'tailwind', 'bootstrap', 'material design'
  ];
  
  const skills = allSkills.filter((skill) => lower.includes(skill));
  const uniqueSkills = [...new Set(skills)];
  
  // Experience extraction
  const expMatch = text.match(/(\d+)\s*(?:years?|yrs?)\s*(?:of\s+)?(?:professional|work|experience)?/i);
  const experience = expMatch ? Number(expMatch[1]) : 0;
  
  // Job title/role extraction
  const rolePatterns = [
    /(?:current|title|position).*?:\s*([a-z\s]+)/i,
    /([a-z]+\s+(?:engineer|developer|scientist|architect|manager|lead))/i,
    /^([a-z\s]+?)(?:\s+at\s+)/i
  ];
  let role = 'Software Professional';
  for (const pattern of rolePatterns) {
    const match = text.match(pattern);
    if (match) {
      role = match[1].trim().split(/\s+/).slice(0, 3).join(' ').replace(/[^a-z\s]/gi, '');
      if (role) break;
    }
  }
  role = role.charAt(0).toUpperCase() + role.slice(1) || 'Software Professional';
  
  // Summary from first few lines
  const lines = text.split('\n').filter(l => l.trim());
  const summary = lines.slice(0, 5).join(' ').substring(0, 200) || 'Professional with strong technical background';
  
  return { skills: uniqueSkills, experience, role, summary };
};

// 🔹 Upload and Parse Resume PDF with Local Parser (Primary) → APIs as Backup
app.post("/upload-resume", upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) throw new Error('Resume file is required');
    const dataBuffer = req.file.buffer;
    const data = await pdfParse(dataBuffer);
    const text = data.text.trim();

    const prompt = `Extract from the following resume text and return ONLY a valid JSON object with this exact structure, no markdown, no extra text:

{
"skills": ["skill1", "skill2", "skill3"],
"experience": 5,
"role": "Software Engineer",
"summary": "Brief professional summary"
}

Resume text: ${text}`;

    // PRIMARY: Use improved local parser (most reliable, no API limits)
    console.log('🔄 Using improved local parser (primary method)...');
    try {
      const localResult = improvedParser(text);
      console.log('✅ Local parser result:', Object.keys(localResult), `(${localResult.skills.length} skills found)`);

      // If local parser found decent skills, use it immediately
      if (localResult.skills.length >= 3) {
        console.log('🎯 Local parser has sufficient skills, using as primary result');
        return res.json(localResult);
      }
    } catch (localError) {
      console.warn('⚠️  Local parser error:', localError.message);
    }

    // BACKUP: Try Groq if local parser had few skills
    if (process.env.GROQ_API_KEY) {
      try {
        console.log('📝 Attempting Groq parse...');
        const completion = await groq.chat.completions.create({
          model: 'mixtral-8x7b-32768',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0,
          max_tokens: 500
        });

        const responseText = completion.choices?.[0]?.message?.content || '';
        if (responseText) {
          try {
            const parsed = JSON.parse(responseText);
            console.log('✅ Groq parse successful:', Object.keys(parsed));
            return res.json(parsed);
          } catch (parseErr) {
            console.warn('⚠️  Groq response parse error:', parseErr.message);
          }
        } else {
          console.warn('⚠️  Groq returned empty response');
        }
      } catch (groqError) {
        console.warn('❌ Groq parse failed:', groqError.code || groqError.status || groqError.message);
      }
    } else {
      console.warn('⚠️  GROQ_API_KEY not found in environment');
    }

    // BACKUP: Try OpenAI
    if (process.env.OPENAI_API_KEY) {
      try {
        console.log('📝 Attempting OpenAI parse...');
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0,
          max_tokens: 500
        });

        const responseText = completion.choices?.[0]?.message?.content || '';
        if (responseText) {
          try {
            const parsed = JSON.parse(responseText);
            console.log('✅ OpenAI parse successful:', Object.keys(parsed));
            return res.json(parsed);
          } catch (parseErr) {
            console.warn('⚠️  OpenAI response parse error:', parseErr.message);
          }
        } else {
          console.warn('⚠️  OpenAI returned empty response');
        }
      } catch (openaiError) {
        console.warn('❌ OpenAI parse failed:', openaiError.code || openaiError.status || openaiError.message);
      }
    } else {
      console.warn('⚠️  OPENAI_API_KEY not found in environment');
    }

    // ULTIMATE FALLBACK: Basic local parser
    console.log('🔄 Using basic local parser as final fallback...');
    const basicResult = improvedParser(text);
    console.log('✅ Basic parser result:', Object.keys(basicResult), `(${basicResult.skills.length} skills found)`);
    res.json(basicResult);
  } catch (error) {
    console.error("❌ Upload-resume critical error:", error.message);
    res.status(500).json({ error: "Failed to process resume", fallback: improvedParser('') });
  }
});


// 🔹 Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} 🚀`);
});