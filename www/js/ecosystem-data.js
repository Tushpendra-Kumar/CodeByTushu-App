/**
 * CodeByTushu Mobile App - Synced Website Ecosystem Data (v0.3.0)
 * Offline-first fallbacks & registries mirrored from official website modules:
 * - Apps Hub (api/apps/list.php, apps/index.php & apps/cache/gym_meta.json)
 * - Web, Android & iOS Development Services (services/index.html)
 * - CodeByTushu Story / Gubbu Gatha (story/index.html, story/data/stories.json & story/app.js)
 * - LeetCode Achievements & Multi-Currency Donate (Leetcode/achievements.php & Leetcode/donate.php)
 * - About Platform Lifecycle & FAQs (about-platform.html)
 * - Blog Quizzes, Study Notes & GitHub Map (blogs/js/article-nav.js)
 * - Video Editing Studio Services & Portfolio (video-editing/index.php)
 */

const APPS_FALLBACK_CATALOG = [
  {
    id: 1,
    slug: 'irontracker-gym',
    name: 'IronTracker — Gym & Workout Logger (My GYM Plan)',
    tagline: '100% Offline-capable with Seamless Cloud Sync. Zero tracking, zero ads — your fitness data stays strictly in your control.',
    description:
      '100% Offline-capable with Seamless Cloud Sync. Zero tracking, zero ads — your fitness data stays strictly in your control.',
    category: 'Fitness & Gym',
    icon_url: 'assets/apps/icons/gym.svg',
    version: 'v0.05.9',
    file_size: '5.8 MB',
    min_android: 'Android 8.0+',
    apk_filename: 'GymPlan.apk',
    download_url: 'https://raw.githubusercontent.com/Tushpendra-Kumar/my-gym-plan/main/GymPlan.apk',
    docs_url: 'https://github.com/CodeByTushu/my-gym-plan-docs',
    pdf_url: 'assets/docs/My-Gym-Plan-User-Manual.pdf',
    downloads_count: 1428,
    is_offline_ready: 1,
    status_badge: '⚡ 100% Offline & Online Sync • ☁️ Cloud Backup • 🛡️ Zero Ads & Privacy First',
    free_features: [
      '7-12-15 Hypertrophy Protocol & 6-Day Elite Split with auto rest timers',
      '2-Tier Room Fitness & Calisthenics with 48-hour recovery locks',
      '65 MuscleWiki-grade animated SVG guides (Front & Side angles)'
    ],
    pro_features: [
      'Daily Habits & Discipline tracker with inline Manage (Edit/Delete) mode',
      '100% Offline-First, SHA-256 PIN Vault & Zero-APK-Reinstall Live OTA Updates'
    ],
    changelog: 'v0.05.9: Fixed top spacing above hero, removed hardcoded emails, dynamic Google account autofill and device-specific sync',
    is_featured: 1,
    sort_order: 1
  }
];

const BLOG_GITHUB_MAP = {
  'blog-1': {
    name: 'Master Object-Oriented Programming in Java',
    projectUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/01-master-oop-in-java',
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/01-master-oop-in-java/src/com/codebytushu/oop',
    notesUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/blob/main/01-master-oop-in-java/StudyNotes.md'
  },
  'blog-2': {
    name: 'React Frontend Development Complete Guide',
    projectUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/02-react-frontend-development-complete-guide',
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/02-react-frontend-development-complete-guide/src',
    notesUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/blob/main/02-react-frontend-development-complete-guide/StudyNotes.md'
  },
  'blog-3': {
    name: 'Data Structures & Algorithms Interview Guide',
    projectUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/03-dsa-interview-guide-algorithms',
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/03-dsa-interview-guide-algorithms/src/java',
    notesUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/blob/main/03-dsa-interview-guide-algorithms/StudyNotes.md'
  },
  'blog-4': {
    name: 'Node.js Backend Development Guide',
    projectUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/04-nodejs-backend-development-guide',
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/04-nodejs-backend-development-guide/src',
    notesUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/blob/main/04-nodejs-backend-development-guide/StudyNotes.md'
  },
  'blog-5': {
    name: 'Artificial Intelligence Complete Guide',
    projectUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/05-artificial-intelligence-complete-guide',
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/05-artificial-intelligence-complete-guide/src/python',
    notesUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/blob/main/05-artificial-intelligence-complete-guide/StudyNotes.md'
  },
  'blog-6': {
    name: 'Complete SQL & Database Guide',
    projectUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/06-complete-sql-and-database-guide',
    codeUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/tree/main/06-complete-sql-and-database-guide/queries',
    notesUrl: 'https://github.com/CodeByTushu/CodeByTushu-Developer-Study-Notes/blob/main/06-complete-sql-and-database-guide/StudyNotes.md'
  }
};

