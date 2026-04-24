const medicineInput = document.getElementById("medicineInput");
const searchBtn = document.getElementById("searchBtn");
const searchOutput = document.getElementById("searchOutput");
const simButtons = document.querySelectorAll(".sim-btn");
const simOutput = document.getElementById("simOutput");
const runFlowBtn = document.getElementById("runFlow");
const flowNodes = Array.from(document.querySelectorAll("#flowDiagram span"));
const togglePerfBtn = document.getElementById("togglePerf");
const themeToggleBtn = document.getElementById("themeToggle");
const scrollProgress = document.getElementById("scrollProgress");
const revealItems = Array.from(document.querySelectorAll(".reveal"));
const timelineFill = document.getElementById("timelineFill");
const timelineCards = Array.from(document.querySelectorAll(".timeline-card"));
const timelineSection = document.getElementById("timeline");
const terminalOutput = document.getElementById("terminalOutput");
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const hintButtons = Array.from(document.querySelectorAll(".hint-btn"));
const leetcodeOdometer = document.getElementById("leetcodeOdometer");

const searchDB = [
  { name: "LLDP Device Mapping", source: "switch_ingestion", status: "indexed", latency_ms: 42 },
  { name: "PoE Port Scheduler", source: "automation_service", status: "active", latency_ms: 57 },
  { name: "Telemetry CPU Snapshot", source: "monitoring_api", status: "healthy", latency_ms: 35 },
  { name: "Memory Usage Aggregation", source: "analytics_layer", status: "indexed", latency_ms: 49 }
];

let perfChart;
let trafficChart;

function toPrettyJSON(data) {
  return JSON.stringify(data, null, 2);
}

function runSearch() {
  const query = medicineInput.value.trim().toLowerCase();
  if (!query) {
    searchOutput.textContent = "Please enter a medicine name.";
    return;
  }

  const matches = searchDB.filter((item) => item.name.toLowerCase().includes(query));
  const response = {
    success: true,
    endpoint: "/api/search",
    query,
    indexed: true,
    count: matches.length,
    data: matches
  };
  searchOutput.textContent = toPrettyJSON(response);
}

function simulatePortAction(action) {
  const enabled = action === "enable";
  const response = {
    success: true,
    endpoint: "/api/switch/ports/17",
    method: "PATCH",
    request: { poe_enabled: enabled, power_limit_watts: enabled ? 15 : 0 },
    scheduler: {
      rule: enabled ? "resume_day_profile" : "maintenance_shutdown",
      next_run: "2026-04-25T09:00:00Z"
    },
    metrics: {
      switch_cpu: `${Math.floor(Math.random() * 10) + 28}%`,
      switch_memory: `${Math.floor(Math.random() * 12) + 46}%`
    },
    message: enabled ? "Port 17 enabled successfully." : "Port 17 disabled successfully."
  };
  simOutput.textContent = toPrettyJSON(response);
}

async function runFlowAnimation() {
  flowNodes.forEach((node) => node.classList.remove("active"));
  for (const node of flowNodes) {
    node.classList.add("active");
    await new Promise((resolve) => setTimeout(resolve, 350));
    node.classList.remove("active");
  }
}

function randomPerfData() {
  const withoutIndex = Math.floor(Math.random() * 80) + 360;
  const withIndex = Math.floor(Math.random() * 30) + 52;
  return [withoutIndex, withIndex];
}

function updatePerfChart() {
  if (!perfChart) return;
  perfChart.data.datasets[0].data = randomPerfData();
  perfChart.update();
}

function setupCharts() {
  const perfCtx = document.getElementById("perfChart");
  const trafficCtx = document.getElementById("trafficChart");
  if (!perfCtx || !trafficCtx || typeof Chart === "undefined") return;

  perfChart = new Chart(perfCtx, {
    type: "bar",
    data: {
      labels: ["Without Index", "With pg_trgm"],
      datasets: [
        {
          label: "Latency (ms)",
          data: [420, 68],
          backgroundColor: ["rgba(245, 158, 11, 0.75)", "rgba(94, 234, 212, 0.75)"],
          borderRadius: 8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { ticks: { color: "#a7b3d1" }, grid: { color: "rgba(140, 161, 224, 0.13)" } },
        x: { ticks: { color: "#a7b3d1" }, grid: { display: false } }
      },
      plugins: { legend: { labels: { color: "#d8e0ff" } } }
    }
  });

  trafficChart = new Chart(trafficCtx, {
    type: "line",
    data: {
      labels: ["9AM", "10AM", "11AM", "12PM", "1PM", "2PM", "3PM"],
      datasets: [
        {
          label: "API Requests/min",
          data: [84, 112, 148, 132, 176, 164, 119],
          borderColor: "rgba(127, 156, 255, 0.95)",
          backgroundColor: "rgba(127, 156, 255, 0.16)",
          tension: 0.35,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { ticks: { color: "#a7b3d1" }, grid: { color: "rgba(140, 161, 224, 0.13)" } },
        x: { ticks: { color: "#a7b3d1" }, grid: { display: false } }
      },
      plugins: { legend: { labels: { color: "#d8e0ff" } } }
    }
  });
}

function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;
}

function setupRevealObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.2 }
  );
  revealItems.forEach((item) => observer.observe(item));
}

