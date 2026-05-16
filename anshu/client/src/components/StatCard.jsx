const StatCard = ({ title, value, subtitle }) => {
  const getIcon = (title) => {
    const icons = {
      'Interviews': '🎤',
      'Completed': '✅',
      'Resume Analyses': '📄',
      'Avg Score': '⭐'
    };
    return icons[title] || '📊';
  };

  const getGradient = (title) => {
    const gradients = {
      'Interviews': 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
      'Completed': 'from-green-500/20 to-emerald-500/20 border-green-500/30',
      'Resume Analyses': 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
      'Avg Score': 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30'
    };
    return gradients[title] || 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30';
  };

  return (
    <div className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/20 ${getGradient(title)}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-cyan-300/80">{title}</p>
            <h3 className="mt-3 text-4xl font-bold text-white">{value}</h3>
            {subtitle ? <p className="mt-2 text-xs text-cyan-300/60">{subtitle}</p> : null}
          </div>
          <span className="text-3xl transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12">{getIcon(title)}</span>
        </div>
      </div>
      
      <div className="absolute bottom-0 right-0 h-32 w-32 rounded-full bg-cyan-500/10 blur-3xl transition-all duration-300 group-hover:bg-cyan-500/20"></div>
    </div>
  );
};

export default StatCard;
