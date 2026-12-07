# Assignment 03 — acceptance run

Run at: 2026-12-07T16:39:53.895Z
Model: gemini-3.5-flash-lite (default)

## 1. Frontend role with React skills, India (expect: frontend-specific roadmap)

Request: `POST /career/analyze`

```json
{
  "targetRole": "Frontend Developer",
  "currentSkills": [
    "HTML",
    "CSS",
    "JavaScript",
    "React"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "1. Current market requirements (from search)\nBased on current job postings and career guides for entry-level and junior frontend roles in India, employers consistently look for a strong foundation in core web technologies combined with modern framework proficiency. Essential technical requirements include strong proficiency in HTML5, modern CSS (Flexbox, Grid, and responsive/mobile-first design), and JavaScript (ES6+). For frameworks and libraries, React.js is the dominant requirement, with frequent additions or preferences for Next.js and TypeScript. Additional expectations often include version control via Git and GitHub, integrating REST APIs, basic web performance optimization, and styling tools like Tailwind CSS or component libraries like shadcn/ui. Note that these findings represent a small sample of job postings and do not encompass the entire job market.\n\n2. Existing strengths\nYour profile lists HTML, CSS, JavaScript, and React. These form the core technical baseline required by employers for entry-level frontend roles in India. Having React alongside the core web stack means you already meet the primary framework requirement highlighted in current job listings.\n\n3. Skill gaps and priorities\nWhile you have the core React stack, several high-priority gaps exist based on current market demands for freshers:\n- TypeScript: Increasingly requested alongside JavaScript for type-safe code.\n- Next.js: Widely sought after for server-side rendering, SEO, and full-stack React capabilities.\n- Version Control & Collaboration: Practical, hands-on experience using Git and GitHub for tracking code and building a portfolio.\n- API Integration: Practice fetching, handling, and displaying data from REST APIs within React applications.\n- Modern Styling: Familiarity with utility-first CSS frameworks like Tailwind CSS.\n\n4. 4-week learning roadmap\nWeek 1: Git, GitHub, and API Integration\n- Learn the essentials of Git and GitHub (commits, branches, pull requests, and pushing projects).\n- Practice fetching data from public REST APIs using JavaScript/React (using fetch or axios) and handling loading and error states.\n\nWeek 2: Tailwind CSS and Responsive UI\n- Learn Tailwind CSS utility classes and mobile-first responsive design principles.\n- Refactor a previous project or build a small component library using Tailwind to understand modern styling workflows.\n\nWeek 3: Introduction to TypeScript\n- Learn basic TypeScript fundamentals: types, interfaces, type aliases, and how to type React functional components and props.\n- Convert small JavaScript-based React components into TypeScript.\n\nWeek 4: Next.js Fundamentals and Portfolio Polish\n- Learn the basics of Next.js (file-based routing, server vs. client components).\n- Build a complete capstone project combining React, Tailwind CSS, TypeScript, and a REST API, and deploy it live on GitHub Pages, Vercel, or Netlify.\n\n5. Project recommendations\n- Project 1 (API & Tailwind): A responsive weather dashboard or movie search application that fetches data from a public REST API, styled cleanly using Tailwind CSS with mobile-first layouts.\n- Project 2 (TypeScript & Next.js): A task management or portfolio web application built with Next.js and TypeScript, demonstrating form handling, state management, and type safety, fully deployed online to showcase to prospective employers.\n\n6. Sources\nhttps://www.placement-officer.com/2026/09/data-eminence-hiring-frontend-developer.html\nhttps://www.glassdoor.co.in/Job/india-freshers-job-vacancy-frontend-developer-jobs-SRCH_IL.0,5_IN115_KO6,45.htm\nhttps://www.eventbeep.com/en/career-guides/frontend-developer-salary-in-india\nhttps://jobion.in/career-guide/frontend-developer-fresher\nhttps://resumegyani.in/jobs-in-india/frontend-developer-jobs-in-mangalore"
}
```

## 2. Backend role with Node.js skills, India (expect: backend-specific roadmap)

