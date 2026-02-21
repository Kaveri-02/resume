/* AI Resume Builder — Build Track 
   Routing and Gating System
*/

(function () {
  const STEPS = [
    {
      id: "01-problem",
      title: "01 — Problem Definition",
      subtitle: "Define the core problem your AI Resume Builder solves.",
      prompt: "I am building an AI Resume Builder. Generate a clean UI for the 'Problem Definition' step. I need a clear heading 'The Problem', a description of how hard it is to write resumes today, and a list of 3 key pain points: Writer's Block, Keyword Mismatch, and Design Anxiety."
    },
    {
      id: "02-market",
      title: "02 — Market Analysis",
      subtitle: "Identify your target audience and competitors.",
      prompt: "Generate a UI for 'Market Analysis'. Include sections for 'Target Audience' (Job Seekers, Career Switchers, Students) and 'Competitor Landscape' (LinkedIn, Canva, Teal). Use a clean card layout."
    },
    {
      id: "03-architecture",
      title: "03 — System Architecture",
      subtitle: "Design the high-level system components.",
      prompt: "Show the system flow for the AI Resume Builder: User Input -> AI Processor (LLM) -> PDF Generator -> Storage. Create a block diagram visualization using CSS/HTML."
    },
    {
      id: "04-hld",
      title: "04 — High Level Design",
      subtitle: "Define the API endpoints and data models.",
      prompt: "Create a UI showing the API schema: POST /api/generate-resume, GET /api/templates, POST /api/export. Include descriptions for each endpoint."
    },
    {
      id: "05-lld",
      title: "05 — Low Level Design",
      subtitle: "Detail the specific functions and logic flows.",
      prompt: "Show the logic for 'AI Resume Parsing'. Steps: 1. Extract text from PDF/Raw Input. 2. Pass to GPT-4o with specific system prompt. 3. Structure output as JSON."
    },
    {
      id: "06-build",
      title: "06 — The Build Phase",
      subtitle: "Actual implementation of the resume features.",
      prompt: "Implement the Resume Editor UI. Left side: Form with sections for Contact, Experience, Skills. Right side: Live Preview of the resume in a premium serif font."
    },
    {
      id: "07-test",
      title: "07 — Testing & QA",
      subtitle: "Verify the functionality and AI accuracy.",
      prompt: "Create a testing dashboard. Include status for unit tests, AI response validation, and export quality checks. Show 100% pass for 'PDF Generation' and 'Contact Extraction'."
    },
    {
      id: "08-ship",
      title: "08 — Shipping & Deployment",
      subtitle: "Ready for the world to see.",
      prompt: "Create a 'Deployment Ready' page. Show Vercel/Netlify status, domain settings, and a big 'Ready to Ship' badge."
    }
  ];

  const ROUTES = new Map();
  STEPS.forEach((step, index) => {
    ROUTES.set(`/rb/${step.id}`, { ...step, index: index + 1 });
  });
  ROUTES.set("/rb/proof", { id: "proof", title: "Project Proof", subtitle: "Final project status and deployment links.", index: 9 });

  // DOM Elements
  const app = document.getElementById("app");
  const titleEl = document.getElementById("page-title");
  const subtitleEl = document.getElementById("page-subtitle");
  const progressEl = document.getElementById("step-progress");
  const promptEl = document.getElementById("copy-text");
  const nextBtn = document.getElementById("next-btn");
  const copyBtn = document.getElementById("copy-btn");
  const itWorkedBtn = document.getElementById("it-worked-btn");
  const errorBtn = document.getElementById("error-btn");
  const addScreenshotBtn = document.getElementById("add-screenshot-btn");
  const mainWorkspace = document.getElementById("main-workspace");
  const stepChecklist = document.getElementById("step-checklist");
  const statusBadge = document.getElementById("status-badge");

  let currentPath = window.location.pathname || "/rb/01-problem";
  if (currentPath === "/") currentPath = "/rb/01-problem";

  function getArtifactKey(stepIndex) {
    return `rb_step_${stepIndex}_artifact`;
  }

  function isStepDone(stepIndex) {
    return !!localStorage.getItem(getArtifactKey(stepIndex));
  }

  function updateChecklist() {
    stepChecklist.innerHTML = "";
    STEPS.forEach((step, i) => {
      const index = i + 1;
      const done = isStepDone(index);
      const li = document.createElement("li");
      li.className = "proof-footer__item";
      li.innerHTML = `
        <input type="checkbox" class="proof-footer__checkbox" ${done ? "checked" : ""} disabled>
        <span>Step ${index}: ${step.id.split('-')[1].charAt(0).toUpperCase() + step.id.split('-')[1].slice(1)}</span>
      `;
      stepChecklist.appendChild(li);
    });
  }

  function checkGating(route) {
    if (route.id === "proof") {
      nextBtn.classList.add("hidden");
      return;
    }
    nextBtn.classList.remove("hidden");
    const done = isStepDone(route.index);
    nextBtn.disabled = !done;

    // Strict gating: if previous step not done, redirect (except for step 1)
    if (route.index > 1 && !isStepDone(route.index - 1)) {
        // Find first undone step
        for(let i=1; i<route.index; i++) {
            if(!isStepDone(i)) {
                navigate(`/rb/${STEPS[i-1].id}`);
                return;
            }
        }
    }
  }

  function renderStep(route) {
    titleEl.textContent = route.title;
    subtitleEl.textContent = route.subtitle;
    progressEl.textContent = `Project 3 — Step ${route.index} of 8`;
    
    if (route.id === "proof") {
      renderProofPage();
      statusBadge.textContent = isStepDone(8) ? "Shipped" : "In Progress";
      statusBadge.className = isStepDone(8) ? "top-bar__status badge badge--success" : "top-bar__status badge badge--warning";
      return;
    }

    promptEl.textContent = route.prompt;
    mainWorkspace.innerHTML = `
        <div class="card">
            <h2>${route.id.split('-')[1].toUpperCase()} Artifact</h2>
            <p>Upload or enter details for Step ${route.index}.</p>
            <textarea class="textarea" id="artifact-content" placeholder="Enter artifact description or logs...">${localStorage.getItem(getArtifactKey(route.index)) || ""}</textarea>
        </div>
    `;

    // Re-attach listeners to dynamic elements if needed
    const area = document.getElementById("artifact-content");
    area.addEventListener("input", (e) => {
        if(e.target.value.trim().length > 10) {
            localStorage.setItem(getArtifactKey(route.index), e.target.value);
            checkGating(route);
            updateChecklist();
        }
    });
    
    checkGating(route);
    updateChecklist();
  }

  function renderProofPage() {
    const template = document.getElementById("proof-page-template");
    const content = template.content.cloneNode(true);
    const grid = content.getElementById("final-status-grid");
    
    STEPS.forEach((step, i) => {
        const index = i + 1;
        const done = isStepDone(index);
        const card = document.createElement("div");
        card.className = "card";
        card.style.padding = "var(--space-sm)";
        card.innerHTML = `
            <strong>Step ${index}</strong>
            <div class="badge ${done ? 'badge--success' : 'badge--error'}">${done ? 'Complete' : 'Pending'}</div>
        `;
        grid.appendChild(card);
    });

    const copyFinalBtn = content.getElementById("copy-final-btn");
    copyFinalBtn.addEventListener("click", () => {
        const lovable = document.getElementById("lovable-link").value;
        const github = document.getElementById("github-link").value;
        const deploy = document.getElementById("deploy-link").value;
        const submission = `AI Resume Builder - Final Submission\nLovable: ${lovable}\nGitHub: ${github}\nDeployment: ${deploy}`;
        navigator.clipboard.writeText(submission);
        alert("Submission copied to clipboard!");
    });

    mainWorkspace.innerHTML = "";
    mainWorkspace.appendChild(content);
  }

  function navigate(path) {
    const route = ROUTES.get(path) || ROUTES.get("/rb/01-problem");
    window.history.pushState({}, "", path);
    currentPath = path;
    renderStep(route);
  }

  // Event Listeners
  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(promptEl.textContent);
    copyBtn.textContent = "Copied!";
    setTimeout(() => copyBtn.textContent = "Copy Prompt", 2000);
  });

  itWorkedBtn.addEventListener("click", () => {
    const route = ROUTES.get(currentPath);
    if (!route || route.id === "proof") return;
    localStorage.setItem(getArtifactKey(route.index), "Confirmed working in Lovable");
    renderStep(route);
  });

  addScreenshotBtn.addEventListener("click", () => {
    const route = ROUTES.get(currentPath);
    if (!route || route.id === "proof") return;
    localStorage.setItem(getArtifactKey(route.index), "Screenshot Added: Step " + route.index);
    renderStep(route);
  });

  nextBtn.addEventListener("click", () => {
    const route = ROUTES.get(currentPath);
    if (!route || route.index >= 9) return;
    
    if (route.index < 8) {
        navigate(`/rb/${STEPS[route.index].id}`);
    } else {
        navigate("/rb/proof");
    }
  });

  window.addEventListener("popstate", () => {
    const route = ROUTES.get(window.location.pathname) || ROUTES.get("/rb/01-problem");
    renderStep(route);
  });

  // Initial Render
  const initialRoute = ROUTES.get(currentPath) || ROUTES.get("/rb/01-problem");
  renderStep(initialRoute);

})();
