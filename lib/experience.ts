export type HighlightLink = {
  label: string;
  href: string;
};

export type ExperienceEntry = {
  org: string;
  meta?: string;
  title: string;
  impact?: string;
  bullets: string[];
  highlights?: HighlightLink[];
};

export type SubRole = {
  title: string;
  meta: string;
  bullets: string[];
};

export type EducationEntry = {
  school: string;
  meta: string;
  degree: string;
};

export const workExperience: ExperienceEntry[] = [
  {
    org: "Joseph Wang Laboratory, UC San Diego",
    meta: "Jul 2026 - Present · La Jolla, California",
    title: "Research Assistant – Wearable Biosensors",
    bullets: [
      "Conducting research on wearable physiological and biochemical monitoring under Dr. Joseph Wang, including the NBE ear-worn coin board project.",
      "Designing embedded sensing hardware and biosignal-processing methods for compact wearable systems.",
      "Studying microneedle electrode fabrication, including sputter deposition of conductive metal coatings for electrochemical sensing.",
      "Exploring high-resolution resin 3D printing to fabricate microneedle arrays with micrometer-scale features."
    ]
  },
  {
    org: "MediumAI",
    meta: "Jan 2023 - Dec 2025 · Toronto, Ontario, Canada",
    title: "Co-Founder and Software Engineer",
    bullets: [
      "Developed Python/TypeScript backend services for multilingual medical transcription and documentation; improved Mandarin and Cantonese transcription accuracy by 10%.",
      "Containerized services with Docker and maintained Kubernetes deployments and CI/CD pipelines on Azure AKS, reducing deployment time by 40%."
    ],
    highlights: [
      { label: "The Product of MediumAI", href: "https://medium-ai-scribe.squarespace.com/scribe-family-doctor" },
      {
        label: "First-success post",
        href: "https://www.linkedin.com/posts/justinlinkk_on-november-20-mcmaster-universitys-entrepreneurial-activity-7265823373262221312-10pO"
      },
      { label: "New voice agent project", href: "https://talktomedi.com/" }
    ]
  },
  {
    org: "Sun Yat-sen University",
    meta: "May 2023 - Aug 2023 · Guangzhou, China",
    title: "Computer Science Research Assistant Intern",
    bullets: [
      "Developed Python MLP models with NVIDIA Modulus to simulate physical phenomena and solve differential equations, reducing computation time by 12% with accuracy comparable to a MATLAB baseline.",
      "Built STL-to-point-cloud conversion and 3D-scan visualization workflows using Open3D and ParaView to support simulation preparation and identify structural features and simulation errors."
    ]
  }
];

export const ieeeSubroles: SubRole[] = [
  {
    title: "Branch Treasurer",
    meta: "May 2024 - May 2025",
    bullets: [
      "Managed financial activities including maintaining balanced accounts, preparing budget for the Student Branch Annual Plan, overseeing fundraiser efforts, and directing office and laboratory inventory management."
    ]
  },
  {
    title: "Branch Vice-Chair",
    meta: "May 2023 - May 2024",
    bullets: [
      "Engaged in Student Branch meetings, resolving conflicts related to branch management between the main team and chapter executives.",
      "Organized technical workshops including soldering and eye-tracking training; supervised lab instruments and provided hardware/embedded design guidance for capstone projects."
    ]
  }
];

export const roboMasterRole: SubRole = {
  title: "Computer Vision Engineer",
  meta: "Sep 2022 - Aug 2023",
  bullets: [
    "Used a YOLOv5 model with a custom dataset to build an object-tracking pipeline; deployed on Jetson with UART-based communication to the main controller.",
    "Trained and tested convolutional neural networks on Jetson for object detection across diverse environments."
  ]
};

export const educationHistory: EducationEntry[] = [
  {
    school: "University of California, San Diego",
    meta: "Sept 2025 - Present",
    degree: "M.S. in Computer Engineering"
  },
  {
    school: "McMaster University",
    meta: "Sept 2020 - June 2025",
    degree: "B.Eng. in Electrical Engineering & Management"
  }
];

export const awards = [
  "Dean's Honour List (2025, 2023, 2021)",
  "McMaster Honour Award (2020)"
];

export const scholarshipAward = {
  label: "Dr. Rudolf De Buda Scholarship (2025)",
  href: "https://www.scholarshipca.com/scholarships/mcmaster-university-dr-rudolf-de-buda-scholarship-2024"
};