const BLOG_QUIZ_BANK = {
  'blog-1': {
    topic: 'Java OOP',
    questions: [
      {
        q: 'What is the key difference between Abstraction and Encapsulation?',
        options: [
          'Abstraction hides internal complexity (what); Encapsulation binds and protects data within a class (how).',
          'Abstraction is only for variables; Encapsulation is only for methods.',
          'Encapsulation is compile-time; Abstraction is runtime only.',
          'There is no distinction in Java.'
        ],
        correct: 0,
        exp: 'Abstraction shows only essential attributes and hides implementation details. Encapsulation wraps fields and methods into a single unit, controlling access via getters/setters.'
      },
      {
        q: 'Can a Java interface contain concrete method bodies in Java 8+?',
        options: [
          'No, interfaces can only have abstract methods.',
          'Yes, using default and static methods.',
          'Yes, but only if all variables are public transient.',
          'Only in abstract inner classes.'
        ],
        correct: 1,
        exp: 'Java 8 introduced default and static interface methods to allow API evolution without breaking existing implementing classes.'
      },
      {
        q: 'Why must equals() and hashCode() always be overridden together in Java?',
        options: [
          'The Java compiler will fail to compile if only one is overridden.',
          'Equal objects must produce identical hashCodes, otherwise hash-based collections (HashMap, HashSet) fail to retrieve them.',
          'It reduces object memory footprint on the heap.',
          'Only required when using Spring Boot.'
        ],
        correct: 1,
        exp: 'If two objects are equal according to equals(), their hashCode() values must be identical so hash buckets locate the object correctly.'
      }
    ]
  },
  'blog-2': {
    topic: 'React',
    questions: [
      {
        q: 'What is the primary purpose of the Virtual DOM and Reconciliation in React?',
        options: [
          'To compile JSX directly into assembly language.',
          'To calculate minimal in-memory differences and apply efficient batch updates to the real browser DOM.',
          'To replace browser CSS rendering engines.',
          'To manage SQL queries on the client side.'
        ],
        correct: 1,
        exp: 'Direct browser DOM updates are expensive. React compares the current Virtual DOM tree with the new one (diffing) and updates only the modified nodes.'
      },
      {
        q: 'When does a useEffect hook with an empty dependency array [] run?',
        options: [
          'On every component re-render.',
          'Only once, after the initial render/mount of the component.',
          'Synchronously before the browser paints.',
          'Only when an unhandled runtime error is caught.'
        ],
        correct: 1,
        exp: 'Passing [] signals that the effect does not depend on any state or props, running only once on mount, and its cleanup runs on unmount.'
      },
      {
        q: 'Why should you never mutate React state directly (e.g. state.push(val))?',
        options: [
          'JavaScript throws an immediate SyntaxError.',
          'React uses shallow reference equality (Object.is) to trigger re-renders; in-place mutations keep the same reference and skip rendering.',
          'It converts arrays to strings.',
          'Direct mutation only breaks in production builds.'
        ],
        correct: 1,
        exp: 'Always return a new copy (e.g., [...state, val]) so React recognizes that state has changed and updates the user interface.'
      }
    ]
  },
  'blog-3': {
    topic: 'DSA',
    questions: [
      {
        q: 'What is the worst-case time complexity of QuickSort, and how is it prevented?',
        options: [
          'O(N log N) - it is guaranteed.',
          'O(N^2) when partitions are highly unbalanced; prevented by randomized pivot selection or 3-way partitioning.',
          'O(2^N) due to recursive calls.',
          'O(N) when the array is already sorted.'
        ],
        correct: 1,
        exp: 'When the chosen pivot is consistently the maximum or minimum element (e.g., sorted array with last element pivot), QuickSort degrades to O(N^2).'
      },
      {
        q: 'Which graph traversal algorithm guarantees the shortest path in an unweighted graph?',
        options: [
          'Depth-First Search (DFS)',
          'Breadth-First Search (BFS)',
          'Inorder Traversal',
          'Topological Sort'
        ],
        correct: 1,
        exp: 'BFS visits nodes layer by layer in increasing distance from the source. The first time a node is reached, it is along the shortest path.'
      },
      {
        q: 'What is the auxiliary space complexity of standard Merge Sort on an array?',
        options: [
          'O(1)',
          'O(log N)',
          'O(N) because temporary auxiliary arrays are required for merging.',
          'O(N^2)'
        ],
        correct: 2,
        exp: 'Unlike in-place QuickSort or HeapSort, Merge Sort requires O(N) additional memory to store merged subarrays.'
      }
    ]
  },
  'blog-4': {
    topic: 'Node.js',
    questions: [
      {
        q: 'Which core C library powers Node.js asynchronous, non-blocking I/O and thread pool?',
        options: ['V8 Engine', 'libuv', 'Express.js', 'npm'],
        correct: 1,
        exp: 'While Google V8 executes JavaScript, libuv is the cross-platform library that provides the event loop, thread pool, and asynchronous file/network I/O.'
      },
      {
        q: 'What is the execution order difference between process.nextTick() and setImmediate()?',
        options: [
          'setImmediate() runs before process.nextTick().',
          'process.nextTick() runs immediately after the current operation before the event loop continues; setImmediate() runs during the Check phase.',
          'Both execute concurrently on worker threads.',
          'process.nextTick() only exists in web browsers.'
        ],
        correct: 1,
        exp: 'process.nextTick() has higher microtask-like priority and executes before the event loop advances to the next phase.'
      },
      {
        q: 'Why should heavy CPU-intensive operations be offloaded from the main Node.js thread?',
        options: [
          'Node.js throws a ThreadLockedException.',
          'Node.js executes JS on a single thread; blocking it stops the event loop and starves all incoming HTTP requests.',
          'It causes database connection pools to close.',
          'CPU loops automatically terminate after 1 second.'
        ],
        correct: 1,
        exp: 'Because Node.js is single-threaded for JS execution, heavy computation blocks the event loop. Offload to Worker Threads or Child Processes.'
      }
    ]
  },
  'blog-5': {
    topic: 'Artificial Intelligence',
    questions: [
      {
        q: 'What is the relationship between Artificial Intelligence (AI), Machine Learning (ML), and Deep Learning (DL)?',
        options: [
          'They are completely distinct and unrelated fields.',
          'AI is the broadest domain; ML is a subset that learns patterns from data; DL is a subset of ML using deep multi-layer neural networks.',
          'Deep Learning is the umbrella, and AI is an application.',
          'Machine Learning is exclusively for hardware robotics.'
        ],
        correct: 1,
        exp: 'AI covers all machines mimicking intelligence. ML uses statistical algorithms to learn from data. DL uses multi-layer neural networks (CNNs, Transformers).'
      },
      {
        q: 'Which architecture revolutionized NLP and generative models using Self-Attention in 2017?',
        options: [
          'Convolutional Neural Network (CNN)',
          'Transformer Architecture',
          'Support Vector Machine (SVM)',
          'Naive Bayes Classifier'
        ],
        correct: 1,
        exp: 'The Transformer architecture introduced in "Attention Is All You Need" replaced recurrence with self-attention, powering GPT, Claude, and Gemini.'
      },
      {
        q: 'What is Overfitting in machine learning and how is it detected?',
        options: [
          'A model training too fast in one epoch.',
          'When a model memorizes training noise and performs poorly on unseen validation/test data.',
          'When model weights drop to zero.',
          'When dataset rows are corrupted.'
        ],
        correct: 1,
        exp: 'Overfitting occurs when a model fits training data too closely, losing generalization ability. It is spotted when training loss drops while validation loss rises.'
      }
    ]
  },
  'blog-6': {
    topic: 'SQL & Databases',
    questions: [
      {
        q: 'What is the fundamental difference between WHERE and HAVING clauses in SQL?',
        options: [
          'WHERE is for numeric comparisons; HAVING is for text strings.',
          'WHERE filters rows before grouping and aggregation; HAVING filters grouped rows after GROUP BY.',
          'HAVING is only used in NoSQL databases.',
          'WHERE cannot be used with indexed columns.'
        ],
        correct: 1,
        exp: 'WHERE filters individual records before aggregation. HAVING filters the result of aggregate functions (SUM, COUNT, AVG) after grouping.'
      },
      {
        q: 'Which ACID property guarantees that all database statements in a transaction either complete or roll back completely?',
        options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        correct: 0,
        exp: 'Atomicity ensures "all-or-nothing" execution. If any single query in a transaction fails, all changes made by the transaction are aborted.'
      },
      {
        q: 'What is the difference between RANK() and DENSE_RANK() window functions in SQL?',
        options: [
          'RANK() leaves gaps in sequence following ties (1, 2, 2, 4); DENSE_RANK() leaves no gaps (1, 2, 2, 3).',
          'DENSE_RANK() only works with MySQL.',
          'RANK() only works on date columns.',
          'They are identical aliases.'
        ],
        correct: 0,
        exp: 'When duplicate values share a rank, RANK() skips rank numbers equal to the tie count, whereas DENSE_RANK() assigns consecutive numbers.'
      }
    ]
  }
};

