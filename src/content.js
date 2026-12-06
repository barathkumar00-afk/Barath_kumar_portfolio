// Single source of truth for portfolio facts and site copy.
// Facts here are real. Design labels are kept beside them so nothing is invented in components.

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} name
 * @property {string} title
 * @property {string} field
 * @property {string} visual
 * @property {string} description
 * @property {string[]} technologies
 * @property {string} [repository]
 * @property {string} [repoLabel]
 * @property {string} [disclaimer]
 * @property {string[]} [features]
 * @property {string} status
 * @property {string} [tagline]
 */

export const site = {
  name: 'Barath Kumar',
  role: 'Second-year B.Tech / AI and ML',
  email: 'barathkumareswaran@gmail.com',
  github: 'https://github.com/barathkumar00-afk',
  linkedin: 'https://www.linkedin.com/in/barath-kumar-e-65512b446/',
  education: {
    degree: 'B.Tech / Artificial Intelligence and Machine Learning',
    year: 'Second year',
    cgpa: '8.54 / 10',
    graduation: '2029',
  },
  bio: 'I study artificial intelligence and machine learning. I build small, working things with Python, Java, and sensor data, and I keep the scope honest.',
  about: [
    'I work on small systems where the data has a job to do: reading sensor conditions, checking a model, or keeping a queue in order. I would rather ship one clear thing than describe ten vague ones.',
    'If you want to talk about a project, ask a technical question, or suggest a collaboration, email is the fastest way to reach me.',
  ],
};

export const skills = [
  {
    title: 'Programming and data',
    verb: 'Read, clean, plot.',
    skills: ['Python', 'Java', 'NumPy', 'Pandas', 'Matplotlib'],
  },
  {
    title: 'Machine learning',
    verb: 'Frame, train, evaluate.',
    skills: [
      'Regression fundamentals',
      'Data preprocessing',
      'Exploratory Data Analysis',
      'Model evaluation',
      'Scikit-learn',
    ],
  },
  {
    title: 'Development and tools',
    verb: 'Ship, connect, query.',
    skills: ['Git', 'GitHub', 'Streamlit', 'FastAPI', 'JavaFX', 'MySQL', 'JDBC'],
  },
];

export const timeline = [
  {
    when: '2025 – present',
    what: 'B.Tech / Artificial Intelligence and Machine Learning',
    detail: 'Second year. Current CGPA 8.54 / 10. Expected graduation 2029.',
  },
  {
    when: '2025 – 2027',
    what: 'Coursework / Python, Java, NumPy, Pandas',
    detail: 'Core programming and data coursework. Regression fundamentals and exploratory data analysis.',
  },
  {
    when: '2024 – 2025',
    what: 'School / Mathematics and physics',
    detail: 'Prepared for engineering entrance. Built the habit of breaking a problem into small parts.',
  },
];

/** @type {Project[]} */
export const projects = [
  {
    id: 'firevision',
    name: 'FireVision AI',
    title: 'TinyML-based predictive fire risk detection and smart prevention system',
    field: 'Sensor + ML',
    visual: 'fire',
    tagline: 'Predict. Prevent. Protect.',
    description:
      'An AI and IoT project that monitors environmental conditions and flags potential fire risk using sensor data and machine learning.',
    technologies: [
      'Python',
      'Machine Learning',
      'ESP32',
      'DHT22',
      'MQ-2 Gas Sensor',
      'Streamlit',
      'Computer Vision experimentation',
    ],
    repository: 'https://github.com/Aswin-GB/firevisionai',
    repoLabel: 'Aswin-GB / firevisionai',
    status: 'Built with a team. Repository linked.',
  },
  {
    id: 'brain-disease',
    name: 'Brain Disease AI',
    title: 'Brain Disease AI',
    field: 'Research + retrieval',
    visual: 'brain',
    description:
      'A research and development project exploring brain disease-related data with machine learning approaches.',
    technologies: ['Python', 'FastAPI', 'NumPy', 'Pandas', 'FAISS'],
    repository: 'https://github.com/barathkumar00-afk/mmai-papers',
    repoLabel: 'barathkumar00-afk / mmai-papers',
    disclaimer: 'Research and development project. Not clinically validated. Not intended for medical diagnosis.',
    status: 'Research project. Repository linked.',
  },
  {
    id: 'smart-queue',
    name: 'Smart Queue Management System',
    title: 'Smart Queue Management System',
    field: 'Java application',
    visual: 'queue',
    description:
      'A Java-based digital queue management application that manages queue tokens and different user roles.',
    technologies: ['Java', 'JavaFX', 'FXML', 'CSS', 'MySQL', 'JDBC', 'Maven'],
    features: ['USER, STAFF, and ADMIN roles', 'Digital queue token generation', 'Queue management workflow'],
    status: 'Repository not provided.',
  },
];

export const nav = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Education' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
];

// The generated thermal film is checked in under public/media.
// Replace these three paths to use another film. Keep both formats under 3 MB.
export const media = {
  heroVideo: {
    webm: '/media/thermal.webm',
    mp4: '/media/thermal.mp4',
    poster: '/media/thermal-poster.jpg',
  },
};

export const copy = {
  loading: 'Loading portfolio',
  menu: 'Menu',
  close: 'Close',
  skip: 'Skip to content',
};
