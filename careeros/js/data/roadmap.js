// Complete 8-Phase CareerOS Learning Roadmap — Every requested topic included with metadata & resources

export const PHASES = [
  {
    id: 'p1',
    num: 1,
    title: 'Programming Foundation',
    short: 'Foundation',
    color: '#6366f1',
    targetWeeks: 2,
    description: 'Core computing mental models, version control, terminal fluency, and IDE mastery.'
  },
  {
    id: 'p2',
    num: 2,
    title: 'Java (Complete)',
    short: 'Java',
    color: '#f59e0b',
    targetWeeks: 5,
    description: 'From syntax and OOP mastery to Streams, concurrency, File I/O, and JDBC.'
  },
  {
    id: 'p3',
    num: 3,
    title: 'DSA (Java)',
    short: 'DSA',
    color: '#10b981',
    targetWeeks: 10,
    description: 'Interview-grade data structures, algorithms, and systematic coding platform execution.'
  },
  {
    id: 'p4',
    num: 4,
    title: 'Database',
    short: 'Database',
    color: '#0ea5e9',
    targetWeeks: 3,
    description: 'Relational design, PostgreSQL internals, indexing, transactions, optimization, and MongoDB.'
  },
  {
    id: 'p5',
    num: 5,
    title: 'Frontend',
    short: 'Frontend',
    color: '#ec4899',
    targetWeeks: 5,
    description: 'Modern React, TypeScript, state architecture, Tailwind CSS, shadcn/ui, and Next.js.'
  },
  {
    id: 'p6',
    num: 6,
    title: 'Backend (Spring Ecosystem)',
    short: 'Backend',
    color: '#22c55e',
    targetWeeks: 7,
    description: 'Production Spring Boot services, security (JWT/OAuth), JPA, Redis, payments, and testing.'
  },
  {
    id: 'p7',
    num: 7,
    title: 'System Design & Cloud',
    short: 'System Design',
    color: '#8b5cf6',
    targetWeeks: 8,
    description: 'LLD, HLD, design patterns, microservices, Kafka, Docker, Kubernetes, AWS, and CI/CD.'
  },
  {
    id: 'p8',
    num: 8,
    title: 'Agentic AI Engineering',
    short: 'Agentic AI',
    color: '#06b6d4',
    targetWeeks: 6,
    description: 'LLMs, tool calling, MCP, LangGraph, RAG, vector DBs, multi-agent flows, and Spring AI.'
  }
];

function res(type, title, url) {
  return { id: `${type}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}`, type, title, url };
}

function t(id, phaseId, title, opts = {}) {
  return {
    id,
    phaseId,
    title,
    status: opts.status || 'planned', // completed | in_progress | planned | skipped | rescheduled | locked
    hours: opts.hours ?? 3,
    actualHours: opts.actualHours ?? 0,
    difficulty: opts.difficulty || 'medium', // easy | medium | hard
    priority: opts.priority || 'core', // critical | core | bonus
    prereqs: opts.prereqs || [],
    dayOffset: opts.dayOffset ?? 0,
    mastery: opts.mastery ?? (opts.status === 'completed' ? 88 : opts.status === 'in_progress' ? 42 : 0),
    aliases: opts.aliases || [],
    resources: opts.resources || [],
    notes: opts.notes || '',
    adjustmentReason: opts.adjustmentReason || null
  };
}

