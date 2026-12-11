// Complete portfolio, CV, and LinkedIn data for Andi Wibowo

export const PROFILE = {
  firstName: "ANDI",
  lastName: "WIBOWO",
  fullName: "Andi Wibowo",
  shortName: "Andi",
  role: "Senior Backend Engineer",
  currentRole: "Senior Backend Developer at Archipelago International",
  tagline:
    "Senior backend engineer. I architect and build, from APIs to cloud. Crafting systems that scale fast and run sharper.",
  locationBadgeTop: "BASED IN BOGOR, ID,",
  locationBadgeBottom: "WORKING GLOBALLY",
  city: "BOGOR, INDONESIA",
  address: "Bogor, Jawa Barat 16730, Indonesia",
  estYear: "EST. 2014",
  yearsExperience: "13+",
  statusBadge: "OPEN FOR PROJECTS",
  email: "info.andiwibowo@gmail.com",
  altEmail: "mrandiiw@gmail.com",
  phone: "+62 896 0587 7681",
  cvPath: "mrandiw/img/cv.pdf",
  handle: "GITHUB/MRANDIW",
  editorialPhoto: "assets/img/andi-editorial.jpg",
  lanyardPhoto: "assets/img/andi-lanyard-photo.jpg",
  fallbackPhoto: "assets/img/andi-original.jpg",
  avatarMark: "assets/img/andi-avatar.jpg",
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/in/mrandiw/" },
    { name: "GitHub", url: "https://github.com/MrAndiw" },
    { name: "YouTube", url: "https://www.youtube.com/@CodeWithAndiw/videos" },
    { name: "Resume / CV", url: "mrandiw/img/cv.pdf" },
  ],
  aboutLeadHighlight: "an engineer who architects it and ships it.",
  aboutLeadRest:
    "For over thirteen years I've taken backend platforms, microservices, cloud pipelines, and full-stack web products from system design to production.",
  aboutParagraphs: [
    "Senior Backend Engineer with 13+ years of experience designing and building scalable, high-performance backend systems. Proficient in Go (Golang), PHP (Laravel, CodeIgniter), and JavaScript, with deep expertise across both monolithic and microservices architectures.",
    "Skilled in database design and optimization across relational systems (PostgreSQL, MySQL) and NoSQL solutions (MongoDB, Redis), alongside event-driven messaging with Apache Kafka and RabbitMQ to ensure data integrity and peak throughput at scale.",
    "Strong DevOps background architecting, deploying, and maintaining cloud infrastructure on AWS and GCP — including EC2, Lambda, ECS, CodeBuild, CodePipeline, Docker, and Kubernetes — delivering automated CI/CD pipelines and rock-solid production environments.",
    "Passionate about AI and emerging technologies, actively applying AI-driven workflows, Model Context Protocol (MCP), and agentic tooling to accelerate engineering productivity, elevate code quality, and mentor fellow developers on YouTube (@CodeWithAndiw).",
  ],
};

