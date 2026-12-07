/*============================================================================
  SUDHANVA SRISHA — PORTFOLIO
  Single source of truth for all owner content.
  Update this file when refreshing from LinkedIn; design/animation files stay
  untouched. See CLAUDE.md for the update workflow.
============================================================================*/

const DATA = {
  // Core identity
  name: "Sudhanva Srisha",
  tagline:
    "Pre-Final Year in Industrial Engineering and Management · RV College of Engineering, Bengaluru",
  bio:
    "Myself Sudhanva Srisha, A Junior Engineer in Mechanical Engineering and a student of Industrial Engineering & Management. My interests lie in business, CAD design, automation, and Industry 4.0, and I'm eager to apply my skills to develop innovative solutions. I'd be delighted to network with esteemed professionals, absorb valuable insights from their expertise, and contribute my own experiences. Let's partner to innovate and advance the engineering landscape together!",
  email: "Sudhanvasrisha007@gmail.com",
  location: "Greater Bengaluru Area",

  // Social links
  social: {
    github: "https://github.com/Bondx21",
    linkedin: "https://www.linkedin.com/in/sudhanva-srisha",
    youtube: "https://www.youtube.com/@BondYJ21",
    portfolio: "https://bondx21.github.io",
  },

  // Education (LinkedIn PDF, most recent first)
  education: [
    {
      school: "RV College Of Engineering",
      degree: "Bachelor of Engineering — BE, Industrial Engineering and Management",
      years: "2025 — 2028",
      location: "Greater Bengaluru Area",
      status: "Pre-Final Year",
    },
    {
      school: "KS POLYTECHNIC",
      degree: "Diploma, Mechanical Engineering",
      years: "2022 — 2025",
      location: "Greater Bengaluru Area",
      status: "Completed",
    },
    {
      school: "Sri Jnanakshi Vidyaniketan",
      degree: "LKG — 10th Std",
      years: "2010 — 2022",
      location: "Greater Bengaluru Area",
      status: "Completed",
    },
  ],

  // Experience (LinkedIn PDF)
  experience: [
    {
      role: "Student Intern",
      company: "Rao's Enterprises",
      years: "Dec 2024 — Mar 2025",
      location: "Bengaluru, Karnataka, India",
      description:
        "Gained hands-on industry experience across a range of technical domains — from hardware and printing systems to enterprise software and troubleshooting workflows. Worked directly with clients and internal teams to support day-to-day operations.",
      tasks: [
        "Digital printing",
        "Plotters",
        "AutoCAD",
        "Computer hardware assembly",
        "Software installation",
        "Tally ERP",
        "Software troubleshooting",
      ],
    },
  ],

  // Skills — used for the skills array and the animated marquee
  skills: [
    "AutoCAD",
    "CAD Design",
    "Tally ERP",
    "Digital Printing",
    "Plotters",
    "Hardware Assembly",
    "Software Troubleshooting",
    "Automation",
    "Industry 4.0",
    "Business Analysis",
    "Automotive Design",
    "Die & Fixture Design",
    "Computer-Aided Engineering (CAE)",
  ],

  // Languages
  languages: [
    { name: "Kannada", level: "Native or Bilingual" },
    { name: "Hindi", level: "Professional Working" },
    { name: "English", level: "Full Professional" },
  ],

  // Certifications
  certifications: [
    "Knowledge Management",
    "Composite Fabrication and Characterization Lab",
    "SOLIDWORKS Certifications",
    "Design, Technology and Innovation",
    "Ready Engineers",
  ],

  // Interests
  interests: [
    {
      name: "Industry 4.0",
      icon: "🏭",
      desc: "Exploring smart manufacturing, IoT integration, and the future of industrial automation.",
    },
    {
      name: "CAD Design",
      icon: "✏️",
      desc: "Creating precise engineering models and design drawings using AutoCAD and related tools.",
    },
    {
      name: "Automation",
      icon: "⚙️",
      desc: "Designing systems that reduce manual effort and improve efficiency in industrial processes.",
    },
    {
      name: "Business & Management",
      icon: "📊",
      desc: "Understanding how engineering decisions translate into business outcomes and organisational strategy.",
    },
  ],

  // Projects — 3 clearly labeled "coming soon" placeholders; add real ones here later
  projects: [
    {
      title: "Project One",
      subtitle: "Coming soon",
      desc: "An Industry 4.0 automation project. Add the real details in js/data.js.",
      status: "coming-soon",
    },
    {
      title: "Project Two",
      subtitle: "Coming soon",
      desc: "A CAD design and digital manufacturing showcase. Add the real details in js/data.js.",
      status: "coming-soon",
    },
    {
      title: "Project Three",
      subtitle: "Coming soon",
      desc: "A mechanical engineering & CAE case study. Add the real details in js/data.js.",
      status: "coming-soon",
    },
  ],

  // YouTube embed slot — populate VIDEO_IDS with real video IDs later
  youtube: {
    channel: "https://www.youtube.com/@BondYJ21",
    videoIds: [],
  },
};