const BLOG_NOTES_REGISTRY = {
  'blog-1': {
    title: 'Master Object-Oriented Programming in Java',
    filename: '01-master-oop-in-java.md',
    category: 'Java OOP',
    highlights: [
      '4 Pillars: Encapsulation (data protection), Abstraction (hiding complexity), Inheritance (code reuse), Polymorphism (dynamic behavior).',
      'Memory Model: Primitives and references live on Stack; Objects live on Heap (managed by Garbage Collector).',
      'SOLID Principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.',
      'Interface vs Abstract Class: Use interfaces for common contracts; use abstract classes for code sharing across related hierarchies.'
    ],
    markdown: `# Master Object-Oriented Programming in Java - Study Notes\n\n## Core Pillars\n1. **Encapsulation:** Hide internal state using private fields and public getters/setters.\n2. **Abstraction:** Expose essential interfaces while hiding implementation complexity.\n3. **Inheritance:** Reuse code via the \`extends\` keyword (Favor Composition over Inheritance).\n4. **Polymorphism:** Method Overloading (Compile-time) & Method Overriding (Runtime).\n\n## Memory Mechanics\n- **Stack:** Local variables and references.\n- **Heap:** Dynamic object allocations managed by the Garbage Collector.\n\n## Best Practices\n- Always override \`equals()\` and \`hashCode()\` together.\n- Make classes immutable where possible by using \`final\` fields and private constructors.\n- Follow SOLID design principles for maintainable, enterprise-ready software.`
  },
  'blog-2': {
    title: 'React Frontend Development Complete Guide',
    filename: '02-react-frontend-development-complete-guide.md',
    category: 'React',
    highlights: [
      'Virtual DOM & Reconciliation: In-memory diffing algorithm that applies minimal batch DOM updates for optimal UI performance.',
      'Hooks Mastery: useState, useEffect (lifecycle), useMemo (memoized values), useCallback (memoized functions), useRef (persistent mutable ref).',
      'State Management: Never mutate state directly; always supply a new reference ([...arr, item]) to trigger shallow re-render checks.',
      'Component Architecture: Functional components, Custom Hooks, Context API for global state, and Error Boundaries for resilience.'
    ],
    markdown: `# React Frontend Development - Study Notes\n\n## Core Mental Models\n- **Declarative UI:** UI = f(state). You describe what the UI should look like, and React manages updates.\n- **Virtual DOM:** In-memory tree diffed via Fiber reconciliation to minimize direct browser DOM operations.\n\n## Essential Hooks\n- \`useState\`: Local component state with immutable updates.\n- \`useEffect\`: Side-effects (data fetching, subscriptions). \`[]\` runs only on mount.\n- \`useMemo\` & \`useCallback\`: Optimization hooks to avoid unnecessary re-computations and function re-instantiations.\n\n## Rules of Hooks\n1. Only call hooks at the top level of React functions.\n2. Only call hooks from React function components or custom hooks.`
  },
  'blog-3': {
    title: 'Data Structures & Algorithms Interview Guide',
    filename: '03-dsa-interview-guide-algorithms.md',
    category: 'DSA & Algorithms',
    highlights: [
      'Complexity Analysis: Big-O notation, amortized analysis, Master Theorem for divide-and-conquer.',
      'Core Structures: Arrays, Hash Maps (O(1) average lookup), Linked Lists, Stacks, Queues, Heaps, and Binary Search Trees.',
      'Top Problem Solving Patterns: Two Pointers, Sliding Window, Fast & Slow Pointers, Monotonic Stack, Backtracking, and DP.',
      'Graph Algorithms: BFS (shortest path in unweighted graph), DFS (cycle detection, topological sort), Dijkstra (weighted shortest path).'
    ],
    markdown: `# Data Structures & Algorithms - Study Notes\n\n## Big-O Complexity Hierarchy\nO(1) < O(log N) < O(N) < O(N log N) < O(N^2) < O(2^N) < O(N!)\n\n## Top Patterns for Technical Interviews\n1. **Sliding Window:** Subarrays, longest substring with constraints.\n2. **Two Pointers:** Sorted array pairs, palindrome verification, trapping rain water.\n3. **Fast & Slow Pointers:** Linked List cycle detection (Floyd's algorithm).\n4. **Monotonic Stack:** Next greater element, histogram largest rectangle.\n5. **Dynamic Programming:** Identify overlapping subproblems and optimal substructure; state array + transition formula.`
  },
  'blog-4': {
    title: 'Node.js Backend Development Guide',
    filename: '04-nodejs-backend-development-guide.md',
    category: 'Node.js Backend',
    highlights: [
      'Architecture: V8 engine for execution + libuv for event loop, thread pool, and non-blocking asynchronous I/O.',
      'Event Loop Phases: Timers -> Pending Callbacks -> Idle/Prepare -> Poll -> Check (setImmediate) -> Close Callbacks.',
      'Streams & Buffers: Memory-efficient chunk processing with .pipe() avoiding full file buffering in RAM.',
      'Production Security: Rate limiting, Helmet HTTP headers, input sanitization, and structured logging.'
    ],
    markdown: `# Node.js Backend Development - Study Notes\n\n## Architecture Highlights\n- **Single-Threaded Event Loop:** JavaScript runs on one thread; heavy I/O operations are offloaded to libuv's worker thread pool.\n- **Microtasks Priority:** \`process.nextTick()\` and Promise microtasks execute immediately after the current tick, before the loop proceeds.\n\n## Streams Paradigm\n- Readable, Writable, Duplex, and Transform streams allow processing gigabyte files with constant low memory usage.\n\n## Production Rules\n- Never block the event loop with synchronous loops or heavy crypto on the main thread.\n- Implement graceful shutdown on \`SIGTERM\` and \`SIGINT\` to drain in-flight connections cleanly.`
  },
  'blog-5': {
    title: 'Artificial Intelligence Complete Guide',
    filename: '05-artificial-intelligence-complete-guide.md',
    category: 'Artificial Intelligence',
    highlights: [
      'Taxonomy: AI (broad umbrella) -> Machine Learning (statistical learning from data) -> Deep Learning (multi-layer neural networks).',
      'Transformer Architecture: Self-attention mechanism allowing parallel sequence processing, powering modern LLMs.',
      'Model Training Lifecycle: Data collection, preprocessing, train/val/test splitting, loss optimization, and evaluation metrics.',
      'Ethics & Alignment: Responsible AI, bias mitigation, safety guardrails, and model hallucination reduction.'
    ],
    markdown: `# Artificial Intelligence - Study Notes\n\n## Key Definitions\n- **Supervised Learning:** Training with labeled inputs and outputs (Classification, Regression).\n- **Unsupervised Learning:** Finding latent structure without labels (Clustering, PCA, Autoencoders).\n- **Reinforcement Learning:** Agents learning policy through rewards and penalties (Q-learning, PPO).\n\n## Deep Learning Innovations\n- **CNNs:** Spatial feature extraction for Computer Vision.\n- **Transformers:** Multi-head self-attention mechanisms powering modern foundation models (LLMs).\n- **Vector Databases:** Semantic search and Retrieval-Augmented Generation (RAG) for grounding AI models.`
  },
  'blog-6': {
    title: 'Complete SQL & Database Guide',
    filename: '06-complete-sql-and-database-guide.md',
    category: 'SQL & Databases',
    highlights: [
      'Database Foundations: Relational (RDBMS with strict schemas & ACID) vs NoSQL (Document, Key-Value, Graph for elastic scale).',
      'SQL Mastery: DDL, DML, DQL, Joins (INNER, LEFT, FULL, CROSS), Subqueries, and CTEs (Common Table Expressions).',
      'Advanced Analytics: Window Functions (ROW_NUMBER, RANK, DENSE_RANK, LEAD, LAG) for analytics without collapsing rows.',
      'Optimization & Indexing: B-Tree indexes, composite indexing, query execution plans (EXPLAIN ANALYZE), and transaction isolation levels.'
    ],
    markdown: `# Complete SQL & Database Guide - Study Notes\n\n## ACID Properties\n- **Atomicity:** All-or-nothing transactions.\n- **Consistency:** Database transitions only between valid states conforming to constraints.\n- **Isolation:** Concurrent transactions execute without cross-contamination (Read Committed, Repeatable Read, Serializable).\n- **Durability:** Committed transactions survive system crashes via write-ahead logging (WAL).\n\n## Window Functions vs GROUP BY\n- \`GROUP BY\` collapses rows into single aggregate records.\n- Window functions (\`OVER (PARTITION BY ... ORDER BY ...)\`) perform calculations across a set of table rows while preserving individual row identity.\n\n## Indexing Rule of Thumb\n- Index columns used frequently in \`WHERE\`, \`JOIN\`, and \`ORDER BY\` clauses. Avoid over-indexing columns with low cardinality (e.g. booleans).`
  }
};