export const PROJECTS = [
  {
    id: "archipelago",
    title: "Archipelago Web & PBA Platform",
    client: "Archipelago International",
    category: "Platform & Cloud",
    filter: "platform",
    year: "2023–2026",
    role: "Senior Backend Developer",
    thumb: "mrandiw/img/clients/client-archi.jpeg",
    full: "mrandiw/img/clients/client-archi.jpeg",
    summary:
      "Architected Archipelago V2 web services, CMS & API for Powered By Archipelago (PBA) hotels, static website generation pipelines, and automated multi-hotel deployments on AWS (EC2, ECS, Lambda, CodeBuild).",
    stack: ["Go", "AWS", "Lambda", "ECS", "Static Gen", "CI/CD"],
    accent: "#00215B",
    link: "https://archipelagohotels.com",
  },
  {
    id: "satuconnect",
    title: "SatuConnect WhatsApp SaaS",
    client: "SatuConnect",
    category: "SaaS & API",
    filter: "platform",
    year: "2025",
    role: "Founder & Architect",
    thumb: "mrandiw/img/bg/bg-3.png",
    full: "mrandiw/img/bg/bg-3.png",
    summary:
      "Versatile WhatsApp Gateway SaaS enabling businesses to integrate booking apps, POS systems, and notifications via API with mass campaigns, smart chatbots, and automated workflows.",
    stack: ["Go", "REST API", "WebSocket", "Redis", "Docker"],
    accent: "#00215B",
    link: "https://www.linkedin.com/in/mrandiw/",
  },
  {
    id: "dbo-cms",
    title: "Depo Guna Bangunan CMS",
    client: "DBO · RebelWorks",
    category: "CMS & Microservices",
    filter: "cms",
    year: "2019–2023",
    role: "Back End Engineer",
    thumb: "mrandiw/img/portfolio/4.png",
    full: "mrandiw/img/portfolio/full/DBO.png",
    summary:
      "Enterprise internal website management and operations CMS built with Laravel and integrated with Golang microservices powering Indonesia's building material supply network.",
    stack: ["Laravel", "Go", "MySQL", "Redis", "Microservices"],
    accent: "#00215B",
    link: "https://dbo.id/id/",
  },
  {
    id: "dbo-salesman",
    title: "DBO Salesman App",
    client: "DBO · RebelWorks",
    category: "Mobile Backend",
    filter: "mobile",
    year: "2019–2023",
    role: "Back End Engineer",
    thumb: "mrandiw/img/portfolio/10.png",
    full: "mrandiw/img/portfolio/full/dbo-salesman.webp",
    summary:
      "High-throughput Golang microservices Web API powering field sales ordering, routing, and real-time inventory synchronization for DBO's mobile sales force.",
    stack: ["Golang", "Microservices", "PostgreSQL", "Kafka", "Docker"],
    accent: "#00215B",
    link: "https://dbo.id/id/",
  },
  {
    id: "dbo-toko",
    title: "DBO Toko App",
    client: "DBO · RebelWorks",
    category: "Mobile Backend",
    filter: "mobile",
    year: "2020–2023",
    role: "Technical Lead · Backend",
    thumb: "mrandiw/img/portfolio/11.png",
    full: "mrandiw/img/portfolio/full/dbo-tokoapp.webp",
    summary:
      "Led technical problem-solving, architecture alignment with project managers, and backend API reliability for the DBO retail store partner mobile ecosystem.",
    stack: ["Golang", "Laravel", "RabbitMQ", "MySQL", "AWS"],
    accent: "#00215B",
    link: "https://dbo.id/id/",
  },
  {
    id: "tinc",
    title: "Telkomsel Innovation Center",
    client: "Telkomsel · TINC",
    category: "Web Portal",
    filter: "website",
    year: "2020–2021",
    role: "Full Stack Developer",
    thumb: "mrandiw/img/portfolio/7.png",
    full: "mrandiw/img/portfolio/full/tinc.png",
    summary:
      "Web portal and TINC Hub innovation ecosystem platform for Telkomsel, showcasing startup partnerships, IoT pilots, and corporate digital acceleration programs.",
    stack: ["Laravel", "Vue.js", "MySQL", "REST API"],
    accent: "#00215B",
    link: "https://tinc.id",
  },
  {
    id: "bkn-siasn",
    title: "BKN SIASN Portal",
    client: "Badan Kepegawaian Negara",
    category: "Gov Web Portal",
    filter: "website",
    year: "2021",
    role: "Full Stack Engineer",
    thumb: "mrandiw/img/portfolio/9.png",
    full: "mrandiw/img/portfolio/full/bkn-sasn.png",
    summary:
      "National civil service information system web interface and backend modules supporting Indonesia's Badan Kepegawaian Negara digital services.",
    stack: ["PHP", "Laravel", "PostgreSQL", "REST API"],
    accent: "#00215B",
    link: "https://www.bkn.go.id/",
  },
  {
    id: "digihack",
    title: "DigiHackAction 2021",
    client: "Idsign",
    category: "Web Portal",
    filter: "website",
    year: "2021",
    role: "Senior Software Engineer",
    thumb: "mrandiw/img/portfolio/12.png",
    full: "mrandiw/img/portfolio/full/digihackaton.png",
    summary:
      "Interactive hackathon registration, participant workflow, and event showcase portal engineered and deployed with automated CI/CD delivery.",
    stack: ["Laravel", "Vue.js", "JavaScript", "CI/CD"],
    accent: "#00215B",
  },
  {
    id: "gadis",
    title: "Gadis.co.id & Femina",
    client: "Gadis · Femina",
    category: "Media Platform",
    filter: "website",
    year: "2022",
    role: "Full Stack & Backend Developer",
    thumb: "mrandiw/img/portfolio/3.png",
    full: "mrandiw/img/portfolio/full/gadis.png",
    summary:
      "High-traffic editorial publishing platforms and content management architecture for iconic Indonesian lifestyle publications Gadis.co.id and Femina.co.id.",
    stack: ["PHP", "Laravel", "MySQL", "Redis", "SEO"],
    accent: "#00215B",
    link: "https://www.gadis.co.id/",
  },
  {
    id: "antavaya-web",
    title: "Antavaya Website V2",
    client: "Antavaya Tour",
    category: "Web Portal",
    filter: "website",
    year: "2017–2019",
    role: "Full Stack Developer",
    thumb: "mrandiw/img/portfolio/2.png",
    full: "mrandiw/img/portfolio/full/antavaya.png",
    summary:
      "Flagship version 2 travel booking portal and Umroh/Tour product platform built as part of Antavaya's Research & Development engineering team.",
    stack: ["PHP", "CodeIgniter", "JavaScript", "MySQL"],
    accent: "#00215B",
    link: "https://www.antavaya.com/",
  },
  {
    id: "antavaya-transport",
    title: "Antavaya Transport",
    client: "Antavaya Tour",
    category: "Web Portal",
    filter: "website",
    year: "2017",
    role: "Full Stack Developer",
    thumb: "mrandiw/img/portfolio/1.png",
    full: "mrandiw/img/portfolio/full/antavaya-transport.png",
    summary:
      "Corporate fleet reservation and transport management web portal enabling seamless vehicle booking and charter scheduling.",
    stack: ["PHP", "CodeIgniter", "Bootstrap", "MySQL"],
    accent: "#00215B",
  },
  {
    id: "antavaya-cms",
    title: "Antavaya ERP & Leave CMS",
    client: "Antavaya Tour",
    category: "Enterprise CMS",
    filter: "cms",
    year: "2018",
    role: "Full Stack Developer",
    thumb: "mrandiw/img/portfolio/8.png",
    full: "mrandiw/img/portfolio/full/antavaya-cms.png",
    summary:
      "Internal ERP management modules and online employee leave management system streamlining HR and multi-branch operations.",
    stack: ["PHP", "Laravel", "MySQL", "REST API"],
    accent: "#00215B",
  },
  {
    id: "peraturan",
    title: "Peraturan.go.id",
    client: "PT. Bahtera Informatika",
    category: "Gov Web Portal",
    filter: "website",
    year: "2015",
    role: "Full Stack Developer",
    thumb: "mrandiw/img/portfolio/5.png",
    full: "mrandiw/img/portfolio/full/peraturan.png",
    summary:
      "Official Indonesian national legal regulations repository and searchable public legislative portal.",
    stack: ["PHP", "CodeIgniter", "MySQL", "PHPUnit"],
    accent: "#00215B",
    link: "https://peraturan.go.id/",
  },
  {
    id: "sdp-cms",
    title: "SDP Correctional System",
    client: "PT. Bahtera Informatika",
    category: "Enterprise CMS",
    filter: "cms",
    year: "2014–2016",
    role: "Back End Developer",
    thumb: "mrandiw/img/portfolio/6.png",
    full: "mrandiw/img/portfolio/full/SDP.png",
    summary:
      "Sistem Database Pemasyarakatan (SDP) — mission-critical national correctional records management platform built for secure institutional data operations.",
    stack: ["PHP", "CodeIgniter", "MySQL", "Selenium"],
    accent: "#00215B",
  },
];

