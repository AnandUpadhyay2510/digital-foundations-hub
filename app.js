/**
 * Digital Foundations Hub — Interactive E-Learning Portal Engine
 * Pure Vanilla ES6+ JavaScript (no external libraries, zero ES module CORS issues).
 */
(function () {
  "use strict";

  const STORAGE_KEY_PREFIX = "dfh_portal_state_v1";
  const USERS_KEY = "dfh_users_v1";
  const SESSION_KEY = "dfh_session_v1";
  const THEME_KEY = "dfh_theme_v1";

  /* ------------------------------------------------------------------------
     1. Course Data Models
     ------------------------------------------------------------------------ */

  const PLATFORM_COMPARATOR = {
    wordpress: {
      id: "wordpress",
      name: "WordPress",
      badge: "Open-Source CMS",
      tagline: "Flexible content management system powering blogs, portfolios, and full publications.",
      metrics: {
        easeOfUse: "Moderate — quick 1-click installs, but managing plugins and themes takes practice.",
        customization: "Very High — 50,000+ plugins and thousands of themes, plus direct CSS/PHP access.",
        cost: "Free core software; ~$4–$15/mo for custom domain and reliable managed hosting.",
        bestUseCase: "Content-heavy blogs, multi-author magazines, and scalable portfolios you own fully.",
        learningCurve: "Medium — takes a weekend to master dashboards, blocks, and plugin hygiene."
      }
    },
    wix: {
      id: "wix",
      name: "Wix",
      badge: "Drag-and-Drop Builder",
      tagline: "All-in-one visual website builder with bundled hosting, templates, and zero setup.",
      metrics: {
        easeOfUse: "High — intuitive WYSIWYG drag-and-drop editor with instant visual feedback.",
        customization: "Moderate — rich template and app market, though bound to Wix's ecosystem.",
        cost: "Free tier with Wix branding; ~$16–$27/mo for custom domain and ad-free plans.",
        bestUseCase: "Personal portfolios, local businesses, event pages, and rapid weekend launches.",
        learningCurve: "Low — beginners can publish a polished site in a single afternoon."
      }
    },
    custom: {
      id: "custom",
      name: "Custom HTML/CSS/JS",
      badge: "Hand-Coded Web",
      tagline: "Direct authorship of markup, styling, and browser logic with maximum speed and control.",
      metrics: {
        easeOfUse: "Low for beginners — requires writing code and deploying files via Git or static hosts.",
        customization: "Unlimited — pixel-level control over layout, animations, accessibility, and speed.",
        cost: "$0 hosting on static platforms (GitHub Pages, Netlify); ~$10–$15/yr for a domain.",
        bestUseCase: "Developer portfolios, custom interactive web apps, and ultra-fast static sites.",
        learningCurve: "Steep — requires learning semantic HTML, responsive CSS, and JavaScript."
      }
    }
  };

  const COMPARATOR_DIMENSIONS = [
    { key: "easeOfUse", label: "Ease of Use" },
    { key: "customization", label: "Customization" },
    { key: "cost", label: "Cost" },
    { key: "bestUseCase", label: "Best Use Case" },
    { key: "learningCurve", label: "Learning Curve" }
  ];

  const LAUNCH_CHECKLIST = [
    {
      title: "1. Define goal & niche",
      desc: "Clarify your target audience and primary action (e.g., showcase projects, publish weekly essays, or collect leads)."
    },
    {
      title: "2. Pick platform & domain",
      desc: "Choose WordPress, Wix, or static hosting based on your budget, and register a memorable custom domain name."
    },
    {
      title: "3. Choose & customize a template",
      desc: "Select a clean responsive starter theme, then set your brand typography, color palette, and navigation menu."
    },
    {
      title: "4. Create About/Portfolio & first blog post",
      desc: "Write a concise bio with contact links, add 2–3 work samples or projects, and publish one helpful starter post."
    },
    {
      title: "5. Preview on mobile & publish",
      desc: "Verify text readability, image sizing, and button tap targets on a phone screen before hitting Publish."
    }
  ];

  const APP_DIRECTORY = [
    {
      id: "notion",
      name: "Notion",
      category: "Note-Taking",
      description: "All-in-one workspace combining structured lecture notes, databases, reading lists, and project boards.",
      platforms: ["iOS", "Android", "Web"],
      workflow: [
        "Create a master 'Semester Hub' page with one sub-page per course.",
        "Use toggle headings during lectures so you can quiz yourself later without seeing answers immediately.",
        "Maintain a shared Assignments database sorted by due date and status."
      ],
      proTip: "Install the mobile widget for 1-tap quick capture whenever a deadline or idea comes up between classes."
    },
    {
      id: "anki",
      name: "Anki",
      category: "Education & Courses",
      description: "Spaced-repetition flashcard app that schedules reviews right before you are likely to forget a concept.",
      platforms: ["iOS", "Android", "Desktop"],
      workflow: [
        "Convert key definitions, formulas, or vocabulary from today's lecture into short question-answer cards.",
        "Review your due queue for 10–15 minutes each morning during breakfast or commuting.",
        "Use image occlusion cards to memorize diagrams, anatomy charts, or UI layouts."
      ],
      proTip: "Keep each card focused on one atomic fact—short cards yield faster reviews and much higher retention."
    },
    {
      id: "forest",
      name: "Forest",
      category: "Focus & Tasks",
      description: "Gamified Pomodoro focus timer where staying off distracting apps grows a virtual tree into a daily forest.",
      platforms: ["iOS", "Android"],
      workflow: [
        "Pick a 25-minute or 50-minute focus session before opening your textbook or laptop.",
        "Enable Deep Focus mode so leaving the app for social feeds withers the tree.",
        "Review weekly focus charts to spot which hours of the day give you peak concentration."
      ],
      proTip: "Tag every focus session by subject (e.g., 'Web Dev', 'Math') to audit where your study hours actually go."
    },
    {
      id: "coursera",
      name: "Coursera",
      category: "Education & Courses",
      description: "University-backed courses and career certificates with downloadable mobile video lectures and quizzes.",
      platforms: ["iOS", "Android", "Web"],
      workflow: [
        "Download the week's video modules over Wi-Fi for offline viewing on buses or flights.",
        "Watch lectures at 1.25x–1.5x speed and save timestamps for tricky concepts.",
        "Complete short mobile checkpoints right after each lesson while ideas are fresh."
      ],
      proTip: "Turn on weekly study reminders inside the app to protect two consistent evening study blocks."
    },
    {
      id: "khan-academy",
      name: "Khan Academy",
      category: "Education & Courses",
      description: "Free, interactive practice exercises and step-by-step video lessons covering math, science, and computing.",
      platforms: ["iOS", "Android", "Web"],
      workflow: [
        "Take a quick course challenge to pinpoint exact skill gaps before an exam.",
        "Watch short worked-example videos only on topics where you miss practice questions.",
        "Repeat mastery challenges until you reach 'Mastered' across core units."
      ],
      proTip: "Use the built-in scratchpad on tablet or phone to work through equations step by step."
    },
    {
      id: "todoist",
      name: "Todoist",
      category: "Focus & Tasks",
      description: "Fast natural-language task manager for capturing homework, errands, and recurring study habits.",
      platforms: ["iOS", "Android", "Web"],
      workflow: [
        "Type natural dates like 'Submit lab report every Friday at 5pm' to automate recurring reminders.",
        "Tag tasks by energy or context such as @reading, @coding, or @5min.",
        "Start every morning in the 'Today' view and pick your top 3 must-finish priorities."
      ],
      proTip: "Use the P1 priority flag exclusively for tasks with real external deadlines so urgency stays meaningful."
    },
    {
      id: "google-calendar",
      name: "Google Calendar",
      category: "Focus & Tasks",
      description: "Time-blocking calendar that syncs class schedules, study blocks, and deadline reminders across devices.",
      platforms: ["iOS", "Android", "Web"],
      workflow: [
        "Color-code classes, deep-work study blocks, and personal commitments separately.",
        "Schedule a 90-minute 'Assignment Work Block' 3 days before any project is due.",
        "Set two alerts for major exams: one 48 hours prior and one 2 hours prior."
      ],
      proTip: "Treat your study blocks like real appointments—if something interrupts one, drag it to another slot instead of deleting it."
    },
    {
      id: "duolingo",
      name: "Duolingo",
      category: "Education & Courses",
      description: "Bite-sized, adaptive language lessons combining listening, speaking, and streak-based daily habit loops.",
      platforms: ["iOS", "Android", "Web"],
      workflow: [
        "Anchor one 5-minute lesson to an existing habit (like right after morning coffee).",
        "Turn on speaking and listening exercises to build active recall, not just word matching.",
        "Review Mistake Inbox sessions once a week to fix recurring grammar traps."
      ],
      proTip: "Consistency beats marathon cramming—one focused 7-minute session daily outperforms an hour once a week."
    },
    {
      id: "obsidian",
      name: "Obsidian",
      category: "Note-Taking",
      description: "Local-first Markdown note app featuring bi-directional backlinks and a visual knowledge graph.",
      platforms: ["iOS", "Android", "Desktop"],
      workflow: [
        "Write atomic notes in plain Markdown so your files remain future-proof and portable.",
        "Link related concepts using [[double brackets]] to connect ideas across different courses.",
        "Review your Graph View before finals to spot clusters of ideas that belong together."
      ],
      proTip: "Create a 'Daily Note' template with three prompts: Today's Focus, Lecture Takeaways, and Open Questions."
    }
  ];

  const FLIP_SCENARIOS = [
    {
      id: "cloud-1",
      tech: "Cloud Computing",
      scenario: "Auto-synced photos & Drive docs",
      explanation: "Your phone encrypts and uploads photos and files to remote cloud data centers over the internet. Cloud sync engines index changes so every laptop, tablet, and phone displays the exact same latest version.",
      benefit: "Daily Benefit: Frees device storage and protects memories even if your phone is lost or broken."
    },
    {
      id: "cloud-2",
      tech: "Cloud Computing",
      scenario: "Online collaborative docs",
      explanation: "Multiple teammates edit a single document hosted on cloud servers rather than emailing conflicting file copies. Conflict-resolution algorithms merge keystrokes from everyone in milliseconds.",
      benefit: "Daily Benefit: Eliminates 'Final_v3_REAL.docx' chaos for group projects and study guides."
    },
    {
      id: "cloud-3",
      tech: "Cloud Computing",
      scenario: "Instant cross-device app backup",
      explanation: "Cloud platforms store app settings, bookmarks, and notes on elastic server clusters instead of a single hard drive. When you sign into a new phone, your workspace restores automatically.",
      benefit: "Daily Benefit: Lets you switch or upgrade devices in minutes without manual cable transfers."
    },
    {
      id: "iot-1",
      tech: "IoT",
      scenario: "Smartwatch sleep & heart-rate alerts",
      explanation: "Optical photoplethysmography (PPG) sensors and accelerometers inside the wearable sample pulse and motion continuously. Low-energy Bluetooth streams those metrics to your phone for trend tracking.",
      benefit: "Daily Benefit: Surfaces early recovery, sleep-quality, and irregular heart-rate insights effortlessly."
    },
    {
      id: "iot-2",
      tech: "IoT",
      scenario: "Voice-controlled smart lights",
      explanation: "Wi-Fi or Zigbee microcontrollers embedded inside LED bulbs stay connected to your home router. A voice command or phone tap sends a lightweight signal that adjusts brightness and color temperature.",
      benefit: "Daily Benefit: Saves electricity with schedules and improves convenience when your hands are full."
    },
    {
      id: "iot-3",
      tech: "IoT",
      scenario: "Smart thermostat climate schedules",
      explanation: "Temperature, humidity, and occupancy sensors inside the wall unit monitor whether anyone is home. Connected valves and relays automatically dial back heating or cooling when rooms are empty.",
      benefit: "Daily Benefit: Keeps rooms comfortable while noticeably lowering monthly utility bills."
    },
    {
      id: "ai-1",
      tech: "AI",
      scenario: "Maps live traffic rerouting",
      explanation: "Machine learning models combine anonymized GPS speed pings from thousands of phones with historical congestion patterns. When an accident slows a highway, the model predicts arrival delays and computes a faster detour.",
      benefit: "Daily Benefit: Cuts commute stress and saves fuel by steering you around bottlenecks before you hit them."
    },
    {
      id: "ai-2",
      tech: "AI",
      scenario: "Streaming recommendations",
      explanation: "Recommendation engines analyze watch time, skips, genres, and similarity across millions of listeners or viewers. Neural ranking models predict which next track, video, or lesson you are most likely to enjoy.",
      benefit: "Daily Benefit: Helps you discover relevant courses, music, and documentaries without endless scrolling."
    },
    {
      id: "ai-3",
      tech: "AI",
      scenario: "Smart email spam filtering & replies",
      explanation: "Natural language models inspect sender reputation, phrasing patterns, and links in real time to quarantine phishing before it reaches your inbox. Predictive text models also suggest concise replies based on context.",
      benefit: "Daily Benefit: Protects your accounts from scams and trims routine inbox triage time."
    }
  ];

  const QUIZ_QUESTIONS = [
    {
      id: "q1",
      topic: "Module 1 • Website Builders",
      question: "Which option best describes why beginners often pick Wix over custom HTML/CSS/JS for a weekend portfolio launch?",
      options: [
        "Wix requires configuring your own Linux server first",
        "Wix bundles hosting and a visual drag-and-drop editor with minimal setup",
        "Wix forces you to write PHP and database queries",
        "Custom HTML cannot display images on mobile devices"
      ],
      correctIndex: 1,
      explanation: "Wix bundles hosting, templates, and a visual drag-and-drop editor so beginners can launch quickly without managing servers or code."
    },
    {
      id: "q2",
      topic: "Module 1 • WordPress & CMS",
      question: "What is a primary advantage of using WordPress (a CMS) for a growing blog or publication?",
      options: [
        "It separates content from design templates and scales with thousands of plugins",
        "It works only offline with zero internet connection",
        "It never needs a domain name or hosting plan",
        "It prevents you from editing pages after publishing"
      ],
      correctIndex: 0,
      explanation: "As a CMS, WordPress separates content from design templates and offers thousands of plugins for SEO, forms, and publishing workflows."
    },
    {
      id: "q3",
      topic: "Module 1 • Launch Workflow",
      question: "What should you always do right before hitting Publish on your new website?",
      options: [
        "Delete your About page to reduce page count",
        "Preview layouts, readability, and buttons on a mobile screen",
        "Disable SSL/HTTPS so pages load faster",
        "Remove all navigation links"
      ],
      correctIndex: 1,
      explanation: "Most visitors browse on phones first, so previewing text legibility and navigation on mobile prevents broken layouts on launch day."
    },
    {
      id: "q4",
      topic: "Module 2 • Active Learning",
      question: "How does a mobile app like Anki boost long-term exam retention?",
      options: [
        "By locking your phone screen for 24 hours straight",
        "By scheduling flashcard reviews right before you are likely to forget them (spaced repetition)",
        "By converting every PDF into an unsearchable screenshot",
        "By replacing all note-taking with random trivia"
      ],
      correctIndex: 1,
      explanation: "Anki uses spaced-repetition algorithms to resurface flashcards at optimal intervals, maximizing memory retention per minute studied."
    },
    {
      id: "q5",
      topic: "Module 2 • Productivity Systems",
      question: "Which app pairing best combines structured knowledge notes with time-blocked study sessions?",
      options: [
        "Notion (for organized course notes) + Google Calendar (for dedicated study blocks)",
        "Only using a browser incognito tab without bookmarks",
        "Storing passwords in plain SMS drafts",
        "Disabling all calendar notifications before exams"
      ],
      correctIndex: 0,
      explanation: "Pairing a structured note hub like Notion with dedicated time blocks in Google Calendar turns study intentions into scheduled action."
    },
    {
      id: "q6",
      topic: "Module 3 • Cloud Computing",
      question: "When two classmates edit the same online document simultaneously from different cities, which technology keeps their changes synced in real time?",
      options: [
        "Local-only floppy disk caching",
        "Cloud Computing",
        "Bluetooth bulb pairing",
        "Offline BIOS firmware"
      ],
      correctIndex: 1,
      explanation: "Cloud Computing hosts files and real-time sync engines on remote servers so multiple people can collaborate from anywhere."
    },
    {
      id: "q7",
      topic: "Module 3 • Internet of Things",
      question: "Which everyday scenario is the clearest example of the Internet of Things (IoT)?",
      options: [
        "Writing CSS Grid rules in a code editor",
        "A smartwatch sensor tracking your heart rate and syncing alerts to your phone",
        "Sorting an alphabetical spreadsheet manually",
        "Printing a static PDF handout"
      ],
      correctIndex: 1,
      explanation: "IoT connects physical objects embedded with sensors and radios—such as smartwatches, lights, and thermostats—to apps and networks."
    },
    {
      id: "q8",
      topic: "Module 3 • Artificial Intelligence",
      question: "How does a maps app reroute you around sudden traffic jams before you reach them?",
      options: [
        "By guessing random street names each hour",
        "AI models analyze live speed data and historical patterns to predict delays and find faster routes",
        "By physically moving traffic lights with Bluetooth",
        "By downloading every movie on your phone"
      ],
      correctIndex: 1,
      explanation: "AI models combine real-time GPS velocity data with historical traffic patterns to forecast congestion and calculate faster detours."
    }
  ];

  /* ------------------------------------------------------------------------
     2. Persistent State Management
     ------------------------------------------------------------------------ */

  const DEFAULT_STATE = {
    theme: "light",
    activeView: "overview",
    completedOverview: false,
    completedModules: {
      "module-1": false,
      "module-2": false,
      "module-3": false
    },
    checklist: [false, false, false, false, false],
    bestQuizScore: null,
    certName: ""
  };

  let currentUser = loadSession();
  let state = loadState();

  // Ephemeral UI state (doesn't need persistence)
  let activeComparatorTab = "wordpress";
  let activeAppFilter = "All";
  let appSearchQuery = "";
  let activeTechFilter = "All";
  let quizAnswers = {}; // { q1: selectedIndex, ... }
  let lastAnsweredQuizId = null;
  let lastFocusedElement = null;
  let toastTimer = null;

  function getUserStorageKey() {
    if (!currentUser || !currentUser.email) return STORAGE_KEY_PREFIX;
    return `${STORAGE_KEY_PREFIX}_${currentUser.email.toLowerCase()}`;
  }

  function loadUsers() {
    try {
      const raw = window.localStorage.getItem(USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return [];
  }

  function saveUsers(users) {
    try {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function loadSession() {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email && parsed.name) return parsed;
    } catch (_) {
      // Ignore storage errors
    }
    return null;
  }

  function saveSession(user) {
    currentUser = user;
    try {
      if (user) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  function loadThemePreference() {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === "dark" ? "dark" : "light";
    } catch (_) {
      return "light";
    }
  }

  function saveThemePreference(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function loadState() {
    const savedTheme = loadThemePreference();
    try {
      const raw = window.localStorage.getItem(getUserStorageKey());
      if (!raw) {
        const fresh = cloneDefaultState();
        fresh.theme = savedTheme;
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return {
        theme: savedTheme,
        activeView: isValidView(parsed.activeView) ? parsed.activeView : "overview",
        completedOverview: Boolean(parsed.completedOverview),
        completedModules: {
          "module-1": Boolean(parsed.completedModules && parsed.completedModules["module-1"]),
          "module-2": Boolean(parsed.completedModules && parsed.completedModules["module-2"]),
          "module-3": Boolean(parsed.completedModules && parsed.completedModules["module-3"])
        },
        checklist: Array.isArray(parsed.checklist) && parsed.checklist.length === 5
          ? parsed.checklist.map(Boolean)
          : [false, false, false, false, false],
        bestQuizScore: typeof parsed.bestQuizScore === "number" ? parsed.bestQuizScore : null,
        certName: typeof parsed.certName === "string" ? parsed.certName : ""
      };
    } catch (_) {
      const fresh = cloneDefaultState();
      fresh.theme = savedTheme;
      return fresh;
    }
  }

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function saveState() {
    try {
      window.localStorage.setItem(getUserStorageKey(), JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function isValidView(view) {
    return ["overview", "module-1", "module-2", "module-3", "quiz"].includes(view);
  }

  /* ------------------------------------------------------------------------
     3. DOM References
     ------------------------------------------------------------------------ */

  const dom = {
    html: document.documentElement,
    authScreen: document.getElementById("auth-screen"),
    portalWrapper: document.getElementById("portal-wrapper"),
    authThemeToggleBtn: document.getElementById("auth-theme-toggle-btn"),
    authThemeLabel: document.getElementById("auth-theme-label"),
    authAlert: document.getElementById("auth-alert"),
    loginForm: document.getElementById("login-form"),
    registerForm: document.getElementById("register-form"),
    loginEmail: document.getElementById("login-email"),
    loginPassword: document.getElementById("login-password"),
    registerName: document.getElementById("register-name"),
    registerEmail: document.getElementById("register-email"),
    registerPassword: document.getElementById("register-password"),
    registerConfirm: document.getElementById("register-confirm"),
    sidebarUserAvatar: document.getElementById("sidebar-user-avatar"),
    sidebarUserName: document.getElementById("sidebar-user-name"),
    sidebarUserEmail: document.getElementById("sidebar-user-email"),
    logoutBtn: document.getElementById("logout-btn"),
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    mobileMenuBtn: document.getElementById("mobile-menu-btn"),
    sidebarCloseBtn: document.getElementById("sidebar-close-btn"),
    desktopSidebarOpenBtn: document.getElementById("desktop-sidebar-open-btn"),
    mobileProgressPill: document.getElementById("mobile-progress-pill"),
    sidebarProgressPct: document.getElementById("sidebar-progress-pct"),
    sidebarProgressBar: document.getElementById("sidebar-progressbar"),
    sidebarProgressFill: document.getElementById("sidebar-progress-fill"),
    sidebarProgressHint: document.getElementById("sidebar-progress-hint"),
    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    themeToggleLabel: document.getElementById("theme-toggle-label"),
    resetProgressBtn: document.getElementById("reset-progress-btn"),
    mainContent: document.getElementById("main-content"),
    heroCtaBtn: document.getElementById("hero-cta-btn"),
    heroCtaLabel: document.getElementById("hero-cta-label"),
    statModulesCompleted: document.getElementById("stat-modules-completed"),
    statQuizBest: document.getElementById("stat-quiz-best"),
    statCourseProgress: document.getElementById("stat-course-progress"),
    comparatorOutput: document.getElementById("comparator-output"),
    launchChecklist: document.getElementById("launch-checklist"),
    checklistCounter: document.getElementById("checklist-counter"),
    appDirectoryGrid: document.getElementById("app-directory-grid"),
    appCountPill: document.getElementById("app-count-pill"),
    appSearchInput: document.getElementById("app-search-input"),
    flipCardsGrid: document.getElementById("flip-cards-grid"),
    flipCountPill: document.getElementById("flip-count-pill"),
    quizAnsweredCount: document.getElementById("quiz-answered-count"),
    quizCurrentScore: document.getElementById("quiz-current-score"),
    quizBestScore: document.getElementById("quiz-best-score"),
    quizProgressFill: document.getElementById("quiz-progress-fill"),
    retakeQuizBtn: document.getElementById("retake-quiz-btn"),
    quizQuestionsList: document.getElementById("quiz-questions-list"),
    quizSummaryBanner: document.getElementById("quiz-summary-banner"),
    quizSummaryContent: document.getElementById("quiz-summary-content"),
    certLockNote: document.getElementById("cert-lock-note"),
    certUnlockedControls: document.getElementById("cert-unlocked-controls"),
    certNameInput: document.getElementById("cert-name-input"),
    printCertBtn: document.getElementById("print-cert-btn"),
    certPreviewWrap: document.getElementById("certificate-preview-wrap"),
    certLockOverlay: document.getElementById("cert-lock-overlay"),
    certCongratsBanner: document.getElementById("cert-congrats-banner"),
    certCongratsText: document.getElementById("cert-congrats-text"),
    replayCelebrationBtn: document.getElementById("replay-celebration-btn"),
    certDownloadActions: document.getElementById("cert-download-actions"),
    downloadCertBtn: document.getElementById("download-cert-btn"),
    downloadPdfBtn: document.getElementById("download-pdf-btn"),
    certPreviewName: document.getElementById("cert-preview-name"),
    certPreviewScore: document.getElementById("cert-preview-score"),
    certPreviewDate: document.getElementById("cert-preview-date"),
    useCaseModal: document.getElementById("use-case-modal"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalDoneBtn: document.getElementById("modal-done-btn"),
    modalAppCategory: document.getElementById("modal-app-category"),
    modalAppName: document.getElementById("modal-app-name"),
    modalAppSummary: document.getElementById("modal-app-summary"),
    modalWorkflowSteps: document.getElementById("modal-workflow-steps"),
    modalProTip: document.getElementById("modal-pro-tip"),
    modalPlatforms: document.getElementById("modal-platforms"),
    toast: document.getElementById("toast"),
    confettiLayer: document.getElementById("confetti-layer")
  };

  /* ------------------------------------------------------------------------
     4. Theme & Mobile Drawer Controls
     ------------------------------------------------------------------------ */

  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    dom.html.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    dom.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    dom.themeToggleLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
    if (dom.authThemeToggleBtn && dom.authThemeLabel) {
      dom.authThemeToggleBtn.setAttribute("aria-pressed", String(isDark));
      dom.authThemeLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
    }
    saveThemePreference(state.theme);
  }

  /* ------------------------------------------------------------------------
     4b. Authentication (Log In & Create Account)
     ------------------------------------------------------------------------ */

  function switchAuthTab(mode) {
    const isLogin = mode !== "register";
    dom.loginForm.hidden = !isLogin;
    dom.registerForm.hidden = isLogin;

    document.querySelectorAll(".auth-tab[data-auth-tab]").forEach((tab) => {
      const active = tab.dataset.authTab === (isLogin ? "login" : "register");
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    hideAuthAlert();
  }

  function showAuthAlert(message, isSuccess = false) {
    dom.authAlert.textContent = message;
    dom.authAlert.classList.toggle("is-success", isSuccess);
    dom.authAlert.hidden = false;
  }

  function hideAuthAlert() {
    dom.authAlert.hidden = true;
    dom.authAlert.textContent = "";
    dom.authAlert.classList.remove("is-success");
  }

  function getInitials(name) {
    const parts = String(name || "ST").trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return String(name || "ST").slice(0, 2).toUpperCase();
  }

  function syncUserProfileUI() {
    if (!currentUser) return;
    dom.sidebarUserAvatar.textContent = getInitials(currentUser.name);
    dom.sidebarUserName.textContent = currentUser.name;
    dom.sidebarUserEmail.textContent = currentUser.email;
  }

  function enterPortal(user) {
    saveSession({ name: user.name, email: user.email });
    state = loadState();
    if (!state.certName && user.name) {
      state.certName = user.name;
      saveState();
    }
    quizAnswers = {};
    lastAnsweredQuizId = null;
    dom.certNameInput.value = state.certName;

    syncUserProfileUI();
    renderComparator();
    renderChecklist();
    renderAppDirectory();
    renderFlipCards();
    renderQuiz();
    syncProgressUI();

    dom.authScreen.hidden = true;
    dom.portalWrapper.hidden = false;
    navigateTo(state.activeView, false);
  }

  function logoutUser() {
    saveState();
    saveSession(null);
    quizAnswers = {};
    lastAnsweredQuizId = null;
    closeMobileSidebar();
    document.body.classList.remove("sidebar-collapsed");
    closeUseCaseModal();
    dom.portalWrapper.hidden = true;
    dom.authScreen.hidden = false;
    dom.loginForm.reset();
    dom.registerForm.reset();
    switchAuthTab("login");
    showToast("Signed out safely.");
  }

  function openMobileSidebar() {
    dom.sidebar.classList.add("is-open");
    dom.sidebarBackdrop.hidden = false;
    dom.mobileMenuBtn.setAttribute("aria-expanded", "true");
    dom.sidebarCloseBtn.focus();
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove("is-open");
    dom.sidebarBackdrop.hidden = true;
    dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function closeSidebarControl() {
    if (window.innerWidth <= 768) {
      closeMobileSidebar();
      dom.mobileMenuBtn.focus();
    } else {
      document.body.classList.add("sidebar-collapsed");
      if (dom.desktopSidebarOpenBtn) {
        dom.desktopSidebarOpenBtn.setAttribute("aria-expanded", "false");
        dom.desktopSidebarOpenBtn.focus();
      }
    }
  }

  function openDesktopSidebar() {
    document.body.classList.remove("sidebar-collapsed");
    if (dom.desktopSidebarOpenBtn) {
      dom.desktopSidebarOpenBtn.setAttribute("aria-expanded", "true");
    }
  }

  /* ------------------------------------------------------------------------
     5. Navigation & Overall Course Progress
     ------------------------------------------------------------------------ */

  function navigateTo(viewId, shouldScrollTop = true) {
    if (!isValidView(viewId)) return;
    if (state.activeView === "overview" && viewId !== "overview" && !state.completedOverview) {
      state.completedOverview = true;
    }
    state.activeView = viewId;
    saveState();
    syncProgressUI();

    // Switch visible view sections
    document.querySelectorAll(".view").forEach((section) => {
      const isTarget = section.id === `view-${viewId}`;
      section.hidden = !isTarget;
      section.classList.toggle("is-active", isTarget);
    });

    // Update sidebar active state
    document.querySelectorAll(".nav-link").forEach((btn) => {
      const isCurrent = btn.dataset.view === viewId;
      btn.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    closeMobileSidebar();

    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function getProgressMetrics() {
    const moduleIds = ["module-1", "module-2", "module-3"];
    const completedModulesCount = moduleIds.filter((id) => state.completedModules[id]).length;
    const quizPassed = state.bestQuizScore !== null && state.bestQuizScore >= 60;
    const milestonesDone = completedModulesCount + (quizPassed ? 1 : 0);
    const totalMilestones = 4;
    const percentage = Math.round((milestonesDone / totalMilestones) * 100);

    return {
      completedModulesCount,
      quizPassed,
      milestonesDone,
      totalMilestones,
      percentage
    };
  }

  function getNextRecommendedView() {
    if (!state.completedModules["module-1"]) return "module-1";
    if (!state.completedModules["module-2"]) return "module-2";
    if (!state.completedModules["module-3"]) return "module-3";
    return "quiz";
  }

  function syncProgressUI() {
    const metrics = getProgressMetrics();

    // Sidebar & Mobile Progress
    dom.sidebarProgressPct.textContent = `${metrics.percentage}%`;
    dom.mobileProgressPill.textContent = `${metrics.percentage}%`;
    dom.sidebarProgressFill.style.width = `${metrics.percentage}%`;
    dom.sidebarProgressBar.setAttribute("aria-valuenow", String(metrics.percentage));
    dom.sidebarProgressHint.textContent = `${metrics.milestonesDone} of ${metrics.totalMilestones} milestones complete`;

    // Overview Stat Cards
    dom.statModulesCompleted.textContent = `${metrics.completedModulesCount} / 3`;
    dom.statQuizBest.textContent = state.bestQuizScore !== null ? `${state.bestQuizScore}%` : "—";
    dom.statCourseProgress.textContent = `${metrics.percentage}%`;

    // Hero CTA label
    if (metrics.milestonesDone === 0) {
      dom.heroCtaLabel.textContent = "Start Learning";
    } else if (metrics.milestonesDone === metrics.totalMilestones) {
      dom.heroCtaLabel.textContent = "View Certificate";
    } else {
      dom.heroCtaLabel.textContent = "Continue Learning";
    }

    // Sidebar completion badges & green completed states
    const badgeStates = {
      overview: state.completedOverview || metrics.milestonesDone === metrics.totalMilestones,
      "module-1": state.completedModules["module-1"],
      "module-2": state.completedModules["module-2"],
      "module-3": state.completedModules["module-3"],
      quiz: metrics.quizPassed
    };

    Object.entries(badgeStates).forEach(([key, done]) => {
      const badge = document.querySelector(`[data-badge-for="${key}"]`);
      if (badge) {
        badge.classList.toggle("is-done", done);
        badge.setAttribute("aria-label", done ? "Completed" : "Not completed");
      }
      const navLink = document.querySelector(`.nav-link[data-view="${key}"]`);
      if (navLink) {
        navLink.classList.toggle("is-done", done);
      }
      const roadmapCard = document.querySelector(`.roadmap-card[data-roadmap="${key}"]`);
      if (roadmapCard) {
        roadmapCard.classList.toggle("is-done", done);
      }
      const milestonePip = document.querySelector(`[data-milestone="${key}"]`);
      if (milestonePip) {
        milestonePip.classList.toggle("is-done", done);
      }
    });

    // Status chips across Overview and Module headers
    ["module-1", "module-2", "module-3"].forEach((modId) => {
      const done = state.completedModules[modId];
      document.querySelectorAll(`[data-status-for="${modId}"]`).forEach((chip) => {
        chip.classList.toggle("is-done", done);
        chip.textContent = done ? "Completed" : "Not Started";
      });

      const toggleBtn = document.querySelector(`[data-toggle-complete="${modId}"]`);
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-completed", done);
        toggleBtn.setAttribute("aria-pressed", String(done));
        const label = toggleBtn.querySelector("span");
        const modNum = modId.split("-")[1];
        if (label) {
          label.textContent = done
            ? `Module ${modNum} Completed`
            : `Mark Module ${modNum} Complete`;
        }
      }
    });

    document.querySelectorAll('[data-status-for="quiz"]').forEach((chip) => {
      if (metrics.quizPassed) {
        chip.classList.add("is-done");
        chip.textContent = `Passed (${state.bestQuizScore}%)`;
      } else if (state.bestQuizScore !== null) {
        chip.classList.remove("is-done");
        chip.textContent = `Best: ${state.bestQuizScore}%`;
      } else {
        chip.classList.remove("is-done");
        chip.textContent = "Not Attempted";
      }
    });

    syncCertificateUI();
  }

  /* ------------------------------------------------------------------------
     6. Module 1: Comparator & 5-Step Checklist
     ------------------------------------------------------------------------ */

  function getPlatformBadgeClass(platformId) {
    if (platformId === "wordpress") return "concept-badge--cms";
    if (platformId === "wix") return "concept-badge--nocode";
    return "concept-badge--code";
  }

  function renderComparator() {
    if (activeComparatorTab === "all") {
      const platforms = [PLATFORM_COMPARATOR.wordpress, PLATFORM_COMPARATOR.wix, PLATFORM_COMPARATOR.custom];
      const rowsHtml = COMPARATOR_DIMENSIONS.map((dim) => {
        const cells = platforms.map((p) => `<td>${escapeHtml(p.metrics[dim.key])}</td>`).join("");
        return `<tr><td class="compare-row-label">${escapeHtml(dim.label)}</td>${cells}</tr>`;
      }).join("");

      dom.comparatorOutput.innerHTML = `
        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Criteria</th>
                ${platforms.map((p) => `
                  <th>
                    <div class="compare-th-stack">
                      <span>${escapeHtml(p.name)}</span>
                      <span class="concept-badge ${getPlatformBadgeClass(p.id)}">${escapeHtml(p.badge)}</span>
                    </div>
                  </th>
                `).join("")}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
      return;
    }

    const item = PLATFORM_COMPARATOR[activeComparatorTab];
    const metricsHtml = COMPARATOR_DIMENSIONS.map((dim) => `
      <div class="metric-box">
        <span class="metric-label">${escapeHtml(dim.label)}</span>
        <span class="metric-value">${escapeHtml(item.metrics[dim.key])}</span>
      </div>
    `).join("");

    dom.comparatorOutput.innerHTML = `
      <div class="compare-single">
        <div class="compare-single-head">
          <div>
            <h3 class="compare-single-title">${escapeHtml(item.name)}</h3>
            <p class="compare-tagline">${escapeHtml(item.tagline)}</p>
          </div>
          <span class="concept-badge ${getPlatformBadgeClass(item.id)}">${escapeHtml(item.badge)}</span>
        </div>
        <div class="compare-metrics-grid">${metricsHtml}</div>
      </div>
    `;
  }

  function renderChecklist() {
    const checkedCount = state.checklist.filter(Boolean).length;
    dom.checklistCounter.textContent = `${checkedCount} / ${LAUNCH_CHECKLIST.length} completed`;

    dom.launchChecklist.innerHTML = LAUNCH_CHECKLIST.map((step, index) => {
      const checked = state.checklist[index];
      return `
        <li class="checklist-item ${checked ? "is-checked" : ""}">
          <label class="checklist-label">
            <input
              type="checkbox"
              class="checklist-checkbox"
              data-checklist-index="${index}"
              ${checked ? "checked" : ""}
            />
            <span class="checklist-text">
              <span class="checklist-title">${escapeHtml(step.title)}</span>
              <span class="checklist-desc">${escapeHtml(step.desc)}</span>
            </span>
          </label>
        </li>
      `;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     7. Module 2: Searchable & Filterable App Directory + Modal
     ------------------------------------------------------------------------ */

  function renderAppDirectory() {
    const query = appSearchQuery.trim().toLowerCase();
    const filtered = APP_DIRECTORY.filter((app) => {
      const matchesCategory = activeAppFilter === "All" || app.category === activeAppFilter;
      if (!matchesCategory) return false;
      if (!query) return true;
      const searchable = [app.name, app.category, app.description, app.platforms.join(" ")].join(" ").toLowerCase();
      return searchable.includes(query);
    });

    dom.appCountPill.textContent = `${filtered.length} ${filtered.length === 1 ? "app" : "apps"} shown`;

    if (filtered.length === 0) {
      dom.appDirectoryGrid.innerHTML = `
        <div class="empty-state">
          <p><strong>No matching apps found.</strong> Try clearing your search term or switching back to <em>All</em>.</p>
        </div>
      `;
      return;
    }

    dom.appDirectoryGrid.innerHTML = filtered.map((app) => {
      const monogram = app.name.slice(0, 2).toUpperCase();
      const platformsHtml = app.platforms.map((plat) => `<span class="platform-tag">${escapeHtml(plat)}</span>`).join("");

      return `
        <article class="app-card">
          <div class="app-card-top">
            <span class="app-monogram" aria-hidden="true">${escapeHtml(monogram)}</span>
            <span class="module-pill">${escapeHtml(app.category)}</span>
          </div>
          <h3 class="app-name">${escapeHtml(app.name)}</h3>
          <p class="app-desc">${escapeHtml(app.description)}</p>
          <div class="app-card-footer">
            <div class="platform-tags">${platformsHtml}</div>
            <button type="button" class="btn btn-secondary btn-sm" data-open-app="${escapeHtml(app.id)}">
              View Use Case
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  function openUseCaseModal(appId, triggerEl) {
    const app = APP_DIRECTORY.find((item) => item.id === appId);
    if (!app) return;

    lastFocusedElement = triggerEl || document.activeElement;
    dom.modalAppCategory.textContent = app.category;
    dom.modalAppName.textContent = app.name;
    dom.modalAppSummary.textContent = app.description;
    dom.modalWorkflowSteps.innerHTML = app.workflow.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
    dom.modalProTip.textContent = app.proTip;
    dom.modalPlatforms.innerHTML = app.platforms.map((plat) => `<span class="platform-tag">${escapeHtml(plat)}</span>`).join("");

    dom.useCaseModal.hidden = false;
    dom.modalCloseBtn.focus();
  }

  function closeUseCaseModal() {
    if (dom.useCaseModal.hidden) return;
    dom.useCaseModal.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  /* ------------------------------------------------------------------------
     8. Module 3: Filterable 3D Flip Cards
     ------------------------------------------------------------------------ */

  function getTechBadgeClass(tech) {
    if (tech === "Cloud Computing") return "flip-back-tech--cloud";
    if (tech === "IoT") return "flip-back-tech--iot";
    return "flip-back-tech--ai";
  }

  function renderFlipCards() {
    const filtered = FLIP_SCENARIOS.filter(
      (item) => activeTechFilter === "All" || item.tech === activeTechFilter
    );

    dom.flipCountPill.textContent = `${filtered.length} ${filtered.length === 1 ? "scenario" : "scenarios"}`;

    dom.flipCardsGrid.innerHTML = filtered.map((item) => `
      <div
        role="button"
        tabindex="0"
        class="flip-card"
        data-flip-id="${escapeHtml(item.id)}"
        aria-pressed="false"
      >
        <div class="flip-card-inner">
          <div class="flip-face flip-face--front">
            <span class="flip-front-kicker">Everyday Scenario</span>
            <span class="flip-scenario-title">${escapeHtml(item.scenario)}</span>
            <span class="flip-hint">
              <span>Click to reveal tech</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </span>
          </div>
          <div class="flip-face flip-face--back">
            <span class="flip-back-tech ${getTechBadgeClass(item.tech)}">${escapeHtml(item.tech)}</span>
            <span class="flip-back-explain">${escapeHtml(item.explanation)}</span>
            <span class="flip-back-benefit">${escapeHtml(item.benefit)}</span>
          </div>
        </div>
      </div>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     9. Final Quiz & Certificate Generator
     ------------------------------------------------------------------------ */

  function renderQuiz() {
    const letters = ["A", "B", "C", "D"];
    const total = QUIZ_QUESTIONS.length;

    dom.quizQuestionsList.innerHTML = QUIZ_QUESTIONS.map((q, qIdx) => {
      const selected = quizAnswers[q.id];
      const isAnswered = typeof selected === "number";
      const isCorrect = isAnswered && selected === q.correctIndex;
      const isJustAnswered = lastAnsweredQuizId === q.id;
      const cardProgressPct = Math.round(((qIdx + 1) / total) * 100);

      const optionsHtml = q.options.map((optText, optIdx) => {
        const classes = ["quiz-option"];
        let statusIconHtml = "";

        if (isAnswered) {
          if (optIdx === selected) {
            classes.push("is-selected");
          }
          if (optIdx === q.correctIndex) {
            classes.push("is-correct");
            statusIconHtml = `
              <span class="quiz-option-status" aria-label="Correct answer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            `;
          } else if (optIdx === selected) {
            classes.push("is-wrong");
            if (isJustAnswered) {
              classes.push("is-shaking");
            }
            statusIconHtml = `
              <span class="quiz-option-status" aria-label="Incorrect selection">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </span>
            `;
          }
        }

        return `
          <button
            type="button"
            class="${classes.join(" ")}"
            data-quiz-q="${escapeHtml(q.id)}"
            data-quiz-opt="${optIdx}"
            ${isAnswered ? "disabled" : ""}
          >
            <span class="quiz-option-letter">${letters[optIdx]}</span>
            <span class="quiz-option-text">${escapeHtml(optText)}</span>
            ${statusIconHtml}
          </button>
        `;
      }).join("");

      const feedbackHtml = isAnswered
        ? `<div class="quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}">
            <span class="quiz-feedback-icon" aria-hidden="true">
              ${
                isCorrect
                  ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
                  : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
              }
            </span>
            <div class="quiz-feedback-body">
              <strong>${isCorrect ? "Correct!" : "Not quite."}</strong>
              <span>${escapeHtml(q.explanation)}</span>
            </div>
           </div>`
        : "";

      return `
        <article class="quiz-card ${isAnswered ? (isCorrect ? "is-answered-correct" : "is-answered-wrong") : ""}">
          <div class="quiz-card-progress" aria-hidden="true">
            <div class="quiz-card-progress-fill" style="width: ${cardProgressPct}%;"></div>
          </div>
          <div class="quiz-q-header">
            <span class="quiz-q-num">Question ${qIdx + 1} of ${total}</span>
            <span class="quiz-q-topic">${escapeHtml(q.topic)}</span>
          </div>
          <h3 class="quiz-q-text">${escapeHtml(q.question)}</h3>
          <div class="quiz-options">${optionsHtml}</div>
          ${feedbackHtml}
        </article>
      `;
    }).join("");

    updateQuizStats();
  }

  function updateQuizStats() {
    const total = QUIZ_QUESTIONS.length;
    const answeredIds = Object.keys(quizAnswers);
    const answeredCount = answeredIds.length;

    let correctCount = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });

    const livePct = answeredCount > 0 ? Math.round((correctCount / total) * 100) : 0;
    const completionPct = Math.round((answeredCount / total) * 100);

    dom.quizAnsweredCount.textContent = `${answeredCount} / ${total}`;
    dom.quizCurrentScore.textContent = `${livePct}%`;
    dom.quizBestScore.textContent = state.bestQuizScore !== null ? `${state.bestQuizScore}%` : "—";
    if (dom.quizProgressFill) {
      dom.quizProgressFill.style.width = `${completionPct}%`;
    }

    if (answeredCount === total) {
      if (state.bestQuizScore === null || livePct > state.bestQuizScore) {
        state.bestQuizScore = livePct;
        saveState();
      }

      const passed = livePct >= 60;
      const masteryLabel = livePct >= 90
        ? "Distinction Mastery"
        : passed
          ? "Mastery Achieved"
          : "Review & Retry";

      dom.quizSummaryBanner.hidden = false;
      dom.quizSummaryBanner.classList.toggle("is-passed", passed);
      dom.quizSummaryBanner.classList.toggle("is-retry", !passed);
      dom.quizSummaryContent.innerHTML = `
        <div class="quiz-results-card">
          <div class="quiz-results-score-box ${passed ? "is-passed" : "is-retry"}">
            <span class="quiz-results-pct">${livePct}%</span>
            <span class="quiz-results-fraction">${correctCount} / ${total} correct</span>
          </div>
          <div class="quiz-results-body">
            <span class="quiz-mastery-badge ${passed ? "is-passed" : "is-retry"}">
              ${
                passed
                  ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
                  : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
              }
              <span>${masteryLabel}</span>
            </span>
            <h3 class="quiz-results-title">${passed ? "Congratulations! You passed the Final Assessment." : "Almost there — 60% is required to unlock the certificate."}</h3>
            <p class="panel-subtitle">${passed ? "Your course completion certificate is now unlocked below." : "Review the explanations above and try again to hit 5/8 or higher."}</p>
          </div>
          <div class="quiz-results-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="summary-retake-btn">Retake Quiz</button>
            ${
              passed
                ? '<a href="#certificate-section" class="btn btn-primary btn-sm" id="jump-cert-btn">Customize Certificate</a>'
                : ""
            }
          </div>
        </div>
      `;
      syncProgressUI();

      if (passed && lastAnsweredQuizId !== null) {
        triggerCertificateCelebration();
      }
    } else {
      dom.quizSummaryBanner.hidden = true;
      dom.quizSummaryBanner.classList.remove("is-passed", "is-retry");
    }
  }

  function syncCertificateUI() {
    const unlocked = state.bestQuizScore !== null && state.bestQuizScore >= 60;

    dom.certPreviewWrap.classList.toggle("is-locked", !unlocked);
    dom.certPreviewWrap.classList.toggle("is-unlocked", unlocked);
    dom.certLockOverlay.hidden = unlocked;
    dom.certUnlockedControls.hidden = !unlocked;
    if (dom.certCongratsBanner) {
      dom.certCongratsBanner.hidden = !unlocked;
    }
    if (dom.certDownloadActions) {
      dom.certDownloadActions.hidden = !unlocked;
    }

    if (unlocked) {
      dom.certLockNote.textContent = "Unlocked! Enter your full name below to personalize and print or save your PDF certificate.";
      const displayName = state.certName.trim() || "Your Full Name";
      dom.certPreviewName.textContent = displayName;
      dom.certPreviewScore.textContent = `${state.bestQuizScore}%`;
      dom.certPreviewDate.textContent = formatCurrentDate();
      if (dom.certCongratsText) {
        const who = state.certName.trim() ? `, ${state.certName.trim()}` : "";
        dom.certCongratsText.textContent = `Congratulations${who}! You scored ${state.bestQuizScore}% on the Final Mastery Quiz. Your personalized certificate with official seal & signature is ready to print or save as PDF.`;
      }
    } else {
      dom.certLockNote.textContent = "Score at least 60% (5 out of 8) on the Final Quiz to unlock your personalized certificate.";
      dom.certPreviewName.textContent = "Your Full Name";
      dom.certPreviewScore.textContent = "—";
      dom.certPreviewDate.textContent = "—";
    }
  }

  function triggerCertificateCelebration() {
    if (dom.certPreviewWrap) {
      dom.certPreviewWrap.classList.remove("is-celebrating");
      void dom.certPreviewWrap.offsetWidth;
      dom.certPreviewWrap.classList.add("is-celebrating");
    }
    launchCelebrationConfetti();
  }

  function launchCelebrationConfetti() {
    if (!dom.confettiLayer) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    dom.confettiLayer.innerHTML = "";
    const colors = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#6366F1", "#38BDF8"];
    const pieceCount = 46;

    for (let i = 0; i < pieceCount; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      const left = Math.random() * 100;
      const delay = Math.random() * 0.45;
      const duration = 2.1 + Math.random() * 1.1;
      const drift = (Math.random() - 0.5) * 140;
      const rotate = Math.round(360 + Math.random() * 540);
      const color = colors[i % colors.length];

      piece.style.left = `${left.toFixed(2)}%`;
      piece.style.backgroundColor = color;
      piece.style.animationDelay = `${delay.toFixed(2)}s`;
      piece.style.animationDuration = `${duration.toFixed(2)}s`;
      piece.style.setProperty("--confetti-drift", `${drift.toFixed(0)}px`);
      piece.style.setProperty("--confetti-rot", `${rotate}deg`);
      if (i % 3 === 0) {
        piece.classList.add("confetti-piece--circle");
      }
      dom.confettiLayer.appendChild(piece);
    }

    window.setTimeout(() => {
      if (dom.confettiLayer) {
        dom.confettiLayer.innerHTML = "";
      }
    }, 3600);
  }

  function loadDataImage(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawCurvedStampText(ctx, text, cx, cy, radius, isBottom) {
    ctx.save();
    ctx.translate(cx, cy);
    const chars = text.split("");
    const step = 0.115;
    const totalSpan = step * (chars.length - 1);
    let angle = isBottom ? totalSpan / 2 : -totalSpan / 2;

    chars.forEach((ch) => {
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0, isBottom ? radius : -radius);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      angle += isBottom ? -step : step;
    });
    ctx.restore();
  }

  async function downloadCertificateAsPng() {
    const unlocked = state.bestQuizScore !== null && state.bestQuizScore >= 60;
    if (!unlocked) {
      showToast("Score 60%+ on the Final Quiz to unlock your certificate.");
      return;
    }
    const recipient = state.certName.trim();
    if (!recipient) {
      dom.certNameInput.focus();
      showToast("Please enter your full name before downloading.");
      return;
    }

    const canvas = document.createElement("canvas");
    const W = 1600;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // White sheet background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Inner certificate subtle radial washes
    const inset = 54;
    const innerW = W - inset * 2;
    const innerH = H - inset * 2;

    const gradTop = ctx.createRadialGradient(W - inset, inset, 40, W - inset, inset, 820);
    gradTop.addColorStop(0, "#EEF2FF");
    gradTop.addColorStop(0.65, "rgba(255,255,255,0)");
    ctx.fillStyle = gradTop;
    ctx.fillRect(inset, inset, innerW, innerH);

    const gradBot = ctx.createRadialGradient(inset, H - inset, 40, inset, H - inset, 780);
    gradBot.addColorStop(0, "#FFFBEB");
    gradBot.addColorStop(0.65, "rgba(255,255,255,0)");
    ctx.fillStyle = gradBot;
    ctx.fillRect(inset, inset, innerW, innerH);

    // Outer Indigo border & inner warm-gold hairline border
    ctx.strokeStyle = "#4F46E5";
    ctx.lineWidth = 4;
    ctx.strokeRect(inset, inset, innerW, innerH);

    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 2;
    ctx.strokeRect(inset + 14, inset + 14, innerW - 28, innerH - 28);

    const assets = getEmbeddedAssets();
    const [logoImg, sigImg] = await Promise.all([
      loadDataImage(assets.logoDataUrl),
      loadDataImage(assets.signatureDataUrl)
    ]);

    // Top brand badge
    const topY = 148;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const brandText = "DIGITAL FOUNDATIONS HUB";
    ctx.font = '700 22px "JetBrains Mono", monospace';
    const brandWidth = ctx.measureText(brandText).width;
    if (logoImg) {
      const logoSize = 46;
      const totalBrandW = logoSize + 16 + brandWidth;
      const startX = W / 2 - totalBrandW / 2;
      ctx.drawImage(logoImg, startX, topY - logoSize / 2, logoSize, logoSize);
      ctx.fillStyle = "#4F46E5";
      ctx.textAlign = "left";
      ctx.fillText(brandText, startX + logoSize + 16, topY + 1);
    } else {
      ctx.fillStyle = "#4F46E5";
      ctx.fillText(brandText, W / 2, topY);
    }

    // Certificate Title & Recipient
    ctx.textAlign = "center";
    ctx.fillStyle = "#0F172A";
    ctx.font = '800 50px "Plus Jakarta Sans", "Inter", sans-serif';
    ctx.fillText("CERTIFICATE OF COMPLETION", W / 2, 248);

    ctx.fillStyle = "#64748B";
    ctx.font = '500 24px "Inter", sans-serif';
    ctx.fillText("This certifies that", W / 2, 326);

    ctx.fillStyle = "#4F46E5";
    ctx.font = '800 66px "Plus Jakarta Sans", "Inter", sans-serif';
    ctx.fillText(recipient, W / 2, 412);

    const nameW = Math.max(460, Math.min(920, ctx.measureText(recipient).width + 90));
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - nameW / 2, 464);
    ctx.lineTo(W / 2 + nameW / 2, 464);
    ctx.stroke();

    ctx.fillStyle = "#475569";
    ctx.font = '400 25px "Inter", sans-serif';
    ctx.fillText("has successfully completed the foundational curriculum and passed the final assessment for", W / 2, 534);

    ctx.fillStyle = "#0F172A";
    ctx.font = '800 32px "Plus Jakarta Sans", "Inter", sans-serif';
    ctx.fillText("Introduction to Web and Mobile Applications", W / 2, 594);

    // Footer divider
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 688);
    ctx.lineTo(W - 140, 688);
    ctx.stroke();

    // 4-column footer matching preview: Score | Date | Official Stamp | Signature
    const colCenters = [285, 610, 965, 1305];
    const metaY = 825;

    // Column 1: Assessment Score
    ctx.fillStyle = "#64748B";
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText("ASSESSMENT SCORE", colCenters[0], metaY - 22);
    ctx.fillStyle = "#0F172A";
    ctx.font = '800 30px "Inter", sans-serif';
    ctx.fillText(`${state.bestQuizScore}%`, colCenters[0], metaY + 18);

    // Column 2: Date Issued
    ctx.fillStyle = "#64748B";
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText("DATE ISSUED", colCenters[1], metaY - 22);
    ctx.fillStyle = "#0F172A";
    ctx.font = '800 28px "Inter", sans-serif';
    ctx.fillText(formatCurrentDate(), colCenters[1], metaY + 18);

    // Column 3: Official Company Stamp
    const scx = colCenters[2];
    const scy = metaY;
    ctx.save();
    ctx.translate(scx, scy);
    ctx.rotate((-8 * Math.PI) / 180);

    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(79, 70, 229, 0.04)";
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = "#4F46E5";
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#4F46E5";
    ctx.font = '700 11px "JetBrains Mono", monospace';
    drawCurvedStampText(ctx, "DIGITAL FOUNDATIONS HUB", 0, 0, 69, false);
    drawCurvedStampText(ctx, "• OFFICIAL SEAL •", 0, 0, 74, true);

    // Center stacked icon inside stamp
    ctx.strokeStyle = "#4F46E5";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(-22, -23);
    ctx.lineTo(0, -12);
    ctx.lineTo(22, -23);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-22, -12);
    ctx.lineTo(0, -1);
    ctx.lineTo(22, -12);
    ctx.stroke();

    ctx.fillStyle = "#4F46E5";
    ctx.font = '800 14px "JetBrains Mono", monospace';
    ctx.fillText("VERIFIED", 0, 18);
    ctx.fillStyle = "#3730A3";
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText("LEARNING HUB", 0, 34);
    ctx.restore();

    // Column 4: Authorized Signature
    const sigCx = colCenters[3];
    if (sigImg) {
      const targetH = 66;
      const targetW = Math.min(240, (sigImg.width / sigImg.height) * targetH);
      ctx.drawImage(sigImg, sigCx - targetW / 2, metaY - 68, targetW, targetH);
    }
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sigCx - 125, metaY + 8);
    ctx.lineTo(sigCx + 125, metaY + 8);
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
    ctx.font = '800 24px "Plus Jakarta Sans", "Inter", sans-serif';
    ctx.fillText("Anand", sigCx, metaY + 36);

    ctx.fillStyle = "#64748B";
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText("Director • Digital Foundations Hub", sigCx, metaY + 62);

    const safeSlug = recipient.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "Student";
    const filename = `Digital-Foundations-Certificate-${safeSlug}.png`;

    const triggerLink = (href) => {
      const a = document.createElement("a");
      a.href = href;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    try {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (!blob) {
            triggerLink(canvas.toDataURL("image/png"));
            showToast("Certificate downloaded!");
            return;
          }
          const url = URL.createObjectURL(blob);
          triggerLink(url);
          window.setTimeout(() => URL.revokeObjectURL(url), 4000);
          showToast("Certificate downloaded!");
        }, "image/png");
      } else {
        triggerLink(canvas.toDataURL("image/png"));
        showToast("Certificate downloaded!");
      }
    } catch (_) {
      showToast("Opening print dialog to save your certificate...");
      window.print();
    }
  }

  function formatCurrentDate() {
    return new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  /* ------------------------------------------------------------------------
     10. Utilities & Toast Feedback
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      dom.toast.hidden = true;
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     11. Event Wiring
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Sidebar open/close (desktop & mobile)
    dom.mobileMenuBtn.addEventListener("click", openMobileSidebar);
    dom.sidebarCloseBtn.addEventListener("click", closeSidebarControl);
    dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    if (dom.desktopSidebarOpenBtn) {
      dom.desktopSidebarOpenBtn.addEventListener("click", openDesktopSidebar);
    }
    if (dom.replayCelebrationBtn) {
      dom.replayCelebrationBtn.addEventListener("click", () => {
        triggerCertificateCelebration();
        showToast("Congratulations on earning your certificate!");
      });
    }

    // Sidebar & in-page navigation buttons
    document.addEventListener("click", (event) => {
      // Auth tabs & inline mode switch buttons
      const authTabTrigger = event.target.closest("[data-auth-tab]");
      if (authTabTrigger) {
        switchAuthTab(authTabTrigger.dataset.authTab);
        return;
      }

      // Show / Hide password toggle
      const pwdToggle = event.target.closest("[data-toggle-password]");
      if (pwdToggle) {
        const input = document.getElementById(pwdToggle.dataset.togglePassword);
        if (input) {
          const isHidden = input.type === "password";
          input.type = isHidden ? "text" : "password";
          pwdToggle.textContent = isHidden ? "Hide" : "Show";
          pwdToggle.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
        }
        return;
      }

      const navTrigger = event.target.closest("[data-view], [data-navigate]");
      if (navTrigger) {
        const targetView = navTrigger.dataset.view || navTrigger.dataset.navigate;
        navigateTo(targetView);
        return;
      }

      // Module completion toggle buttons
      const completeBtn = event.target.closest("[data-toggle-complete]");
      if (completeBtn) {
        const modId = completeBtn.dataset.toggleComplete;
        const nextVal = !state.completedModules[modId];
        state.completedModules[modId] = nextVal;
        saveState();
        syncProgressUI();
        const modNum = modId.split("-")[1];
        showToast(nextVal ? `Module ${modNum} marked complete!` : `Module ${modNum} marked incomplete.`);
        return;
      }

      // Comparator tabs
      const compareTab = event.target.closest("[data-compare-tab]");
      if (compareTab) {
        activeComparatorTab = compareTab.dataset.compareTab;
        document.querySelectorAll("[data-compare-tab]").forEach((btn) => {
          const active = btn === compareTab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", String(active));
        });
        renderComparator();
        return;
      }

      // Module 2 category filters
      const appFilterBtn = event.target.closest("[data-app-filter]");
      if (appFilterBtn) {
        activeAppFilter = appFilterBtn.dataset.appFilter;
        document.querySelectorAll("[data-app-filter]").forEach((btn) => {
          btn.classList.toggle("is-active", btn === appFilterBtn);
        });
        renderAppDirectory();
        return;
      }

      // Module 2 open use-case modal
      const openAppBtn = event.target.closest("[data-open-app]");
      if (openAppBtn) {
        openUseCaseModal(openAppBtn.dataset.openApp, openAppBtn);
        return;
      }

      // Module 3 technology filters
      const techFilterBtn = event.target.closest("[data-tech-filter]");
      if (techFilterBtn) {
        activeTechFilter = techFilterBtn.dataset.techFilter;
        document.querySelectorAll("[data-tech-filter]").forEach((btn) => {
          btn.classList.toggle("is-active", btn === techFilterBtn);
        });
        renderFlipCards();
        return;
      }

      // Module 3 3D flip card toggle
      const flipCard = event.target.closest(".flip-card");
      if (flipCard) {
        const flipped = flipCard.classList.toggle("is-flipped");
        flipCard.setAttribute("aria-pressed", String(flipped));
        return;
      }

      // Quiz option click
      const quizOpt = event.target.closest("[data-quiz-q]");
      if (quizOpt) {
        const qId = quizOpt.dataset.quizQ;
        if (typeof quizAnswers[qId] === "number") return;
        lastAnsweredQuizId = qId;
        quizAnswers[qId] = Number(quizOpt.dataset.quizOpt);
        renderQuiz();
        return;
      }

      // Summary banner retake & jump-to-certificate buttons
      if (event.target.closest("#summary-retake-btn")) {
        resetCurrentQuiz();
        return;
      }
      if (event.target.closest("#jump-cert-btn")) {
        window.setTimeout(triggerCertificateCelebration, 220);
      }
    });

    // Overview smart CTA
    dom.heroCtaBtn.addEventListener("click", () => {
      const nextView = getNextRecommendedView();
      navigateTo(nextView);
    });

    // Module 1 checklist persistence
    dom.launchChecklist.addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-checklist-index]");
      if (!checkbox) return;
      const idx = Number(checkbox.dataset.checklistIndex);
      state.checklist[idx] = checkbox.checked;
      if (state.checklist.every(Boolean) && !state.completedModules["module-1"]) {
        state.completedModules["module-1"] = true;
        showToast("Launch checklist done — Module 1 completed!");
      }
      saveState();
      renderChecklist();
      syncProgressUI();
    });

    // Module 2 search input
    dom.appSearchInput.addEventListener("input", (event) => {
      appSearchQuery = event.target.value;
      renderAppDirectory();
    });

    // Modal close actions
    dom.modalCloseBtn.addEventListener("click", closeUseCaseModal);
    dom.modalDoneBtn.addEventListener("click", closeUseCaseModal);
    dom.useCaseModal.addEventListener("click", (event) => {
      if (event.target === dom.useCaseModal) {
        closeUseCaseModal();
      }
    });

    // Global keyboard support: Escape for modal/drawer, Enter/Space for 3D flip cards
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!dom.useCaseModal.hidden) {
          closeUseCaseModal();
        } else if (dom.sidebar.classList.contains("is-open")) {
          closeMobileSidebar();
          dom.mobileMenuBtn.focus();
        }
        return;
      }

      if (event.key === "Enter" || event.key === " ") {
        const flipCard = event.target.closest(".flip-card");
        if (flipCard) {
          event.preventDefault();
          const flipped = flipCard.classList.toggle("is-flipped");
          flipCard.setAttribute("aria-pressed", String(flipped));
        }
      }
    });

    // Login form submission
    dom.loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      hideAuthAlert();

      const email = dom.loginEmail.value.trim().toLowerCase();
      const password = dom.loginPassword.value;

      if (!email || !password) {
        showAuthAlert("Please enter both your email address and password.");
        return;
      }

      const users = loadUsers();
      const matched = users.find((u) => u.email.toLowerCase() === email && u.password === password);
      if (matched) {
        enterPortal(matched);
        showToast(`Welcome back, ${matched.name}!`);
        return;
      }

      showAuthAlert("Invalid email or password. Please check your credentials or create an account.");
    });

    // Create Account form submission
    dom.registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      hideAuthAlert();

      const name = dom.registerName.value.trim();
      const email = dom.registerEmail.value.trim().toLowerCase();
      const password = dom.registerPassword.value;
      const confirm = dom.registerConfirm.value;

      if (name.length < 2) {
        showAuthAlert("Please enter your full name (at least 2 characters).");
        dom.registerName.focus();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAuthAlert("Please enter a valid email address.");
        dom.registerEmail.focus();
        return;
      }

      if (password.length < 6) {
        showAuthAlert("Password must be at least 6 characters long.");
        dom.registerPassword.focus();
        return;
      }

      if (password !== confirm) {
        showAuthAlert("Passwords do not match. Please re-enter them.");
        dom.registerConfirm.focus();
        return;
      }

      const users = loadUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        showAuthAlert("An account with this email already exists. Please log in instead.");
        return;
      }

      const newUser = { name, email, password };
      users.push(newUser);
      saveUsers(users);
      enterPortal(newUser);
      showToast(`Account created! Welcome, ${name}.`);
    });

    // Logout button
    dom.logoutBtn.addEventListener("click", logoutUser);

    // Theme toggles (portal sidebar & auth screen)
    const handleThemeToggle = () => {
      const nextTheme = state.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      saveState();
    };
    dom.themeToggleBtn.addEventListener("click", handleThemeToggle);
    if (dom.authThemeToggleBtn) {
      dom.authThemeToggleBtn.addEventListener("click", handleThemeToggle);
    }

    // Reset progress
    dom.resetProgressBtn.addEventListener("click", () => {
      const preservedTheme = state.theme;
      state = cloneDefaultState();
      state.theme = preservedTheme;
      state.certName = currentUser ? currentUser.name : "";
      quizAnswers = {};
      lastAnsweredQuizId = null;
      dom.certNameInput.value = state.certName;
      saveState();
      renderChecklist();
      renderQuiz();
      syncProgressUI();
      navigateTo("overview");
      showToast("All course progress has been reset.");
    });

    // Quiz retake
    dom.retakeQuizBtn.addEventListener("click", resetCurrentQuiz);

    // Certificate name live preview & print
    dom.certNameInput.addEventListener("input", (event) => {
      state.certName = event.target.value;
      saveState();
      syncCertificateUI();
    });

    const handlePrintCertificate = () => {
      if (!state.certName.trim()) {
        dom.certNameInput.focus();
        showToast("Please enter your full name before printing.");
        return;
      }
      window.print();
    };

    dom.printCertBtn.addEventListener("click", handlePrintCertificate);
    if (dom.downloadPdfBtn) {
      dom.downloadPdfBtn.addEventListener("click", handlePrintCertificate);
    }
    if (dom.downloadCertBtn) {
      dom.downloadCertBtn.addEventListener("click", downloadCertificateAsPng);
    }
  }

  function resetCurrentQuiz() {
    quizAnswers = {};
    lastAnsweredQuizId = null;
    renderQuiz();
    showToast("Quiz reset. Ready for a fresh attempt!");
  }

  /* ------------------------------------------------------------------------
     12. Initialization
     ------------------------------------------------------------------------ */

  const EMBEDDED_ASSETS = {
    logoDataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAADAFBMVEUSGTMRIjsSKUUAAAASNk8MF0lNVuwPt+lLS+sSV24N1u4RSGgOx+o6OsUuuOg1ObQSRFlKZutRV9IwuNMPquYP5/MOqdksxegvNo8YJm8xqOxGSbIu5/RGd+kStdowl9BPZ9NJSM41l+ss1+0TZXguh644huoyqM0vmK8vw9lO6PE2Ra8Xdo4UG2gUWY1IVrUSGTMjKHMPN2lKdtIzWMwSaIk7ZugHDUgWGDUwRZQ6Q8cEDTUjSGg4ZtUxV64AAFVv9PkshJYqZ5Fu5vHO+/5P9PozZKpNt9AlZnUkWG5FhOhO2ewtdo1Et+ZGp9NKx+hBO8oxproy9PonLYgveKuw9vwBATmO9fnq+P4R8/ZIl9QWl9AZhJcSxt1Pp7UrV5JMxtIaZakShtASGDJr2ugpM3lIh9QUiLASGDQyh9USGTQ6e+ZpytcRGDQ1ddMQRpEVdK8Zl7KS6PIhQ1sVVaot1dwAVVUhNlJQmK1GZrsYmuNIpuqq6fc6XecMfcYjJ09M1NxutsqHydSQ2uoQR6RGlOUFNzcskpshGTFLh5YzsrxKd4gLUFsSIThCQ5hAPrRQtboWcH1kZ+Sm2OZiZ9cWp7geOoJPjKEeKYwRDhoVGTULFx0TJjoP094UIjgLIDqPuspq1N1tpLJBd7gscntinLCy1t0v591jcOJkctw/Rupjp8F4ub4UGIgLIDlgXPAjJDmHzekhH0aox9AekJ8PIDcUIDTR7/0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC6gz4KAAABAHRSTlP+/v8A//////////////////////////////////////////////////////////+z/////////xH///////8D/////////////////////////////wb///////////////9L/////3f/wv//g///////////A////////////////////wX///////+0////////////////P/8V/0mE///////////////////C////////dz//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwDfR2AAAEXFJREFUeNrFW4dfG9m1Ho1nDMOAJDTASEioWJIlISFAQnRkJNEREEzbpa+NwQXjFpe1vc8ta2dLtiZbkt305L3kveT19/69d869d0YSZrOokHcWy/4txt93vlPvlYY7VWDn8KX3+vWrXAXMUGB//dWvvtEhcsadOmS9lzu4yqMz+8l/f3MYjyt0/2JHuajfAZ3j8MtCEQoUWO6osMdHU+j9LgUunpj0h+yXRxA4V5b7OXiNAK+j8fp/OetY1sOgK9DbURHP+e8z8rfEjt5CBe6VKX/ON/54DAyGiwCap0BvxQL/ncACbyig0JunwPJyR4UIFEKC0d8QHr/yJfjJy5c5BSqEfxg9z/gn/P1DQejQFDhXbv29Bi+8bvyTJzkRyF/nIA3OUQV6K+u/cJTdv69FRJeA414SBc6d6jh5fE2HQgIdAM7dO/XzE8M3EyN/EszZyUNZCD/8P6fucfeWr1YsAQqAGTwSuA+v2WfZ1wlcfXmPKzMD8t3P4cuSDC8ywR8UhEGzObWdMguHmhH8eC/kwOXyCRzGF9IpSQZ8eRJeBwfh5dV28MO8NNAJXD7FLXdUiICGj34/2PTJEqggUwJScOcTiSZDQSFCGr7keiuMj6GP7O+kAF8CQxEAf9tnloUjCHDfcNcrm4D3BbMU+SST2Q76pEnKwbeZ2Y5IMpbCa50A4C9XJgNz/k8+2B/OTGd2xrMSUJDkyHhmeh1SArgRCoUSXOaulhuBfHwsPsn3ajszPD0f8aH7UkQZbb3lk+QYUBDuvEbgannoPEfGXF747wzKZmn9aSYlUVt/Otyq+LAmaAReS4JyCOA/NJmOypQCdh7I+TtmkH1z3Mfwp0eHt6EisCgL+rGhHAbsB0WelxdXZ2f9EvuXwXl50DwJuZcFASYg/YI7w8OYgKQnvU6grOUTCMS2AN4YGJ9dxBIbNA++l5YmMfF9EpYApP/tleFMCptBhQngz4ro/qPm5majMj4eTMgCgPzh+ZdEeCQwIU1srqzczgTR/0FzhQmg++ndVRfiG+FLgThAoKVnL/4ZxE/4fL6Jyd//y9LSysqmJLMI6AwKcqAkEiIn2rZ+t/rumWZiyGBmJhCB5Mu+ePzvD9I+Xxb8fz6ytLS0/3vSDc1HK1AyAfGLsd13zzB8tBkSB6j8B7cfP36WmpiY+OD5CNjzLGnHg4MM/35FqgDcj78L+DqDGQyEomwrwUji2eOlpc9/O/HeHxH/8/cAHirjzh1z4UpUDgFRlH+3e+Xs2TwCJBOAQWg7sJ56vrQ0MvKff3zjjZGRpT9AN5iUzYPAQO9VhIN2TuOK5yDGkvHdqbOUwJkcPGUQUoKbt5dG3kAbGfk1tAIJ2wJBhuKIpN777QdC/lJULAFR6DuIg/9TgE8oPJoNzBgDRsYgBAze3wcFCINfZyWf70NMP0nKpoKb20+nWzMvPsgToMgkFEUxNhYH9a9NTREFXKurq36/K6AozqoqJkFIGb9NCXz+weQElONEKvVqe2dlZbi11eG4+/TFZO6YzBVDANBFWzIePwD1z7YAgysuwN9Nx3jJP6soqooSqCGNwf+OPP5ycgKK8dmL2wAO6K2O8+ffbHT85g6e1NldCnf8ECB839vxeMu1s9euncUcuAL4AI+jOBGcUQi+CgxUZX4fKuHxA0CHrwdLS5nhTOto6yjiN54fN5MhqhE4rgKAf6kd4IldQxHOnlld3OJFJIBNeXaGEgBTlPH9laVPoBv6cC18cHslMzza2nr+/PnGRsdoUGCXF8XlXpst7Ha76ykB9H9qdzEdEzlepFM5FoU4UAZOYKDs/GY+uO4jLUhIZYYpARDAMTxBBKDxL6LzhC31aBR/CpJwdyxGJpL4H/9mMOBOIidcRtXIJCA2v56AKTAoSPuAPzp6/s03IQUyMpd3Lvm+js/Ub7O21+fwW6Za4lPxPp7GD0sKvqDFCZJ/HJMR8kBjgIcDwbyJBTAK+iOBObN+ljt29lnt4P5pwHe3MIsnYzyB11ZCxBcwGRVSByFCIRBMpSVhEvFHRx2NRIDWgGAogoAo9oidYctptHpdhPhYTBT1wSxFY2wphV9yJKCEmACBeX9EMn8I+KOgPxLAHFzniyPQBu4X4sfdW7z2fR51n/VHyf2PgSyGkl+jEPAnCH4G/af4bzpaEzxfDAFwn+ITCqcB370VE3OdSR7bXW1+tAobGVKgIkAcgEAgsJiQBN8nqD8UYE2jwwEqOKZ9RRAQbVaEr9YIAAV38gs+J48tOUS2gpkZV4IkAY+vghQJQvxhQxKk8eFh6j+oD4240bEt6fczhu9Vf8FusXiqAb+acnC72/tsomjQWoO1fWoKhxIMwzncjHlt3AtSKpii+Jj+AF/jcEzPr4cc//i+2XC8bVAUOz/2WKoBmjKAF4sF4XX9bX1u2pOAATRB2MhkRkAQDDB7zYJvP4PzB91v9LbOC3zkbmtQOOYqIlrbwXsCzey056s2Pfc5fvBt0hjpXkD2gZmgL7fwQD5k9zPTKHsNCoDIBuHVTpY/Zht68lG7xVJdYHV/6RF5rT/xW4BfTxiQtQQZzI2zOxjDfdAguzOM+DXEvEEBe4bw5eRxCXBPrCQD8jXwWEV9eBl4a7K+BRhMMQZVsJXOpgVyEQi9Rt6k8tfU1lJ8mnYCDC59E/jeGviI5CALAOahxW4T8+eDm/QlyiAQmPXLekNKU/kBv6Zmwzud0iIPZ1meO+4eNiBiGWgEaCVarDkK0KOTbjfOZtyNXP4oQUEJ4EIkM+31Uv2/vbudAlyOvpfD88ffAaAPt0EjoCpQAtVIIV8EWFEIA1gNYuw63GDOju9MT3sx/dAc2xEea5f6zRczhoFBTyfEwVKd60YQh7BNHMg/IcR3d+NjMll0cS5Km8x9gl/rDX3Ka8tXCecAGEZkGGgSIBHSjvSBzQ+OvY3w7M0ZITsH3mvy13odc7785beUgwh0PIv7NOWgd8RLeXGIxWAtQgieExKzc9OqCgRo9dW0KpJQyuHj8DJsp97rOrjdfTFtocXeyJM/8XKQwXtVUn01DkWi2cfxZRFos5ksNA56ObiTMp/bqfF3UUjPTqtVqrfGW0vhvd6gDzYiQ96FWvF3IJAENmImy7+ezg0mmIvuMZm69WPamKQHc3OwEtZSgwbgVRJwWeL7FILAYx2UlIMwk6x9VisQaFvwWPQg1Nd3d7vj8S0tGaHz+cfncB2s1Qh4VVcUrkgT67fmgxIexYpB1QYORB9qoD9sWlhYaGvD5ciTx6C7Pv52H0/+spANTKvO2lpVrUL0qlqvquzJsWg0sfczp9errMvFeC/mbcN2cNvT32+yLnR28lgPn1X3V2sbGjCIj92A7h4NzhDXq6rIS5U6p0Twyiga2WuCbPA6vO9/Smsht0seK/kx9bANIoNLl3huoKfTjv8rtyO2TMWj8uLMnArYVcRqET8ooyzS+i0n4MM0rnE8fWUuqhpEuhDRUfjnfo8nTCt/AA5oFm1NBPzug5aDwJxqrNIJONW5+QSFESJOL+KjORxKROCLCcOCnY1CJOGxhNt6tMhYLT+1eKgG3d3XDq7MqE3M9doqp3EuEDEbaGkYfE4NHyl4533HZyB22n/qseR2AU+/VV+HaBwYg5aDK0ZKAK3JOOOXtXQTIu97G/PM0TpuZkV7DONxJfPkLWSW8AKbQQM94kL7Z6ctpBsMDR00qxq+qrr0M4NBToUceQLAWnY3aC4mBjZ7ngLIANaRngF9Prj/qd6CR4Xug2ZjA4E3qoGsrP28sK6opB3WNNYw/5WEUFQjIstAdSEFPQ6YjO56PCucvsYIOI2zktacYSVRvbQfU2t0qEG5+DaIdeip1lMRdzIrq2QoE2u7G1Oh+5GRBsDoF9hPyn6F9AUd34sJWMIgIssAzQQaDYvbnYxpZwOxrQ9EsAxpBNSgwJIvoG5sIDxj4HWEIkKJo5DEgSUjq323fjwhcXAPPVKdOQVgKIH7TieOI20ohYKSoYxh3KnHQZvE7VZdBIjDWB4BkRMAXnE6N9hM2qj13v2ZT8h9xKikOGgtUTumt7iTbAzyeG/rAodJDwjyfBquDMlEYPiqV4mYy9mHaBzghoicUSiD/DGIJK4Ym5xNDUBgLeEfJ+ozc26oahnqF15TQMbnRkD3EIxBjQLvnwEC2IsVuLFFLRg+9CUciuUSGBB5XEdsfRY3a8CkBQ8dwD2RqBMAXPDcyToiHcyq0Q8riSwJ5cDDFdElq7WTbETt7s8spPmRdQR6MOwChACEACTQ0NlYVNXATUCXEpH1rFw6fNuC1WSyWhesXwEHGINEhfr6d7qRwdAYHIcogaomHZ8wgKF4E9yPJnAlUgJZc2nJBwuh/WMT2sJXts5OKDr3n9wWRoAwABEEINDUkE8AdoJxOKgKsBHu3WqCWvCG5n3FH0xwITR9bKqrIwxgJYJz5YANJkD96XfISjg01DU2lozecCGBBiDQ0MCm0hysoXhMSOw1OUlD/tarpGRyKuSLwLdSfCRQFzZZbewwCJemqMI7XUAgmUz+MAoEAJkQAOedRmMgTfOOl/aM2jzw3p0vrh2j+iaEr6vrD8OXqa1HJ+aOQyrAJjDU1ZUjUAUvzQ1Op6L4ZdYieOmWqs+jb+8W1ZEJPoXHX/2ecN5GZOuDEdDV9U4XWvKHLiPRHlpBQ5NR8UtMZYOQuBWqyRvJ3rlNuZgA2O0/INiUhsfeZxV7tNZgS2oMwmGNAHRDo9EV1XQG950bNQUEQimhmBTstNtBBIpvMvWHw/Zwp7aUDYhfJN1DXfkEoBcZA1kdIRYJhNhEYnuRWuxKIPKX7HZPXd0PwEg2gArkgubrr4kIfUnMgXD4R4QAduNAFBEGiPv+gD4RCf5dZd1c/CSGg5mHUKhjOthhIxrIu5+xdPUzBZqamoyuGPueDHe1oEjOf2/olsQO00WdEXvgcGL3EHwPpRC2wzoyMJC7zOzqRwJYgU7VJdB3MMB91pcIg40NNZAg13MlXQ2gCEwB0hLsdv2iDOIQbu/SCMBCgtOJB/cDTU1VTYzBxkZoPgKFKZZ0RSOS8zmJA4EnBdGVJHH4mgwLWzhJCUAJuqDKhKh/bQ3i0aDNxZDyX3phGkp8r77zI7uHhoFQMPVb2jsHWLrhRoQ5gASCMfhQw+LeGhjrytCW5nEhK/2GSjsmgQimOt3C7eTenn3TT8qQKCCnF29euLC29rCBVqYC6ldgI6KNEcMAOpjgBTLB0t5HNtNf/MLgx1ZMQhCNjt38hwsXzjx8SApTgRt8nquQQVOgmWAyQV+A1y68sIRvAIEZQqDB6Hor+hYSuPDwIWSBM7DnE7jKGXn7ymNCAVhFdlnIhSVPCWAfYATWLkAaBm4lKqN+/pWFCRjQMGCLNpna8YTAkxA05RNYWwu4QP2K4rNbi3YUwdRPdgT4FYZktCEBUnhI4C0k4HItSjx3EkaaM+wJLBTAIBy+ccVIBGhCAmNv3dzb88MbiSJ3QgZDkmSCie1KJusNVyGBxcVoTDwxfPZeKonAUQTSY4tp+eTcz8XBbq/TttUfuZof0ioIJKLpLZnnTt5ycaAESN9raHbdLM37q8WHAa4NYE4zBa4YQYEqqHxXNMaXAn+56E+ykWuDPlzZCIHmZsyBgCstaFO3GLtc2sd6kYK9PQwEIAmx8cGbdmJJyX+95A82k2QkBFwukJ8vsfZ6S/9oN1lWwjdczS5XmpT+j0v4RzqWy/lwO8ZhywWfKBXFUnsPfLi9nI/3Q18aTG8Jolhy9cPH+8+V84ADeF5W47u6fI87V+YjHkV9JO2w/Rwe8Sj5IZcKjBzykEv5j/mUbr0VetCpVNMfdCr7Ua9SA1C5h91Kwl9ertzjfqUmgE7g/yENLrKHPiv2yGeR+ve+/tDr3zMTj3rotVKP/R5P/u948PnvE4aO5ZN79Ps48Bf/xqPflXz4/Wj0y71/6+H3Sj/+f2j0Xr/ee8Tj//8H/d4lRbIpK9cAAAAASUVORK5CYII=",
    signatureDataUrl: "data:image/png;base64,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"
  };

  function getEmbeddedAssets() {
    return window.DFH_CERT_ASSETS || EMBEDDED_ASSETS;
  }

  function hydrateEmbeddedAssets() {
    const assets = getEmbeddedAssets();
    const attachFallback = (selector, fallbackUrl) => {
      if (!fallbackUrl) return;
      document.querySelectorAll(selector).forEach((img) => {
        if (img.dataset.fallbackBound) return;
        img.dataset.fallbackBound = "true";
        img.addEventListener("error", () => {
          if (img.src !== fallbackUrl) {
            img.src = fallbackUrl;
          }
        });
        if (img.complete && img.naturalWidth === 0) {
          img.src = fallbackUrl;
        }
      });
    };

    attachFallback('img[data-asset="logo"]', assets.logoDataUrl);
    attachFallback('img[data-asset="signature"]', assets.signatureDataUrl);
  }

  function init() {
    hydrateEmbeddedAssets();
    applyTheme(loadThemePreference());
    bindEvents();

    if (currentUser) {
      enterPortal(currentUser);
    } else {
      dom.portalWrapper.hidden = true;
      dom.authScreen.hidden = false;
      switchAuthTab("login");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