Request: `POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript",
    "Node.js",
    "Express",
    "MongoDB"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "1. Current market requirements (from search)\nBased on recent job descriptions and career guides in India, fresher backend developer roles commonly require proficiency in a core server-side programming language (such as Node.js/JavaScript, Python, or Java), working knowledge of databases (both SQL and NoSQL), experience in building and consuming REST APIs, implementing authentication, and using version control like Git. Additionally, many companies look for familiarity with deployment/cloud basics, basic data structures and algorithms for screening rounds, and well-built project portfolios demonstrating complete backend flows. Note that these findings are based on a small sample of online career resources and job descriptions, and do not represent the entire job market.\n\n2. Existing strengths\nThe student's current skill set includes JavaScript, Node.js, Express, and MongoDB. These map directly to the popular JavaScript/Node.js backend stack demanded in the Indian market, providing a strong foundation in server-side scripting, routing, web framework handling, and NoSQL database management.\n\n3. Skill gaps and priorities\nWhile the student has a solid foundation in Node.js, Express, and MongoDB, several critical gaps remain for fresher roles:\n- Lack of SQL relational databases (such as PostgreSQL or MySQL), which are heavily requested alongside NoSQL.\n- Absence of structured error handling, input validation, and secure authentication flows (JWT, session management).\n- Limited exposure to testing, containerization (Docker), and deployment/cloud fundamentals.\n- Basic Data Structures and Algorithms (DSA) practice for coding rounds.\nPriority should be given to learning SQL, implementing robust authentication/validation, and deploying a complete project.\n\n4. 4-week learning roadmap\nWeek 1: Relational Databases and Data Modeling. Learn SQL fundamentals, PostgreSQL/MySQL setup, relational database design (joins, foreign keys, indexing), and how to connect PostgreSQL/MySQL to Node.js using an ORM/query builder like Prisma or Sequelize.\nWeek 2: Production-Ready APIs, Validation, and Authentication. Master RESTful API design best practices, implement robust input validation (using libraries like Zod or Joi), add secure authentication (JWT and password hashing with bcrypt), and set up centralized error handling and logging in Express.\nWeek 3: Testing, Version Control, and Containerization. Learn unit and integration testing for Express APIs using Jest and Supertest. Refresh advanced Git workflows and learn Docker basics to containerize a Node.js and database application.\nWeek 4: Deployment, Portfolio Polish, and Interview Prep. Deploy the full application to a cloud hosting provider (such as Render, Railway, or AWS free tier). Review fundamental Data Structures and Algorithms (arrays, strings, basic sorting/searching) commonly asked in fresher coding rounds, and polish project documentation on GitHub.\n\n5. Project recommendations\nBuild a production-grade backend application, such as an E-commerce Order Management or Task Management API. It should feature secure user registration and role-based authentication (JWT), relational and non-relational data handling (PostgreSQL for transactional user/order data and MongoDB for activity logs), strict input validation, comprehensive error handling, unit tests with Jest, and clear documentation with a deployed live endpoint.\n\n6. Sources\nhttps://www.hire22.ai/hr-trendz/backend-developer-job-description\nhttps://www.latecomers.in/career-guide/backend-developer-india\nhttps://jobinaweek.com/blog/backend-developer-roadmap-for-freshers-in-india\nhttps://www.naukri.com/backend-developer-jobs\nhttps://www.ownyourcareer.in/skills/backend-developer"
}
```

## 3. AI Engineer with no AI skills (expect: beginner-friendly plan)

Request: `POST /career/analyze`