export const SERVICES = [
  {
    num: "01",
    title: "Backend Engineering",
    summary: "Scalable APIs, Go microservices & high-reliability PHP/Laravel backends.",
    detail:
      "Expertise in Golang, PHP (Laravel, CodeIgniter), and Node.js across monolithic and microservices architectures. Event-driven pipelines powered by Apache Kafka and RabbitMQ with clean, testable codebases.",
    tags: ["Golang", "Laravel", "Microservices", "Kafka", "RabbitMQ"],
  },
  {
    num: "02",
    title: "System Architecture",
    summary: "Fault-tolerant distributed designs built for growth and longevity.",
    detail:
      "End-to-end technical architecture, API gateways, multi-tenant SaaS design, static site generators, and SOLID domain modeling built to handle real production traffic cleanly.",
    tags: ["SOLID", "API Gateway", "Multi-Tenant SaaS", "Event-Driven"],
  },
  {
    num: "03",
    title: "Database Engineering",
    summary: "Schema design, query tuning & hybrid SQL + NoSQL performance.",
    detail:
      "Deep hands-on optimization across PostgreSQL, MySQL, MongoDB, and Redis — indexing strategies, caching tiers, transactional integrity, and zero-downtime migrations.",
    tags: ["PostgreSQL", "MySQL", "MongoDB", "Redis"],
  },
  {
    num: "04",
    title: "Cloud & DevOps",
    summary: "Automated AWS/GCP deployments, containers & zero-friction CI/CD.",
    detail:
      "Production infrastructure on AWS (EC2, ECS, Lambda, CodeBuild, CodePipeline) and GCP, containerized with Docker & Kubernetes, automated via Jenkins, and monitored with Prometheus & Grafana.",
    tags: ["AWS", "GCP", "Docker", "Kubernetes", "Jenkins"],
  },
  {
    num: "05",
    title: "Full-Stack Web Apps",
    summary: "Sharp, responsive web interfaces backed by solid engineering.",
    detail:
      "Building complete web portals, internal CMS/ERP dashboards, and customer-facing products using React, Vue.js, JavaScript, and modern web standards from first wire to final deployment.",
    tags: ["React", "Vue.js", "JavaScript", "WebSocket", "CMS/ERP"],
  },
  {
    num: "06",
    title: "AI Workflows & Mentoring",
    summary: "AI-accelerated engineering workflows, technical leadership & teaching.",
    detail:
      "Integrating AI agents, MCP tooling, and modern developer workflows while serving as Mentor, Tech Lead, and educator on YouTube (@CodeWithAndiw) to elevate team capability.",
    tags: ["AI / MCP", "Tech Lead", "Code Review", "YouTube Educator"],
  },
];

