/**
 * CodeByTushu Mobile App - Synced Website Ecosystem Data (v0.2.0)
 * Offline-first fallbacks & registries mirrored from official website modules:
 * - Apps Hub (api/apps/list.php & apps/index.php)
 * - Blog Quizzes, Study Notes & GitHub Map (blogs/js/article-nav.js)
 * - Video Editing Studio Services & Portfolio (video-editing/index.php)
 */

const APPS_FALLBACK_CATALOG = [
  {
    id: 1,
    slug: 'irontracker-gym',
    name: 'IronTracker',
    tagline: 'Pro Workout, Overload & Gym Progression Tracker',
    description:
      'Log every set, track progressive overload effortlessly, visualize muscle group volume, and follow structured push/pull/legs routines without distractions.',
    category: 'Fitness & Gym',
    icon_url: 'assets/apps/icons/gym.svg',
    version: 'v1.1.0',
    file_size: '18.4 MB',
    min_android: 'Android 8.0+',
    apk_filename: 'IronTracker-v1.1.0.apk',
    downloads_count: 1420,
    is_offline_ready: 1,
    free_features: [
      'Unlimited Workout & Exercise Logging',
      'Built-in Smart Rest Interval Timer',
      '35+ Guided Strength & Hypertrophy Templates',
      'Local 100% Offline Workout History'
    ],
    pro_features: [
      'AI Progressive Overload & 1RM Analytics',
      'Cloud Encrypted Sync Across Devices',
      'Custom Macro & Calorie Target Planner',
      'Ad-Free Experience + Priority Updates'
    ],
    changelog: 'Added Push/Pull/Legs analytics, rest timer haptics, and faster local storage backups.',
    is_featured: 1,
    sort_order: 1
  },
  {
    id: 2,
    slug: 'habitpulse-routine',
    name: 'HabitPulse',
    tagline: 'Daily Routine Planner, Focus Timer & Habit Streaks',
    description:
      'Build rock-solid daily habits, automate your morning & evening routines, eliminate procrastination with deep focus blocks, and inspect weekly discipline scores.',
    category: 'Daily Routine',
    icon_url: 'assets/apps/icons/routine.svg',
    version: 'v1.0.5',
    file_size: '14.2 MB',
    min_android: 'Android 8.0+',
    apk_filename: 'HabitPulse-v1.0.5.apk',
    downloads_count: 980,
    is_offline_ready: 1,
    free_features: [
      'Morning, Afternoon & Night Routine Flow',
      'Pomodoro Deep Focus Study Timer',
      'Daily Habit Check-in & Visual Grid',
      'Smart Gentle Reminder Notifications'
    ],
    pro_features: [
      'Weekly & Monthly Consistency Heatmaps',
      'Unlimited Custom Habit Categories',
      'Zero-Reset Streak Shield Recovery',
      'Export Routine Reports to PDF / CSV'
    ],
    changelog: 'Introduced interactive daily heatmap widget, Pomodoro ambient focus chimes, and Streak Shield.',
    is_featured: 1,
    sort_order: 2
  },
  {
    id: 3,
    slug: 'quicktask-utility',
    name: 'QuickTask',
    tagline: 'Lightweight Daily Utility, Notes & Expense Micro-App',
    description:
      'Ultra-fast everyday productivity companion combining instant notes, smart checklists, mini daily expense logging, and quick conversion tools in under 12 MB.',
    category: 'Everyday Utilities',
    icon_url: 'assets/apps/icons/utility.svg',
    version: 'v1.0.2',
    file_size: '11.6 MB',
    min_android: 'Android 7.0+',
    apk_filename: 'QuickTask-v1.0.2.apk',
    downloads_count: 760,
    is_offline_ready: 1,
    free_features: [
      'Instant Micro-Task & Checklist Capture',
      'Fast Markdown Scratchpad & Quick Notes',
      'Daily Pocket Expense Quick Logger',
      'Zero Background Battery Drain'
    ],
    pro_features: [
      'Biometric / PIN Vault for Private Notes',
      'Monthly Expense Insights & CSV Export',
      'Home Screen Interactive Quick Widgets',
      'Automated Encrypted Local Backups'
    ],
    changelog: 'Added Markdown checklist mode, daily pocket expense summary, and battery optimization.',
    is_featured: 0,
    sort_order: 3
  }
];

const APP_FALLBACK_COUPONS = {
  CBTPRO2026: {
    discount_label: '100% Pro Unlock (2026)',
    app_slug: 'ALL',
    max_uses: 500,
    used_count: 42
  },
  GYMVIP100: {
    discount_label: 'VIP Gym Pro Pass',
    app_slug: 'irontracker-gym',
    max_uses: 200,
    used_count: 19
  },
  ROUTINE2026: {
    discount_label: 'Lifetime Routine Unlock',
    app_slug: 'habitpulse-routine',
    max_uses: 250,
    used_count: 27
  },
  COMMUNITYVIP: {
    discount_label: 'Founder Community Free Pro',
    app_slug: 'ALL',
    max_uses: 1000,
    used_count: 115
  }
};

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