function updateTimelineFill() {
  if (!timelineSection || !timelineFill) return;
  const rect = timelineSection.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const total = rect.height + viewportHeight;
  const progressed = viewportHeight - rect.top;
  const ratio = Math.max(0, Math.min(1, progressed / total));
  timelineFill.style.height = `${ratio * 100}%`;
}

function setupTimelineCardReveal() {
  if (!timelineCards.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.25 }
  );
  timelineCards.forEach((card) => observer.observe(card));
}

function appendTerminalLine(text, isError = false) {
  if (!terminalOutput) return;
  const line = document.createElement("div");
  if (isError) line.classList.add("terminal-line-error");
  line.textContent = text;
  terminalOutput.appendChild(line);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function runTerminalCommand(rawValue) {
  const value = rawValue.trim();
  if (!value) return;
  appendTerminalLine(`piyush@dev:~$ ${value}`);

  const cmd = value.toLowerCase();
  if (cmd === "help") {
    appendTerminalLine("Commands: help, whoami, role, skills, projects, clear");
    return;
  }
  if (cmd === "whoami") {
    appendTerminalLine("Piyush Sharma");
    return;
  }
  if (cmd === "role") {
    appendTerminalLine("Backend Engineer | System Builder");
    return;
  }
  if (cmd === "skills") {
    appendTerminalLine("Django, Python, PostgreSQL, APIs, OpenCV, LLM, RAG");
    return;
  }
  if (cmd === "projects") {
    appendTerminalLine("Canvas (HFCL), Healthcare AI Systems, Redis-inspired project");
    return;
  }
  if (cmd === "clear") {
    terminalOutput.innerHTML = "";
    return;
  }
  appendTerminalLine(`Command not found: ${value}`, true);
}

function setupTerminalInteractive() {
  if (!terminalOutput || !terminalForm || !terminalInput) return;
  appendTerminalLine("Welcome to Piyush's interactive terminal.");
  appendTerminalLine("Type `help` to see available commands.");

  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runTerminalCommand(terminalInput.value);
    terminalInput.value = "";
  });

  terminalInput.addEventListener("keydown", (event) => {
    if (event.key === "c" && event.ctrlKey) {
      terminalOutput.innerHTML = "";
      appendTerminalLine("^C");
    }
  });

  hintButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const cmd = button.dataset.cmd || "";
      if (!cmd) return;
      runTerminalCommand(cmd);
      terminalInput.focus();
    });
  });
}

function setupLeetcodeOdometer() {
  if (!leetcodeOdometer) return;
  const target = Number(leetcodeOdometer.dataset.target || 400);
  leetcodeOdometer.textContent = "400+";
  let started = false;
  const observeTarget = leetcodeOdometer.closest(".stat-card") || leetcodeOdometer;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        const durationMs = 1200;
        const start = performance.now();

        function animate(now) {
          const progress = Math.min((now - start) / durationMs, 1);
          const value = Math.floor(target * progress);
          leetcodeOdometer.textContent = `${value}+`;
          if (progress < 1) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
        observer.disconnect();
      });
    },
    { threshold: 0.12 }
  );

  observer.observe(observeTarget);
}

function applyTheme(theme) {
  const isPro = theme === "pro";
  document.body.classList.toggle("theme-pro", isPro);
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = isPro
      ? '<i class="bi bi-stars"></i> Premium'
      : '<i class="bi bi-moon-stars"></i> Pro Dark';
  }
  localStorage.setItem("site-theme", theme);
}

function setupThemeToggle() {
  const saved = localStorage.getItem("site-theme") || "dark";
  applyTheme(saved);
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const next = document.body.classList.contains("theme-pro") ? "dark" : "pro";
      applyTheme(next);
    });
  }
}

searchBtn.addEventListener("click", runSearch);
medicineInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") runSearch();
});

simButtons.forEach((button) => {
  button.addEventListener("click", () => {
    simulatePortAction(button.dataset.action);
  });
});

runFlowBtn.addEventListener("click", runFlowAnimation);
togglePerfBtn.addEventListener("click", updatePerfChart);

setupCharts();
searchOutput.textContent = toPrettyJSON({
  success: true,
  hint: "Try searching LLDP, Scheduler, CPU, or Memory."
});
simulatePortAction("enable");
setupRevealObserver();
setupTimelineCardReveal();
setupTerminalInteractive();
setupLeetcodeOdometer();
setupThemeToggle();
updateScrollProgress();
updateTimelineFill();
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("scroll", updateTimelineFill, { passive: true });
window.addEventListener("resize", updateTimelineFill);