export const CLIENTS = [
  { num: "01", name: "Archipelago", sector: "Hospitality Tech", logo: "mrandiw/img/clients/client-archi.jpeg", url: "https://archipelagohotels.com" },
  { num: "02", name: "DBO Indonesia", sector: "Supply Chain & Mobile", logo: "mrandiw/img/clients/project-9.png", url: "https://dbo.id/id/" },
  { num: "03", name: "Telkomsel", sector: "Telecom & TINC", logo: "mrandiw/img/clients/project-8.png", url: "https://www.telkomsel.com/" },
  { num: "04", name: "Antavaya", sector: "Travel & ERP", logo: "mrandiw/img/clients/project-4.png", url: "https://www.antavaya.com/" },
  { num: "05", name: "BKN RI", sector: "Government Systems", logo: "mrandiw/img/clients/project-6.png", url: "https://www.bkn.go.id/" },
  { num: "06", name: "Gadis & Femina", sector: "Digital Media", logo: "mrandiw/img/clients/project-7.png", url: "https://www.gadis.co.id/" },
];

export const VALUES = [
  {
    title: "Reliability first",
    body: "Architecture should stay calm under heavy load. Every API, queue, and database query is engineered to behave predictably in production.",
  },
  {
    title: "Clean, maintainable code",
    body: "Code is read far more often than it is written. SOLID principles, clear boundaries, and thoughtful abstractions keep teams moving fast years later.",
  },
  {
    title: "Automate the friction",
    body: "From AWS CodeBuild and Docker containers to static site generation, repeatable CI/CD pipelines eliminate manual errors and ship faster.",
  },
  {
    title: "Curiosity & AI fluency",
    body: "Staying sharp means embracing new paradigms — from Go microservices and Kubernetes to AI agents and Model Context Protocol workflows.",
  },
  {
    title: "Built to solve real problems",
    body: "Technology exists to serve people and businesses, never the other way around. Every technical decision ties directly to measurable impact.",
  },
  {
    title: "Grow the team together",
    body: "Mentoring engineers, reviewing thoughtfully, and sharing knowledge openly on YouTube builds stronger teams and better software.",
  },
];

