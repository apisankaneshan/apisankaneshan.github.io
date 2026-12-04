import { V2Link, V2Project } from "@/types/v2";

export const FORM_ENDPOINT = "https://formspree.io/f/xknawpar";
export const RESUME_HREF = "/documents/Apisan%20Kaneshan%20Resume.pdf";
export const RESUME_NAME = "Apisan Kaneshan Resume.pdf";

export const PROJECTS: V2Project[] = [
  {
    title: "QueueView",
    tag: "Live Streaming Application",
    description:
      "A live streaming application built with a focus on real-time video processing and scalable cloud infrastructure.",
    stack: ["Node.js", "C", "Python", "FFMPEG", "AWS"],
    href: "https://github.com/queueviewDevs",
    icon: "video",
  },
  {
    title: "Waste Classification App",
    tag: "Computer Vision",
    description:
      "A computer vision application that classifies waste materials to promote proper recycling and waste management.",
    stack: ["Python", "OpenCV", "TensorFlow"],
    href: "https://github.com/apisankaneshan/Waste_Classification_App",
    icon: "recycle",
  },
  {
    title: "AI Assistant",
    tag: "Speech Recognition",
    description:
      "An intelligent voice-enabled AI assistant featuring speech-to-text and text-to-speech capabilities.",
    stack: ["STT/TTS", "NLP", "Python"],
    href: "https://github.com/apisankaneshan/AI_Assistant",
    icon: "mic",
  },
  {
    title: "Guidance Counselor AI",
    tag: "Neural Networks",
    description:
      "An AI-powered guidance counselor that provides personalized school recommendations using neural networks.",
    stack: ["TensorFlow", "Llama 3.2", "React.js", "Node.js"],
    href: "https://github.com/apisankaneshan/TGP-School-Recommendation-NN",
    icon: "cap",
  },
];

export const CONTACT_LINKS: V2Link[] = [
  {
    label: "Email",
    value: "apisankaneshan@gmail.com",
    href: "mailto:apisankaneshan@gmail.com",
    external: false,
    icon: "mail",
  },
  {
    label: "GitHub",
    value: "github.com/apisankaneshan",
    href: "https://github.com/apisankaneshan",
    external: true,
    icon: "github",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/apisan",
    href: "https://www.linkedin.com/in/apisan/",
    external: true,
    icon: "linkedin",
  },
];
