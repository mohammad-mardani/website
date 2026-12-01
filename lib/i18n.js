'use strict';
/**
 * Bilingual UI dictionary + locale-aware URL helpers.
 * Content-level copy lives in content/en.js and content/fa.js;
 * everything that belongs to the interface (buttons, labels, system messages) lives here.
 */

// Same slug for both languages keeps the language switch a pure prefix swap.
const ROUTES = {
  home: '',
  about: 'about',
  experience: 'experience',
  expertise: 'expertise',
  projects: 'projects',
  beyond: 'beyond-engineering',
  blog: 'blog',
  contact: 'contact',
  newsletter: 'newsletter',
  search: 'search',
};

const DICT = {
  en: {
    langName: 'English',
    langShort: 'EN',
    dir: 'ltr',
    otherLang: 'fa',
    meta: {
      homeTitle: 'Mohammad Mardani Korani — Electrical Engineer, IT Manager & Board Member',
      homeDesc:
        'Official website of Mohammad Mardani Korani (محمد مردانی کرانی) — Electrical Engineer, IT Manager and Board Member working across power systems, industrial automation, PLC & SCADA, and technology leadership.',
      suffix: 'Mohammad Mardani Korani',
    },
    nav: {
      home: 'Home',
      about: 'About',
      experience: 'Experience',
      expertise: 'Expertise',
      projects: 'Projects',
      beyond: 'Beyond Engineering',
      blog: 'Blog',
      contact: 'Contact',
      menu: 'Menu',
      close: 'Close',
      theme: 'Switch theme',
      language: 'Language',
      subscribe: 'Subscribe',
    },
    common: {
      readMore: 'Read more',
      readArticle: 'Read article',
      viewAll: 'View all',
      viewProject: 'View project',
      back: 'Back',
      min: 'min read',
      published: 'Published',
      updated: 'Updated',
      share: 'Share',
      copyLink: 'Copy link',
      copied: 'Link copied',
      related: 'Related reading',
      tags: 'Tags',
      category: 'Category',
      all: 'All',
      search: 'Search',
      searchPlaceholder: 'Search notes, ideas, projects…',
      noResults: 'Nothing matched that search yet.',
      prev: 'Previous',
      next: 'Next',
      page: 'Page',
      of: 'of',
      skipToContent: 'Skip to content',
      loading: 'Working…',
      required: 'Required',
      optional: 'optional',
      home: 'Home',
      by: 'By',
      toc: 'On this page',
      draftNote: 'Sample entry — replace with your verified details in content/',
      pendingYear: 'Start year to confirm',
      email: 'Email',
      name: 'Name',
      send: 'Send',
      close2: 'Close',
    },
    home: {
      eyebrow: 'Electrical Engineer · IT Manager · Board Member',
      title1: 'Engineering systems',
      title2: 'that hold up in the real world.',
      lead:
        'I am Mohammad Mardani Korani — an electrical engineer and technology leader working where power systems, industrial automation and IT infrastructure meet. I design, build and run systems that people depend on, and I write about what I learn along the way.',
      ctaPrimary: 'Explore my work',
      ctaSecondary: 'Read the blog',
      statsLabels: { years: 'Years in engineering & IT', projects: 'Projects delivered', domains: 'Domains of practice', writing: 'Published notes' },
      pillarsTitle: 'Three sides of the same practice',
      pillarsLead: 'A personal brand is not a job title. It is the way you think when nobody is watching.',
      pillar1: { title: 'The Engineer', body: 'Precise, analytical, problem-first. Load flows, protection coordination, control logic — the discipline of getting the numbers right before anything is built.' },
      pillar2: { title: 'The Technology Leader', body: 'Forward-looking, systems-minded. IT strategy, digital transformation and the governance that lets technology actually serve the organisation.' },
      pillar3: { title: 'The Curious Mind', body: 'Music, mountains, code and books. Curiosity is not a hobby — it is the raw material of good engineering judgement.' },
      expertiseTitle: 'Where I do the work',
      expertiseLead: 'Deep in power and automation, broad in IT and business.',
      projectsTitle: 'Selected projects',
      projectsLead: 'A few systems I have designed, delivered or turned around.',
      beyondTitle: 'Beyond Engineering',
      beyondLead: 'The parts of me that never fit on a CV.',
      blogTitle: 'Notes, ideas & perspectives',
      blogLead: 'Writing about engineering, technology, business and the things I am trying to understand.',
      newsletterTitle: 'Stay connected',
      newsletterLead:
        'Occasional notes on engineering, technology, business, books and ideas I am exploring. No noise, just things worth sharing.',
    },
    about: {
      title: 'About Mohammad Mardani Korani',
      eyebrow: 'About',
      lead:
        'Electrical engineer by training, technology leader by practice, curious mind by default. I work at the intersection of power engineering, industrial automation and IT management.',
      storyTitle: 'How I got here',
      valuesTitle: 'How I work',
      focusTitle: 'What I focus on now',
      factsTitle: 'At a glance',
      factFullName: 'Full name',
      factAlsoKnown: 'Also known as',
      factRoles: 'Roles',
      factEducation: 'Education',
      factBasedIn: 'Based in',
      factLanguages: 'Languages',
      factLabels: {
        name: 'Full name',
        alsoKnown: 'Also known as',
        roles: 'Roles',
        focus: 'Focus',
        based: 'Based in',
        languages: 'Languages',
        email: 'Email',
        linkedin: 'LinkedIn',
      },
      values: [
        { title: 'Measure before you argue', body: 'Most engineering disagreements end when someone brings data. I would rather spend a day on measurements than a month on opinions.' },
        { title: 'Design for the operator', body: 'A system is only as good as the person running it at 3 a.m. Clarity in the HMI and documentation is part of the engineering, not an afterthought.' },
        { title: 'Documentation is a deliverable', body: 'If it is not written down, it does not exist. Single-line diagrams, cause-and-effect matrices and runbooks are shipped with the system.' },
        { title: 'Learn in public', body: 'Writing about what I build forces precision. The blog is where half-formed ideas get tested.' },
      ],
    },
    experience: {
      title: 'Experience',
      eyebrow: 'Career',
      lead: 'A career built across electrical engineering, industrial automation and IT management — from field work to board-level decisions.',
      timelineTitle: 'Professional path',
      areasTitle: 'Areas of responsibility',
      note: 'Detailed CV with employer names and references is available on request.',
      present: 'Present',
      download: 'Request full CV',
      educationTitle: 'Education',
      coursesTitle: 'Training & tools',
      levelLabel: 'Level',
    },
    expertise: {
      title: 'Expertise',
      eyebrow: 'Practice',
      lead: 'Seven areas where I have hands-on depth: from power system studies to digital transformation programmes.',
      approachTitle: 'How I approach a technical problem',
      approach: [
        { title: 'Understand the real constraint', body: 'The stated problem is rarely the binding one. Listening to operators and maintainers usually reframes it.' },
        { title: 'Model before you commit', body: 'Load flow, short-circuit, thermal or capacity models — cheap to change, expensive to skip.' },
        { title: 'Build the smallest safe step', body: 'Pilot, measure, then scale. Especially in live industrial environments where downtime has a price.' },
        { title: 'Hand over completely', body: 'Documentation, training and a support path. A project is not done when it energises; it is done when the team owns it.' },
      ],
    },
    projects: {
      title: 'Selected projects',
      eyebrow: 'Work',
      lead: 'Systems I have designed, delivered or repaired. Details are generalised where client confidentiality applies.',
      role: 'Role',
      year: 'Year',
      scope: 'Scope',
      stack: 'Technology',
      outcome: 'Outcome',
      backToProjects: 'All projects',
    },
    beyond: {
      title: 'Beyond Engineering',
      eyebrow: 'Human',
      lead: 'The interests that shape how I think when I am not at a desk.',
      noteTitle: 'Why this is on a professional site',
      note:
        'Because judgement is not built only at work. Mountains teach risk assessment, music teaches structure and patience, code teaches humility, and business study teaches that the hardest part of any system is the people inside it.',
      readingTitle: 'Related notes',
    },
    blog: {
      title: 'Notes, Ideas & Perspectives',
      eyebrow: 'The Thinking Space',
      lead: 'Essays, working notes, book reflections and things I am still figuring out.',
      featured: 'Featured',
      latest: 'Latest posts',
      popular: 'Most read',
      categories: 'Categories',
      allPosts: 'All posts',
      filterBy: 'Filtered by',
      clear: 'Clear filter',
      emptyTitle: 'Nothing here yet',
      emptyBody: 'The first notes are being written. Subscribe and you will hear about them.',
      authorCard: 'Written by',
      newsletterTitle: 'Never miss a note',
      newsletterLead: 'One email when something worth reading is published. Unsubscribe any time.',
      tocTitle: 'Contents',
      minRead: 'min read',
      postsCount: 'posts',
      topics: 'Browse by topic',
    },
    newsletter: {
      title: 'Stay Connected',
      eyebrow: 'Newsletter',
      lead:
        'Occasional notes on engineering, technology, business, books and ideas I am exploring. No noise, just things worth sharing.',
      firstName: 'First name',
      emailLabel: 'Email address',
      langLabel: 'Preferred language',
      interestsLabel: 'What should I send you?',
      interestsHint: 'Pick the topics you care about. You can change this any time.',
      consent: 'I agree to receive occasional emails and accept the privacy notice.',
      submit: 'Subscribe',
      submitting: 'Subscribing…',
      privacy: 'Your address is stored only to send you these notes. It is never sold or shared, and every email has a one-click unsubscribe link.',
      confirmedTitle: 'You are subscribed',
      confirmedBody: 'Thanks for confirming. The next note will land in your inbox.',
      alreadyTitle: 'Almost there',
      alreadyBody: 'This address is already on the list. Nothing else to do — you are in.',
      pendingTitle: 'Check your inbox',
      pendingBody: 'I sent a confirmation link to your address. Click it and you are in. If it does not arrive in a few minutes, check spam.',
      unsubTitle: 'You are unsubscribed',
      unsubBody: 'Sorry to see you go. You will not receive further newsletter emails. Changed your mind? You can subscribe again any time.',
      invalidTitle: 'That link did not work',
      invalidBody: 'The confirmation link is invalid or has expired. Please subscribe again.',
      errorTitle: 'Something went wrong',
      errorBody: 'Please check the email address and try again.',
      archive: 'Past issues',
    },
    contact: {
      title: 'Contact',
      eyebrow: 'Get in touch',
      lead: 'Engineering collaboration, technology leadership, speaking, or just a good question — the inbox is open.',
      formTitle: 'Send a message',
      name: 'Your name',
      email: 'Your email',
      subject: 'Subject',
      message: 'Message',
      submit: 'Send message',
      successTitle: 'Message sent',
      successBody: 'Thank you — I read everything that arrives here and reply when I can.',
      errorBody: 'Please fill in your name, a valid email and a message.',
      directTitle: 'Direct',
      responseNote: 'I usually reply within a few working days.',
    },
    footer: {
      tagline: 'Engineering, technology and the things worth being curious about.',
      explore: 'Explore',
      elsewhere: 'Elsewhere',
      newsletter: 'Newsletter',
      copyright: 'All rights reserved.',
      builtWith: 'Built with Node.js, SQLite and a lot of reading.',
      closingEyebrow: 'Next',
      closingTitle: 'Let’s talk about the system you are building.',
      closingLead: 'Engineering and IT roles, instrumentation and automation work, data projects, or a question worth answering.',
      credits: 'Credits',
      creditsText:
        'Portrait: Mohammad Mardani Korani. Article cover artwork and social images are original graphics made for this site. Typefaces: Inter and Vazirmatn, both under the SIL Open Font License.',
      privacy: 'Privacy',
      terms: 'Terms',
      sitemap: 'Sitemap',
      langNote: 'This site is fully bilingual.',
    },
    seo: {
      breadcrumbHome: 'Home',
    },
    errors: {
      notFoundTitle: 'Page not found',
      notFoundBody: 'That link does not exist — it may have moved. Try the menu, or search the notes.',
      serverTitle: 'Something broke',
      serverBody: 'An unexpected error occurred. Please try again in a moment.',
    },
    forms: {
      rateLimited: 'Too many attempts. Please wait a few minutes and try again.',
      requiredFields: 'Please fill in the required fields.',
      invalidEmail: 'That email address does not look right.',
    },
  },

  fa: {
    langName: 'فارسی',
    langShort: 'فا',
    dir: 'rtl',
    otherLang: 'en',
    meta: {
      homeTitle: 'محمد مردانی کرانی — مهندس برق، مدیر فناوری اطلاعات و عضو هیئت مدیره',
      homeDesc:
        'وب‌سایت رسمی محمد مردانی کرانی (Mohammad Mardani Korani) — مهندس برق، مدیر فناوری اطلاعات و عضو هیئت مدیره؛ فعال در حوزه سیستم‌های قدرت، اتوماسیون صنعتی، PLC و SCADA و رهبری فناوری.',
      suffix: 'محمد مردانی کرانی',
    },
    nav: {
      home: 'خانه',
      about: 'درباره من',
      experience: 'تجربه',
      expertise: 'تخصص‌ها',
      projects: 'پروژه‌ها',
      beyond: 'فراتر از مهندسی',
      blog: 'یادداشت‌ها',
      contact: 'تماس',
      menu: 'منو',
      close: 'بستن',
      theme: 'تغییر پوسته',
      language: 'زبان',
      subscribe: 'عضویت',
    },
    common: {
      readMore: 'ادامه مطلب',
      readArticle: 'خواندن یادداشت',
      viewAll: 'مشاهده همه',
      viewProject: 'دیدن پروژه',
      back: 'بازگشت',
      min: 'دقیقه مطالعه',
      published: 'انتشار',
      updated: 'آخرین به‌روزرسانی',
      share: 'اشتراک‌گذاری',
      copyLink: 'کپی لینک',
      copied: 'لینک کپی شد',
      related: 'مطالب مرتبط',
      tags: 'برچسب‌ها',
      category: 'دسته‌بندی',
      all: 'همه',
      search: 'جست‌وجو',
      searchPlaceholder: 'جست‌وجو در یادداشت‌ها، ایده‌ها و پروژه‌ها…',
      noResults: 'چیزی پیدا نشد.',
      prev: 'قبلی',
      next: 'بعدی',
      page: 'صفحه',
      of: 'از',
      skipToContent: 'رفتن به محتوا',
      loading: 'در حال انجام…',
      required: 'الزامی',
      optional: 'اختیاری',
      home: 'خانه',
      by: 'نویسنده',
      toc: 'در این صفحه',
      draftNote: 'نمونه — اطلاعات تأییدشده خود را در content/ جایگزین کنید.',
      pendingYear: 'سال شروع تأیید شود',
      email: 'ایمیل',
      name: 'نام',
      send: 'ارسال',
      close2: 'بستن',
    },
    home: {
      eyebrow: 'مهندس برق · مدیر فناوری اطلاعات · عضو هیئت مدیره',
      title1: 'سیستم‌هایی می‌سازم',
      title2: 'که در دنیای واقعی دوام می‌آورند.',
      lead:
        'من محمد مردانی کرانی هستم؛ مهندس برق و فعال حوزه فناوری، در نقطه‌ای که سیستم‌های قدرت، اتوماسیون صنعتی و زیرساخت فناوری اطلاعات به هم می‌رسند. سیستم‌هایی طراحی و اجرا می‌کنم که بر آن‌ها تکیه می‌شود، و از آنچه یاد می‌گیرم می‌نویسم.',
      ctaPrimary: 'دیدن کارها',
      ctaSecondary: 'خواندن یادداشت‌ها',
      statsLabels: { years: 'سال تجربه در مهندسی و فناوری', projects: 'پروژه اجراشده', domains: 'حوزه تخصصی', writing: 'یادداشت منتشرشده' },
      pillarsTitle: 'سه چهره از یک حرفه',
      pillarsLead: 'برند شخصی، عنوان شغلی نیست؛ شیوهٔ اندیشیدن است وقتی کسی نگاه نمی‌کند.',
      pillar1: { title: 'مهندس', body: 'دقیق، تحلیلی و مسئله‌محور. پخش بار، هماهنگی حفاظت، منطق کنترل — نظمی که پیش از ساخت، عددها را درست می‌خواهد.' },
      pillar2: { title: 'رهبر فناوری', body: 'آینده‌نگر و سیستم‌اندیش. راهبرد فناوری اطلاعات، تحول دیجیتال و حاکمیتی که فناوری را واقعاً در خدمت سازمان قرار می‌دهد.' },
      pillar3: { title: 'ذهن کنجکاو', body: 'موسیقی، کوه، کد و کتاب. کنجکاوی سرگرمی نیست؛ مادهٔ خام قضاوت مهندسی خوب است.' },
      expertiseTitle: 'عرصهٔ کار من',
      expertiseLead: 'عمیق در قدرت و اتوماسیون، گسترده در فناوری اطلاعات و کسب‌وکار.',
      projectsTitle: 'پروژه‌های منتخب',
      projectsLead: 'چند سیستمی که طراحی، اجرا یا بازیابی کرده‌ام.',
      beyondTitle: 'فراتر از مهندسی',
      beyondLead: 'بخش‌هایی از من که در رزومه جا نمی‌شوند.',
      blogTitle: 'یادداشت‌ها، ایده‌ها و دیدگاه‌ها',
      blogLead: 'نوشتن از مهندسی، فناوری، کسب‌وکار و چیزهایی که در پی فهمیدنشان هستم.',
      newsletterTitle: 'در ارتباط بمانیم',
      newsletterLead:
        'گاهی درباره مهندسی، فناوری، کسب‌وکار، کتاب‌ها و ایده‌هایی که دنبال می‌کنم می‌نویسم. بدون شلوغی، فقط چیزهایی که ارزش خواندن دارند.',
    },
    about: {
      title: 'درباره محمد مردانی کرانی',
      eyebrow: 'درباره من',
      lead:
        'به آموزش مهندس برق، به عمل رهبر فناوری و به سرشت کنجکاو. در تلاقی مهندسی قدرت، اتوماسیون صنعتی و مدیریت فناوری اطلاعات کار می‌کنم.',
      storyTitle: 'چگونه به اینجا رسیدم',
      valuesTitle: 'چگونه کار می‌کنم',
      focusTitle: 'این روزها روی چه چیزی متمرکزم',
      factsTitle: 'در یک نگاه',
      factFullName: 'نام کامل',
      factAlsoKnown: 'با نام',
      factRoles: 'نقش‌ها',
      factEducation: 'تحصیلات',
      factBasedIn: 'محل فعالیت',
      factLanguages: 'زبان‌ها',
      factLabels: {
        name: 'نام کامل',
        alsoKnown: 'نام‌های دیگر',
        roles: 'نقش‌ها',
        focus: 'تمرکز',
        based: 'موقعیت',
        languages: 'زبان‌ها',
        email: 'ایمیل',
        linkedin: 'لینکدین',
      },
      values: [
        { title: 'پیش از بحث، اندازه بگیر', body: 'بیشتر اختلاف‌های مهندسی وقتی تمام می‌شوند که کسی داده بیاورد. یک روز اندازه‌گیری را به یک ماه نظر ترجیح می‌دهم.' },
        { title: 'برای بهره‌بردار طراحی کن', body: 'کیفیت یک سیستم به کسی بستگی دارد که ساعت سه بامداد آن را می‌گرداند. شفافیت HMI و مستندات بخشی از مهندسی است، نه حاشیهٔ آن.' },
        { title: 'مستندسازی یک خروجی است', body: 'اگر نوشته نشده باشد، وجود ندارد. دیاگرام تک‌خطی، ماتریس علت و اثر و دستورکارهای اجرا همراه سیستم تحویل می‌شوند.' },
        { title: 'در جمع یاد بگیر', body: 'نوشتن از آنچه می‌سازم، مرا به دقت وادار می‌کند. وبلاگ جایی است که ایده‌های نیمه‌کاره آزموده می‌شوند.' },
      ],
    },
    experience: {
      title: 'تجربه حرفه‌ای',
      eyebrow: 'مسیر کاری',
      lead: 'مسیری ساخته‌شده در مهندسی برق، اتوماسیون صنعتی و مدیریت فناوری اطلاعات — از کار میدانی تا تصمیم‌گیری در سطح هیئت مدیره.',
      timelineTitle: 'مسیر حرفه‌ای',
      areasTitle: 'حوزه‌های مسئولیت',
      note: 'رزومهٔ کامل با نام کارفرمایان و معرف‌ها در صورت درخواست ارائه می‌شود.',
      present: 'اکنون',
      download: 'درخواست رزومهٔ کامل',
      educationTitle: 'تحصیلات',
      coursesTitle: 'دوره‌ها و ابزارها',
      levelLabel: 'سطح',
    },
    expertise: {
      title: 'تخصص‌ها',
      eyebrow: 'حوزهٔ عمل',
      lead: 'هفت حوزه که در آن‌ها تجربهٔ عملی دارم: از مطالعات سیستم قدرت تا برنامه‌های تحول دیجیتال.',
      approachTitle: 'روش من در حل یک مسئله فنی',
      approach: [
        { title: 'محدودیت واقعی را بشناس', body: 'مسئلهٔ اعلام‌شده به‌ندرت همان قید تعیین‌کننده است. گوش دادن به بهره‌بردار و تعمیرکار معمولاً آن را بازتعریف می‌کند.' },
        { title: 'پیش از تعهد، مدل بساز', body: 'مدل پخش بار، اتصال کوتاه، حرارتی یا ظرفیت — تغییرش ارزان است، حذفش گران.' },
        { title: 'کوچک‌ترین گام ایمن را بساز', body: 'پایلوت، اندازه‌گیری، سپس توسعه. به‌ویژه در محیط‌های صنعتی فعال که توقف تولید هزینه دارد.' },
        { title: 'تحویل کامل', body: 'مستندات، آموزش و مسیر پشتیبانی. پروژه با برق‌دار شدن تمام نمی‌شود؛ با مالکیت تیم تمام می‌شود.' },
      ],
    },
    projects: {
      title: 'پروژه‌های منتخب',
      eyebrow: 'کارها',
      lead: 'سیستم‌هایی که طراحی، اجرا یا اصلاح کرده‌ام. جایی که محرمانگی مشتری اقتضا کند، جزئیات کلی‌تر بیان شده است.',
      role: 'نقش',
      year: 'سال',
      scope: 'دامنهٔ کار',
      stack: 'فناوری',
      outcome: 'نتیجه',
      backToProjects: 'همهٔ پروژه‌ها',
    },
    beyond: {
      title: 'فراتر از مهندسی',
      eyebrow: 'انسانی',
      lead: 'علایقی که شیوهٔ اندیشیدن من را وقتی پشت میز نیستم شکل می‌دهند.',
      noteTitle: 'چرا این بخش در یک سایت حرفه‌ای است',
      note:
        'چون قضاوت فقط در کار ساخته نمی‌شود. کوه ارزیابی ریسک را می‌آموزد، موسیقی ساختار و صبر، کد فروتنی، و مطالعهٔ مدیریت این را که سخت‌ترین بخش هر سیستم، آدم‌های درون آن است.',
      readingTitle: 'یادداشت‌های مرتبط',
    },
    blog: {
      title: 'یادداشت‌ها، ایده‌ها و دیدگاه‌ها',
      eyebrow: 'فضای اندیشیدن',
      lead: 'جستارها، یادداشت‌های کاری، برداشت از کتاب‌ها و چیزهایی که هنوز در حال فهمیدنشان هستم.',
      featured: 'ویژه',
      latest: 'تازه‌ترین نوشته‌ها',
      popular: 'پربازدیدترین',
      categories: 'دسته‌بندی‌ها',
      allPosts: 'همهٔ نوشته‌ها',
      filterBy: 'فیلتر بر اساس',
      clear: 'حذف فیلتر',
      emptyTitle: 'هنوز چیزی اینجا نیست',
      emptyBody: 'اولین یادداشت‌ها در حال نوشته شدن هستند. عضو خبرنامه شوید تا باخبر شوید.',
      authorCard: 'نوشتهٔ',
      newsletterTitle: 'هیچ یادداشتی را از دست ندهید',
      newsletterLead: 'هر بار که چیزی ارزش خواندن منتشر شود، یک ایمیل. لغو عضویت در هر زمان.',
      tocTitle: 'فهرست مطالب',
      minRead: 'دقیقه مطالعه',
      postsCount: 'یادداشت',
      topics: 'مرور بر اساس موضوع',
    },
    newsletter: {
      title: 'در ارتباط بمانیم',
      eyebrow: 'خبرنامه',
      lead:
        'گاهی درباره مهندسی، فناوری، کسب‌وکار، کتاب‌ها و ایده‌هایی که دنبال می‌کنم می‌نویسم. بی‌شلوغی، فقط چیزهایی که ارزش خواندن دارند.',
      firstName: 'نام',
      emailLabel: 'نشانی ایمیل',
      langLabel: 'زبان دلخواه',
      interestsLabel: 'چه چیزی برایتان بفرستم؟',
      interestsHint: 'موضوع‌های مورد علاقه‌تان را انتخاب کنید. هر زمان قابل تغییر است.',
      consent: 'موافقم گاهی ایمیل دریافت کنم و اطلاعیهٔ حریم خصوصی را می‌پذیرم.',
      submit: 'عضویت',
      submitting: 'در حال ثبت…',
      privacy: 'نشانی شما فقط برای ارسال همین یادداشت‌ها ذخیره می‌شود. هرگز فروخته یا به دیگران داده نمی‌شود و هر ایمیل یک لینک لغو عضویت دارد.',
      confirmedTitle: 'عضویت شما تأیید شد',
      confirmedBody: 'ممنون از تأیید. یادداشت بعدی به صندوق شما می‌رسد.',
      alreadyTitle: 'تقریباً تمام شد',
      alreadyBody: 'این نشانی از قبل در فهرست است. کار دیگری لازم نیست.',
      pendingTitle: 'صندوق ایمیل خود را ببینید',
      pendingBody: 'لینک تأیید را به نشانی شما فرستادم. روی آن بزنید تا عضویت کامل شود. اگر تا چند دقیقه نرسید، پوشهٔ هرزنامه را ببینید.',
      unsubTitle: 'عضویت شما لغو شد',
      unsubBody: 'متأسفم که می‌روید. دیگر ایمیلی از خبرنامه دریافت نمی‌کنید. نظرتان عوض شد؟ هر زمان می‌توانید دوباره عضو شوید.',
      invalidTitle: 'این لینک کار نکرد',
      invalidBody: 'لینک تأیید نامعتبر یا منقضی شده است. لطفاً دوباره عضو شوید.',
      errorTitle: 'خطایی رخ داد',
      errorBody: 'لطفاً نشانی ایمیل را بررسی کنید و دوباره تلاش کنید.',
      archive: 'شماره‌های پیشین',
    },
    contact: {
      title: 'تماس',
      eyebrow: 'در تماس باشید',
      lead: 'همکاری مهندسی، رهبری فناوری، سخنرانی یا فقط یک پرسش خوب — صندوق ایمیل باز است.',
      formTitle: 'ارسال پیام',
      name: 'نام شما',
      email: 'ایمیل شما',
      subject: 'موضوع',
      message: 'پیام',
      submit: 'ارسال پیام',
      successTitle: 'پیام ارسال شد',
      successBody: 'سپاسگزارم — همهٔ پیام‌ها را می‌خوانم و در حد امکان پاسخ می‌دهم.',
      errorBody: 'لطفاً نام، ایمیل معتبر و متن پیام را وارد کنید.',
      directTitle: 'مستقیم',
      responseNote: 'معمولاً ظرف چند روز کاری پاسخ می‌دهم.',
    },
    footer: {
      tagline: 'مهندسی، فناوری و چیزهایی که ارزش کنجکاوی دارند.',
      explore: 'گشتن',
      elsewhere: 'جای دیگر',
      newsletter: 'خبرنامه',
      copyright: 'همهٔ حقوق محفوظ است.',
      builtWith: 'ساخته‌شده با Node.js، SQLite و کمی مطالعه.',
      closingEyebrow: 'قدم بعدی',
      closingTitle: 'بیایید دربارهٔ سیستمی که می‌سازید حرف بزنیم.',
      closingLead: 'فرصت‌های شغلی مهندسی و IT، کار ابزار دقیق و اتوماسیون، پروژه‌های داده، یا سؤالی که ارزش جواب دادن داشته باشد.',
      credits: 'اعتبارها',
      creditsText:
        'تصویر: محمد مردانی کرانی. کاورهای مقالات و تصاویر شبکه‌های اجتماعی، گرافیک اختصاصی همین سایت هستند. قلم‌ها: Inter و Vazirmatn، هر دو با مجوز SIL Open Font License.',
      privacy: 'حریم خصوصی',
      terms: 'شرایط',
      sitemap: 'نقشه سایت',
      langNote: 'این سایت کاملاً دوزبانه است.',
    },
    seo: {
      breadcrumbHome: 'خانه',
    },
    errors: {
      notFoundTitle: 'صفحه پیدا نشد',
      notFoundBody: 'این نشانی وجود ندارد — شاید جابه‌جا شده باشد. از منو استفاده کنید یا در یادداشت‌ها جست‌وجو کنید.',
      serverTitle: 'خطایی رخ داد',
      serverBody: 'خطای غیرمنتظره‌ای رخ داد. لطفاً لحظه‌ای بعد دوباره تلاش کنید.',
    },
    forms: {
      rateLimited: 'تلاش‌های بیش از حد. چند دقیقه صبر کنید و دوباره تلاش کنید.',
      requiredFields: 'لطفاً فیلدهای الزامی را پر کنید.',
      invalidEmail: 'نشانی ایمیل درست به نظر نمی‌رسد.',
    },
  },
};