export const EXPERIENCE = [
  {
    period: "APR 2025 — PRESENT",
    role: "Senior Backend Developer",
    company: "Archipelago International",
    type: "Full-time · Remote",
    bullets: [
      "Leading backend engineering initiatives for Southeast Asia's largest hotel management operator across brand websites and Powered By Archipelago (PBA) ecosystems.",
      "Scaling core Archipelago V2 web services, static generation pipelines, and cloud-native AWS deployments alongside the CTO and engineering teams.",
    ],
    skills: ["Go", "AWS", "System Design", "Microservices"],
  },
  {
    period: "JUN 2025 — DEC 2025",
    role: "Founder & SaaS Engineer",
    company: "SatuConnect",
    type: "Self-employed · SaaS",
    bullets: [
      "Architected and launched SatuConnect, a versatile WhatsApp Gateway SaaS connecting booking platforms, POS systems, and business notifications via REST API.",
      "Built one-click broadcast workflows, smart chatbots, and automation-based auto-replies in a unified multi-tenant platform.",
    ],
    skills: ["Go", "SaaS", "WhatsApp API", "WebSocket", "Redis"],
  },
  {
    period: "OCT 2024 — FEB 2025",
    role: "Lead Engineer",
    company: "Armada Vision",
    type: "Freelance · Remote",
    bullets: [
      "Led end-to-end engineering across four production products: Photobooth App, Marketplace App, Courier Delivery App, and modern POS System.",
      "Delivered high-performance backend, web, and mobile architectures powered by Go, React, Flutter, and automated DevOps pipelines.",
    ],
    skills: ["Go", "React", "Flutter", "DevOps"],
  },
  {
    period: "MAY 2023 — APR 2025",
    role: "Corporate Backend Developer",
    company: "Archipelago International",
    type: "Full-time · Remote",
    bullets: [
      "Created CMS & API for Brand Hotels and Powered By Archipelago (PBA) Hotels plus Web Service Archipelago V2.",
      "Engineered a static website generation app and automated AWS deployment infrastructure using EC2, ECS, Lambda, and CodeBuild.",
    ],
    skills: ["Go", "AWS", "ECS", "Lambda", "CodeBuild"],
  },
  {
    period: "JUL 2019 — MAY 2023",
    role: "Back End Engineer",
    company: "RebelWorks",
    type: "Full-time · Remote",
    bullets: [
      "Designed, developed, and maintained high-performance backend microservices using Golang for DBO Salesman App and DBO Toko App.",
      "Built DBO CMS applications with Laravel and served as Technical Lead partnering with Product & Project Managers.",
    ],
    skills: ["Golang", "Laravel", "PHP", "Microservices", "Kafka", "Docker"],
  },
  {
    period: "OCT 2019 — OCT 2021",
    role: "Senior Software Engineer",
    company: "Idsign",
    type: "Freelance · Remote",
    bullets: [
      "Delivered custom client web platforms including DigiHackAction 2021 and managed full delivery and CI/CD pipelines.",
    ],
    skills: ["Laravel", "Vue.js", "CI/CD"],
  },
  {
    period: "DEC 2016 — JUL 2019",
    role: "Full Stack Developer",
    company: "Antavaya Tour",
    type: "Full-time · R&D Team",
    bullets: [
      "Built Antavaya Website V2, Antavaya Transport, Anta Umroh, and the internal Antavaya Management System ERP & Online Leave platform.",
    ],
    skills: ["PHP", "Laravel", "CodeIgniter", "MySQL", "JavaScript"],
  },
  {
    period: "MAY 2014 — OCT 2016",
    role: "Full Stack Developer",
    company: "PT. Bahtera Informatika",
    type: "Full-time",
    bullets: [
      "Developed and maintained Peraturan.go.id and SDP (Sistem Database Pemasyarakatan) using CodeIgniter, MySQL, PHPUnit, and Selenium IDE.",
    ],
    skills: ["PHP", "CodeIgniter", "MySQL", "PHPUnit"],
  },
];

