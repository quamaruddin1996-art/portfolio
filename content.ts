/* ------------------------------------------------------------------
   MQ-1 DATA ENGINE: ALL WEBSITE TEXT LIVES IN THIS ONE FILE
   Sirf quotes ke andar ka text badlein. Comma aur bracket mat hatayein.
   Apostrophe (') wale text ke liye "double quotes" hi rakhein.
------------------------------------------------------------------- */

export const content = {
  site: {
    url: "https://quamaruddin1996-art.github.io/portfolio/",
    title: "Mohammed Quamaruddin | Data Analyst, Hyderabad | Power BI, SQL, DAX, Excel",
    description:
      "Data analyst in Hyderabad, India. Power BI dashboards, SQL and Excel reporting for healthcare and business teams, from REST APIs and Power Query to a secure, auto-refreshing report.",
  },

  person: {
    name: "Mohammed Quamaruddin",
    role: "Data Analyst",
    place: "Hyderabad, Telangana, India",
    status: "Open to opportunities",
    email: "quamaruddin1996@gmail.com",
    linkedin: "https://www.linkedin.com/in/mohammedquamaruddin",
    linkedinPosts: "https://www.linkedin.com/in/mohammedquamaruddin/recent-activity/all/",
    resume: "resume.pdf", // file: public/resume.pdf
  },

  hero: {
    headline: "I turn raw data into decisions.",
    text: "Mohammed Quamaruddin, Data Analyst in Hyderabad. Scroll to take the MQ-1 apart and follow one row of data from source to dashboard.",
    projects: "See my projects",
    resume: "Résumé",
    linkedin: "LinkedIn",
    xrayOn: "X-ray the machine",
    xrayOff: "Close X-ray",
    xrayHint: "Move over the machine to see inside. On a phone, slide a finger across it.",
  },

  brief: {
    title: "In 30 seconds",
    intro:
      "Power BI dashboards, SQL and Excel reporting for healthcare and business teams. I build the whole pipeline, from APIs and Power Query to the data model, DAX and a secure, auto-refreshing report.",
    rows: [
      ["Role", "Data Analyst"],
      ["Experience", "2+ years building reports. Now IT Executive and Data Analyst at Ferty9 Fertility Center"],
      ["Tools", "Power BI, DAX, Power Query, SQL, MySQL, Advanced Excel, Python"],
      ["Location", "Hyderabad, Telangana, India"],
      ["Availability", "Open to opportunities"],
    ],
  },

  impact: {
    title: "My record in numbers",
    items: [
      { number: "5", text: "Power BI dashboards at a fertility hospital group" },
      { number: "2+", text: "years building reports" },
      { number: "10+", text: "tables in one Power BI model" },
      { number: "10", text: "certificates" },
    ],
  },

  layers: {
    title: "Six layers. One row of data.",
    intro: "This is how I build a report, start to finish. Open the machine, turn it, and choose a part.",
    openLabel: "Open the machine",
    dragHint: "Drag the machine to turn it.",
    closeUp: "See it up close",
    rowNote: "Sample row",
    items: [
      {
        name: "Input ports",
        marks: ["Network replies", "Database tables", "Workbooks"],
        part: "The sockets on the back of the machine. Each one reads a different source, so the first job is to bring them together.",
        tools: "REST APIs, MySQL, Excel",
        text: "Data arrives from three kinds of source. It is raw, and it rarely agrees with itself.",
        change: "Raw, with a wrong date format and a duplicate",
        row: ["C-03", "7/1/26", "Rs 4,500", "dup"],
      },
      {
        name: "Cleaning chamber",
        marks: ["Errors stop here", "Every row is checked"],
        part: "A fine sieve and a fan. Bad values are caught at the rim and only usable rows pass to the next layer.",
        tools: "Power Query",
        text: "Errors and duplicates are removed, and every column gets the right type.",
        change: "One clean row, correct types",
        row: ["C-03", "2026-07-01", "4500", "ok"],
      },
      {
        name: "Memory core",
        marks: ["Fact table", "Dimension", "Sub-dimension"],
        part: "The circuit that joins tables. The large chip holds the events, and the small chips describe them by date, centre, doctor and service.",
        tools: "Snowflake data model",
        text: "Tables connect through clear relationships, so one filter reaches everything.",
        change: "Linked to centre, date and doctor tables",
        row: ["Centre C", "Jul 2026", "4500", "3 links"],
      },
      {
        name: "Processor",
        marks: ["KPI measures", "Cooling fins"],
        part: "The chip that calculates. Every report asks it the same question and gets the same answer.",
        tools: "DAX",
        text: "Measures turn linked rows into KPIs with one agreed definition.",
        change: "Counted inside a KPI",
        row: ["Centre C", "Jul 2026", "Revenue", "KPI"],
      },
      {
        name: "Display module",
        marks: ["Cover glass", "Report page", "Backlight"],
        part: "A backlight, a picture and a cover glass. The picture is redrawn whenever the numbers behind it change.",
        tools: "Power BI",
        text: "The report draws itself from those KPIs, ready for a busy team to read.",
        change: "Part of a chart",
        row: ["Centre C", "Jul 2026", "Chart", "visible"],
      },
      {
        name: "Security module",
        marks: ["Lock ring", "Shutter"],
        part: "The locking ring on the front. It decides who may look through the glass, and what they may see.",
        tools: "Power BI Service",
        text: "Row-level security shows each person only their own data. The report refreshes automatically.",
        change: "Seen only by the right person, always current",
        row: ["Centre C", "Jul 2026", "Allowed", "refreshed"],
      },
    ],
    dax: `Revenue =
SUM ( Visits[Revenue] )

Revenue per Patient =
DIVIDE (
    [Revenue],
    DISTINCTCOUNT ( Visits[PatientKey] )
)`,
    daxNote: "Example measures, written for this demo.",
  },

  dashboard: {
    title: "The display module is live",
    intro: "Choose a centre, switch the measure, or select a month or service to filter everything else.",
    note: "Sample data. Every number here is invented for this demo.",
  },

  sql: {
    title: "SQL lab",
    intro: "Choose a business question, read the query, then run it. This is a real SQL database running in your browser.",
    note: "Sample data. Every row is invented for this demo.",
  },

  yourData: {
    title: "Run your own data",
    intro: "Drop in a small CSV file, or try a sample. The machine cleans it and draws a chart.",
    privacy: "Your file stays in this browser tab. It is never uploaded or saved.",
    limits: "CSV only, up to 1 MB and 5,000 rows.",
    samples: [
      { name: "Clinic visits", file: "sample-clinic-visits.csv" },
      { name: "Shop orders", file: "sample-shop-orders.csv" },
    ],
  },

  challenge: {
    title: "Build the pipeline in 20 seconds",
    intro: "Five modules, one right order. Connect them from raw data to report and the engine starts.",
    skip: "Skip the challenge",
    win: "The engine is running.",
    lose: "Time is up. The right order is Source, Clean, Model, DAX, Dashboard.",
    steps: [
      { name: "Source", why: "Everything starts with the raw data." },
      { name: "Clean", why: "Errors go out before anything is joined." },
      { name: "Model", why: "Clean tables can be connected." },
      { name: "DAX", why: "Measures need a model to work on." },
      { name: "Dashboard", why: "The report shows the finished measures." },
    ],
  },

  projectsIntro: {
    title: "Four modules, four projects",
    text: "Slide out a module to see the problem, the data and what I built.",
  },
  // slug = project ka link. Ise badlenge to purana link kaam nahi karega.
  projects: [
    {
      slug: "healthcare",
      action: { title: "Follow a patient journey", note: "Sample journey. No real person or record." },
      name: "Healthcare Analytics and Performance Intelligence Platform",
      short: "Healthcare",
      where: "Ferty9 Fertility Center, June to August 2026",
      problem: "Patient, appointment, revenue and doctor performance data needed to be read together, in one place.",
      data: "Patients, appointments, revenue, doctor performance and operational KPIs, from REST APIs and MySQL.",
      built: [
        "Power Query cleaning and a snowflake data model",
        "DAX measures for performance and operational KPIs",
        "Row-level security, a gateway and automated refresh",
      ],
      tools: "Power BI, REST APIs, Power Query, DAX, MySQL, snowflake model, row-level security",
      role: "IT Executive and Data Analyst. I built the solution end to end.",
      outcome: "One secure platform that refreshes automatically.",
      scene: "Model of a hospital group. No real patient or hospital data is shown.",
    },
    {
      slug: "business-insights-360",
      action: { title: "Ask all five views the same question", note: "Sample figures, drawn for this demo." },
      name: "Business Insights 360",
      short: "Business Insights 360",
      where: "AtliQ Technologies, business case study",
      problem: "Show one business from five sides: finance, sales, marketing, supply chain and executive.",
      data: "10+ tables connected in one Power BI model.",
      built: [
        "Five connected report views",
        "DAX measures and bookmarks",
        "Published to Power BI Service",
      ],
      tools: "Power BI, DAX, bookmarks, Power BI Service",
      role: "Data Analyst Intern.",
      outcome: "Five views published from one shared model.",
      scene: "The charts on these five screens are drawn with sample data.",
    },
    {
      slug: "hospitality",
      action: { title: "Change the demand", note: "Sample prices and rooms, drawn for this demo." },
      name: "Hospitality Revenue Analysis",
      short: "Hospitality",
      where: "Power BI case study",
      problem: "Find where dynamic pricing could help leisure hotels.",
      data: "Hospitality KPIs from a case study dataset.",
      built: [
        "Hospitality KPI report",
        "Dynamic tooltips for detail on demand",
        "Analysis of dynamic-pricing opportunities",
      ],
      tools: "Power BI, DAX, dynamic tooltips",
      role: "Data analyst on a case study.",
      outcome: "",
      scene: "Room lights follow a sample demand pattern.",
    },
    {
      slug: "fmcg-sales",
      action: { title: "Sort the warehouse", note: "Sample sales, drawn for this demo." },
      name: "Sales Analytics (FMCG)",
      short: "FMCG sales",
      where: "Excel case study",
      problem: "Understand customer performance and find expansion opportunities.",
      data: "FMCG sales data from a case study, prepared in Power Query.",
      built: [
        "Pivot tables on a Power Query and DAX model",
        "Conditional formatting to guide the reader",
        "Customer performance and expansion analysis",
      ],
      tools: "Advanced Excel, pivot tables, Power Query, DAX",
      role: "Data analyst on a case study.",
      outcome: "",
      scene: "Shelf heights form a sample sales chart.",
    },
  ],

  experience: {
    title: "Two major releases",
    intro: "My career so far, as a version history.",
    items: [
      {
        version: "2.0",
        when: "February 2025 to present",
        role: "IT Executive and Data Analyst",
        org: "Ferty9 Fertility Center, Hyderabad. Full-time",
        points: [
          "Built 5 dashboards: all-centres, centre-wise, doctor-wise, patient journey and RM performance",
          "Built an end-to-end analytics solution with row-level security and automated refresh",
          "Deliver daily, weekly and monthly KPI reports",
          "Run IT infrastructure, lead IT staff and train hospital teams",
        ],
      },
      {
        version: "1.0",
        when: "March 2024 to February 2025",
        role: "Data Analyst Intern",
        org: "AtliQ Technologies. Remote",
        points: [
          "Built Power BI dashboards and Excel reports on business case studies",
          "Cleaned data in Power Query, wrote DAX KPIs and published to Power BI Service",
        ],
      },
    ],
    education: {
      when: "2018 to 2022",
      degree: "B.Tech, Computer Science",
      school: "Chaudhary Charan Singh University",
    },
  },

  skills: {
    title: "Skills, wired to real work",
    intro: "Choose a skill. Light runs to the work where I used it, and a small demo starts.",
    demoNote: "Sample data, made for this demo.",
    // group: analysis, engineering, visual, operations
    groups: [
      { id: "analysis", name: "Analysis" },
      { id: "engineering", name: "Data engineering" },
      { id: "visual", name: "Visualisation" },
      { id: "operations", name: "IT operations" },
    ],
    // links: healthcare, bi360, hospitality, fmcg, ferty9, atliq, certs
    items: [
      { name: "Power BI", group: "visual", links: ["healthcare", "bi360", "hospitality", "ferty9", "atliq", "certs"], text: "5 dashboards at Ferty9, Business Insights 360 and the hospitality case study." },
      { name: "DAX", group: "analysis", links: ["healthcare", "bi360", "fmcg", "atliq"], text: "KPI measures in the healthcare platform, Business Insights 360 and the FMCG case study." },
      { name: "Power Query", group: "engineering", links: ["healthcare", "fmcg", "atliq"], text: "Data cleaning in the healthcare platform, at AtliQ and in the FMCG case study." },
      { name: "SQL", group: "analysis", links: ["healthcare", "certs"], text: "Reporting for healthcare and business teams. Certificates from HackerRank and Codebasics." },
      { name: "MySQL", group: "engineering", links: ["healthcare"], text: "A source in the healthcare platform." },
      { name: "Python", group: "analysis", links: ["certs"], text: "Codebasics certificate: Python for Beginner and Intermediate Learners." },
      { name: "pandas", group: "analysis", links: [], text: "Part of my analysis toolkit." },
      { name: "Advanced Excel", group: "analysis", links: ["fmcg", "atliq", "certs"], text: "The FMCG case study, Excel reports at AtliQ and a Codebasics certificate." },
      { name: "Tableau", group: "visual", links: [], text: "Part of my analysis toolkit." },
      { name: "Statistics", group: "analysis", links: [], text: "Part of my analysis toolkit." },
      { name: "Data modeling", group: "engineering", links: ["healthcare", "bi360"], text: "A snowflake model for healthcare, and 10+ tables in Business Insights 360." },
      { name: "KPI design", group: "visual", links: ["healthcare", "hospitality", "ferty9", "atliq"], text: "Daily, weekly and monthly KPI reports at Ferty9, and DAX KPIs at AtliQ." },
      { name: "Data cleaning", group: "engineering", links: ["healthcare", "fmcg", "atliq"], text: "Power Query work in the healthcare platform and at AtliQ." },
      { name: "Row-level security", group: "operations", links: ["healthcare", "ferty9"], text: "Each person sees only their own data in the Ferty9 solution." },
      { name: "REST APIs", group: "engineering", links: ["healthcare"], text: "A source in the healthcare platform." },
      { name: "IT operations", group: "operations", links: ["ferty9"], text: "Running IT infrastructure, leading IT staff and training teams at Ferty9." },
    ],
    linkNames: {
      healthcare: "Healthcare platform",
      bi360: "Business Insights 360",
      hospitality: "Hospitality",
      fmcg: "FMCG sales",
      ferty9: "Ferty9",
      atliq: "AtliQ",
      certs: "Certificates",
    } as Record<string, string>,
  },

  certificates: {
    title: "Ten certificates",
    intro: "Choose a card to pull it from the rack.",
    items: [
      { name: "SQL (Basic)", by: "HackerRank", year: "2026" },
      { name: "Quantium Data Analytics job simulation", by: "Forage", year: "2024" },
      { name: "PwC Switzerland Power BI job simulation", by: "Forage", year: "2024" },
      { name: "Accenture Data Analytics and Visualization job simulation", by: "Forage", year: "2024" },
      { name: "Tata Data Visualisation job simulation", by: "Forage", year: "2024" },
      { name: "Python for Beginner and Intermediate Learners", by: "Codebasics", year: "2024" },
      { name: "SQL Beginner to Advanced for Data Professionals", by: "Codebasics", year: "2024" },
      { name: "Learning Data Analytics 1: Foundations", by: "LinkedIn", year: "2024" },
      { name: "Power BI Data Analytics for All Levels 2.0", by: "Codebasics", year: "" },
      { name: "Excel: Mother of Business Intelligence", by: "Codebasics", year: "2023" },
    ],
  },

  insights: {
    title: "What I write about on LinkedIn",
    // url: apni post ka link yahan daal sakte hain. Khali ho to LinkedIn activity page khulega.
    items: [
      { title: "Stop building random data projects", url: "" },
      { title: "Your Power BI report is slow? It is usually not Power BI", url: "" },
      { title: "From API to Power BI", url: "" },
      { title: "Business problem to business intelligence", url: "" },
    ],
  },

  contact: {
    title: "Let's work together",
    text: "I am open to data analyst roles. Email is the fastest way to reach me.",
  },
};

export type Content = typeof content;
