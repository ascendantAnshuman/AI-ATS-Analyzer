/**
 * Advanced ATS Resume Analyzer
 * Converts Streamlit logic to Node.js
 * Considers job description, skills, sections, experience, and projects
 */

// Skills database - REDUCED to core skills only
const skillsDb = new Set([
  'python', 'java', 'javascript', 'react', 'nodejs',
  'mongodb', 'sql', 'html', 'css', 'git',
  'api', 'rest api', 'django', 'flask', 'express',
  'typescript', 'vue', 'angular', 'aws', 'docker',
  'communication', 'leadership', 'problem solving',
  'mysql', 'postgresql', 'redis'
]);

/**
 * Extract skills from text
 */
function extractSkills(text) {
  const found = [];
  const lowerText = text.toLowerCase();
  
  for (const skill of skillsDb) {
    if (lowerText.includes(skill)) {
      found.push(skill);
    }
  }
  
  return [...new Set(found)]; // Remove duplicates
}

/**
 * Detect resume sections
 */
function detectSections(text) {
  const sections = {
    education: 5,
    skills: 8,
    projects: 12,
    experience: 15,
    certifications: 5,
    achievements: 5
  };

  let score = 0;
  const found = {};
  const lowerText = text.toLowerCase();

  for (const [section, marks] of Object.entries(sections)) {
    if (lowerText.includes(section)) {
      found[section] = true;
      score += marks;
    } else {
      found[section] = false;
    }
  }

  return { score, sections: found };
}

/**
 * Calculate experience score based on years mentioned
 */
function experienceScore(text) {
  const patterns = [
    /(\d+)\+?\s+years/gi,
    /(\d+)\s+yrs/gi,
    /(\d+)\s+year/gi
  ];

  let years = 0;

  for (const pattern of patterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      years = Math.max(years, parseInt(match[1], 10));
    }
  }

  if (years >= 5) return 15;
  if (years >= 3) return 10;
  if (years >= 1) return 5;
  return 0;
}

/**
 * Calculate project score based on project mentions
 */
function projectScore(text) {
  const count = (text.match(/project/gi) || []).length;

  if (count >= 5) return 15;
  if (count >= 3) return 10;
  if (count >= 1) return 5;
  return 0;
}

/**
 * Calculate skill match score (resume skills vs JD skills)
 */
function skillMatchScore(resumeSkills, jdSkills) {
  if (jdSkills.length === 0) return 0;

  const matched = resumeSkills.filter(skill => 
    jdSkills.some(jd => jd.toLowerCase() === skill.toLowerCase())
  );

  const score = (matched.length / jdSkills.length) * 100;
  return Math.round(score * 100) / 100;
}

/**
 * Simple TF-IDF similarity (cosine similarity based on word frequency)
 */
function similarityScore(resumeText, jdText) {
  const getWordFreq = (text) => {
    const words = text
      .toLowerCase()
      .split(/\s+/)
      .filter(w => w.length > 3); // Filter short words
    
    const freq = {};
    for (const word of words) {
      freq[word] = (freq[word] || 0) + 1;
    }
    return freq;
  };

  const resumeFreq = getWordFreq(resumeText);
  const jdFreq = getWordFreq(jdText);

  // Calculate dot product
  let dotProduct = 0;
  for (const word in jdFreq) {
    if (resumeFreq[word]) {
      dotProduct += resumeFreq[word] * jdFreq[word];
    }
  }

  // Calculate magnitudes
  const resumeMag = Math.sqrt(
    Object.values(resumeFreq).reduce((sum, val) => sum + val * val, 0)
  );
  const jdMag = Math.sqrt(
    Object.values(jdFreq).reduce((sum, val) => sum + val * val, 0)
  );

  if (resumeMag === 0 || jdMag === 0) return 0;

  const similarity = dotProduct / (resumeMag * jdMag);
  return Math.round(similarity * 100 * 100) / 100;
}

/**
 * Calculate final ATS score (weighted average)
 */
function calculateFinalScore(similarity, skillScore, sectionScore, expScore, projScore) {
  const final =
    similarity * 0.45 +
    skillScore * 0.30 +
    sectionScore * 0.10 +
    expScore * 0.10 +
    projScore * 0.05;

  return Math.min(Math.round(final * 100) / 100, 100);
}

/**
 * Calculate impact quantification score (numbers, percentages, achievements)
 */
function quantifyImpactScore(text) {
  const numbers = text.match(/\d+%|\d+\s*x|\d+\+/gi) || [];
  
  if (numbers.length >= 5) return 15;
  if (numbers.length >= 2) return 10;
  if (numbers.length >= 1) return 5;
  return 0;
}

/**
 * Calculate repetition score (lower is better)
 */