export const EDUCATION = [
  {
    period: "2014 — 2018",
    school: "STMIK Dharma Negara Bandung",
    degree: "Bachelor of Computer Science (S.Kom)",
    detail: "Computer Science · GPA 3.53",
  },
  {
    period: "2012 — 2014",
    school: "SMK Wikrama Bogor",
    degree: "Software Engineering",
    detail: "Computer Software Engineering",
  },
];

export const CERTIFICATIONS = [
  { title: "AI Literacy", issuer: "IBM", date: "May 2026", id: "97f447f4-324c-4196-91ce-eaa3e6def2a3", url: "https://www.linkedin.com/in/mrandiw/" },
  { title: "Introduction to Subagents & MCP", issuer: "Anthropic", date: "May 2026", id: "9ferordpzqdr", url: "https://www.linkedin.com/in/mrandiw/" },
  { title: "Fundamentals of Database Engineering", issuer: "Udemy", date: "Mar 2024", id: "UC-16b386df-8638-45cf-93ec-9eb1ffa7641f", url: "https://www.udemy.com/certificate/UC-16b386df-8638-45cf-93ec-9eb1ffa7641f/" },
  { title: "Clean Code", issuer: "Udemy", date: "Jul 2023", id: "UC-6fe16649-9842-4ac0-a31d-7490c4b1d167", url: "https://www.udemy.com/certificate/UC-6fe16649-9842-4ac0-a31d-7490c4b1d167/" },
  { title: "Jenkins Zero To Hero", issuer: "Udemy", date: "Jul 2023", id: "UC-4af92a05-d4cd-48d3-ab1c-f947a9439d63", url: "https://www.udemy.com/certificate/UC-4af92a05-d4cd-48d3-ab1c-f947a9439d63/" },
  { title: "Master the Linux Command Line", issuer: "Udemy", date: "Jul 2023", id: "UC-32ab6da6-4b37-4a6e-b226-439a1fee6635", url: "https://www.udemy.com/certificate/UC-32ab6da6-4b37-4a6e-b226-439a1fee6635/" },
  { title: "AWS Certified Developer Associate", issuer: "Udemy", date: "Jun 2023", id: "UC-f54d58e0-6218-4e6d-88df-7216bb54f391", url: "https://www.udemy.com/certificate/UC-f54d58e0-6218-4e6d-88df-7216bb54f391/" },
  { title: "Mastering System Design", issuer: "Udemy", date: "Apr 2023", id: "UC-9446c34d-b0fb-47dd-96a7-7d138538c5a9", url: "https://www.udemy.com/certificate/UC-9446c34d-b0fb-47dd-96a7-7d138538c5a9/" },
  { title: "Microservices Architecture", issuer: "Udemy", date: "Jan 2023", id: "UC-c7231f65-2c04-4abb-aef6-98b23fbd8940", url: "https://www.udemy.com/certificate/UC-c7231f65-2c04-4abb-aef6-98b23fbd8940/" },
  { title: "Software Architect Complete Guide", issuer: "Udemy", date: "Dec 2022", id: "UC-707aef6f-aeb8-4f54-bcf5-c0a1d3967535", url: "https://www.udemy.com/certificate/UC-707aef6f-aeb8-4f54-bcf5-c0a1d3967535/" },
  { title: "Working with Microservices in Go", issuer: "Udemy", date: "Dec 2022", id: "UC-54b749fa-4fb8-4c57-bccd-c6e79b13d67e", url: "https://www.udemy.com/certificate/UC-54b749fa-4fb8-4c57-bccd-c6e79b13d67e/" },
  { title: "Go (Basic) & SQL (Basic)", issuer: "HackerRank", date: "2022–2023", id: "32B06E452E1F · A0C9625FE3A6", url: "https://www.hackerrank.com/certificates/32b06e452e1f" },
];