const VE_STUDIO_SERVICES = [
  {
    id: 1,
    chip: '4K Screencast',
    title: 'Code Walkthroughs & Tutorials',
    desc: 'Dynamic syntax zoom-ins, line-by-line debugging focus, and terminal animations built for coding educators.',
    software: 'Premiere Pro • After Effects',
    turnaround: '24 - 48 Hours',
    deliverables: [
      '4K 60FPS lossless IDE capture & syntax zoom spotlights',
      '35% background dimming masks over inactive code blocks',
      'Keystroke sound design & mechanical keyboard noise gating',
      'Timestamped YouTube chapters & retention pacing cuts'
    ]
  },
  {
    id: 2,
    chip: 'Vertical 9:16',
    title: 'Developer Shorts & Reels',
    desc: '60s byte-sized coding tips, kinetic animated subtitles, and rapid algorithm hooks tailored for Shorts/Reels.',
    software: 'After Effects • CapCut Pro',
    turnaround: '24 Hours',
    deliverables: [
      'First 3-second visual + audio hook optimization',
      'Word-by-word kinetic typography & highlight colors',
      'Code card B-roll overlays & smooth velocity speed ramps',
      '9:16 Vertical master exported with crisp HDR contrast'
    ]
  },
  {
    id: 3,
    chip: 'Bootcamp',
    title: 'Full Courses & Masterclasses',
    desc: 'Multi-chapter long-form technical lectures with branded slide overlays, chapter cards, and studio audio mastering.',
    software: 'Premiere Pro • Audition',
    turnaround: '3 - 5 Days / Module',
    deliverables: [
      'Consistent multi-module intro/outro & branded lower-thirds',
      'Callout badges for time/space complexity & warnings',
      'Warm podcast-grade vocal EQ & -14 LUFS loudness normalization',
      'Indexed lesson deliverables ready for LMS platforms'
    ]
  },
  {
    id: 4,
    chip: 'Storytelling',
    title: 'Tech Devlogs & Founder Stories',
    desc: 'Cinematic indie hacker journeys, Git commit milestones, and ambient storytelling for founder audiences.',
    software: 'Premiere Pro • DaVinci Resolve',
    turnaround: '48 - 72 Hours',
    deliverables: [
      'Narrative arc pacing combining talking-head & screen capture',
      'UI dashboard mockups, Stripe/analytics counters & Git animations',
      'Licensed ambient synth/lo-fi score with ducked stems',
      'Custom dark-gold DaVinci color grade for brand mood'
    ]
  },
  {
    id: 5,
    chip: '2D Motion',
    title: 'Algorithm & Architecture Motion',
    desc: 'Clean 2D animations for trees, graphs, system design, REST/gRPC packet flows, and database flowcharts.',
    software: 'After Effects • Illustrator',
    turnaround: '48 Hours',
    deliverables: [
      'Custom vector diagrams for Trees, Graphs, DP grids & Caches',
      '60 FPS microservice packet-flow and Redis/PostgreSQL visuals',
      'Step-by-step pointer / recursion stack trace visualizers',
      'Reusable modular motion templates matching your theme'
    ]
  },
  {
    id: 6,
    chip: 'Product Launch',
    title: 'SaaS UI & Product Teasers',
    desc: 'Dark mode software showcases, smoothed cursor paths, 3D browser tilt reveals, and high-conversion teasers.',
    software: 'After Effects • Blender / Figma',
    turnaround: '48 - 72 Hours',
    deliverables: [
      'Smoothed cursor choreography & UI card magnification zooms',
      'High-impact typography & rhythmic launch sound effects',
      'Dark-mode glassmorphic UI mockups at 4K 60FPS',
      'Optimized exports for Product Hunt, X, LinkedIn & YouTube'
    ]
  },
  {
    id: 7,
    chip: 'Multi-Angle',
    title: 'Tech Podcast & Multi-Cam Sync',
    desc: 'Multi-camera angle switching, speaker audio isolation, and viral highlight clip extraction.',
    software: 'Premiere Pro • Audition',
    turnaround: '48 Hours',
    deliverables: [
      'Multi-cam timeline switching aligned to active speaker audio',
      'Noise removal, de-reverb, and dual-mic volume leveling',
      '3 - 5 vertical highlight clips extracted from each episode',
      'Animated audiograms and guest name lower-thirds'
    ]
  },
  {
    id: 8,
    chip: 'Post-Mastering',
    title: 'Studio Audio & Color Science',
    desc: 'Vocal noise gating for mechanical keyboards, warm speech EQ, and crisp true-black IDE contrast LUTs.',
    software: 'DaVinci Resolve • Audition',
    turnaround: '24 Hours',
    deliverables: [
      'Acoustic noise gate + >78 dB SNR vocal chain processing',
      'Custom True-Black LUT preserving pitch-dark terminal contrast',
      '4K Cloud Upscale Protocol ensuring VP09/AV1 YouTube codec',
      'Broadcast-compliant headroom & stereo image balance'
    ]
  }
];