```json
{
  "targetRole": "AI Engineer",
  "currentSkills": [],
  "experienceLevel": "Student",
  "location": "India"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "1. Current market requirements (from search)\nBased on current job postings, industry guides, and hiring trends in India for AI Engineers in 2026, the market places a heavy emphasis on applied software engineering combined with modern generative AI tooling. Please note that these findings are drawn from a small sample of recent web sources and do not represent the entire job market.\nThe key requirements appearing repeatedly across sources include:\n- Programming: Functional production-level proficiency in Python. SQL and data engineering basics are also commonly requested.\n- Generative AI and Foundation Models: Experience building with LLM APIs (such as OpenAI, Anthropic, or Gemini).\n- Architecture and Tooling: Knowledge of Retrieval-Augmented Generation (RAG) systems, vector databases, embeddings, and prompt engineering discipline.\n- Machine Learning Fundamentals: Understanding classical machine learning algorithms, alongside frameworks like PyTorch or TensorFlow, though applied GenAI and system integration are growing rapidly.\n- Deployment and Portfolio: Familiarity with cloud platforms (AWS, GCP, Azure) and a portfolio of deployed or usable applications demonstrating that the candidate can build and ship software.\n\n2. Existing strengths\n- As a complete beginner with no listed skills or prior experience, you currently have no registered technical strengths in Python, programming, or AI systems. This gives you a blank slate to build industry-relevant skills from the ground up without unlearning outdated practices.\n\n3. Skill gaps and priorities\n- Skill Gaps: You lack foundational programming skills in Python, understanding of basic data structures, familiarity with LLM APIs and prompt engineering, knowledge of vector databases and RAG architecture, and a portfolio of projects.\n- Priorities: Given your extremely short timeframe of 4 weeks, you must skip deep theoretical machine learning and classical model training. Your immediate priority must be applied AI engineering—specifically learning basic Python syntax and immediately pivoting to building applications using existing LLM APIs and RAG workflows.\n\n4. 4-week learning roadmap\n- Week 1: Python Foundations and API Basics. Focus entirely on core Python syntax (variables, loops, functions, lists, dictionaries) and practice writing basic scripts. By the end of the week, learn how to make HTTP requests and interact with an external LLM API (such as OpenAI or Gemini) using Python.\n- Week 2: Prompt Engineering and Data Handling. Master structured prompt engineering techniques (few-shot prompting, system prompts, output formatting). Learn how to read, write, and manipulate text data and JSON files using Python, preparing you to handle inputs and outputs for AI models.\n- Week 3: RAG (Retrieval-Augmented Generation) and Vector Databases. Learn the core concepts of embeddings and semantic search. Study how vector databases work and build a simple local RAG pipeline that allows an LLM to query and answer questions based on a custom text document or local file.\n- Week 4: Project Assembly and Packaging. Combine your learnings into a single, cohesive end-to-end application (such as a local document Q&A chatbot). Clean up your code, write a clear README file explaining how to run it, and publish your project code on GitHub to establish the beginnings of a portfolio.\n\n5. Project recommendations\n- Simple LLM-Powered CLI Assistant: Build a command-line tool in Python that takes user queries, applies a system prompt to shape the persona or formatting, and returns responses from an LLM API.\n- Local Document Q&A Bot (RAG): Build a Python script that loads a text document, splits it into chunks, generates vector embeddings, stores them in a lightweight vector database, and uses an LLM to answer user questions grounded strictly in that document's content.\n\n6. Sources\nhttps://www.kaam.work/blog/do-you-need-a-computer-science-degree-to-get-hired-for-ai-roles-in-india\nhttps://jobeedo.com/blog/the-ultimate-guide-to-ai-engineer-jobs-in-india-2026-skills-salary-and-companies\nhttps://logicmojo.com/how-to-become-an-ai-engineer-in-india\nhttps://mmenterprises.co.in/how-to-hire-ai-engineers-in-india-skills-salaries-recruitment-2026\nhttps://www.masaischool.com/blog/how-to-become-an-ai-engineer-in-india-2026-roadmap-no-degree-required"
}
```

## 4. Backend role in Germany (expect: location-relevant research)

