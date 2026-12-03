export type Lang = "pt" | "en";

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface ProjectCase {
  id: string;
  name: string;
  client: LocalizedText;
  year: LocalizedText;
  platformSummary: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  architecture: LocalizedText;
  highlights: {
    pt: string[];
    en: string[];
  };
  stack: string[];
  accentColor: string;
  image: string;
  thumbnail: string;
  mobileImage?: string;
  secondaryImage?: string;
  liveUrl?: string;
  liveLabel?: LocalizedText;
  githubUrl?: string;
}

export interface ExperienceItem {
  company: string;
  role: LocalizedText;
  period: LocalizedText;
  description: LocalizedText;
  stack: string[];
}

export interface EducationItem {
  title: LocalizedText;
  provider: string;
  status?: LocalizedText;
  description: LocalizedText;
}

export const PROFILE = {
  name: "Paulo Azevedo",
  location: {
    pt: "Rio de Janeiro, Brasil",
    en: "Rio de Janeiro, Brazil",
  },
  email: "pauloemidioazevedo@gmail.com",
  github: "https://github.com/bypauloazevedo",
  linkedin: "https://www.linkedin.com/in/pauloemidio/",
};

export const UI_COPY = {
  nav: {
    projects: { pt: "Projetos", en: "Work" },
    experience: { pt: "Trajetória", en: "Experience" },
    education: { pt: "Formação", en: "Education" },
    contact: { pt: "Contato", en: "Contact" },
    quickNav: { pt: "Navegação rápida", en: "Quick navigation" },
  },
  hero: {
    headline: {
      pt: "Interfaces rápidas, precisas e presentes em todas as telas.",
      en: "Fast, tactile interfaces engineered for every screen.",
    },
    subheadline: {
      pt: "Engenheiro Frontend e Mobile no Grupo Bandeirantes. Construo produtos em produção para iOS, Android, Smart TVs, Desktop e Web.",
      en: "Frontend & Mobile Engineer at Grupo Bandeirantes. Building production products across iOS, Android, Smart TVs, Desktop, and Web.",
    },
    cta: {
      pt: "Explorar projetos",
      en: "Explore selected work",
    },
    stageHint: {
      pt: "Alterne a cena no palco 3D",
      en: "Switch live 3D stage scene",
    },
  },
  projects: {
    heading: {
      pt: "Projetos em produção",
      en: "Selected production work",
    },
    sub: {
      pt: "Produtos reais usados no dia a dia, de plataformas de streaming em seis telas a ferramentas nativas de hardware e segurança operacional.",
      en: "Real products running in production, from six-screen streaming platforms to native hardware overlays and operational security apps.",
    },
    openDetails: {
      pt: "Ver arquitetura e detalhes",
      en: "View case study",
    },
    visitLive: {
      pt: "Abrir produto ao vivo",
      en: "Open live product",
    },
    viewCode: {
      pt: "Ver repositório no GitHub",
      en: "View on GitHub",
    },
    challengeLabel: {
      pt: "O que o produto resolve",
      en: "Product overview",
    },
    architectureLabel: {
      pt: "Engenharia e arquitetura",
      en: "Engineering & architecture",
    },
    highlightsLabel: {
      pt: "Destaques entregues",
      en: "Key deliverables",
    },
    scrollHint: {
      pt: "Role para percorrer as cenas ou clique em qualquer projeto",
      en: "Scroll through scenes or click any project for details",
    },
  },
  experience: {
    heading: {
      pt: "Trajetória em engenharia de software",
      en: "Software engineering experience",
    },
    sub: {
      pt: "Experiência contínua desde 2019 construindo aplicativos mobile, Smart TVs e aplicações web de alta exigência para grandes empresas.",
      en: "Continuous experience since 2019 shipping mobile apps, Smart TV platforms, and high-traffic web applications.",
    },
  },
  education: {
    heading: {
      pt: "Formação e especialização em IA",
      en: "Education & AI engineering",
    },
    sub: {
      pt: "Combinando arquitetura de software sólida com aplicação prática de Inteligência Artificial em produtos reais.",
      en: "Pairing solid software architecture with practical AI engineering in real production systems.",
    },
  },
  contact: {
    heading: {
      pt: "Vamos construir seu próximo produto?",
      en: "Ready to build your next product?",
    },
    sub: {
      pt: "Aberto para conversas sobre engenharia Frontend, Mobile, arquitetura multiplataforma e produtos com IA.",
      en: "Open to conversations around Frontend, Mobile, multi-platform architecture, and AI-powered products.",
    },
    copyEmail: {
      pt: "Copiar e-mail",
      en: "Copy email",
    },
    copied: {
      pt: "E-mail copiado",
      en: "Email copied",
    },
  },
};