const VE_PORTFOLIO_PROJECTS = [
  {
    id: 've-proj-1',
    category: 'commercial',
    badge: 'COMMERCIAL • 4K',
    catLabel: 'Commercial & Brand',
    title: 'Brand Commercial & Product Showcase',
    image: 'https://codebytushu.com/video-editing/assets/project_commercial_promo.jpg',
    desc: 'High-conversion commercial video production featuring studio rim lighting, 3D camera orbits, speed ramping, and rhythm-synced sound design.',
    tags: ['Product Promo', 'Speed Ramps', 'Studio Lighting'],
    spec: '4K UHD • Commercial'
  },
  {
    id: 've-proj-2',
    category: 'documentary',
    badge: 'HIGH RETENTION',
    catLabel: 'YouTube & Documentaries',
    title: 'High-Retention YouTube Documentary Deep Dive',
    image: 'https://codebytushu.com/video-editing/assets/project_youtube_documentary.jpg',
    desc: 'Story-driven documentary editing featuring archival footage curation, dynamic soundscapes, motion map tracks, and 8-12s pattern interrupts.',
    tags: ['Documentary', 'B-Roll Flow', 'Sound Design'],
    spec: 'Full HD / 4K • 25 Mins'
  },
  {
    id: 've-proj-3',
    category: 'shorts',
    badge: 'VIRAL 9:16',
    catLabel: 'Shorts & Reels',
    title: 'Viral Talking-Head & Retention Shorts',
    image: 'https://codebytushu.com/video-editing/assets/project_viral_shorts.jpg',
    desc: 'First 3-second hook optimization, kinetic pop-up typography, sound effects, B-roll overlays, and beat-synced pacing built for virality.',
    tags: ['Kinetic Captions', '3-Sec Hook', '9:16 Vertical'],
    spec: 'Vertical 9:16 • 60s'
  },
  {
    id: 've-proj-4',
    category: 'cinematic',
    badge: '4K CINEMATIC',
    catLabel: 'Cinematic Films',
    title: 'Cinematic Travel Film & Landscape Montage',
    image: 'https://codebytushu.com/video-editing/assets/Cinematic%20Travel%20Film%20Edit%20image.jpg',
    desc: 'Breathtaking 4K drone cinematography, custom DaVinci Resolve color grading, motion blur speed ramps, and immersive environmental foley.',
    tags: ['Cinematic 4K', 'DaVinci Color', 'Foley SFX'],
    spec: '4K 60FPS • Cinematic'
  },
  {
    id: 've-proj-5',
    category: 'shorts',
    badge: 'BEAT SYNC • 9:16',
    catLabel: 'Shorts & Reels',
    title: 'Viral Sports Celebration & Beat-Synced Reel',
    image: 'https://codebytushu.com/video-editing/assets/Reels%20Viral%20Beat%20Sync%20Edit%20image.jpg',
    desc: 'Fast-paced, high-energy vertical edit with frame-accurate beat syncing, velocity curve speed ramps, and bass-boosted transitions.',
    tags: ['Beat Syncing', 'Velocity Curves', 'Reels'],
    spec: 'Completed • Beat Synced'
  },
  {
    id: 've-proj-6',
    category: 'documentary',
    badge: 'MOTION ESSAY',
    catLabel: 'YouTube & Documentaries',
    title: 'Story-Driven Motion Video Essay & Explainer',
    image: 'https://codebytushu.com/video-editing/assets/YouTube%20Documentary%20Style%20image.jpg',
    desc: 'Analytical video essay combining 2D kinetic typography, animated infographic charts, lower thirds, and broadcast audio flow.',
    tags: ['Video Essay', 'After Effects', '2D Infographics'],
    spec: '2D Motion • 4K Master'
  }
];

