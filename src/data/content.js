/**
 * Central portfolio content configuration.
 * Update your name, bio, skills, projects, links, and globe pin here.
 */
export const PORTFOLIO = {
  brand: {
    monogram: 'UM',
    name: 'Utkarsh Mishra',
    role: 'Aspiring python developer and Ai/Ml enthusiast',
    availability: 'Available for work',
    year: 2026,
  },

  hero: {
    eyebrow: 'Creative developer & software engineer',
    titlePrefix: 'Building ',
    titleHighlight: 'interactive',
    titleSuffix: ' software for the modern web.',
    subtitle:
      'As a first year student @NIT Patna, I craft resilient full-stack systems, AI/ML interfaces, and fluid digital products that feel as fast as they look sharp, doing DSA in c++ and photography as part time hobby.',
    hint: 'Move your cursor to tilt the 3D laptop · Hover any orbiting skill',
  },

  about: {
    heading: 'Engineering clarity with creative depth.',
    text: 'From distributed APIs to custom shaders, I bridge systems engineering and tactile interaction design so products scale cleanly and delight users on every frame.',
    metrics: [
      { value: '1+', label: 'Years building' },
      { value: '5+', label: 'languages mastered' },
      { value: '20+', label: 'dsa problems solved' },
      { value: '<24h', label: 'Reply window' },
    ],
  },

  /**
   * Skills orbiting the 3D hero laptop.
   * ring: 0 (inner tilted), 1 (middle tilted), 2 (outer tilted)
   */
  skills: [
    { name: 'Three.js', color: '#38bdf8', ring: 0 },
    { name: 'c++', color: '#60a5fa', ring: 0 },
    { name: 'React', color: '#22d3ee', ring: 0 },
    { name: 'Node.js', color: '#34d399', ring: 1 },
    { name: 'AI/ML', color: '#a78bfa', ring: 1 },
    { name: 'pandas', color: '#818cf8', ring: 1 },
    { name: 'Python', color: '#fbbf24', ring: 1 },
    { name: 'Next.js', color: '#e2e8f0', ring: 2 },
    { name: 'docker', color: '#38bdf8', ring: 2 },
    { name: 'html', color: '#f472b6', ring: 2 },
    { name: 'css', color: '#c084fc', ring: 2 },
    { name: 'Vite', color: '#a3e635', ring: 2 },
  ],

  /**
   * Projects rendered as 3D flip cards driven by scroll progress.
   */
  projects: [
    {
      index: '01',
      title: 'Alexa ',
      category: 'Ai assistant · Real-time',
      teaser: 'Real-time AI assistant that understands context, executes commands, work with your files.',
      description:
        'Built a context-aware AI assistant with real-time speech recognition, command execution, and file interaction using OpenAI APIs, WebSockets, and a custom NLP pipeline.',
      impact: '60fps @ 1.2M points',
      tech: ['python', 'pyttsx3', 'ChatGPT', 'pywhatkit'],
      accent: '#38bdf8',
      accentSecondary: '#818cf8',
      artwork: 'waves',
      //liveUrl: 'https://example.com/nebula',
      //repoUrl: 'https://github.com/example/nebula-analytics',
    },
    {
      index: '02',
      title: 'Music Player',
      category: 'Basic · python',
      teaser: 'Music player with GUI and basic functionalities like play, pause, stop, next, previous, volume control, and playlist management.',
      description:
        'Developed a user-friendly music player application with a graphical interface, allowing users to manage and play their music library seamlessly.',
      impact: '42% faster LCP',
      tech: ['tkinter', 'python', 'Pygame', 'filedialog'],
      accent: '#818cf8',
      accentSecondary: '#c084fc',
      artwork: 'grid',
      //liveUrl: 'https://example.com/pulse',
      //repoUrl: 'https://github.com/example/pulse-commerce',
    },
    {
      index: '03',
      title: 'Auto Email Sender',
      category: 'Automation · python',
      teaser: 'Automates the process of sending emails with Python.',
      description:
        'Created a Python script that automates email sending, allowing users to send personalized emails to multiple recipients efficiently.',
      impact: '2.4k GitHub stars',
      tech: ['smtplib', 'python', 'emailmessage', 'pyttsx3'],
      accent: '#22d3ee',
      accentSecondary: '#34d399',
      artwork: 'orbits',
      //liveUrl: 'https://example.com/shaderlab',
      //repoUrl: 'https://github.com/example/shaderlab',
    },
    {
      index: '04',
      title: 'Alarm Clock',
      category: 'time · python',
      teaser: 'A simple alarm clock application built with Python that allows users to set alarms and receive notifications.',
      description:
        'Developed a Python-based alarm clock application that enables users to set alarms, receive notifications, and manage their wake-up schedules effectively.',
      impact: '12ms sync latency',
      tech: ['python', 'playsound', 'tkinter', 'datetime'],
      accent: '#a78bfa',
      accentSecondary: '#f472b6',
      artwork: 'nodes',
      //liveUrl: 'https://example.com/orbit-docs',
      //repoUrl: 'https://github.com/example/orbit-docs',
    },
  ],

  contact: {
    email: 'mishrautkarsh050@gmail.com',
    locationLabel: 'Patna, IN',
    timezone: 'Asia/Kolkata',
    timezoneShort: 'IST',
    homeCoords: {
      lat: 25.5941,
      lng: 85.1376,
      label: 'Patna, IN',
    },
    hubs: [
      { lat: 51.5074, lng: -0.1278, label: 'London' },
      { lat: 40.7128, lng: -74.006, label: 'New York' },
      { lat: 37.7749, lng: -122.4194, label: 'San Francisco' },
      { lat: 35.6762, lng: 139.6503, label: 'Tokyo' },
      { lat: 1.3521, lng: 103.8198, label: 'Singapore' },
      { lat: -33.8688, lng: 151.2093, label: 'Sydney' },
    ],
    socials: [
      { label: 'GitHub', url: 'https://github.com/cypherpyhtox', icon: 'github' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/utkarsh-mishra-8756a1430/', icon: 'linkedin' },
      { label: 'LeetCode', url: 'https://leetcode.com/u/cypher_9/', icon: 'leetcode' },
      { label: 'Instagram', url: 'https://www.instagram.com/utkarsh.visual/', icon: 'instagram' },
    ],
  },
};
