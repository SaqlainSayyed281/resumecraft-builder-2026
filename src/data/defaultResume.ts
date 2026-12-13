import { ResumeData } from '../types/resume';

export const defaultResumeData: ResumeData = {
  personalInfo: {
    fullName: "Alex Morgan",
    professionalTitle: "Senior Full Stack Software Engineer",
    email: "alex.morgan@example.com",
    phone: "+1 (555) 234-5678",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexmorgan-dev",
    portfolio: "alexmorgan.dev",
    github: "github.com/alexmorgan",
    profilePhoto: ""
  },
  templateId: "modern",
  sections: [
    {
      id: "sec-summary",
      title: "Professional Summary",
      order: 1,
      visible: true,
      fields: [
        {
          id: "field-summary-1",
          label: "Profile Overview",
          type: "long_text",
          value: "Innovative Senior Full Stack Engineer with 7+ years of experience designing scalable web applications, distributed microservices, and modern cloud architectures. Proven track record of leading cross-functional engineering teams, optimizing application performance by 40%, and delivering high-impact products using React, Node.js, TypeScript, and AWS."
        }
      ]
    },
    {
      id: "sec-work",
      title: "Work History",
      order: 2,
      visible: true,
      fields: [
        {
          id: "field-work-1",
          label: "Apex Cloud Technologies — Senior Software Engineer (San Francisco, CA | Jan 2022 - Present)",
          type: "multiple_entries",
          value: "",
          entries: [
            "Architected and deployed high-throughput microservices using Node.js, TypeScript, and GraphQL, serving over 2M active monthly users.",
            "Spearheaded frontend migration to React and Vite, reducing initial page load times by 45% and elevating customer satisfaction metrics.",
            "Mentored a team of 6 junior and mid-level engineers, establishing robust CI/CD pipelines and automated testing standards."
          ]
        }
      ]
    },
    {
      id: "sec-skills",
      title: "Technical Skills",
      order: 3,
      visible: true,
      fields: [
        {
          id: "field-skills-1",
          label: "Core Technologies",
          type: "short_text",
          value: "TypeScript, JavaScript (ES6+), Python, React, Node.js, Express, Next.js, HTML5, CSS3, Tailwind"
        }
      ]
    },
    {
      id: "sec-edu",
      title: "Education",
      order: 4,
      visible: true,
      fields: [
        {
          id: "field-edu-1",
          label: "B.S. in Computer Science — University of California, Berkeley (May 2019)",
          type: "short_text",
          value: "GPA: 3.85 / 4.0 • Honors Graduate"
        }
      ]
    }
  ],
  themeSettings: {
    fontFamily: "Inter",
    accentColor: "#2563eb",
    spacingDensity: "normal",
    showPhoto: false
  }
};