const WEB_APP_SERVICES_DATA = {
  trustCards: [
    { title: 'Web + Mobile', sub: 'Websites, Android & iOS Apps' },
    { title: '100% SEO-Ready', sub: 'Google Search & Speed Optimized' },
    { title: 'Custom Code', sub: 'Clean, Scalable & Secure Builds' },
    { title: 'End-to-End', sub: 'Design, Hosting, Launch & Support' }
  ],
  services: [
    {
      icon: '🌐',
      title: 'Custom Website Development',
      desc: 'High-converting websites for businesses, shops, startups, coaches, and creators — responsive on mobile, tablet, and desktop.',
      features: [
        'Business, Shop & Portfolio Websites',
        'Custom Admin Panel & CMS',
        'Google SEO, Sitemap & Fast Core Web Vitals',
        'WhatsApp, Contact Form & Lead Capture'
      ]
    },
    {
      icon: '🤖',
      title: 'Android App Development',
      desc: 'Production-ready Android mobile applications built for smooth performance, secure authentication, and Google Play Store publishing.',
      features: [
        'E-Commerce, Booking & Delivery Apps',
        'REST API, Firebase & Database Integration',
        'Push Notifications & Razorpay / UPI Payments',
        'Google Play Store Build & Launch Support'
      ]
    },
    {
      icon: '🍎',
      title: 'iOS App Development',
      desc: 'Sleek, responsive iOS apps for iPhone and iPad using modern cross-platform and native-ready stacks to cut development time and cost.',
      features: [
        'Single Codebase for Android & iOS',
        'Clean Apple Human Interface UI/UX',
        'Secure Cloud Sync & User Accounts',
        'App Store Readiness & Testing'
      ]
    },
    {
      icon: '🛍️',
      title: 'Online Shop & E-Commerce',
      desc: 'Turn your physical shop into a 24/7 online store so customers across your city and India can browse products and pay online.',
      features: [
        'Product Catalog, Search & Filters',
        'Cart, Checkout, UPI & Card Payments',
        'Order Management & Invoice Dashboard',
        'Inventory & Coupon Code Controls'
      ]
    },
    {
      icon: '🧩',
      title: 'Full-Stack Web Apps & SaaS',
      desc: 'Custom portals, dashboards, EdTech platforms, AI integrations, and business automation tools built from scratch.',
      features: [
        'Role-Based Auth (Admin / User / Staff)',
        'AI Chatbot & API Integrations',
        'MySQL / PostgreSQL / Cloud Databases',
        'Scalable REST API Architecture'
      ]
    },
    {
      icon: '☁️',
      title: 'DevOps, Hosting & SEO Setup',
      desc: 'Already have a site or launching a new one? We configure reliable cloud hosting, SSL security, CI/CD, and Google Search visibility.',
      features: [
        'Domain, SSL & Hostinger / AWS / VPS Setup',
        'GitHub Auto-Deploy Pipelines',
        'Google Search Console & Schema.org SEO',
        'Speed Optimization & Ongoing Maintenance'
      ]
    }
  ],
  process: [
    { step: 'STEP 01', title: 'Requirement Discussion', desc: 'Share your shop, startup, or app idea. We recommend the best tech stack, timeline, and budget.' },
    { step: 'STEP 02', title: 'UI/UX Design & Plan', desc: 'We craft a clean, modern mobile-first design tailored to your brand identity and customer flow.' },
    { step: 'STEP 03', title: 'Development & Testing', desc: 'Full-stack website or Android/iOS app build with regular live demos and rigorous device testing.' },
    { step: 'STEP 04', title: 'Launch, SEO & Support', desc: 'Live deployment on your domain or Play Store / App Store with SEO setup and post-launch support.' }
  ],
  techStack: [
    'HTML5 / CSS3 / JavaScript', 'React & Next.js', 'PHP & MySQL', 'Node.js & Express',
    'Python & FastAPI', 'Java & Spring', 'Android (Play Store)', 'iOS (App Store)',
    'Flutter / Capacitor', 'Firebase & REST APIs', 'Docker & DevOps', 'Technical SEO'
  ],
  quoteTypes: [
    'Business / Shop Website',
    'E-Commerce Online Store',
    'Android Mobile App',
    'iOS Mobile App',
    'Android & iOS Mobile App',
    'Website + Mobile App Bundle',
    'SaaS / Custom Web App / DevOps'
  ]
};