/* --------------------------------------------------------------------------
 * Supplemental strings.
 * A small, explicit extension block instead of touching the large literals
 * above: new surfaces (site-wide search) land here, and `applyExtras()` keeps
 * every language in step. Run `node tools/i18n-check.js` to prove parity.
 * -------------------------------------------------------------------------- */
const EXTRAS = {
  en: {
    nav: { search: 'Search' },
    search: {
      eyebrow: 'Search',
      title: 'Search the site',
      lead: 'Pages, projects, expertise and every published article — one index.',
      placeholder: 'PLC, SCADA, instrumentation, mountaineering…',
      submit: 'Search',
      resultsFor: 'for',
      results: 'results',
      pages: 'Pages and projects',
      posts: 'Articles',
      empty: 'Nothing matched that search.',
      emptyHint: 'Try a shorter word, a different spelling, or an English/Persian variant of the term.',
      prompt: 'Type a word to search across pages, projects and articles.',
      suggestions: 'Or start from a section',
    },
  },
  fa: {
    nav: { search: 'جست‌وجو' },
    search: {
      eyebrow: 'جست‌وجو',
      title: 'جست‌وجو در سایت',
      lead: 'صفحه‌ها، پروژه‌ها، تخصص‌ها و همهٔ نوشته‌های منتشرشده — یک نمایه.',
      placeholder: 'اسکادا، PLC، ابزار دقیق، کوهنوردی…',
      submit: 'جست‌وجو',
      resultsFor: 'برای',
      results: 'نتیجه',
      pages: 'صفحه‌ها و پروژه‌ها',
      posts: 'نوشته‌ها',
      empty: 'چیزی با این جست‌وجو پیدا نشد.',
      emptyHint: 'واژهٔ کوتاه‌تری امتحان کنید، املای دیگری بنویسید، یا معادل فارسی/انگلیسی اصطلاح را بیازمایید.',
      prompt: 'یک واژه بنویسید تا در صفحه‌ها، پروژه‌ها و مقاله‌ها جست‌وجو شود.',
      suggestions: 'یا از یک بخش شروع کنید',
    },
  },
};