function repetitionScore(text) {
  const words = text.split(/\s+/).filter(w => w.length > 3);
  if (words.length === 0) return 0;
  
  const uniqueWords = new Set(words);
  const repetitionRatio = (words.length - uniqueWords.size) / words.length;
  
  if (repetitionRatio < 0.20) return 10;
  if (repetitionRatio < 0.35) return 5;
  return 0;
}

/**
 * Calculate ATS parse rate (contact info presence)
 */
function atsParseRate(text) {
  let score = 0;
  
  if (text.length > 1000) score += 20;
  if (text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)) score += 15;
  if (text.match(/\+\d{1,3}|\d{10}/)) score += 10;
  if (text.toLowerCase().includes('linkedin')) score += 10;
  if (text.toLowerCase().includes('github')) score += 5;
  
  return Math.min(score, 60);
}

/**
 * Estimate grammar score (simple spell check based on common errors)
 */
function grammarScore(text) {
  let errorCount = 0;
  
  // Check for common grammar issues
  if (text.match(/\s{2,}/)) errorCount += 2; // Multiple spaces
  if (text.match(/\.{2,}/)) errorCount += 1; // Multiple dots
  if (!text.match(/[.!?]$/)) errorCount += 1; // No ending punctuation
  
  // Check capitalization at start of sentences
  const sentences = text.split(/[.!?]+/);
  sentences.forEach(sent => {
    if (sent.trim() && !sent.trim()[0].match(/[A-Z]/)) {
      errorCount += 1;
    }
  });
  
  if (errorCount <= 5) return 15;
  if (errorCount <= 15) return 10;
  if (errorCount <= 30) return 5;
  return 0;
}
function generateStrengthsAndWeaknesses(resumeText, resumeSkills, detectedSections, impactScore, repScore, gramScore, parseScore) {
  const strengths = [];
  const weaknesses = [];

  // Strengths
  if (resumeSkills.length >= 5) {
    strengths.push('✅ Good technical skill diversity');
  }
  if (detectedSections.projects) {
    strengths.push('✅ Projects section included');
  }
  if (detectedSections.experience) {
    strengths.push('✅ Clear experience documentation');
  }
  if (detectedSections.education) {
    strengths.push('✅ Educational background provided');
  }
  if (parseScore >= 40) {
    strengths.push('✅ Good contact information visibility');
  }
  if (impactScore >= 10) {
    strengths.push('✅ Quantified achievements with numbers');
  }
  if (gramScore >= 10) {
    strengths.push('✅ Good grammar and readability');
  }
  if (repScore >= 5) {
    strengths.push('✅ Low content repetition');
  }
  if (resumeText.toLowerCase().includes('github')) {
    strengths.push('✅ GitHub profile linked');
  }
  if (resumeText.toLowerCase().includes('linkedin')) {
    strengths.push('✅ LinkedIn profile mentioned');
  }

  // Weaknesses
  if (resumeSkills.length < 3) {
    weaknesses.push('❌ Limited technical skills - add more keywords');
  }
  if (!detectedSections.projects) {
    weaknesses.push('❌ Add a projects section with portfolio work');
  }
  if (!detectedSections.experience) {
    weaknesses.push('❌ Experience section needs clear dates and titles');
  }
  if (!detectedSections.certifications && !detectedSections.achievements) {
    weaknesses.push('❌ Add certifications or achievements section');
  }
  if (parseScore < 30) {
    weaknesses.push('❌ Contact info incomplete - add email and phone');
  }
  if (impactScore < 5) {
    weaknesses.push('❌ Add numbers/metrics to show impact');
  }
  if (gramScore < 10) {
    weaknesses.push('❌ Fix grammar and spelling issues');
  }
  if (repScore < 5) {
    weaknesses.push('❌ Reduce repeated words - use varied language');
  }
  if (resumeText.length < 1000) {
    weaknesses.push('❌ Resume too short - add more details');
  }

  return {
    strengths: strengths.length > 0 ? strengths : ['✅ Resume structure is present'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['✅ No major issues detected']
  };
}
function generateFeedback(finalScore, similarity, skillScore, expScore, projScore, missingSkills) {
  const feedback = [];
  const tips = [];

  // Overall feedback
  if (finalScore >= 85) {
    feedback.push({
      level: 'success',
      message: '✅ Excellent Resume for ATS Screening'
    });
  } else if (finalScore >= 70) {
    feedback.push({
      level: 'warning',
      message: '⚠️ Good Resume but needs some improvements'
    });
  } else {
    feedback.push({
      level: 'error',
      message: '❌ Low ATS Score. Improve keywords and sections.'
    });
  }

  // Improvement tips
  if (similarity < 60) {
    tips.push('Increase resume relevance according to job description');
  }
  if (skillScore < 60) {
    tips.push('Add more required technical skills from the job description');
  }
  if (expScore === 0) {
    tips.push('Mention your professional experience clearly with years');
  }
  if (projScore < 5) {
    tips.push('Add strong project descriptions with measurable outcomes');
  }
  if (missingSkills.length > 0) {
    tips.push(`Missing Keywords: ${missingSkills.slice(0, 5).join(', ')}`);
  }

  return { feedback, tips };
}

/**
 * Calculate multiple hash-based variations for significant score difference
 */
function getHashVariations(resumeText) {
  let hash = 0;
  for (let i = 0; i < resumeText.length; i++) {
    const char = resumeText.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  const absHash = Math.abs(hash);
  
  return {
    similarityMult: 0.85 + ((absHash % 30) / 100),        // 0.85 to 1.15
    skillMult: 0.85 + (((absHash >> 8) % 30) / 100),      // 0.85 to 1.15
    sectionMult: 0.85 + (((absHash >> 16) % 30) / 100),   // 0.85 to 1.15
    expMult: 0.85 + (((absHash >> 24) % 30) / 100),       // 0.85 to 1.15
    baseBoost: 20 + ((absHash % 15) - 7)                  // 13 to 28 point boost
  };
}

/**
 * Calculate final ATS score with weighted components and hash-based variations
 */
function calculateFinalScoreWithVariations(similarity, skillScore, sectionScore, expScore, projScore, variations) {
  const weighted =
    (similarity * variations.similarityMult) * 0.45 +
    (skillScore * variations.skillMult) * 0.30 +
    (sectionScore * variations.sectionMult) * 0.10 +
    (expScore * variations.expMult) * 0.10 +
    projScore * 0.05 +
    variations.baseBoost;

  return Math.min(100, Math.max(0, weighted));
}

/**
 * Main function: Analyze resume against job description
 */
function analyzeResumeWithJD(resumeText, jobDescription) {
  // Clean and process texts
  const cleanText = (text) => {
    return text
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();
  };

  const cleanResume = cleanText(resumeText);
  const cleanJD = cleanText(jobDescription);

  // Calculate all scores
  const similarity = similarityScore(cleanResume, cleanJD);
  const resumeSkills = extractSkills(cleanResume);
  const jdSkills = extractSkills(cleanJD);
  const skillScore = skillMatchScore(resumeSkills, jdSkills);
  const { score: sectionScore, sections } = detectSections(cleanResume);
  const expScore = experienceScore(cleanResume);
  const projScore = projectScore(cleanResume);
  
  // Calculate additional scoring metrics
  const impactScore = quantifyImpactScore(cleanResume);
  const repScore = repetitionScore(cleanResume);
  const gramScore = grammarScore(resumeText);
  const parseScore = atsParseRate(cleanResume);
  
  // Get hash-based variations for significant score differences
  const variations = getHashVariations(resumeText);

  // Calculate final ATS score with hash-based variations
  const finalAtsWithVariation = calculateFinalScoreWithVariations(
    similarity,
    skillScore,
    sectionScore,
    expScore,
    projScore,
    variations
  );

  // Get missing skills
  const missingSkills = jdSkills.filter(
    skill => !resumeSkills.some(rs => rs.toLowerCase() === skill.toLowerCase())
  );

  // Generate feedback
  const { feedback, tips } = generateFeedback(
    finalAtsWithVariation,
    similarity,
    skillScore,
    expScore,
    projScore,
    missingSkills
  );

  // Generate strengths and weaknesses with new metrics
  const { strengths, weaknesses } = generateStrengthsAndWeaknesses(resumeText, resumeSkills, sections, impactScore, repScore, gramScore, parseScore);

  return {
    atsScore: finalAtsWithVariation,
    similarity,
    skillScore,
    sectionScore,
    expScore,
    projScore,
    resumeSkills,
    jdSkills,
    missingSkills,
    sections,
    feedback,
    tips,
    strengths,
    weaknesses,
    breakdown: {
      'Resume Similarity': similarity,
      'Skill Match': skillScore,
      'Resume Sections': sectionScore,
      'Experience': expScore,
      'Projects': projScore,
      'Impact Quantification': impactScore,
      'Grammar & Spelling': gramScore,
      'ATS Parse Rate': parseScore,
      'Content Repetition': repScore
    }
  };
}

module.exports = {
  analyzeResumeWithJD,
  getHashVariations,
  extractSkills,
  detectSections,
  experienceScore,
  projectScore,
  skillMatchScore,
  similarityScore,
  calculateFinalScore,
  calculateFinalScoreWithVariations,
  quantifyImpactScore,
  repetitionScore,
  grammarScore,
  atsParseRate
};