const STORY_HUB_DATA = {
  channel: {
    name: 'Gubbu Gatha',
    handle: '@GubbuGatha',
    tagline: 'Stories Beyond Imagination',
    youtube_url: 'https://youtube.com/@GubbuGatha',
    schedule: '2 Long-Form Episodes / Week (Wed & Sat • 7:00 PM IST)',
    logo: 'assets/story/gubbu-logo.jpg',
    banner: 'assets/story/gubbu-banner.jpg'
  },
  metrics: [
    { num: '224', label: 'Ramcharitmanas Chapters' },
    { num: '2 / Week', label: 'Long-Form Upload Schedule' },
    { num: '9 Stages', label: 'Navah Parayan Framework' },
    { num: '4K / UHD', label: 'High-Retention Audio & Visuals' }
  ],
  featuredEpisode: {
    ep_num: 1,
    title: 'What is Navah Parayan? | 9 Sacred Stages of Ramcharitmanas | Ep 01',
    kanda: 'Bal Kanda',
    stage: 'Navah Parayan Stage 1 (Day 1)',
    duration: '24:18',
    thumbnail: 'assets/story/ramcharitmanas-ep1.jpg',
    summary:
      "Deep dive into the 9 sacred recitation stages of Goswami Tulsidas ji's Shri Ramcharitmanas. Discover how reading and listening to these divine verses in disciplined stages purifies consciousness and unlocks profound wisdom.",
    shloka_ref: 'वर्णानामर्थसंघानां रसानां छन्दसामपि। मङ्गलानां च कर्त्तारौ वन्दे वाणीविनायकौ॥',
    shloka_meaning:
      'Invocation to Devi Saraswati and Lord Ganesha, the fountainheads of alphabets, meanings, sentiments, poetic meters, and all auspicious blessings.'
  },
  series: [
    {
      id: 'ramcharitmanas',
      title: 'Shri Ramcharitmanas',
      category: 'Sanatan Epics & Philosophy',
      badge: 'Active Series',
      chaptersLabel: '224 Chapters • 7 Kandas • 9 Stages',
      desc: 'Complete chapter-by-chapter sacred odyssey across all 7 Kandas with authentic Sanskrit shloka translation, philosophical meaning, and spiritual significance.',
      cover: 'assets/story/ramcharitmanas-ep1.jpg',
      kandas: [
        { name: 'Bal Kanda', chapters: '1 – 42', count: 42 },
        { name: 'Ayodhya Kanda', chapters: '43 – 88', count: 46 },
        { name: 'Aranya Kanda', chapters: '89 – 118', count: 30 },
        { name: 'Kishkindha Kanda', chapters: '119 – 138', count: 20 },
        { name: 'Sundar Kanda', chapters: '139 – 168', count: 30 },
        { name: 'Lanka Kanda', chapters: '169 – 200', count: 32 },
        { name: 'Uttar Kanda', chapters: '201 – 224', count: 24 }
      ]
    },
    {
      id: 'cinema-chronicles',
      title: 'Cinema & Web Series Decoded',
      category: 'Movies & Screenplay Lore',
      badge: 'Content Ready',
      chaptersLabel: '12 Chapters • Scheduled Bi-Weekly',
      desc: 'Deconstructing legendary cinema, screenplay structures, visual metaphors, and deep psychological character studies.',
      cover: 'assets/story/gubbu-logo.jpg'
    },
    {
      id: 'valmiki-ramayan',
      title: 'Valmiki Ramayan & Sanskrit Epics',
      category: 'Ancient Sanskrit Epics',
      badge: 'In Pipeline',
      chaptersLabel: '50 Chapters • Upcoming Arc',
      desc: "Authentic verse-by-verse exploration of Maharshi Valmiki's original Sanskrit epic, historical timelines, and archeological geography.",
      cover: 'assets/story/gubbu-logo.jpg'
    },
    {
      id: 'untold-lore',
      title: 'Untold Indian History & Mysteries',
      category: 'Historical Lore & Folklore',
      badge: 'Future Lore',
      chaptersLabel: '20 Chapters • Upcoming Arc',
      desc: 'Forgotten dynasties, temple architectural engineering, esoteric legends, and lost chapters of Indian civilizational history.',
      cover: 'assets/story/gubbu-logo.jpg'
    }
  ],
  ramcharitmanasEpisodes: [
    { ep: 1, kanda: 'Bal Kanda', title: 'What is Navah Parayan? | 9 Sacred Stages of Ramcharitmanas', day: 1, duration: '24:18', status: 'live', desc: 'Introduction to the 9-day sacred recitation methodology and spiritual framework designed by Goswami Tulsidas ji.' },
    { ep: 2, kanda: 'Bal Kanda', title: 'Varnanamarth Sanghānām: The Cosmic Invocation & Guru Vandana', day: 1, duration: '28:00', status: 'scheduled', desc: "Opening Sanskrit invocations to Saraswati, Ganesha, and the holy dust of Satguru's feet." },
    { ep: 3, kanda: 'Bal Kanda', title: 'The Power of the Holy Name (Rama Nama Mahima)', day: 1, duration: '26:15', status: 'scheduled', desc: 'Chaupai 19–28 deconstructed: Why the name of Rama transcends the physical form of Rama Himself.' },
    { ep: 4, kanda: 'Bal Kanda', title: "Sati's Doubt & Shiva's Cosmic Silence", day: 1, duration: '25:40', status: 'upcoming', desc: "The test in the forest of Dandaka, Sati's delusion, and Shiva's inward yogic trance before the avatar descends." },
    { ep: 5, kanda: 'Bal Kanda', title: 'The Rebirth of Parvati & The Penance of Uma', day: 1, duration: '27:10', status: 'upcoming', desc: "Sati's sacrificial fire, her rebirth as Parvati, and intense austerities to regain Shiva." },
    { ep: 6, kanda: 'Bal Kanda', title: 'The Cosmic Wedding of Shiva & Parvati', day: 1, duration: '30:00', status: 'upcoming', desc: 'The divine marriage celebration in the Himalayas and the destruction of Kamadeva.' },
    { ep: 7, kanda: 'Bal Kanda', title: 'Manu & Shatrupa: The Severe Tapasya for a Divine Child', day: 1, duration: '24:50', status: 'upcoming', desc: 'The foundational boon that leads to the divine appearance of Vishnu in the solar dynasty.' },
    { ep: 8, kanda: 'Bal Kanda', title: 'Pratapbhanu & The Curse of the Brahmanas', day: 1, duration: '26:30', status: 'upcoming', desc: 'The tragic tale of King Pratapbhanu, deceitful ascetics, and the rise of Ravana.' },
    { ep: 9, kanda: 'Bal Kanda', title: "Ravana's Tyranny & The Earth's Cry to Lord Vishnu", day: 1, duration: '29:10', status: 'upcoming', desc: 'Mother Earth in the form of a cow approaches Brahma and the gods to plead for deliverance.' },
    { ep: 10, kanda: 'Bal Kanda', title: 'Bhay Pragat Kripala: The Divine Incarnation of Lord Rama', day: 1, duration: '32:00', status: 'upcoming', desc: 'The auspicious Chaitra Navami appearance of Lord Rama in Ayodhya and celestial celebrations.' }
  ]
};