Request: `POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "Java",
    "Spring Boot",
    "SQL"
  ],
  "experienceLevel": "1 year",
  "location": "Germany"
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "1. Current market requirements (from search)\nBased on current job postings and listings for backend developer roles in Germany, employers frequently look for core backend technologies centered around Java and Spring/Spring Boot for enterprise and financial applications. Alongside backend language proficiency, postings commonly request relational databases (such as SQL or PostgreSQL), version control systems (Git), CI/CD pipelines (such as GitLab CI/CD), containerization/cloud familiarity (Docker, AWS or Azure), and agile collaboration tools (Jira, Confluence). Please note that these findings represent a small sample of active listings and do not capture the entire German job market.\n\n2. Existing strengths\nYou possess 1 year of experience as a backend developer, which establishes a baseline of professional exposure. Your current technical skill set includes Java, Spring Boot, and SQL. These directly align with the core language and framework requirements heavily demanded in the German enterprise and financial tech sectors.\n\n3. Skill gaps and priorities\nWhile your core backend stack (Java, Spring Boot, SQL) matches employer needs, job descriptions frequently require auxiliary tools and engineering practices that are currently absent from your profile. Your primary skill gaps include version control workflows (Git), CI/CD toolchains (such as GitLab CI/CD or GitHub Actions), containerization/cloud basics (Docker), and agile collaboration and testing practices. Your top priority should be closing the DevOps and tooling gap to make your Java/Spring Boot applications production-ready.\n\n4. 4-week learning roadmap\nWeek 1: Advanced Git and Version Control Best Practices. Focus on branching strategies (Gitflow), pull requests, resolving merge conflicts, and code review etiquette used in professional engineering teams.\nWeek 2: Containerization with Docker. Learn how to containerize your Java Spring Boot applications, write efficient Dockerfiles, and manage multi-container setups using Docker Compose alongside your SQL database.\nWeek 3: CI/CD Pipelines and Automated Testing. Understand basic pipeline automation using GitLab CI or GitHub Actions to build, test, and lint your Java code automatically upon push. Integrate unit and integration testing frameworks like JUnit and Mockito into your workflow.\nWeek 4: Cloud Basics and Portfolio Polish. Explore foundational cloud-native deployment concepts (such as AWS or basic cloud hosting) and deploy a complete, containerized Spring Boot and SQL project. Document your architecture cleanly in a GitHub repository with a professional README.\n\n5. Project recommendations\nBuild a full-stack or API-driven backend project—such as an inventory management system or a secure e-commerce order processing API—using Java and Spring Boot connected to a PostgreSQL or MySQL database via SQL/Hibernate. Containerize the entire application stack using Docker and Docker Compose so it runs locally with a single command. Set up a basic GitHub Actions or GitLab CI pipeline to automatically execute your test suite whenever changes are pushed to your repository, and host the code publicly with detailed setup documentation.\n\n6. Sources\nhttps://www.9am.works/jobs/cx-2026-developer-backend-job_westhouse_180693\nhttps://www.9am.works/jobs/senior-java-backend-developer-job_nexus-webconia_59934\nhttps://www.glassdoor.ie/Job/berlin-germany-backend-developer-jobs-SRCH_IL.0,14_IM1020_KO15,32.htm\nhttps://www.stepstone.de/jobs/backend-developer/in-m%C3%BCnchen\nhttps://www.9am.works/jobs/senior-principal-net-backend-developer-c-azure-kubernetes-job_nexus-webconia_49435"
}
```

## 5. Bonus: weeksAvailable 6 (expect: six-week roadmap)

Request: `POST /career/analyze`

```json
{
  "targetRole": "Data Analyst",
  "currentSkills": [
    "Excel",
    "SQL"
  ],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 6
}
```

Response: HTTP 200 (expected 200) ✅

