export default function JobCard({ job }) {
  const isTopMatch = job.score > 0.85;
  let badgeClass = "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  if (job.score > 0.8) badgeClass = "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
  else if (job.score > 0.6) badgeClass = "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";

  return (
    <div className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 flex flex-col h-full border ${isTopMatch ? 'border-amber-400' : 'border-gray-100 dark:border-gray-700'}`}>
      {isTopMatch && (
        <div className="absolute -top-3 -right-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg transform rotate-3">
          🔥 Top Match
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-2 mb-1">
            {job.title}
          </h3>
          <p className="text-blue-600 dark:text-blue-400 font-medium">
            {job.company || 'Unknown Company'}
          </p>
        </div>
        {job.score > 0 && (
          <span className={`shrink-0 px-2 py-1 rounded-full text-xs font-bold ${badgeClass}`}>
            {Math.round(job.score * 100)}% Match
          </span>
        )}
      </div>

      <div className="text-gray-500 dark:text-gray-400 text-sm mb-4 flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        {job.location || 'Remote'}
      </div>

      {job.matchedSkills && job.matchedSkills.length > 0 && (
        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 mb-4 text-sm">
          <p className="font-semibold text-xs text-green-600 dark:text-green-400 uppercase tracking-wider mb-2">Matched Skills</p>
          <div className="flex flex-wrap gap-1">
            {job.matchedSkills.map((skill, idx) => (
              <span key={idx} className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 px-2 py-1 rounded-md text-xs font-medium">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto pt-4">
        <a 
          href={job.apply_link || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="w-full block text-center bg-gray-900 hover:bg-black dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors duration-200"
        >
          Apply Now ↗
        </a>
      </div>
    </div>
  );
}