const ABOUT_EXTENDED_DATA = {
  lifecycle: [
    { step: '1. Scope & NDA', desc: 'Clear requirements, formal timeline & confidential NDA.' },
    { step: '2. UI/UX Design', desc: 'Modern wireframes, prototypes & brand aesthetics.' },
    { step: '3. Agile Sprints', desc: 'Robust code architecture with regular live demo updates.' },
    { step: '4. QA & Security', desc: 'Thorough testing, cross-device checks & security audit.' },
    { step: '5. Launch & Cert', desc: 'Live deployment, code handover & Project Certificate.' }
  ],
  faqs: [
    { q: 'What services does CodeByTushu offer to clients?', a: 'We build responsive business websites, scalable web applications, native & cross-platform iOS and Android mobile apps, custom backend architectures, DevOps cloud deployment pipelines, and offer ongoing software maintenance.' },
    { q: 'How can I hire CodeByTushu for my project?', a: 'Use the in-app Web & App Services quote form or reach out via our Support Desk with your project outline to schedule a discovery call and milestone-based quotation.' },
    { q: 'Do you sign Non-Disclosure Agreements (NDAs)?', a: 'Yes, absolutely. We sign legal NDAs and service agreements before starting any proprietary work to guarantee complete intellectual property protection and confidentiality.' },
    { q: 'What is the Project Completion Certificate?', a: 'Upon final project delivery and client sign-off, an official, cryptographically verifiable CodeByTushu Project Completion Certificate is issued, documenting scope delivered, architecture standards, and handover verification.' },
    { q: 'Are the LeetCode solutions on this platform free?', a: 'Yes! All daily LeetCode POTD solutions, multi-language code snippets (Java, Python, C++, JS), and consistency tracking are 100% free for all developers worldwide.' },
    { q: 'What items can I purchase from the CodeByTushu Store?', a: 'Our official store offers premium developer merchandise including high-quality cotton T-shirts, ceramic coffee cups and mugs, developer bags, stickers, and digital developer templates.' },
    { q: 'Can you handle existing project bug fixes & maintenance?', a: 'Yes. We provide continuous maintenance, performance optimization, security patches, database tuning, and feature expansion for existing web and mobile codebases.' },
    { q: 'Where can I follow CodeByTushu updates?', a: 'Follow our active work, coding series, and project releases on YouTube (@CodeByTushu), Gubbu Gatha (@GubbuGatha), LinkedIn, and our public repositories on GitHub.' }
  ]
};

const LEETCODE_MILESTONES_2026 = [
  { title: '50 Days Streak', desc: 'Solved 50 continuous daily LeetCode challenges without missing a single day.', target: 50, date: '19 Feb 2026', color: '#f59e0b' },
  { title: '100 Days Streak', desc: 'Completed a century of uninterrupted daily algorithmic problem solving.', target: 100, date: '10 Apr 2026', color: '#ffc400' },
  { title: '200 Days Streak', desc: 'Crossed the 200-day milestone of daily consistency and optimal code solutions.', target: 200, date: '19 Jul 2026', color: '#10b981' },
  { title: '300 Days Streak', desc: 'Surpassed 300 consecutive days of mastering DSA problems and technical interview patterns.', target: 300, date: '27 Oct 2026', color: '#3b82f6' },
  { title: 'Consistency Master', desc: '100% daily attendance rate from 1 January 2026 to present. True coding dedication.', target: 306, date: '02 Nov 2026', color: '#ec4899' }
];

const DONATE_CURRENCIES = {
  INR: { symbol: '₹', rate: 1, base: 10, name: 'INR' },
  USD: { symbol: '$', rate: 0.012, base: 1, name: 'USD' },
  AUD: { symbol: 'A$', rate: 0.018, base: 1, name: 'AUD' },
  GBP: { symbol: '£', rate: 0.0095, base: 1, name: 'GBP' },
  CAD: { symbol: 'C$', rate: 0.016, base: 1, name: 'CAD' },
  EUR: { symbol: '€', rate: 0.011, base: 1, name: 'EUR' },
  SGD: { symbol: 'S$', rate: 0.016, base: 1, name: 'SGD' },
  MYR: { symbol: 'RM', rate: 0.056, base: 1, name: 'MYR' }
};