export const TECH_STACK = [
  { name: "Golang", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original-wordmark.svg" },
  { name: "PHP", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-plain.svg" },
  { name: "Laravel", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/laravel/laravel-original.svg" },
  { name: "CodeIgniter", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/codeigniter/codeigniter-plain-wordmark.svg" },
  { name: "JavaScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" },
  { name: "Node.js", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original-wordmark.svg" },
  { name: "React", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original-wordmark.svg" },
  { name: "Vue.js", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original-wordmark.svg" },
  { name: "PostgreSQL", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original-wordmark.svg" },
  { name: "MySQL", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original-wordmark.svg" },
  { name: "MongoDB", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original-wordmark.svg" },
  { name: "Redis", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original-wordmark.svg" },
  { name: "Apache Kafka", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apachekafka/apachekafka-original-wordmark.svg" },
  { name: "RabbitMQ", icon: "https://www.svgrepo.com/show/303576/rabbitmq-logo.svg" },
  { name: "Socket.IO", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/socketio/socketio-original-wordmark.svg" },
  { name: "Docker", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original-wordmark.svg" },
  { name: "Kubernetes", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain-wordmark.svg" },
  { name: "AWS", icon: "assets/img/aws.svg" },
  { name: "Google Cloud", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/googlecloud/googlecloud-original-wordmark.svg" },
  { name: "Jenkins", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jenkins/jenkins-original.svg" },
  { name: "Prometheus", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prometheus/prometheus-original-wordmark.svg" },
  { name: "Grafana", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/grafana/grafana-original-wordmark.svg" },
  { name: "Linux", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg" },
  { name: "Nginx", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nginx/nginx-original.svg" },
  { name: "Git", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original-wordmark.svg" },
];

export const RECOMMENDATIONS = [
  {
    quote:
      "Andi is a highly skilled software engineer eager to learn and grow. He approaches problems with great attention to detail and is always open to discussions, fostering collaboration within the team. His problem-solving and technical skills make him a valuable asset to any project. I highly recommend Andi for any engineering role.",
    author: "Harliandi Harliandi",
    role: "Senior Software Engineer · Backend & Distributed Systems",
    date: "DEC 2024",
  },
  {
    quote:
      "Andi is a fast learner and has strong technical skills, high curiosity, and is very responsible for the tasks assigned to him. Andi also has great communication which is very useful for the team. It was a pleasure to work with Andi.",
    author: "Irvan Resna Hadiyana",
    role: "Lead Software Engineer @ Lion Parcel",
    date: "MAR 2024",
  },
];