function deepAssign(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      target[k] = target[k] && typeof target[k] === 'object' ? target[k] : {};
      deepAssign(target[k], v);
    } else {
      target[k] = v;
    }
  }
}
for (const lang of Object.keys(EXTRAS)) {
  DICT[lang] = DICT[lang] || {};
  deepAssign(DICT[lang], EXTRAS[lang]);
}

function get(lang, keyPath) {
  const dict = DICT[lang] || DICT.en;
  let cur = dict;
  for (const part of keyPath.split('.')) {
    if (cur == null || typeof cur !== 'object') return keyPath;
    cur = cur[part];
  }
  return cur === undefined ? keyPath : cur;
}

/** t('fa', 'nav.about') -> 'درباره من' */
function t(lang, keyPath) {
  const v = get(lang, keyPath);
  if (v !== keyPath) return v;
  const fb = get('en', keyPath);
  return fb === keyPath ? keyPath : fb;
}

const isLang = (l) => config_langs.includes(l);
const config_langs = ['en', 'fa'];

/** Site-relative URL for a named route. url('fa','blog') -> '/fa/blog/' */
function url(lang, route, slug = null) {
  const base = `/${lang}`;
  if (route === 'home' || !route) return `${base}/`;
  if (route === 'post') return `${base}/blog/${encodeURIComponent(slug)}/`;
  if (route === 'expertiseItem') return `${base}/expertise/${slug}/`;
  if (route === 'project') return `${base}/projects/${slug}/`;
  if (route === 'newsletterConfirm') return `${base}/newsletter/confirm/?token=${slug}`;
  if (route === 'newsletterUnsub') return `${base}/newsletter/unsubscribe/?token=${slug}`;
  const seg = ROUTES[route] || route;
  return `${base}/${seg}/`;
}

function absUrl(lang, route, slug = null) {
  const c = require('./config');
  return c.siteUrl + url(lang, route, slug);
}

/** Swap the language prefix while preserving the rest of the path and query. */
function switchLangPath(pathAndQuery, targetLang) {
  const [pathOnly, query = ''] = pathAndQuery.split('?');
  const stripped = pathOnly.replace(/^\/(en|fa)(?=\/|$)/, '') || '/';
  const path = '/' + targetLang + (stripped === '/' ? '/' : stripped);
  return query ? `${path}?${query}` : path;
}

function matchLang(pathname) {
  const m = /^\/(en|fa)(\/.*)?$/.exec(pathname);
  if (!m) return null;
  return { lang: m[1], rest: (m[2] || '/').replace(/\/+$/, '') || '/' };
}

/* Persian digits for the FA interface: dates already come out of Intl in the
   Persian calendar, but plain numbers (reading time, view counts, index labels)
   still need converting so no Latin numeral appears inside Persian copy. */
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
function faDigits(value) {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}
function num(value, lang) {
  return lang === 'fa' ? faDigits(value) : String(value);
}

module.exports = { DICT, ROUTES, t, get, url, absUrl, isLang, switchLangPath, matchLang, num, faDigits, langs: config_langs };