export const PROJECTS: ProjectCase[] = [
  {
    id: "no-seu-ritmo",
    name: "No Seu Ritmo",
    client: {
      pt: "Produto Próprio · EdTech Simulados ENEM",
      en: "Personal Product · ENEM Exam Prep EdTech",
    },
    year: { pt: "2026", en: "2026" },
    platformSummary: {
      pt: "Web App EdTech · Prática Diária & Redação",
      en: "EdTech Web App · Daily Practice & Essays",
    },
    tagline: {
      pt: "Pratique para o ENEM no seu ritmo, entenda cada erro e acompanhe sua evolução real.",
      en: "Practice for the ENEM exam at your own pace, analyze every mistake, and track real progress.",
    },
    summary: {
      pt: "Plataforma de estudos criada para ajudar estudantes brasileiros a criarem consistência para o ENEM sem sobrecarga: 5 questões diárias gratuitas, revisão focada nos erros, relatórios individuais de progresso e fluxo de redações.",
      en: "Study platform built to help Brazilian students stay consistent for the ENEM exam without burnout: 5 free daily questions, targeted mistake analysis, individual progress reports, and essay practice.",
    },
    architecture: {
      pt: "Fluxo de onboarding sem atrito com login Google OAuth e e-mail, tema escuro nativo focado em conforto visual para longas sessões de estudo e painéis de progresso orientados à retenção diária.",
      en: "Frictionless onboarding with Google OAuth and email auth, native dark mode designed for eye comfort during long study sessions, and habit-forming daily progress tracking.",
    },
    highlights: {
      pt: [
        "Trilha de 5 questões diárias gratuitas para criar hábito de estudo sustentável",
        "Análise individual de erros e relatórios privados para focar nos temas de maior impacto",
        "Autenticação via Google OAuth, tema escuro/claro e fluxo integrado de redações",
      ],
      en: [
        "5 free daily practice questions engineered for sustainable study habits",
        "Per-question mistake breakdown and private reports targeting weak areas",
        "Google OAuth onboarding, dark/light themes, and integrated essay workflow",
      ],
    },
    stack: ["Next.js", "TypeScript", "OAuth", "Tailwind CSS", "Analytics"],
    accentColor: "#6F5BFF",
    image: "/images/no-seu-ritmo.webp",
    thumbnail: "/images/no-seu-ritmo-thumb.webp",
    mobileImage: "/images/mobile-no-seu-ritmo.webp",
    liveUrl: "https://no-seu-ritmo.vercel.app/",
  },
  {
    id: "ultragmonitor",
    name: "UltraGMonitor",
    client: {
      pt: "Projeto Open Source · Desktop Windows & Linux",
      en: "Open Source Product · Windows & Linux Desktop",
    },
    year: { pt: "2026", en: "2026" },
    platformSummary: {
      pt: "Desktop Nativo · Electron + C# (.NET)",
      en: "Native Desktop · Electron + C# (.NET)",
    },
    tagline: {
      pt: "Monitor de hardware, FPS real, clima, captura anotada e gravação de tela em um só app leve.",
      en: "Hardware monitor, real FPS, weather, annotated screenshot, and screen recorder in one lightweight HUD.",
    },
    summary: {
      pt: "Criado para quem desenvolve e joga no mesmo PC: reúne em um overlay discreto telemetria de CPU, GPU, RAM e temperaturas, FPS real sem pesar no jogo, captura de tela com anotação, OCR offline e gravação de vídeo com atalhos globais.",
      en: "Built for developers who work and game on the same machine: combines CPU, GPU, RAM, temperatures, real-time FPS, annotated screen capture, offline OCR, and video recording inside a discreet corner HUD.",
    },
    architecture: {
      pt: "App desktop Electron conectado via Named Pipe JSON a um processo auxiliar nativo em C# (.NET) que integra LibreHardwareMonitorLib e Intel PresentMon para FPS real, além de Tesseract.js offline para extração de texto e leitura direta de /proc e nvidia-smi no Linux.",
      en: "Electron desktop shell communicating over a JSON Named Pipe with a native C# (.NET) helper integrating LibreHardwareMonitorLib and Intel PresentMon for true FPS, plus offline Tesseract.js OCR and native /proc + nvidia-smi support on Linux.",
    },
    highlights: {
      pt: [
        "Cinco estilos de HUD (Card, Card em pé, Compacto, Lista e Barra) com suporte a PT, EN e ES",
        "Ajudante nativo em C# + PresentMon e elevação de privilégios apenas quando necessário",
        "Pipeline automatizado no GitHub Actions gerando instaladores .exe, .AppImage e .deb",
      ],
      en: [
        "Five customizable HUD layouts (Card, Vertical, Compact, List, and Bar) in PT, EN, and ES",
        "Native C# sensor helper + Intel PresentMon with on-demand elevation",
        "Automated GitHub Actions release pipeline producing Windows .exe and Linux .AppImage/.deb builds",
      ],
    },
    stack: ["Electron", "C# .NET", "Node.js", "PresentMon", "Tesseract.js", "GitHub Actions"],
    accentColor: "#2EE6C5",
    image: "/images/ultragmonitor.webp",
    thumbnail: "/images/ultragmonitor-thumb.webp",
    githubUrl: "https://github.com/bypauloazevedo/UltraGMonitor",
  },
  {
    id: "sinal",
    name: "Sinal",
    client: {
      pt: "Produto Próprio · Diagnóstico Mobile Web",
      en: "Personal Product · Mobile Hardware Diagnostics",
    },
    year: { pt: "2026", en: "2026" },
    platformSummary: {
      pt: "Web App · Diagnóstico de Hardware no Navegador",
      en: "Web App · Browser Hardware Diagnostics",
    },
    tagline: {
      pt: "Tudo sobre o seu celular sem enrolação: 8 testes reais de hardware, Hz da tela, preço e atualizações.",
      en: "Everything about your smartphone: 8 live hardware tests, refresh-rate meter, price fairness, and OS lifespan.",
    },
    summary: {
      pt: "Aplicação interativa pensada para quem vai comprar ou avaliar um smartphone usado no Brasil. Permite testar tela, pixel morto, multitoque, câmeras, microfone, som e vibração direto no navegador, medir taxa de atualização em Hz e consultar até quando o modelo recebe atualizações.",
      en: "Interactive diagnostics suite for evaluating used smartphones in Brazil. Runs display, dead-pixel, multi-touch, camera, audio, and vibration checks right in the browser alongside live refresh-rate measurement and OS update timelines.",
    },
    architecture: {
      pt: "Interface modular em Bento Grid dark de alto contraste com medição em tempo real via requestAnimationFrame para detecção de Hz, APIs nativas de mídia/dispositivo e navegação por dock flutuante mobile-first.",
      en: "High-contrast dark bento architecture using real-time requestAnimationFrame sampling for Hz measurement, native browser media and device APIs, and a mobile-first floating dock.",
    },
    highlights: {
      pt: [
        "Bateria completa de 8 testes práticos para inspeção de celular usado antes da compra",
        "Medidor ao vivo da taxa de atualização da tela (Hz) e detector automático de resolução/toque",
        "Comparador de troca, rastreador de preço justo e checklist interativo de 14 itens",
      ],
      en: [
        "8-step practical diagnostic suite for inspecting used smartphones before buying",
        "Live screen refresh-rate (Hz) meter and automatic viewport/touch detection",
        "Upgrade comparator, fair-price tracker, and interactive 14-point inspection checklist",
      ],
    },
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Web APIs", "Framer Motion"],
    accentColor: "#FF6B2C",
    image: "/images/sinal.webp",
    thumbnail: "/images/sinal-thumb.webp",
    mobileImage: "/images/mobile-sinal.webp",
    liveUrl: "https://sinal-two.vercel.app/",
  },
  {
    id: "cbf-security",
    name: "CBF Segurança",
    client: {
      pt: "Confederação Brasileira de Futebol (CBF)",
      en: "Brazilian Football Confederation (CBF)",
    },
    year: { pt: "2025", en: "2025" },
    platformSummary: {
      pt: "Web Operacional + App Mobile · Acesso Restrito",
      en: "Operational Web Portal + Mobile App · Restricted access",
    },
    tagline: {
      pt: "A operação de segurança e controle da delegação da Seleção Brasileira em tempo real.",
      en: "Real-time delegation security and operational access control for the Brazilian National Team.",
    },
    summary: {
      pt: "Sistema corporativo desenvolvido para a equipe de segurança da CBF acompanhar credenciamento, movimentação de pessoal e controle operacional da delegação tanto no aplicativo mobile em campo quanto no portal web.",
      en: "Enterprise security suite built for the CBF security team to manage personnel accreditation, access control, and live delegation operations across both mobile field devices and the web portal.",
    },
    architecture: {
      pt: "Ecossistema integrado entre aplicativo React Native em campo e portal web em TypeScript com autenticação controlada, sincronização em tempo real via Firebase/Node.js e interface desenhada para leitura imediata sob pressão.",
      en: "Integrated ecosystem connecting a React Native field app and a TypeScript web portal with role-gated authentication, real-time Firebase/Node.js sync, and high-legibility operational UI.",
    },
    highlights: {
      pt: [
        "Interface de alto contraste com identidade institucional da CBF focada em rapidez operacional",
        "Autenticação dedicada da equipe de segurança e sincronização de registros em tempo real",
        "Experiência consistente entre operação em campo (mobile) e gestão centralizada (web)",
      ],
      en: [
        "High-contrast operational interface built with CBF visual identity for rapid field use",
        "Dedicated security team authentication and real-time operational logging",
        "Unified workflow spanning mobile field teams and centralized web monitoring",
      ],
    },
    stack: ["React Native", "Next.js", "TypeScript", "Firebase", "Node.js"],
    accentColor: "#F7D154",
    image: "/images/cbf-security.webp",
    thumbnail: "/images/cbf-security-thumb.webp",
    mobileImage: "/images/mobile-cbf-security.webp",
    liveLabel: { pt: "Abrir portal restrito", en: "Open restricted portal" },
    liveUrl: "https://cbf-security-web.vercel.app/",
  },
  {
    id: "cabana-obaluae",
    name: "Cabana Espírita Obaluaê",
    client: {
      pt: "Instituição Religiosa · Fundada em 1974 (RJ)",
      en: "Cultural & Spiritual Institution · Est. 1974 (RJ)",
    },
    year: { pt: "2026", en: "2026" },
    platformSummary: {
      pt: "Portal Institucional + Agenda + PWA de Membros",
      en: "Institutional Portal + Calendar + Member PWA",
    },
    tagline: {
      pt: "Tradição de mais de 50 anos traduzida em um portal acolhedor com agenda interativa e PWA.",
      en: "Over 50 years of tradition translated into a welcoming portal with live calendar and member PWA.",
    },
    summary: {
      pt: "Site oficial e aplicativo web instalável (PWA) da Cabana Espírita Obaluaê em Campinho, Rio de Janeiro. Pensado tanto para quem visita sua primeira gira quanto para membros frequentes acompanharem datas, avisos e orientações.",
      en: "Official website and installable PWA for Cabana Espírita Obaluaê in Rio de Janeiro. Designed for both first-time visitors preparing for a ceremony and regular members tracking events and announcements.",
    },
    architecture: {
      pt: "Experiência editorial com vídeo ambiente controlável, calendário mensal interativo de giras, glossário cultural, planejador de rotas (carro, transporte e a pé), alternância de tema claro/escuro e suporte a instalação PWA.",
      en: "Editorial experience featuring controllable ambient hero video, interactive monthly event calendar, cultural glossary, multi-mode route planner, dark/light theme support, and installable PWA notifications.",
    },
    highlights: {
      pt: [
        "Hero em vídeo com controles acessíveis de pausa/áudio e calendário interativo de giras",
        "Guia em 3 passos para visitantes, glossário cultural e FAQ em acordeão",
        "Instalável como aplicativo (PWA) com área autenticada para avisos da casa",
      ],
      en: [
        "Accessible background video hero with interactive monthly event calendar",
        "3-step visitor preparation guide, cultural glossary, and FAQ accordion",
        "Installable PWA with authenticated member area and event notifications",
      ],
    },
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PWA", "Maps Integration"],
    accentColor: "#D9B65B",
    image: "/images/cabana-obaluae.webp",
    thumbnail: "/images/cabana-obaluae-thumb.webp",
    mobileImage: "/images/mobile-cabana-obaluae.webp",
    liveUrl: "https://cabana-obaluae.vercel.app/",
  },
  {
    id: "bandplay",
    name: "BandPlay",
    client: {
      pt: "Grupo Bandeirantes de Comunicação",
      en: "Grupo Bandeirantes de Comunicação",
    },
    year: { pt: "2022–Atual", en: "2022–Present" },
    platformSummary: {
      pt: "6 plataformas · iOS, Android, Smart TVs e Web",
      en: "6 platforms · iOS, Android, Smart TVs & Web",
    },
    tagline: {
      pt: "Streaming nacional ao vivo, séries, rádios e minidramas rodando em seis plataformas.",
      en: "National live streaming, series, radios, and short dramas running across six platforms.",
    },
    summary: {
      pt: "Plataforma oficial de streaming e entretenimento do Grupo Bandeirantes. Atuação direta na evolução de arquitetura, performance de player, navegação espacial para TVs e experiência consistente entre celular, televisão e navegador.",
      en: "Official streaming and entertainment platform of Grupo Bandeirantes. Direct ownership across frontend architecture, player performance, 10-foot Smart TV navigation, and unified mobile and web experiences.",
    },
    architecture: {
      pt: "Arquitetura compartilhada em React Native e TypeScript com gerenciamento de estado via Redux Toolkit e RTK Query, adaptando interações táteis no mobile e navegação D-Pad de baixa latência para Android TV, Fire TV e Smart TVs.",
      en: "Shared React Native and TypeScript architecture powered by Redux Toolkit and RTK Query, bridging touch mobile patterns with low-latency D-Pad focus management for Android TV, Fire TV, and Smart TVs.",
    },
    highlights: {
      pt: [
        "Entrega contínua em 6 plataformas simultâneas (iOS, Android, Android TV, Fire TV, Web e SmartTVs)",
        "Suporte a canais ao vivo, transmissões de rádio, catálogos sob demanda e minidramas",
        "Otimização de renderização e foco espacial em dispositivos de TV com hardware restrito",
      ],
      en: [
        "Continuous delivery across 6 platforms (iOS, Android, Android TV, Fire TV, Web, and Smart TVs)",
        "Live TV channels, radio streams, on-demand catalog, and vertical short dramas",
        "Rendering and spatial D-Pad focus optimization for constrained Smart TV hardware",
      ],
    },
    stack: ["React Native", "Next.js", "TypeScript", "Redux Toolkit", "RTK Query", "Expo"],
    accentColor: "#E58E26",
    image: "/images/bandplay-web.webp",
    thumbnail: "/images/bandplay-thumb.webp",
    mobileImage: "/images/bandplay.webp",
    liveUrl: "https://bandplay.com",
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    company: "Grupo Bandeirantes de Comunicação",
    role: {
      pt: "Frontend Engineer",
      en: "Frontend Engineer",
    },
    period: {
      pt: "2022 – Presente",
      en: "2022 – Present",
    },
    description: {
      pt: "Desenvolvimento e evolução da plataforma BandPlay em seis plataformas simultâneas (iOS, Android, Android TV, Fire TV, Web e Smart TVs), atuando na arquitetura React Native, Next.js, TypeScript e Redux Toolkit.",
      en: "Building and scaling the BandPlay streaming platform across six platforms (iOS, Android, Android TV, Fire TV, Web, and Smart TVs) using React Native, Next.js, TypeScript, and Redux Toolkit.",
    },
    stack: ["React Native", "Next.js", "TypeScript", "Redux Toolkit", "RTK Query", "Expo"],
  },
  {
    company: "Under",
    role: {
      pt: "Frontend Engineer",
      en: "Frontend Engineer",
    },
    period: {
      pt: "Mar 2022 – Mar 2023",
      en: "Mar 2022 – Mar 2023",
    },
    description: {
      pt: "Construção de uma plataforma sob medida em React e TypeScript para contratação e gestão rápida e segura de servidores baremetal em nuvem.",
      en: "Engineered a custom React and TypeScript platform enabling fast, secure provisioning and management of cloud bare-metal servers.",
    },
    stack: ["React", "TypeScript", "Redux"],
  },
  {
    company: "HDN Digital",
    role: {
      pt: "Frontend Engineer · Consultoria",
      en: "Frontend Engineer · Contract",
    },
    period: {
      pt: "Ago 2021 – Jul 2022",
      en: "Aug 2021 – Jul 2022",
    },
    description: {
      pt: "Desenvolvimento de aplicações web e mobile robustas para grandes clientes corporativos, incluindo Ambev e Ourofino.",
      en: "Delivered production web and mobile applications for major enterprise clients including Ambev and Ourofino.",
    },
    stack: ["React Native", "React", "TypeScript"],
  },
  {
    company: "web.art group",
    role: {
      pt: "Frontend Engineer",
      en: "Frontend Engineer",
    },
    period: {
      pt: "Fev 2021 – Jul 2021",
      en: "Feb 2021 – Jul 2021",
    },
    description: {
      pt: "Desenvolvimento de Web Apps, SPAs de alta conversão e interfaces responsivas com Vue.js e React.",
      en: "Built responsive web apps, SPAs, and high-converting interfaces using Vue.js and React.",
    },
    stack: ["Vue.js", "React", "JavaScript"],
  },
  {
    company: "OKSIS",
    role: {
      pt: "Desenvolvedor Front-end",
      en: "Frontend Developer",
    },
    period: {
      pt: "Abr 2019 – Nov 2020",
      en: "Apr 2019 – Nov 2020",
    },
    description: {
      pt: "Criação de aplicações web com Angular e aplicativos mobile corporativos com React Native.",
      en: "Developed enterprise web applications with Angular and cross-platform mobile apps with React Native.",
    },
    stack: ["Angular", "React Native", "TypeScript"],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    title: {
      pt: "MBA em Engenharia de Software com IA",
      en: "MBA in Software Engineering with AI",
    },
    provider: "Full Cycle",
    status: {
      pt: "Em andamento",
      en: "In progress",
    },
    description: {
      pt: "Arquitetura de software, sistemas distribuídos, DevOps e aplicação de Inteligência Artificial em sistemas de produção.",
      en: "Software architecture, distributed systems, DevOps, and production-grade Artificial Intelligence engineering.",
    },
  },
  {
    title: {
      pt: "Node.js, TypeScript, TDD, DDD, Clean Architecture e SOLID",
      en: "Node.js, TypeScript, TDD, DDD, Clean Architecture & SOLID",
    },
    provider: "Rodrigo Manguinho",
    description: {
      pt: "Engenharia de backend testável, desacoplada e sustentável aplicando TDD, DDD e princípios SOLID na prática.",
      en: "Testable, maintainable backend engineering applying TDD, DDD, Clean Architecture, and SOLID principles.",
    },
  },
  {
    title: {
      pt: "Formação em React Native & Engenharia de IA",
      en: "React Native Mastery & AI Engineering",
    },
    provider: "Full Stack Club · Jornada de Dados · Alura · Daxus",
    description: {
      pt: "Especializações contínuas em performance mobile avançada, pipelines de dados e integração de LLMs em produtos reais.",
      en: "Continuous specialization in advanced mobile performance, data pipelines, and integrating LLMs into real products.",
    },
  },
];
