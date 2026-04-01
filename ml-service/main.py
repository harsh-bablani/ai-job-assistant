from fastapi import FastAPI
import re
from sentence_transformers import SentenceTransformer, util

app = FastAPI()
model = SentenceTransformer('all-MiniLM-L6-v2')

@app.get("/")
def home():
    return {"message": "ML Service Running 🚀"}

@app.post("/parse-resume")
def parse_resume(data: dict):
    text = data["text"].lower()
    
    # Basic skills extraction
    skills_keywords = [
        'python', 'javascript', 'java', 'react', 'node', 'docker', 'aws', 'sql', 'git', 'docker', 'kubernetes',
        'machine learning', 'data science', 'devops', 'fullstack', 'frontend', 'backend'
    ]
    skills = [skill for skill in skills_keywords if re.search(r'\\b' + re.escape(skill) + r'\\b', text)]
    
    # Experience years
    exp_match = re.search(r'(\\d+)\\s*(?:years?|yrs?)', text)
    experience_years = int(exp_match.group(1)) if exp_match else 0
    
    # Role/title
    role_patterns = [r'resume of\\s*(\\w+)', r'(\\w+\\s+engineer|developer|manager)', r'^(\\w+)']
    role = 'Developer'
    for pattern in role_patterns:
        match = re.search(pattern, text)
        if match:
            role = match.group(1).title()
            break
    
    parsed = {
        "text": data["text"],
        "skills": skills,
        "experience_years": experience_years,
        "role": role
    }
    return parsed

@app.post("/match")
def match_jobs(data: dict):
    parsed_resume = data.get("parsed_resume", data.get("resume", {}))
    resume_text = parsed_resume.get("text", "")
    resume_skills = parsed_resume.get("skills", [])
    exp_years = parsed_resume.get("experience_years", 0)
    jobs = data["jobs"]

    resume_embedding = model.encode(resume_text, convert_to_tensor=True)

    results = []
    for job in jobs:
        job_text = job["description"].lower()
        job_embedding = model.encode(job["description"], convert_to_tensor=True)
        semantic_score = util.cos_sim(resume_embedding, job_embedding).item()

        # Skills score (jaccard similarity)
        job_skills = [s for s in resume_skills if re.search(r'\\b' + re.escape(s) + r'\\b', job_text)]
        skills_score = len(job_skills) / len(resume_skills) if resume_skills else 0

        # Experience score
        job_exp_match = re.search(r'require(?:s|d)?\\s*(\\d+)\\s*(?:years?|yrs?)|(\\d+)\\+\\s*years?', job_text)
        job_exp = int(job_exp_match.group(1) or job_exp_match.group(2) or 0) if job_exp_match else 3
        exp_score = 1 if exp_years >= job_exp else 0.6

        # Location score (basic)
        location_score = 0.8  # Default, improve later with job.location match

        # Weighted total
        total_score = 0.5 * semantic_score + 0.3 * skills_score + 0.1 * exp_score + 0.1 * location_score

        reason = f"Semantic: {semantic_score:.2f}, Skills: {len(job_skills)}/{len(resume_skills)}, Exp match, Location default"

        results.append({
            "title": job["title"],
            "company": job.get("company", "N/A"),
            "location": job.get("location", "Remote"),
            "score": round(total_score, 2),
            "reason": reason,
            "matched_skills": job_skills,
            "redirect_url": job.get("redirect_url", "#")
        })

    # Sort by score
    results.sort(key=lambda x: x["score"], reverse=True)

    return {"matches": results}