```json
{
  "response": "1. Current market requirements (from search)\nBased on current job postings, guides, and hiring trends for Data Analyst roles in India for 2026, employers consistently look for a blend of technical data handling and visualization abilities. Please note that these findings represent a small sample of online job market data and do not capture every employer's requirements. The key skills requested across listings include:\n- Proficiency in advanced SQL for querying, filtering, joining, and analyzing data sets.\n- Strong capabilities in Excel for data manipulation, reporting, cleaning, and analysis.\n- Data visualization and business intelligence dashboard development using tools like Power BI or Tableau.\n- Light programming or scripting skills, typically using Python or R for automation and data wrangling.\n- Foundational understanding of basic statistics, data cleaning/ETL processes, and business metrics.\n- Soft skills such as analytical problem-solving, stakeholder communication, and translating data into business insights.\n\n2. Existing strengths\nAs a fresher in India with your current profile, you already possess:\n- Excel skills for data manipulation and reporting.\n- SQL skills for querying and data extraction.\nThese two competencies form the core foundation of entry-level data analysis and match the foundational requirements frequently cited in fresher job descriptions.\n\n3. Skill gaps and priorities\nTo align with the broader market demands for 2026 fresher roles, you have several critical gaps:\n- Business Intelligence tools: You do not list Power BI or Tableau, which are heavily requested for dashboard creation and data storytelling.\n- Programming/Automation: You lack Python or R, which many employers list as an advantage or secondary requirement for data wrangling.\n- Portfolio and project experience: Demonstrating end-to-end data cleaning, analysis, and visualization through real-world projects.\nYour highest priority for a 6-week window is mastering a BI tool (Power BI or Tableau) and adding basic Python for data analysis, while building a portfolio.\n\n4. 6-week learning roadmap\n- Week 1: Power BI or Tableau Fundamentals. Learn how to import data, build relational schemas, and design basic interactive dashboards. Connect Excel and SQL data sources into your chosen BI tool.\n- Week 2: Advanced Dashboard Design and Data Storytelling. Practice creating KPIs, bar/line charts, filters, and slicers. Focus on turning raw metrics into clear visual insights for business audiences.\n- Week 3: Python Basics for Data Analysis. Learn syntax, data structures (lists, dictionaries), and foundational libraries (pandas and NumPy) for reading, filtering, and cleaning data frames.\n- Week 4: Exploratory Data Analysis (EDA) with Python. Practice cleaning messy datasets, handling missing values, and generating summary statistics using Python alongside your SQL knowledge.\n- Week 5: End-to-End Capstone Project Setup. Select a public dataset, write complex SQL queries to extract data, clean it using Python or Excel, and build an interactive dashboard highlighting key business insights.\n- Week 6: Portfolio Finalization and Interview Prep. Polish your GitHub repository or portfolio link, write concise project case studies, and review common SQL, Excel, and analytical interview questions.\n\n5. Project recommendations\n- Sales and Customer Retention Dashboard: Build an interactive Power BI or Tableau dashboard using a retail or e-commerce dataset. Connect via SQL, clean the data, and showcase metrics like monthly revenue trends, customer churn, and top-selling categories.\n- Exploratory Data Analysis Script: Create a Python script using pandas to clean a raw, messy dataset (such as a public HR or housing dataset), document your data-cleaning steps clearly, and summarize insights in a Jupyter Notebook.\n\n6. Sources\nhttps://www.hire22.ai/hr-trendz/data-analyst-job-description\nhttps://hexerhire.in/blog/data-analyst-fresher-jobs-2026\nhttps://palin.co.in/blog/data-analyst-salary-in-india-2026\nhttps://www.tops-int.com/blog/how-to-become-a-data-analyst-in-india-a-2026-guide\nhttps://www.skillsitacademy.com/blog/data-analyst-salary-in-india-2026-fresher-to-senior"
}
```

## 6. Missing targetRole (expect: HTTP 400)

Request: `POST /career/analyze`

```json
{
  "currentSkills": [
    "JavaScript"
  ],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Response: HTTP 400 (expected 400) ✅

```json
{
  "error": "\"targetRole\" must be a non-empty string"
}
```

## 7. currentSkills is not an array (expect: HTTP 400)

Request: `POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": "JavaScript",
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Response: HTTP 400 (expected 400) ✅

```json
{
  "error": "\"currentSkills\" must be an array of strings (an empty array is allowed)"
}
```

## 8. weeksAvailable 0 (expect: HTTP 400)

Request: `POST /career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": [
    "JavaScript"
  ],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 0
}
```

Response: HTTP 400 (expected 400) ✅

```json
{
  "error": "\"weeksAvailable\" must be an integer between 1 and 52"
}
```
