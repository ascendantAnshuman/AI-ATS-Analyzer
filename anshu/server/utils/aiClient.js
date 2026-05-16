const axios = require('axios');

const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const extractJsonBlock = (text) => {
  const clean = text.trim();
  const fenced = clean.match(/```json\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  return clean;
};

// Generate dynamic mock data based on resume content
const generateDynamicResumeAnalysis = (resumeText) => {
  const text = resumeText.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const uniqueWordCount = new Set(words).size;
  
  // Create multiple independent hash seeds for better variation
  const hashSeed1 = Array.from(text.slice(0, 50)).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hashSeed2 = Array.from(text.slice(Math.max(0, text.length - 50))).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 1000, 0);
  const hashSeed3 = text.length * uniqueWordCount * 7 % 1000;
  
  // Extract skills found in resume
  const skillKeywords = {
    'javascript': ['javascript', 'js', 'node', 'react', 'angular', 'vue', 'typescript'],
    'python': ['python', 'django', 'flask', 'fastapi', 'pandas', 'numpy'],
    'java': ['java', 'spring', 'maven', 'junit'],
    'databases': ['sql', 'mongodb', 'postgresql', 'mysql', 'redis', 'firebase'],
    'devops': ['docker', 'kubernetes', 'jenkins', 'ci/cd', 'gitlab', 'github', 'terraform'],
    'cloud': ['aws', 'azure', 'gcp', 'cloud', 'heroku', 'cloudflare'],
    'mobile': ['react native', 'flutter', 'swift', 'kotlin', 'android', 'ios'],
    'other': ['git', 'agile', 'rest api', 'graphql', 'microservices', 'linux', 'sql']
  };
  
  const foundSkills = [];
  const skillCounts = {};
  Object.entries(skillKeywords).forEach(([skill, keywords]) => {
    const count = keywords.filter(k => text.includes(k)).length;
    if (count > 0) {
      foundSkills.push(skill);
      skillCounts[skill] = count;
    }
  });

  const hasProjects = /project|projects|built|developed|deployed|github|repo|contribution/.test(text);
  const hasEducation = /b\.tech|btech|m\.tech|degree|university|college|bachelor|master|graduation/.test(text);
  const hasInternship = /internship|intern|experience|worked|employment|company/.test(text);
  const hasLinks = /github|linkedin|portfolio|website|medium|dev\.to|url|link/.test(text);
  const hasMetrics = /[0-9]+%|[0-9]+x|[0-9]+\s*(ms|s|days|weeks|months|years)|roi|impact|improved/.test(text);
  const bulletCount = (resumeText.match(/[•*\-]/g) || []).length;
  const lineCount = resumeText.split('\n').length;
  const certifications = /certification|certified|aws|gcp|azure|kubernetes|docker|coursera|udemy|scrum|pmp/.test(text);
  const leadershipKeywords = /lead|manager|mentored|team|leadership|led|headed|organized|coordinated/.test(text);
  const achievementKeywords = /award|achievement|recognition|honor|achievement|success|excel/.test(text);

  // Base score depends on skill diversity (different base for different combinations)
  let atsScore = 45 + (foundSkills.length * 2); // Base 45-61
  
  // Skill quality scoring with multipliers based on depth
  let skillScore = 0;
  foundSkills.forEach(skill => {
    const depth = skillCounts[skill] || 1;
    if (depth >= 3) skillScore += 6;
    else if (depth === 2) skillScore += 4;
    else skillScore += 2;
  });
  atsScore += Math.min(skillScore, 28);
  
  // Content density (0-14 points) - more sensitive
  const densityScore = Math.floor(words.length / 50);
  atsScore += Math.min(densityScore, 14);
  
  // Vocabulary diversity (0-10 points)
  const vocabScore = Math.floor(uniqueWordCount / 10);
  atsScore += Math.min(vocabScore, 10);
  
  // Content quality - weighted factors
  atsScore += hasProjects ? 6 : 1;
  atsScore += hasEducation ? 5 : 1;
  atsScore += hasInternship ? 6 : 1;
  atsScore += hasLinks ? 5 : 0;
  atsScore += hasMetrics ? 6 : 1;
  atsScore += certifications ? 5 : 0;
  atsScore += leadershipKeywords ? 4 : 0;
  atsScore += achievementKeywords ? 4 : 0;
  
  // Formatting quality (0-6 points)
  atsScore += Math.min(Math.floor(bulletCount / 2), 3);
  atsScore += Math.min(Math.floor(lineCount / 10), 3);
  
  // STRONG Hash-based variation with multiple seeds (0-25 points)
  const variation1 = Math.abs((hashSeed1 * 23) % 25);
  const variation2 = Math.abs((hashSeed2 * 19) % 15);
  const variation3 = Math.abs((hashSeed3 * 11) % 10);
  
  // Use whichever hash gives maximum variation
  const maxVariation = Math.max(variation1, variation2, variation3);
  atsScore += maxVariation;
  
  // Additional text-based variation
  atsScore += Math.abs((text.length * 7) % 13);
  atsScore += Math.abs((uniqueWordCount * 11) % 11);

  atsScore = Math.min(95, Math.max(42, atsScore));

  const allMissing = [
    'System Design',
    'AWS/Cloud Platforms',
    'Docker & Kubernetes',
    'CI/CD Pipelines',
    'Microservices Architecture'
  ];

  const missingSkills = allMissing.filter((_, idx) => (words.length + foundSkills.length + idx) % 2 === 0);

  const strengths = [
    hasProjects ? 'Strong project experience' : 'Relevant technical content present',
    hasEducation ? 'Education section is included' : 'Structured resume layout',
    hasInternship ? 'Practical experience highlighted' : 'Good technical skill coverage',
    hasLinks ? 'Portfolio or profile links are present' : 'Professional presentation'
  ];

  const weaknesses = [
    !hasLinks ? 'Add GitHub/LinkedIn links' : 'Could strengthen project impact statements',
    !hasNumbers ? 'Add measurable results and numbers' : 'Could improve keyword density',
    foundSkills.length < 4 ? 'Add more job-relevant technical keywords' : 'Highlight leadership and teamwork more clearly'
  ];

  return JSON.stringify({
    atsScore,
    missingSkills,
    strengths,
    weaknesses,
    suggestions: [
      'Add GitHub and LinkedIn links near the top of the resume',
      'Quantify your project impacts with numbers and outcomes',
      'Use stronger keywords from the job description',
      'Add a concise professional summary',
      'Include certifications, achievements, and leadership experience',
      'Describe the technical challenge and result for each project'
    ]
  });
};

// Generate MCQ interview questions with options
const generateMCQQuestions = (role, difficulty) => {
  const questionBank = {
    'Frontend Developer': {
      easy: [
        {
          question: 'What does HTML stand for?',
          options: ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language'],
          correct: 0
        },
        {
          question: 'Which of these is a CSS property?',
          options: ['font-size', 'textsize', 'fontsize', 'text-property'],
          correct: 0
        },
        {
          question: 'What is the purpose of JavaScript?',
          options: ['To add interactivity to web pages', 'To style web pages', 'To create servers', 'To manage databases'],
          correct: 0
        },
        {
          question: 'What does DOM stand for?',
          options: ['Document Object Model', 'Data Object Module', 'Digital Output Manager', 'Domain Object Model'],
          correct: 0
        },
        {
          question: 'Which React hook manages component state?',
          options: ['useState', 'useEffect', 'useContext', 'useReducer'],
          correct: 0
        },
        {
          question: 'What is responsive design?',
          options: ['Design that adapts to different screen sizes', 'Design that responds to user clicks', 'Design with animations', 'Design that loads quickly'],
          correct: 0
        },
        {
          question: 'Which CSS framework is most popular?',
          options: ['Tailwind CSS', 'Bootstrap', 'Foundation', 'Semantic UI'],
          correct: 1
        },
        {
          question: 'What is flexbox used for?',
          options: ['Flexible box layout in CSS', 'Flexible JavaScript libraries', 'Flexible databases', 'Flexible server responses'],
          correct: 0
        },
        {
          question: 'What does REST stand for?',
          options: ['Representational State Transfer', 'Remote Execution Standard Transfer', 'Request State Transfer', 'Response Enhancement Standard'],
          correct: 0
        },
        {
          question: 'What is a component in React?',
          options: ['A reusable piece of UI', 'A server function', 'A database table', 'A styling sheet'],
          correct: 0
        }
      ],
      medium: [
        {
          question: 'What is the virtual DOM in React?',
          options: ['An in-memory representation of the real DOM', 'A fake DOM for testing', 'A DOM in virtual machines', 'An alternative to real DOM'],
          correct: 0
        },
        {
          question: 'How do you optimize React performance?',
          options: ['Use memo, lazy loading, and code splitting', 'Add more CSS', 'Use more JavaScript', 'Increase server power'],
          correct: 0
        },
        {
          question: 'What is the purpose of useEffect?',
          options: ['Handle side effects in functional components', 'Add styling effects', 'Create visual effects', 'Manage animations'],
          correct: 0
        },
        {
          question: 'What are props in React?',
          options: ['Parameters passed to components', 'Component properties in CSS', 'Property management system', 'Protocol properties'],
          correct: 0
        },
        {
          question: 'What is state in React?',
          options: ['Data that determines component behavior and can change', 'Static data in components', 'Component status indicators', 'Server status'],
          correct: 0
        },
        {
          question: 'How would you pass data from child to parent component?',
          options: ['Using callback functions', 'Using props directly', 'Using global variables', 'Using localStorage'],
          correct: 0
        },
        {
          question: 'What is event delegation?',
          options: ['Using event bubbling to handle events on parent elements', 'Delegating events to other developers', 'Creating custom events', 'Removing event listeners'],
          correct: 0
        },
        {
          question: 'What is the difference between == and === in JavaScript?',
          options: ['=== is strict equality, == is loose equality', 'They are the same', '== is faster', '=== is for strings only'],
          correct: 0
        },
        {
          question: 'What are Higher Order Components (HOC)?',
          options: ['Functions that take a component and return an enhanced component', 'Components with high complexity', 'Top-level components', 'Components in upper directories'],
          correct: 0
        },
        {
          question: 'What is the purpose of keys in React lists?',
          options: ['Help React identify which items have changed', 'Encrypt data in lists', 'Sort list items', 'Style list items'],
          correct: 0
        }
      ],
      hard: [
        {
          question: 'Explain the React reconciliation algorithm (diffing)',
          options: ['Process of comparing old and new virtual DOM to update real DOM efficiently', 'Aligning components in a line', 'Reconciling state and props', 'Merging multiple components'],
          correct: 0
        },
        {
          question: 'What is the purpose of Context API?',
          options: ['Manage global state without prop drilling', 'Create HTTP contexts', 'Manage database contexts', 'Handle error contexts'],
          correct: 0
        },
        {
          question: 'How would you implement lazy loading of components?',
          options: ['Using React.lazy and Suspense', 'Using setTimeout', 'Using setInterval', 'Using async/await'],
          correct: 0
        },
        {
          question: 'What are controlled components in React?',
          options: ['Form elements whose values are controlled by React state', 'Components that control other components', 'Main application components', 'Components with restricted access'],
          correct: 0
        },
        {
          question: 'How do you handle async operations in useEffect?',
          options: ['Create async function inside useEffect and call it', 'Make useEffect itself async', 'Use promises directly', 'Use setTimeout'],
          correct: 0
        },
        {
          question: 'What is the difference between shallow and deep cloning?',
          options: ['Shallow copies only top level, deep copies nested objects', 'Shallow is for CSS, deep is for JavaScript', 'They are the same', 'Shallow is faster always'],
          correct: 0
        },
        {
          question: 'How would you optimize a list of 10000 items?',
          options: ['Use virtualization/windowing libraries', 'Render all at once', 'Use pagination with no limits', 'Use filtering only'],
          correct: 0
        },
        {
          question: 'What is the render phase vs commit phase in React?',
          options: ['Render: calculating changes, Commit: applying to DOM', 'Both are the same', 'Render: styling, Commit: rendering', 'Render: backend, Commit: frontend'],
          correct: 0
        },
        {
          question: 'How do you prevent unnecessary re-renders?',
          options: ['Use useMemo, useCallback, React.memo', 'Disable React strict mode', 'Use more useState', 'Use global variables'],
          correct: 0
        },
        {
          question: 'What is the difference between useCallback and useMemo?',
          options: ['useCallback memoizes functions, useMemo memoizes values', 'useMemo is for functions, useCallback is for values', 'They are identical', 'useCallback is deprecated'],
          correct: 0
        }
      ]
    },
    'Backend Developer': {
      easy: [
        {
          question: 'What is an API?',
          options: ['Application Programming Interface', 'Automated Program Interface', 'Advanced Protocol Interface', 'Application Process Integration'],
          correct: 0
        },
        {
          question: 'What does REST stand for?',
          options: ['Representational State Transfer', 'Remote Execution Standard', 'Request Enhancement System', 'Resource Exchange Standard'],
          correct: 0
        },
        {
          question: 'What is a database?',
          options: ['Organized collection of data', 'Collection of databases', 'A type of server', 'A programming language'],
          correct: 0
        },
        {
          question: 'What is SQL used for?',
          options: ['Managing relational databases', 'Creating websites', 'Writing JavaScript', 'Managing files'],
          correct: 0
        },
        {
          question: 'What is Express.js?',
          options: ['Node.js web framework', 'JavaScript database', 'Frontend library', 'CSS framework'],
          correct: 0
        },
        {
          question: 'What is MongoDB?',
          options: ['NoSQL database', 'SQL database', 'Web framework', 'Programming language'],
          correct: 0
        },
        {
          question: 'What does CRUD stand for?',
          options: ['Create, Read, Update, Delete', 'Create, Request, Update, Download', 'Configure, Route, Update, Deploy', 'Create, Retrieve, Upload, Delete'],
          correct: 0
        },
        {
          question: 'What is authentication?',
          options: ['Verifying user identity', 'Authorizing access', 'Encrypting data', 'Managing sessions'],
          correct: 0
        },
        {
          question: 'What is a middleware?',
          options: ['Software that processes requests between client and server', 'Middle layer of a database', 'Intermediate programming language', 'Middle component of UI'],
          correct: 0
        },
        {
          question: 'What is HTTP?',
          options: ['Hypertext Transfer Protocol', 'High Tech Transfer Protocol', 'Home Transfer Protocol', 'Hyperlinks Transfer Process'],
          correct: 0
        }
      ],
      medium: [
        {
          question: 'What is the difference between SQL and NoSQL?',
          options: ['SQL is relational, NoSQL is non-relational', 'They are the same', 'NoSQL is older', 'SQL is for web only'],
          correct: 0
        },
        {
          question: 'How do you handle errors in Express?',
          options: ['Using error handling middleware', 'Ignoring errors', 'Using try-catch only', 'Using console.log'],
          correct: 0
        },
        {
          question: 'What is database normalization?',
          options: ['Organizing data to reduce redundancy', 'Making database faster', 'Creating backups', 'Compressing data'],
          correct: 0
        },
        {
          question: 'What are indexes in databases?',
          options: ['Data structures that speed up query retrieval', 'Lists of data', 'Backup systems', 'Primary keys'],
          correct: 0
        },
        {
          question: 'What is the N+1 query problem?',
          options: ['Making N+1 database queries when you could make 1', 'Mathematical formula in databases', 'Type of database error', 'Query optimization technique'],
          correct: 0
        },
        {
          question: 'What is caching?',
          options: ['Storing frequently accessed data for faster retrieval', 'Clearing browser data', 'Database backup method', 'Server configuration'],
          correct: 0
        },
        {
          question: 'What is OAuth?',
          options: ['Open standard for authentication', 'Old authentication method', 'Output authentication', 'Optional authorization'],
          correct: 0
        },
        {
          question: 'What are transactions in databases?',
          options: ['Group of operations treated as a single unit', 'Database transfers', 'Server transactions', 'File transfers'],
          correct: 0
        },
        {
          question: 'What is RESTful API design?',
          options: ['Following REST principles for API design', 'Using REST database', 'Resting the server', 'REST configuration'],
          correct: 0
        },
        {
          question: 'What is rate limiting?',
          options: ['Limiting number of requests per time unit', 'Limiting server power', 'Limiting data size', 'Limiting users'],
          correct: 0
        }
      ],
      hard: [
        {
          question: 'How do you implement pagination?',
          options: ['Using limit and offset in queries', 'Showing all data at once', 'Using client-side filtering', 'Using database views'],
          correct: 0
        },
        {
          question: 'What is database sharding?',
          options: ['Horizontal partitioning of data across multiple databases', 'Breaking a single database', 'Copying database data', 'Database backup method'],
          correct: 0
        },
        {
          question: 'How do you ensure data consistency?',
          options: ['Using transactions, constraints, and validation', 'Ignoring conflicts', 'Using backups only', 'Manual checking'],
          correct: 0
        },
        {
          question: 'What is connection pooling?',
          options: ['Reusing database connections for efficiency', 'Pooling user connections', 'Connecting multiple databases', 'Connection tracking'],
          correct: 0
        },
        {
          question: 'How do you handle concurrency in databases?',
          options: ['Using locks, MVCC, or isolation levels', 'Ignoring concurrent access', 'Using single-threaded approach', 'Using queues only'],
          correct: 0
        },
        {
          question: 'What is the difference between SQL joins?',
          options: ['INNER: matching records, LEFT/RIGHT/FULL: include non-matching', 'They all do the same', 'JOINs are deprecated', 'Joins are for NoSQL only'],
          correct: 0
        },
        {
          question: 'How do you optimize database queries?',
          options: ['Using indexes, query analysis, and proper schema design', 'Just adding more memory', 'Using larger databases', 'Disabling constraints'],
          correct: 0
        },
        {
          question: 'What is eventual consistency?',
          options: ['Data becomes consistent over time in distributed systems', 'Data is never consistent', 'Consistency at end of day', 'Final database backup'],
          correct: 0
        },
        {
          question: 'How do you implement soft deletes?',
          options: ['Mark records with deleted flag instead of removing', 'Actually deleting records', 'Using trash folders', 'Using backup databases'],
          correct: 0
        },
        {
          question: 'What is database replication?',
          options: ['Copying database to multiple servers for redundancy', 'Duplicating data in one database', 'Backing up data', 'Archiving data'],
          correct: 0
        }
      ]
    }
  };

  const roleQuestions = questionBank[role] || questionBank['Frontend Developer'];
  const questions = roleQuestions[difficulty.toLowerCase()] || roleQuestions.medium;
  
  return JSON.stringify({ questions });
};

const getMockResumeAnalysis = () => {
  return JSON.stringify({
    atsScore: 72,
    missingSkills: ['Docker', 'Kubernetes', 'AWS', 'System Design'],
    strengths: ['Strong programming fundamentals', 'Good project experience', 'Multiple internships', 'Technical certifications'],
    weaknesses: ['Limited cloud experience', 'Missing DevOps knowledge', 'No public contributions'],
    suggestions: ['Add Docker projects', 'Get AWS certified', 'Contribute to open source', 'Build GitHub portfolio']
  });
};

const askGemini = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is missing, using local dynamic fallbacks');
    // If prompt contains a resume text, extract it and run the local dynamic analyzer
    if (/resume text\s*:/i.test(prompt) || /ATS/i.test(prompt)) {
      const match = prompt.match(/resume text\s*:\s*([\s\S]*)/i);
      const resumeText = match ? match[1].trim() : prompt;
      return generateDynamicResumeAnalysis(resumeText);
    }

    // If prompt requests interview questions, attempt to parse role/difficulty and generate locally
    if (/interview questions/i.test(prompt) || /generate interview questions/i.test(prompt)) {
      const roleMatch = prompt.match(/role\s+([A-Za-z\s]+)/i);
      const difficultyMatch = prompt.match(/(Easy|Medium|Hard)/i);
      const role = roleMatch ? roleMatch[1].trim() : 'Frontend Developer';
      const difficulty = difficultyMatch ? difficultyMatch[1] : 'Medium';
      return generateMCQQuestions(role, difficulty);
    }

    // Generic fallback
    return getMockResumeAnalysis();
  }

  try {
    const response = await axios.post(
      `${geminiUrl}?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          topP: 0.95,
          maxOutputTokens: 2048
        }
      },
      {
        headers: { 'Content-Type': 'application/json' }
      }
    );

    const text =
      response.data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n') || '';

    if (!text) {
      console.warn('Gemini returned empty response, using mock data');
      if (prompt.includes('ATS') || prompt.includes('resume')) {
        return getMockResumeAnalysis();
      } else if (prompt.includes('interview questions')) {
        const difficultyMatch = prompt.match(/(\w+)\s+difficulty/i);
        const difficulty = difficultyMatch ? difficultyMatch[1] : 'Medium';
        return generateMCQQuestions('Frontend Developer', difficulty);
      }
    }

    return extractJsonBlock(text);
  } catch (error) {
    console.warn('Gemini API error, using mock data:', error.message);
    if (prompt.includes('ATS') || prompt.includes('resume')) {
      return getMockResumeAnalysis();
    } else if (prompt.includes('interview questions')) {
      const difficultyMatch = prompt.match(/(\w+)\s+difficulty/i);
      const difficulty = difficultyMatch ? difficultyMatch[1] : 'Medium';
      return generateMCQQuestions('Frontend Developer', difficulty);
    }
    throw error;
  }
};

module.exports = { askGemini, generateDynamicResumeAnalysis, generateMCQQuestions };