export function createInitialTopics() {
  return [
    // Phase 1: Programming Foundation
    t('p1-cf', 'p1', 'Computer Fundamentals', { status: 'planned', hours: 4, difficulty: 'easy', dayOffset: 0, aliases: ['computer basics', 'cpu', 'ram', 'os basics'], resources: [res('Article', 'CS50 Intro Notes', 'https://cs50.harvard.edu/x/'), res('YouTube', 'CrashCourse Computer Science', 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo')] }),
    t('p1-net', 'p1', 'Internet', { status: 'planned', hours: 3, difficulty: 'easy', dayOffset: 0, aliases: ['http', 'dns', 'tcp/ip', 'how internet works'], resources: [res('Article', 'MDN: How the Web Works', 'https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/How_the_Web_works'), res('Cheat Sheet', 'HTTP Status Codes', 'https://httpstatuses.io/')] }),
    t('p1-git', 'p1', 'Git', { status: 'planned', hours: 4, difficulty: 'easy', priority: 'critical', dayOffset: 0, aliases: ['version control', 'git rebase', 'git merge'], resources: [res('Documentation', 'Pro Git Book', 'https://git-scm.com/book/en/v2'), res('Practice', 'Learn Git Branching', 'https://learngitbranching.js.org/')] }),
    t('p1-gh', 'p1', 'GitHub', { status: 'planned', hours: 2, difficulty: 'easy', prereqs: ['p1-git'], dayOffset: 0, aliases: ['pull requests', 'pr', 'github flow'], resources: [res('Documentation', 'GitHub Docs', 'https://docs.github.com/en/get-started')] }),
    t('p1-linux', 'p1', 'Linux Basics', { status: 'planned', hours: 5, difficulty: 'medium', dayOffset: 0, aliases: ['bash', 'cli', 'terminal', 'shell'], resources: [res('Practice', 'Linux Journey', 'https://linuxjourney.com/'), res('Cheat Sheet', 'Linux CLI Cheatsheet', 'https://cheatography.com/davechild/cheat-sheets/linux-command-line/')] }),
    t('p1-vscode', 'p1', 'VS Code', { status: 'planned', hours: 1.5, difficulty: 'easy', dayOffset: 0, aliases: ['vscode', 'editor'], resources: [res('Documentation', 'VS Code Tips & Tricks', 'https://code.visualstudio.com/docs')] }),
    t('p1-ij', 'p1', 'IntelliJ IDEA', { status: 'planned', hours: 2, difficulty: 'easy', dayOffset: 0, aliases: ['intellij', 'java ide'], resources: [res('Documentation', 'IntelliJ Shortcuts Guide', 'https://www.jetbrains.com/help/idea/mastering-keyboard-shortcuts.html')] }),

    // Phase 2: Java (Complete)
    t('p2-var', 'p2', 'Variables', { status: 'planned', hours: 1.5, difficulty: 'easy', dayOffset: 0, aliases: ['java variables'], resources: [res('Documentation', 'Oracle Java Variables', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/variables.html')] }),
    t('p2-dt', 'p2', 'Data Types', { status: 'planned', hours: 2, difficulty: 'easy', prereqs: ['p2-var'], dayOffset: 0, aliases: ['primitives', 'wrapper classes'], resources: [res('Documentation', 'Primitive Data Types', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html')] }),
    t('p2-op', 'p2', 'Operators', { status: 'planned', hours: 1.5, difficulty: 'easy', prereqs: ['p2-dt'], dayOffset: 0, aliases: ['java operators', 'bitwise'] }),
    t('p2-loops', 'p2', 'Loops', { status: 'planned', hours: 2.5, difficulty: 'easy', prereqs: ['p2-op'], dayOffset: 0, aliases: ['for loop', 'while loop', 'control flow'] }),
    t('p2-meth', 'p2', 'Methods', { status: 'planned', hours: 2.5, difficulty: 'easy', prereqs: ['p2-loops'], dayOffset: 0, aliases: ['functions', 'overloading', 'pass by value'] }),
    t('p2-arr', 'p2', 'Arrays', { status: 'planned', hours: 3, difficulty: 'easy', prereqs: ['p2-meth'], dayOffset: 0, aliases: ['java arrays', '2d arrays'] }),
    t('p2-str', 'p2', 'Strings', { status: 'planned', hours: 3, difficulty: 'medium', prereqs: ['p2-arr'], dayOffset: 0, aliases: ['stringbuilder', 'string pool', 'immutability'], resources: [res('Article', 'Baeldung: Java String Pool', 'https://www.baeldung.com/java-string-pool')] }),
    t('p2-oop', 'p2', 'OOP', { status: 'planned', hours: 7, difficulty: 'medium', priority: 'critical', prereqs: ['p2-str'], dayOffset: 0, aliases: ['java oop', 'oops', 'polymorphism', 'inheritance', 'encapsulation', 'abstraction', 'interfaces'], resources: [res('YouTube', 'Kunal Kushwaha OOP Playlist', 'https://www.youtube.com/playlist?list=PL9gnSGHSqcno1G3XjUbwzXHL8_EttOuKk'), res('Interview Questions', 'Top 40 Java OOP Qs', 'https://www.interviewbit.com/oops-interview-questions/')] }),
    t('p2-exc', 'p2', 'Exception Handling', { status: 'planned', hours: 3, difficulty: 'medium', prereqs: ['p2-oop'], dayOffset: 0, aliases: ['exceptions', 'try catch', 'checked unchecked'], resources: [res('Article', 'Baeldung: Exception Handling', 'https://www.baeldung.com/java-exceptions')] }),
    t('p2-col', 'p2', 'Collections', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p2-oop'], dayOffset: 0, aliases: ['collections framework', 'hashmap', 'arraylist', 'hashset', 'comparable'], resources: [res('Documentation', 'Java Collections Guide', 'https://docs.oracle.com/javase/tutorial/collections/'), res('Article', 'How HashMap Works Internally', 'https://www.baeldung.com/java-hashmap')] }),
    t('p2-gen', 'p2', 'Generics', { status: 'planned', hours: 3, difficulty: 'medium', prereqs: ['p2-col'], dayOffset: 1, aliases: ['java generics', 'wildcards'], resources: [res('Documentation', 'Oracle Generics Tutorial', 'https://docs.oracle.com/javase/tutorial/java/generics/')] }),
    t('p2-str2', 'p2', 'Streams', { status: 'planned', hours: 4.5, difficulty: 'medium', priority: 'critical', prereqs: ['p2-col', 'p2-gen'], dayOffset: 2, aliases: ['java streams', 'lambda', 'functional interface', 'optional'], resources: [res('Article', 'Baeldung: Java 8 Streams', 'https://www.baeldung.com/java-8-streams')] }),
    t('p2-mt', 'p2', 'Multithreading', { status: 'planned', hours: 7, difficulty: 'hard', priority: 'critical', prereqs: ['p2-exc'], dayOffset: 4, aliases: ['concurrency', 'threads', 'executorservice', 'volatile', 'locks', 'virtual threads'], resources: [res('Book', 'Java Concurrency in Practice', 'https://jcip.net/'), res('Article', 'Baeldung: Concurrency Guide', 'https://www.baeldung.com/java-concurrency')] }),
    t('p2-io', 'p2', 'File Handling', { status: 'planned', hours: 2.5, difficulty: 'easy', prereqs: ['p2-exc'], dayOffset: 6, aliases: ['java io', 'nio', 'serialization'] }),
    t('p2-jdbc', 'p2', 'JDBC', { status: 'planned', hours: 3.5, difficulty: 'medium', prereqs: ['p2-exc'], dayOffset: 7, aliases: ['java database connectivity', 'preparedstatement'], resources: [res('Article', 'Baeldung: Introduction to JDBC', 'https://www.baeldung.com/java-jdbc')] }),

    // Phase 3: DSA (Java)
    t('p3-arr', 'p3', 'Arrays', { status: 'planned', hours: 8, difficulty: 'medium', priority: 'critical', dayOffset: 0, aliases: ['dsa arrays', 'kadane', 'prefix sum', 'two pointers'], resources: [res('Practice', 'Striver A2Z Arrays', 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/')] }),
    t('p3-str', 'p3', 'Strings', { status: 'planned', hours: 6, difficulty: 'medium', prereqs: ['p3-arr'], dayOffset: 0, aliases: ['dsa strings', 'anagram', 'kmp'] }),
    t('p3-ll', 'p3', 'Linked List', { status: 'planned', hours: 6, difficulty: 'medium', prereqs: ['p3-arr'], dayOffset: 0, aliases: ['linkedlist', 'fast slow pointers', 'lru'] }),
    t('p3-stk', 'p3', 'Stack', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p3-ll'], dayOffset: 0, aliases: ['monotonic stack', 'next greater element'] }),
    t('p3-que', 'p3', 'Queue', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p3-stk'], dayOffset: 2, aliases: ['deque', 'circular queue'] }),
    t('p3-rec', 'p3', 'Recursion', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p3-str'], dayOffset: 4, aliases: ['recursive', 'call stack'] }),
    t('p3-bs', 'p3', 'Binary Search', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p3-arr'], dayOffset: 6, aliases: ['bs on answers', 'rotated array'], resources: [res('Practice', 'NeetCode Binary Search', 'https://neetcode.io/practice')] }),
    t('p3-hash', 'p3', 'Hashing', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p3-arr'], dayOffset: 8, aliases: ['hashing', 'hashset dsa', 'frequency map'] }),
    t('p3-sw', 'p3', 'Sliding Window', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p3-hash'], dayOffset: 10, aliases: ['variable window', 'fixed window'] }),
    t('p3-tree', 'p3', 'Trees', { status: 'planned', hours: 9, difficulty: 'hard', priority: 'critical', prereqs: ['p3-rec'], dayOffset: 13, aliases: ['binary tree', 'dfs', 'bfs', 'lca'] }),
    t('p3-bst', 'p3', 'BST', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p3-tree'], dayOffset: 16, aliases: ['binary search tree'] }),
    t('p3-heap', 'p3', 'Heap', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p3-tree'], dayOffset: 18, aliases: ['priority queue', 'top k'] }),
    t('p3-trie', 'p3', 'Trie', { status: 'planned', hours: 4, difficulty: 'hard', prereqs: ['p3-tree'], dayOffset: 20, aliases: ['prefix tree'] }),
    t('p3-graph', 'p3', 'Graph', { status: 'planned', hours: 12, difficulty: 'hard', priority: 'critical', prereqs: ['p3-que', 'p3-tree'], dayOffset: 24, aliases: ['graphs', 'dijkstra', 'topological sort', 'union find', 'bfs dfs'], resources: [res('YouTube', 'Striver Graph Series', 'https://www.youtube.com/playlist?list=PLgUwDviBIf0oE3gA41TKO2H5bHpPd7fzn')] }),
    t('p3-greedy', 'p3', 'Greedy', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p3-arr'], dayOffset: 28, aliases: ['greedy algorithms', 'intervals'] }),
    t('p3-bt', 'p3', 'Backtracking', { status: 'planned', hours: 7, difficulty: 'hard', prereqs: ['p3-rec'], dayOffset: 30, aliases: ['n queens', 'subsets', 'permutations'] }),
    t('p3-dp', 'p3', 'Dynamic Programming', { status: 'planned', hours: 16, difficulty: 'hard', priority: 'critical', prereqs: ['p3-rec', 'p3-bt'], dayOffset: 35, aliases: ['dp', 'memoization', 'tabulation', 'knapsack', 'lcs'], resources: [res('Practice', 'CSES DP Problem Set', 'https://cses.fi/problemset/'), res('YouTube', 'Striver DP Series', 'https://www.youtube.com/playlist?list=PLgUwDviBIf0qUlt5H_kiKYaNSqJ81PMMY')] }),
    t('p3-bit', 'p3', 'Bit Manipulation', { status: 'planned', hours: 3, difficulty: 'medium', priority: 'bonus', prereqs: ['p3-arr'], dayOffset: 40, aliases: ['xor', 'bitmask'] }),
    t('p3-lc', 'p3', 'Practice Plan: LeetCode', { status: 'planned', hours: 25, difficulty: 'hard', priority: 'critical', dayOffset: 0, aliases: ['leetcode', 'lc', 'neetcode 150'], resources: [res('Practice', 'LeetCode', 'https://leetcode.com/'), res('Practice', 'NeetCode 150 Roadmap', 'https://neetcode.io/roadmap')] }),
    t('p3-cs', 'p3', 'Practice Plan: CodeStudio', { status: 'planned', hours: 10, difficulty: 'medium', priority: 'bonus', dayOffset: 12, aliases: ['codestudio', 'coding ninjas', 'naukri code360'], resources: [res('Practice', 'Naukri Code360', 'https://www.naukri.com/code360')] }),
    t('p3-gfg', 'p3', 'Practice Plan: GeeksforGeeks', { status: 'planned', hours: 10, difficulty: 'medium', priority: 'core', dayOffset: 14, aliases: ['gfg', 'geeksforgeeks'], resources: [res('Practice', 'GeeksforGeeks Practice', 'https://www.geeksforgeeks.org/explore')] }),
    t('p3-iq', 'p3', 'Practice Plan: Interview Questions', { status: 'planned', hours: 12, difficulty: 'hard', priority: 'critical', dayOffset: 32, aliases: ['dsa interview questions', 'blind 75'] }),
    t('p3-cwq', 'p3', 'Practice Plan: Company Wise Questions', { status: 'planned', hours: 14, difficulty: 'hard', priority: 'critical', dayOffset: 42, aliases: ['company wise', 'amazon leetcode', 'google leetcode', 'microsoft'] }),

    // Phase 4: Database
    t('p4-sql', 'p4', 'SQL', { status: 'planned', hours: 6, difficulty: 'easy', priority: 'critical', dayOffset: 0, aliases: ['sql', 'queries', 'select', 'group by', 'subqueries'], resources: [res('Practice', 'SQLBolt Interactive', 'https://sqlbolt.com/'), res('Practice', 'LeetCode SQL 50', 'https://leetcode.com/studyplan/top-sql-50/')] }),
    t('p4-pg', 'p4', 'PostgreSQL', { status: 'planned', hours: 5, difficulty: 'medium', priority: 'critical', prereqs: ['p4-sql'], dayOffset: 3, aliases: ['postgres', 'psql', 'jsonb'], resources: [res('Documentation', 'PostgreSQL Official Docs', 'https://www.postgresql.org/docs/current/')] }),
    t('p4-norm', 'p4', 'Normalization', { status: 'planned', hours: 3, difficulty: 'medium', prereqs: ['p4-sql'], dayOffset: 5, aliases: ['1nf', '2nf', '3nf', 'bcnf', 'schema design'] }),
    t('p4-joins', 'p4', 'Joins', { status: 'planned', hours: 4, difficulty: 'medium', priority: 'critical', prereqs: ['p4-sql'], dayOffset: 6, aliases: ['inner join', 'left join', 'window functions'] }),
    t('p4-idx', 'p4', 'Indexing', { status: 'planned', hours: 4, difficulty: 'hard', priority: 'critical', prereqs: ['p4-pg', 'p4-joins'], dayOffset: 8, aliases: ['b-tree', 'composite index', 'explain analyze'], resources: [res('Book', 'Use The Index, Luke', 'https://use-the-index-luke.com/')] }),
    t('p4-tx', 'p4', 'Transactions', { status: 'planned', hours: 4, difficulty: 'hard', priority: 'critical', prereqs: ['p4-pg'], dayOffset: 10, aliases: ['acid', 'isolation levels', 'deadlocks', 'mvcc'] }),
    t('p4-sp', 'p4', 'Stored Procedures', { status: 'planned', hours: 2.5, difficulty: 'medium', priority: 'bonus', prereqs: ['p4-pg'], dayOffset: 12, aliases: ['pl/pgsql', 'triggers'] }),
    t('p4-views', 'p4', 'Views', { status: 'planned', hours: 2, difficulty: 'easy', prereqs: ['p4-joins'], dayOffset: 13, aliases: ['materialized views'] }),
    t('p4-opt', 'p4', 'Optimization', { status: 'planned', hours: 4, difficulty: 'hard', prereqs: ['p4-idx', 'p4-tx'], dayOffset: 15, aliases: ['query optimization', 'n+1', 'execution plan'] }),
    t('p4-mongo', 'p4', 'MongoDB Basics', { status: 'planned', hours: 4, difficulty: 'easy', priority: 'bonus', dayOffset: 17, aliases: ['mongodb', 'nosql', 'document db'], resources: [res('Documentation', 'MongoDB University', 'https://learn.mongodb.com/')] }),

    // Phase 5: Frontend
    t('p5-html', 'p5', 'HTML', { status: 'planned', hours: 3, difficulty: 'easy', dayOffset: 0, aliases: ['html5', 'semantic html', 'accessibility'] }),
    t('p5-css', 'p5', 'CSS', { status: 'planned', hours: 5, difficulty: 'easy', prereqs: ['p5-html'], dayOffset: 0, aliases: ['flexbox', 'grid', 'responsive'] }),
    t('p5-js', 'p5', 'JavaScript', { status: 'planned', hours: 10, difficulty: 'medium', priority: 'critical', prereqs: ['p5-html'], dayOffset: 2, aliases: ['js', 'es6', 'promises', 'async await', 'closures'], resources: [res('Documentation', 'JavaScript.info', 'https://javascript.info/')] }),
    t('p5-ts', 'p5', 'TypeScript', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p5-js'], dayOffset: 11, aliases: ['ts', 'types', 'generics ts'], resources: [res('Documentation', 'TypeScript Handbook', 'https://www.typescriptlang.org/docs/handbook/intro.html')] }),
    t('p5-react', 'p5', 'React', { status: 'planned', hours: 14, difficulty: 'medium', priority: 'critical', prereqs: ['p5-js'], dayOffset: 15, aliases: ['reactjs', 'hooks', 'components', 'context'], resources: [res('Documentation', 'React Official Docs', 'https://react.dev/learn')] }),
    t('p5-redux', 'p5', 'Redux', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p5-react'], dayOffset: 21, aliases: ['redux toolkit', 'rtk query', 'state management'] }),
    t('p5-tw', 'p5', 'Tailwind', { status: 'planned', hours: 4, difficulty: 'easy', prereqs: ['p5-css'], dayOffset: 19, aliases: ['tailwindcss', 'utility css'], resources: [res('Documentation', 'Tailwind Docs', 'https://tailwindcss.com/docs')] }),
    t('p5-shadcn', 'p5', 'shadcn/ui', { status: 'planned', hours: 3, difficulty: 'easy', prereqs: ['p5-react', 'p5-tw'], dayOffset: 23, aliases: ['shadcn', 'radix ui'], resources: [res('Documentation', 'shadcn/ui Docs', 'https://ui.shadcn.com/')] }),
    t('p5-next', 'p5', 'Next.js Basics', { status: 'planned', hours: 8, difficulty: 'medium', priority: 'critical', prereqs: ['p5-react', 'p5-ts'], dayOffset: 26, aliases: ['nextjs', 'app router', 'ssr', 'rsc'], resources: [res('Documentation', 'Next.js Learn', 'https://nextjs.org/learn')] }),

    // Phase 6: Backend
    t('p6-sb', 'p6', 'Spring Boot', { status: 'planned', hours: 10, difficulty: 'medium', priority: 'critical', prereqs: ['p2-col', 'p2-str2'], dayOffset: 9, aliases: ['spring boot', 'springboot', 'di', 'ioc', 'auto-configuration'], resources: [res('Documentation', 'Spring Boot Official Guides', 'https://spring.io/guides'), res('Article', 'Baeldung: Spring Boot Tutorial', 'https://www.baeldung.com/spring-boot')] }),
    t('p6-mvc', 'p6', 'Spring MVC', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p6-sb'], dayOffset: 14, aliases: ['dispatcherservlet', 'controllers'] }),
    t('p6-rest', 'p6', 'REST APIs', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p6-mvc'], dayOffset: 17, aliases: ['rest', 'dto', 'pagination', 'idempotency'] }),
    t('p6-sec', 'p6', 'Spring Security', { status: 'planned', hours: 8, difficulty: 'hard', priority: 'critical', prereqs: ['p6-rest'], dayOffset: 22, aliases: ['spring security', 'filter chain', 'rbac'] }),
    t('p6-jwt', 'p6', 'JWT', { status: 'planned', hours: 5, difficulty: 'medium', priority: 'critical', prereqs: ['p6-sec'], dayOffset: 25, aliases: ['json web token', 'refresh token'] }),
    t('p6-oauth', 'p6', 'OAuth', { status: 'planned', hours: 5, difficulty: 'hard', prereqs: ['p6-sec'], dayOffset: 28, aliases: ['oauth2', 'oidc', 'google login'] }),
    t('p6-hib', 'p6', 'Hibernate', { status: 'planned', hours: 6, difficulty: 'medium', prereqs: ['p4-pg', 'p2-jdbc'], dayOffset: 19, aliases: ['orm', 'entity lifecycle', 'dirty checking'] }),
    t('p6-jpa', 'p6', 'JPA', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p6-hib'], dayOffset: 21, aliases: ['spring data jpa', 'jpql', 'relationships'] }),
    t('p6-val', 'p6', 'Validation', { status: 'planned', hours: 2.5, difficulty: 'easy', prereqs: ['p6-rest'], dayOffset: 23, aliases: ['bean validation', '@valid'] }),
    t('p6-cache', 'p6', 'Caching', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p6-rest'], dayOffset: 29, aliases: ['@cacheable', 'cache invalidation'] }),
    t('p6-redis', 'p6', 'Redis', { status: 'planned', hours: 5, difficulty: 'medium', priority: 'critical', prereqs: ['p6-cache'], dayOffset: 31, aliases: ['redis', 'pub sub', 'ttl'], resources: [res('Documentation', 'Redis University', 'https://university.redis.io/')] }),
    t('p6-email', 'p6', 'Email', { status: 'planned', hours: 2, difficulty: 'easy', prereqs: ['p6-sb'], dayOffset: 33, aliases: ['smtp', 'javamailsender'] }),
    t('p6-upload', 'p6', 'File Upload', { status: 'planned', hours: 3, difficulty: 'medium', prereqs: ['p6-rest'], dayOffset: 34, aliases: ['s3 upload', 'multipart', 'cloudinary'] }),
    t('p6-pay', 'p6', 'Payment Gateway', { status: 'planned', hours: 4.5, difficulty: 'hard', priority: 'bonus', prereqs: ['p6-rest'], dayOffset: 36, aliases: ['stripe', 'razorpay', 'webhooks'] }),
    t('p6-test', 'p6', 'Testing', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p6-rest'], dayOffset: 38, aliases: ['junit', 'mockito', 'testcontainers'] }),
    t('p6-swag', 'p6', 'Swagger', { status: 'planned', hours: 2, difficulty: 'easy', prereqs: ['p6-rest'], dayOffset: 39, aliases: ['openapi', 'springdoc'] }),
    t('p6-log', 'p6', 'Logging', { status: 'planned', hours: 2.5, difficulty: 'easy', prereqs: ['p6-sb'], dayOffset: 40, aliases: ['slf4j', 'logback', 'correlation id'] }),
    t('p6-ex', 'p6', 'Exception Handling', { status: 'planned', hours: 2.5, difficulty: 'easy', prereqs: ['p6-rest'], dayOffset: 41, aliases: ['controlleradvice', 'problem detail'] }),

    // Phase 7: System Design & Cloud
    t('p7-lld', 'p7', 'Low Level Design', { status: 'planned', hours: 10, difficulty: 'hard', priority: 'critical', prereqs: ['p2-oop'], dayOffset: 35, aliases: ['lld', 'machine coding', 'uml'] }),
    t('p7-hld', 'p7', 'High Level Design', { status: 'planned', hours: 12, difficulty: 'hard', priority: 'critical', prereqs: ['p6-rest'], dayOffset: 45, aliases: ['hld', 'architecture'] }),
    t('p7-solid', 'p7', 'SOLID Principles', { status: 'planned', hours: 4, difficulty: 'medium', priority: 'critical', prereqs: ['p2-oop'], dayOffset: 32, aliases: ['solid', 'srp', 'ocp', 'dip'] }),
    t('p7-dp', 'p7', 'Design Patterns', { status: 'planned', hours: 8, difficulty: 'medium', priority: 'critical', prereqs: ['p7-solid'], dayOffset: 37, aliases: ['singleton', 'factory', 'strategy', 'observer'], resources: [res('Article', 'Refactoring Guru Patterns', 'https://refactoring.guru/design-patterns')] }),
    t('p7-scale', 'p7', 'Scalability', { status: 'planned', hours: 4, difficulty: 'medium', dayOffset: 46, aliases: ['horizontal scaling', 'vertical scaling', 'cap theorem'] }),
    t('p7-cache', 'p7', 'Caching', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p6-redis'], dayOffset: 48, aliases: ['cdn', 'write-through', 'cache-aside', 'lru'] }),
    t('p7-lb', 'p7', 'Load Balancer', { status: 'planned', hours: 3, difficulty: 'medium', dayOffset: 49, aliases: ['nginx', 'l4 l7', 'consistent hashing'] }),
    t('p7-dbs', 'p7', 'Database Scaling', { status: 'planned', hours: 5, difficulty: 'hard', prereqs: ['p4-idx'], dayOffset: 51, aliases: ['sharding', 'replication', 'read replicas'] }),
    t('p7-rl', 'p7', 'Rate Limiter', { status: 'planned', hours: 3.5, difficulty: 'hard', prereqs: ['p6-redis'], dayOffset: 53, aliases: ['token bucket', 'sliding window log'] }),
    t('p7-gw', 'p7', 'API Gateway', { status: 'planned', hours: 3, difficulty: 'medium', dayOffset: 54, aliases: ['spring cloud gateway', 'reverse proxy'] }),
    t('p7-eda', 'p7', 'Event Driven Architecture', { status: 'planned', hours: 5, difficulty: 'hard', dayOffset: 56, aliases: ['eda', 'outbox pattern', 'cqrs'] }),
    t('p7-ms', 'p7', 'Microservices', { status: 'planned', hours: 8, difficulty: 'hard', priority: 'critical', prereqs: ['p6-rest'], dayOffset: 58, aliases: ['microservices', 'saga', 'circuit breaker'] }),
    t('p7-kafka', 'p7', 'Kafka', { status: 'planned', hours: 6, difficulty: 'hard', priority: 'critical', prereqs: ['p7-eda'], dayOffset: 61, aliases: ['apache kafka', 'partitions', 'consumer groups'] }),
    t('p7-rmq', 'p7', 'RabbitMQ', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p7-eda'], dayOffset: 64, aliases: ['amqp', 'exchanges', 'dlq'] }),
    t('p7-docker', 'p7', 'Docker', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', dayOffset: 42, aliases: ['containers', 'dockerfile', 'docker compose'], resources: [res('Documentation', 'Docker Getting Started', 'https://docs.docker.com/get-started/')] }),
    t('p7-k8s', 'p7', 'Kubernetes Basics', { status: 'planned', hours: 6, difficulty: 'hard', prereqs: ['p7-docker'], dayOffset: 66, aliases: ['k8s', 'pods', 'deployments', 'ingress'] }),
    t('p7-aws', 'p7', 'AWS Basics', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', dayOffset: 68, aliases: ['aws', 'ec2', 's3', 'rds', 'ecs', 'iam'] }),
    t('p7-cicd', 'p7', 'CI/CD', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p7-docker'], dayOffset: 70, aliases: ['github actions', 'pipelines'] }),
    t('p7-sdiq', 'p7', 'System Design Interview Questions', { status: 'planned', hours: 10, difficulty: 'hard', priority: 'critical', prereqs: ['p7-hld'], dayOffset: 73, aliases: ['system design prep'], resources: [res('Book', 'System Design Primer (GitHub)', 'https://github.com/donnemartin/system-design-primer')] }),
    t('p7-case', 'p7', 'Case Studies', { status: 'planned', hours: 8, difficulty: 'hard', prereqs: ['p7-sdiq'], dayOffset: 77, aliases: ['uber', 'url shortener', 'whatsapp', 'netflix'] }),

    // Phase 8: Agentic AI
    t('p8-openai', 'p8', 'OpenAI APIs', { status: 'planned', hours: 4, difficulty: 'easy', dayOffset: 62, aliases: ['openai', 'gpt api', 'responses api'] }),
    t('p8-gemini', 'p8', 'Gemini APIs', { status: 'planned', hours: 4, difficulty: 'easy', dayOffset: 64, aliases: ['gemini', 'google genai'], resources: [res('Documentation', 'Gemini API Docs', 'https://ai.google.dev/gemini-api/docs')] }),
    t('p8-pe', 'p8', 'Prompt Engineering', { status: 'planned', hours: 3.5, difficulty: 'easy', dayOffset: 65, aliases: ['prompting', 'few shot', 'structured outputs'] }),
    t('p8-fc', 'p8', 'Function Calling', { status: 'planned', hours: 4, difficulty: 'medium', priority: 'critical', prereqs: ['p8-openai'], dayOffset: 67, aliases: ['tool calling', 'json schema'] }),
    t('p8-agents', 'p8', 'AI Agents', { status: 'planned', hours: 6, difficulty: 'medium', priority: 'critical', prereqs: ['p8-fc'], dayOffset: 70, aliases: ['agentic', 'react loop', 'planner executor'] }),
    t('p8-mcp', 'p8', 'MCP', { status: 'planned', hours: 5, difficulty: 'medium', priority: 'critical', prereqs: ['p8-agents'], dayOffset: 73, aliases: ['model context protocol', 'mcp server'], resources: [res('Documentation', 'MCP Specification', 'https://modelcontextprotocol.io/')] }),
    t('p8-lg', 'p8', 'LangGraph', { status: 'planned', hours: 6, difficulty: 'hard', prereqs: ['p8-agents'], dayOffset: 76, aliases: ['langgraph', 'state graph', 'agent workflow'] }),
    t('p8-lc', 'p8', 'LangChain', { status: 'planned', hours: 5, difficulty: 'medium', prereqs: ['p8-pe'], dayOffset: 78, aliases: ['langchain', 'chains', 'loaders'] }),
    t('p8-rag', 'p8', 'RAG', { status: 'planned', hours: 6, difficulty: 'hard', priority: 'critical', prereqs: ['p8-emb', 'p8-vdb'], dayOffset: 81, aliases: ['retrieval augmented generation', 'chunking', 'reranking'] }),
    t('p8-vdb', 'p8', 'Vector Databases', { status: 'planned', hours: 4, difficulty: 'medium', dayOffset: 79, aliases: ['qdrant', 'pinecone', 'pgvector'] }),
    t('p8-emb', 'p8', 'Embedding', { status: 'planned', hours: 3, difficulty: 'medium', dayOffset: 79, aliases: ['embeddings', 'cosine similarity'] }),
    t('p8-mem', 'p8', 'Memory', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p8-agents'], dayOffset: 83, aliases: ['agent memory', 'episodic', 'semantic memory'] }),
    t('p8-ma', 'p8', 'Multi-Agent Systems', { status: 'planned', hours: 6, difficulty: 'hard', prereqs: ['p8-lg', 'p8-mem'], dayOffset: 86, aliases: ['multi-agent', 'orchestration', 'handoffs'] }),
    t('p8-auto', 'p8', 'AI Automation', { status: 'planned', hours: 4, difficulty: 'medium', prereqs: ['p8-agents'], dayOffset: 88, aliases: ['ai workflows', 'cron agents'] }),
    t('p8-javaai', 'p8', 'AI Integrated Java Applications', { status: 'planned', hours: 8, difficulty: 'hard', priority: 'critical', prereqs: ['p6-sb', 'p8-rag', 'p8-mcp'], dayOffset: 91, aliases: ['spring ai', 'langchain4j', 'java ai'], resources: [res('Documentation', 'Spring AI Reference', 'https://docs.spring.io/spring-ai/reference/')] })
  ];
}

export function getPhaseById(id) {
  return PHASES.find((p) => p.id === id);
}
