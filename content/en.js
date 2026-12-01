'use strict';
/**
 * ENGLISH CONTENT
 * ---------------------------------------------------------------------------
 * All page copy that is editorial (not interface) lives here. Edit this file to
 * change the site without touching templates or code.
 *
 * Every fact below comes from Mohammad's own résumé and profile notes. Nothing
 * is estimated. Where a detail is still missing, the entry carries
 * `pending: true` and the interface shows it as such — there are no pending
 * entries at the moment: the Setak Pardaz Asia start date was confirmed by
 * Mohammad (Khordad 1405 ≈ June 2026) and the board seat is now part of that
 * same entry.
 */

module.exports = {
  profile: {
    name: 'Mohammad Mardani Korani',
    firstName: 'Mohammad',
    initials: 'MM',
    roles: ['Electrical Engineer', 'IT Manager', 'Board Member'],
    eyebrow: 'Electrical Engineer · IT Manager · Board Member',
    location: 'Tehran, Iran',
    email: 'info@mmardani.ir',
    linkedin: 'https://www.linkedin.com/in/mohammadmardani/',
    photo: '/images/portrait-1100.jpg',
    photoSmall: '/images/portrait-640.jpg',
    photoAlt:
      'Mohammad Mardani Korani, electrical engineer and IT manager, photographed outdoors in a striped knit shirt and glasses',
    shortBio:
      'Electrical engineer by training, instrumentation and control engineer by practice, IT manager by current trade.',
    languages: [
      { name: 'Persian', level: 'Native' },
      { name: 'English', level: 'Limited working proficiency' },
      { name: 'German', level: 'Elementary' },
    ],
  },

  // Every figure here is counted, not estimated: 2020 is the first dated role on
  // the CV, four organisations are named on the experience page, and the notes
  // counter comes from the blog itself.
  stats: [
    { key: 'start', value: '2020', label: 'First dated role' },
    { key: 'orgs', value: '4', label: 'Organisations' },
    { key: 'domains', value: '7', label: 'Areas of practice' },
    { key: 'writing', value: 'auto', label: 'Published notes' },
  ],

  about: {
    story: [
      'I studied electrical, electronics and communications engineering at Jahrom University and finished in 2023. The part of the degree that stayed with me was measurement: sensors, signals, and the gap between what a drawing promises and what an instrument actually reports.',
      'That gap became my first real job. At Damavand Petrochemical I worked as an instrumentation and control engineer — configuring and programming PLCs, installing and calibrating instruments, and commissioning loops until the reading on the screen matched the process. I produced the paperwork that keeps that work verifiable: P&IDs, instrument datasheets and cause-and-effect diagrams.',
      'Since then my work has moved upstream into IT. I now manage the technology function at Setak Pardaz Asia — network, servers, virtualisation, backup and the daily discipline of keeping services running — while taking part in data analysis projects. I am studying business intelligence alongside that work, because the further I go, the more the interesting problems turn out to be about data and decisions rather than equipment.',
    ],
    focus: [
      'Instrumentation and control in operating plants: PLC configuration, calibration, commissioning',
      'IT operations: network, servers, virtualisation, backup and service continuity',
      'Turning plant and business data into reporting that answers a specific question',
      'Documentation an engineer can follow two years later without calling anyone',
    ],
    /* NOTE: this array is not rendered — the About page builds its facts panel
       from `profile` (see aboutFacts() in views/pages.js) so it can never drift
       from the identity used in schema.org. Kept as a reference summary. */
    facts: [
      { label: 'Full name', value: 'Mohammad Mardani Korani' },
      { label: 'Also known as', value: 'Mohammad Mardani · محمد مردانی کرانی' },
      { label: 'Roles', value: 'Electrical Engineer · IT Manager · Board Member' },
      { label: 'Education', value: 'BSc Electrical, Electronics & Communications Engineering' },
      { label: 'Based in', value: 'Tehran, Iran' },
      { label: 'Languages', value: 'Persian (native) · English · German' },
    ],
  },

  experience: {
    entries: [
      {
        /* Start date confirmed by Mohammad: Khordad 1405 (≈ June 2026). */
        period: 'June 2026 — Present',
        role: 'IT Manager & Board Member',
        org: 'Setak Pardaz Asia',
        summary:
          'Responsible for the company’s IT function: the infrastructure that runs daily work, and the projects that keep it reliable — alongside a seat on the board of the same company.',
        points: [
          'Manage IT support and the organisation’s infrastructure and IT services',
          'Run and maintain the network, servers, virtualisation and enterprise services, including troubleshooting and service availability',
          'Plan and follow up infrastructure, security and backup projects, and improve IT processes',
          'Take part in the organisation’s data analysis projects — ongoing work alongside the IT role',
          'Board member of Setak Pardaz Asia: the same organisation, in addition to the IT manager role',
        ],
      },
      {
        period: 'July 2024 — September 2025',
        role: 'Instrumentation & Control Engineer',
        org: 'Damavand Petrochemical',
        summary:
          'Instrumentation and control engineering on a live process plant, from PLC code to the documents that prove the loop works.',
        points: [
          'Configured and programmed PLCs for process control',
          'Installed, calibrated and commissioned instrumentation',
          'Produced technical documents: P&IDs, instrument datasheets and cause-and-effect diagrams',
        ],
      },
      {
        period: 'January 2023 — May 2023',
        role: 'Research & Development Engineer',
        org: 'Kanda Idea Co.',
        summary:
          'Research and development work on monitoring and data systems for industrial clients.',
        points: [
          'Contributed to R&D projects on smart monitoring systems, GIS solutions and industrial data analysis',
          'Worked with multidisciplinary teams on technology development for oil and gas, agriculture and smart infrastructure',
        ],
      },
      {
        period: 'October 2021 — May 2023',
        role: 'Technical Assistant',
        org: 'Jahrom University',
        summary:
          'Teaching support for core electrical engineering courses, alongside my own degree.',
        points: [
          'Assisted with electrical machines, logic circuits, electrical circuits and optimisation courses',
          'Supported lectures, assessment and student questions',
        ],
      },
      {
        period: 'April 2020 — March 2023',
        role: 'Scientific Association Secretary',
        org: 'Jahrom University',
        summary:
          'Organised the technical programme that turned classroom material into something students could see working.',
        points: [
          'Planned and ran webinars, seminars and industrial visits',
          'Organised PLC training courses for students',
        ],
      },
      {
        period: 'July 2022 — September 2022',
        role: 'Summer Intern',
        org: 'Paya Tarashe / Sepanta Madar Paya Tarasheh',
        summary:
          'First contact with SCADA and telemetry, on automation projects for pump stations, farms and greenhouses.',
        points: [
          'Worked on smart automation projects for boiler rooms, farms and greenhouses',
          'Contributed to SCADA and telemetry systems for energy management at pumping and water treatment stations',
          'Worked with PLC/HMI, IoT sensor networks, LoRa and GSM communications',
        ],
      },
    ],
    areas: [
      {
        title: 'Instrumentation & control',
        body: 'Instrument installation, calibration and loop commissioning; P&IDs, datasheets and cause-and-effect documentation.',
      },
      {
        title: 'PLC, SCADA & telemetry',
        body: 'PLC configuration and programming, HMI and SCADA screens, telemetry over LoRa and GSM for remote stations.',
      },
      {
        title: 'IT infrastructure & operations',
        body: 'Network, servers and virtualisation, backup and recovery, security follow-up and day-to-day service continuity.',
      },
      {
        title: 'Data & business intelligence',
        body: 'Current focus: data analysis projects at work and formal study of business intelligence, applied to plant and business reporting.',
      },
    ],
  },

  education: {
    entries: [
      {
        degree: 'BSc',
        field: 'Electrical, Electronics and Communications Engineering',
        institution: 'Jahrom University',
        period: 'September 2019 — September 2023',
      },
    ],
    courses: [
      'Introduction to Programming Using Python',
      'DIgSILENT PowerFactory',
      'ETAP',
      'Business Intelligence (BI) Essentials — Coursera, in progress',
    ],
  },

  expertise: [
    {
      slug: 'electrical-engineering',
      title: 'Electrical Engineering',
      summary:
        'An electrical engineering degree applied where it meets real equipment: drawings, measurements and the documents that connect them.',
      intro:
        'My degree is in electrical, electronics and communications engineering. What I actually do with it is narrower and more practical than the title suggests: I read and produce the documents a plant runs on, and I work on the equipment side where measurement and control meet.',
      body: [
        'The work I have done covers instrument and control documentation, P&IDs, datasheets and cause-and-effect matrices — the paperwork that makes a plant maintainable by someone who was not there when it was built.',
        'I keep my grounding in the wider discipline through the tools I trained on, ETAP and DIgSILENT, and through the electrical and machines courses I taught support for at university. I am clear about the difference between having studied a subject and having delivered it repeatedly, and I say which one applies.',
      ],
      deliverables: [
        'Electrical and instrumentation drawings review',
        'P&ID, datasheet and cause-and-effect documentation',
        'Commissioning and verification support',
        'As-built documentation packages',
        'Technical review of third-party design documents',
        'Teaching and knowledge transfer',
      ],
    },
    {
      slug: 'power-systems-engineering',
      title: 'Power Systems Engineering',
      summary:
        'Load flow, short circuit and protection work with ETAP and DIgSILENT: trained on the tools, honest about the level.',
      intro:
        'Power system studies are an area I trained in and keep working at, not a service I claim years of independent delivery in. I would rather say that plainly than pad a page.',
      body: [
        'My study work is built on ETAP and DIgSILENT PowerFactory: building a model, checking that the model matches the plant, and running load flow and short-circuit cases. The value of a study is in its assumptions, so I document them instead of hiding them in a spreadsheet.',
        'On live systems my contribution is usually the interface to the plant: supplying accurate nameplate and protection data, checking that the model reflects what is installed, and translating study outputs into settings an electrician can apply.',
      ],
      deliverables: [
        'Network modelling in ETAP and DIgSILENT',
        'Load flow and short-circuit studies',
        'Motor starting and voltage dip checks',
        'Protection data collection and review',
        'Study documentation with stated assumptions',
        'Model-to-plant verification',
      ],
      note: 'Level: trained and building supervised experience.',
    },
    {
      slug: 'industrial-automation',
      title: 'Industrial Automation',
      summary:
        'Control systems for real processes: boiler rooms, pumping stations, farms and greenhouses, built to be maintained by the people who operate them.',
      intro:
        'Automation projects fail socially before they fail technically. A control system that works but that nobody trusts gets bypassed within a month, so I design for the operator and the technician first.',
      body: [
        'My automation work has ranged from smart automation for boiler rooms, farms and greenhouses to SCADA and telemetry for pumping and water treatment stations, plus PLC work on a live petrochemical plant.',
        'In practice that means reading the process, defining the I/O, writing the logic, and then being on site to test it loop by loop. The parts that decide whether the system survives are the interlock documentation and the handover session, not the cleverness of the code.',
      ],
      deliverables: [
        'Control philosophy and I/O definition',
        'PLC programming and configuration',
        'HMI and SCADA screens',
        'Loop testing and commissioning',
        'Interlock and cause-and-effect documentation',
        'Operator handover and training',
      ],
    },
    {
      slug: 'plc-scada',
      title: 'PLC & SCADA',
      summary:
        'PLC programming, HMI design and telemetry — including remote stations reached over LoRa and GSM.',
      intro:
        'The PLC is the part nobody notices until it stops. Configuration discipline and tested code matter more than clever code.',
      body: [
        'I have configured and programmed PLCs on a petrochemical site and built HMI and SCADA screens for automation projects, including telemetry links to remote pumping and water treatment stations using LoRa and GSM.',
        'Remote sites teach a different lesson from plant systems: the network is the weak point, so buffering, reconnect behaviour and what happens when a link drops for an hour matter as much as the control logic itself.',
      ],
      deliverables: [
        'PLC configuration and programming (STEP 7 environment)',
        'HMI and SCADA screen development',
        'Telemetry over LoRa and GSM',
        'Alarm and event configuration',
        'Remote-station communication handling',
        'Versioned, documented control code',
      ],
    },
    {
      slug: 'instrumentation-control',
      title: 'Instrumentation & Control',
      summary:
        'The core of my hands-on work: instrument selection, installation, calibration and loop commissioning on an operating plant.',
      intro:
        'Every control decision is only as good as the measurement behind it. This is the work I have done most, and the part of engineering I trust most in my own hands.',
      body: [
        'At Damavand Petrochemical I installed, calibrated and commissioned field instrumentation, and produced the documents that make the installation verifiable: P&IDs, instrument datasheets and cause-and-effect diagrams.',
        'Calibration is not paperwork. A loop that reads four percent low quietly changes every decision the control system makes above it, and the only defence is a schedule that is actually followed and a record someone can audit.',
      ],
      deliverables: [
        'Instrument installation and calibration',
        'Loop checking and commissioning',
        'P&ID review and mark-up',
        'Instrument datasheets',
        'Cause-and-effect matrices',
        'Calibration records and handover packs',
      ],
    },
    {
      slug: 'it-management',
      title: 'IT Management',
      summary:
        'Running the IT function of an organisation: infrastructure that stays up, backups that restore, and services people can depend on.',
      intro:
        'IT management is mostly trade-offs: reliability against cost, standardisation against local convenience, control against responsiveness. The job is to make those trade-offs explicit and then live with them.',
      body: [
        'I currently manage the IT function at Setak Pardaz Asia: network, servers, virtualisation and enterprise services, plus the troubleshooting that keeps them available. Infrastructure, security and backup projects are planned and followed through rather than left as intentions.',
        'The measurable wins in this work are unglamorous — a restore that has been tested, a change that was documented, a recurring fault that stopped recurring. I also take part in data analysis projects, which is where IT stops being a cost centre and starts producing answers.',
      ],
      deliverables: [
        'IT infrastructure and network operations',
        'Server, virtualisation and service management',
        'Backup, recovery and continuity practice',
        'Security hygiene and follow-through',
        'IT project planning and delivery',
        'Vendor and support coordination',
      ],
    },
    {
      slug: 'technology-digital-transformation',
      title: 'Technology & Digital Transformation',
      summary:
        'Where I am heading: turning plant and business data into reporting that answers a specific question.',
      intro:
        'I am early in this area rather than expert in it, and the site says so. What I bring is the plant side — knowing where the data is born and why it is often wrong — combined with formal study of business intelligence.',
      body: [
        'I am studying Business Intelligence Essentials through Coursera while taking part in data analysis projects at work. The pattern I keep meeting: plenty of data, no shared definition of it, so every department reports a slightly different number.',
        'The useful first step is almost always vocabulary — agreeing what a metric means and who owns it — before any dashboard exists. I have seen enough reporting built on undefined numbers to be careful about building more of it.',
      ],
      deliverables: [
        'Metric definitions and data ownership',
        'Reporting requirements from operational need',
        'Data quality checks against the plant',
        'Pilot scoping with a stated success measure',
        'BI fundamentals (formal study, in progress)',
        'Bridging between operations and IT',
      ],
      note: 'Level: early practitioner, studying formally.',
    },
  ],

  projects: [
    {
      slug: 'instrumentation-and-control-damavand',
      title: 'Instrumentation and control scope',
      role: 'Instrumentation & control engineer',
      year: '2024 — 2025',
      scope: 'PLC configuration, instrument calibration, commissioning, documentation',
      stack: 'PLC · field instrumentation · P&ID · datasheets · cause & effect',
      outcome:
        'Instrumentation installed, calibrated and commissioned, with the documentation package that lets maintenance own it afterwards.',
      summary:
        'A petrochemical plant needs measurements it can trust. This was the work of making them trustworthy, loop by loop.',
      body: [
        'The scope combined PLC configuration and programming with field work: installing instruments, calibrating them against the process, and commissioning each loop until the signal in the control system matched reality.',
        'Half the value was in the documents. P&IDs were marked up to match what was actually installed, instrument datasheets were completed with real ranges and materials, and cause-and-effect diagrams were written so that a technician could trace what should happen when a signal fails.',
        'The handover was the test: if maintenance can calibrate and replace an instrument without calling engineering, the job is done.',
      ],
      tags: ['Instrumentation', 'Commissioning', 'Documentation'],
    },
    {
      slug: 'scada-and-telemetry-for-remote-stations',
      title: 'SCADA and telemetry for remote stations',
      role: 'Automation intern',
      year: '2022',
      scope: 'SCADA screens, telemetry links, energy management for pumping and water treatment stations',
      stack: 'PLC/HMI · LoRa · GSM · sensor networks',
      outcome:
        'Remote pumping and treatment stations reporting into a central view, with communication behaviour designed for links that drop.',
      summary:
        'Remote stations, unreliable links, and the difference between a screen that looks live and a system that stays honest when the network fails.',
      body: [
        'The projects covered smart automation for boiler rooms, farms and greenhouses, and SCADA and telemetry systems for energy management at pumping and water treatment stations.',
        'Working with LoRa and GSM links made the communication layer the interesting problem: what to buffer locally, how a station should behave after an outage, and how to show an operator that a value is stale rather than wrong.',
        'I worked across PLC/HMI development, sensor networks and the field wiring side, which is where you learn how much of automation is actually about connectors, shielding and grounding.',
      ],
      tags: ['SCADA', 'Telemetry', 'Automation'],
    },
    {
      slug: 'research-and-development-kanda-idea',
      title: 'Smart monitoring and GIS research',
      role: 'R&D engineer',
      year: '2023',
      scope: 'Monitoring systems, GIS solutions, industrial data analysis',
      stack: 'Sensor data · GIS · data analysis',
      outcome:
        'Research input into monitoring and GIS solutions for oil and gas, agriculture and smart infrastructure use cases.',
      summary:
        'R&D work at the point where sensor data, location and a client’s real question meet.',
      body: [
        'Kanda Idea worked on smart monitoring systems, GIS solutions and industrial data analysis. My role was research and development across those threads, with multidisciplinary teams working on oil and gas, agriculture and smart infrastructure.',
        'The lesson that carried into later work: a monitoring system is only as useful as the decision it feeds. Data that nobody acts on is a cost, not an asset.',
      ],
      tags: ['R&D', 'Monitoring', 'GIS'],
    },
    {
      slug: 'it-infrastructure-at-setak-pardaz-asia',
      title: 'IT infrastructure and service continuity',
      role: 'IT Manager',
      year: 'Present',
      scope: 'Network, servers, virtualisation, backup, security follow-up',
      stack: 'Virtualisation · enterprise services · backup & recovery',
      outcome:
        'A documented, monitored IT estate with planned infrastructure, security and backup work rather than reactive firefighting.',
      summary:
        'Owning the technology a company runs on, where the work is mostly invisible when it is done well.',
      body: [
        'The role covers the whole IT function: network, servers, virtualisation and enterprise services, with troubleshooting and availability as the daily measure of success.',
        'Infrastructure, security and backup projects are planned and tracked, and processes are tightened where they cause repeated faults. A backup that has never been restored is a hope, not a control, so verification is part of the routine.',
        'Alongside this I contribute to data analysis projects inside the organisation — the bridge between the systems I run and the questions the business is actually asking.',
      ],
      tags: ['IT management', 'Infrastructure', 'Operations'],
    },
  ],

  beyond: [
    {
      slug: 'music',
      title: 'Music',
      kicker: 'Listening closely',
      icon: 'music',
      body:
        'Persian classical, jazz, rock and electronic music — mostly as study rather than background. Structure, restraint and tension are the same questions in a mix as in a control system.',
      notes: 'Occasional notes on albums and what they taught me.',
    },
    {
      slug: 'mountaineering',
      title: 'Mountaineering',
      kicker: 'Risk, earned',
      icon: 'mountain',
      body:
        'Mountains are the most honest feedback loop I know. Weather, fitness and judgement decide the day, and the summit is optional. Much of what I believe about risk assessment was learned above the treeline.',
      notes: 'Trip notes, gear reflections and lessons that transferred to work.',
    },
    {
      slug: 'programming',
      title: 'Programming',
      kicker: 'Building small things',
      icon: 'code',
      body:
        'Python, mostly for my own problems: cleaning data, automating repetitive work, and small tools that answer a question. It keeps my hands on the technology I ask other people to manage.',
      notes: 'What I am building and what broke along the way.',
    },
    {
      slug: 'mba-business',
      title: 'MBA & Business Learning',
      kicker: 'How organisations actually work',
      icon: 'chart',
      body:
        'Currently studying Business Intelligence Essentials through Coursera, and reading toward an MBA through online material — strategy, finance and the organisational side of decision-making.',
      notes: 'Reading notes and frameworks I keep coming back to.',
    },
  ],

  newsletter: {
    title: 'Stay Connected',
    lead:
      'Occasional notes on engineering, technology, data, books and the things I am learning. No noise, just what turned out to be worth sharing.',
    interests: [
      { key: 'engineering', label: 'Engineering & technology' },
      { key: 'programming', label: 'Programming & software' },
      { key: 'business', label: 'Business & MBA' },
      { key: 'books', label: 'Books & culture' },
      { key: 'mountains', label: 'Mountains & the outdoors' },
    ],
  },

  contact: {
    lead:
      'Engineering and IT roles, instrumentation and automation work, data projects, or just a good question — the inbox is open.',
    subjects: ['Collaboration', 'Consulting / advisory', 'Speaking', 'Just saying hello'],
  },
};
