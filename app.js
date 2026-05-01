// Governance Readiness Assessment — UI + scoring logic.
// No framework, no build step; pure DOM.

const STORAGE_KEY = "nist-gov-readiness-v1";

// ---------- state ----------
const state = loadState() || {
  profile: { orgName: "", orgSector: "generic", orgSize: "mid", orgStage: "building" },
  scores: {} // { "GV.OC-01": 2, ... }
};

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
  catch { return null; }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---------- rendering ----------
function renderProfile() {
  for (const key of ["orgName", "orgSector", "orgSize", "orgStage"]) {
    const el = document.getElementById(key);
    if (state.profile[key] != null) el.value = state.profile[key];
    el.addEventListener("change", e => {
      state.profile[key] = e.target.value;
      saveState();
    });
    el.addEventListener("input", e => {
      state.profile[key] = e.target.value;
      saveState();
    });
  }
}

function renderCategories() {
  const container = document.getElementById("categories");
  container.innerHTML = "";
  for (const cat of FRAMEWORK.categories) {
    const catEl = document.createElement("details");
    catEl.className = "category";
    catEl.open = true;

    const summary = document.createElement("summary");
    summary.innerHTML = `
      <div>
        <div class="cat-id">${cat.id}</div>
        <div class="cat-name">${cat.name}</div>
        <div class="cat-intent">${cat.intent}</div>
      </div>
      <div class="cat-progress" data-cat="${cat.id}">—</div>
    `;
    catEl.appendChild(summary);

    for (const ctrl of cat.controls) {
      const row = document.createElement("div");
      row.className = "control-row";
      row.innerHTML = `
        <div class="control-text">
          <code>${ctrl.id}</code>
          <span>${ctrl.q}</span>
        </div>
        <div class="tier-picker" data-control="${ctrl.id}">
          ${FRAMEWORK.tiers.map(t => `
            <label class="tier-opt tier-${t.value}" title="${t.label}: ${t.description}">
              <input type="radio" name="${ctrl.id}" value="${t.value}"
                ${state.scores[ctrl.id] === t.value ? "checked" : ""} />
              <span>${t.value}</span>
            </label>
          `).join("")}
        </div>
      `;
      catEl.appendChild(row);
    }
    container.appendChild(catEl);
  }

  container.addEventListener("change", e => {
    if (e.target.matches('input[type="radio"]')) {
      const controlId = e.target.name;
      state.scores[controlId] = Number(e.target.value);
      saveState();
      updateCategoryProgress();
    }
  });
  updateCategoryProgress();
}

function updateCategoryProgress() {
  for (const cat of FRAMEWORK.categories) {
    const answered = cat.controls.filter(c => state.scores[c.id] != null).length;
    const total = cat.controls.length;
    const el = document.querySelector(`.cat-progress[data-cat="${cat.id}"]`);
    if (el) {
      el.textContent = `${answered}/${total} answered`;
      el.classList.toggle("complete", answered === total);
    }
  }
}

// ---------- scoring ----------
function computeScores() {
  const perCategory = {};
  let totalSum = 0, totalCount = 0;

  for (const cat of FRAMEWORK.categories) {
    let sum = 0, count = 0;
    const missing = [];
    for (const ctrl of cat.controls) {
      const v = state.scores[ctrl.id];
      if (v == null) { missing.push(ctrl.id); continue; }
      sum += v; count++;
    }
    const avg = count ? sum / count : 0;
    perCategory[cat.id] = {
      id: cat.id, name: cat.name, intent: cat.intent,
      avg, answered: count, total: cat.controls.length, missing
    };
    totalSum += sum;
    totalCount += count;
  }

  const overallAvg = totalCount ? totalSum / totalCount : 0;
  return { perCategory, overallAvg, totalAnswered: totalCount };
}

function overallTier(avg) {
  if (avg < 0.75) return { tier: 0, label: "Not Performed", color: "tier-0",
    narrative: "Governance activities are essentially absent. The organization is operating on informal practices and individual effort. Priority: establish basic ownership, a short policy, and obligation inventory within the next quarter." };
  if (avg < 1.75) return { tier: 1, label: "Ad Hoc", color: "tier-1",
    narrative: "Governance exists informally but is inconsistent. Good people are compensating for missing structure. Priority: document what is already happening and make a single owner accountable for each practice." };
  if (avg < 2.75) return { tier: 2, label: "Repeatable", color: "tier-2",
    narrative: "A documented program exists and is applied consistently in most areas. Priority: tie governance decisions to explicit risk data and business context rather than precedent." };
  if (avg < 3.5)  return { tier: 3, label: "Defined", color: "tier-3",
    narrative: "Governance is integrated with risk management and business objectives. Priority: add measurement. Decisions should be informed by metrics and trend data, not just process adherence." };
  return { tier: 4, label: "Managed", color: "tier-4",
    narrative: "Governance is measured and continuously improved. Priority: externalize — benchmark against peers, contribute to sector practice, and stress-test assumptions with exercises and red-teaming." };
}

function recommendationBand(avg) {
  if (avg < 1.5) return "low";
  if (avg < 2.75) return "mid";
  return "high";
}

// ---------- report ----------
function renderReport() {
  const { perCategory, overallAvg, totalAnswered } = computeScores();
  const totalPossible = FRAMEWORK.categories.reduce((s, c) => s + c.controls.length, 0);

  if (totalAnswered === 0) {
    alert("Answer at least one control before generating the report.");
    return;
  }

  const report = document.getElementById("report");
  const assessment = document.getElementById("assessment");
  assessment.classList.add("hidden");
  report.classList.remove("hidden");
  report.scrollIntoView({ behavior: "smooth", block: "start" });

  const t = overallTier(overallAvg);
  const profile = state.profile;
  const orgDisplay = profile.orgName ? profile.orgName : "Your organization";

  document.getElementById("reportHeader").innerHTML = `
    <div class="report-header">
      <div>
        <div class="eyebrow">Assessment for</div>
        <h3>${escapeHtml(orgDisplay)}</h3>
        <div class="meta">
          ${sectorLabel(profile.orgSector)} · ${sizeLabel(profile.orgSize)} ·
          ${stageLabel(profile.orgStage)} · generated ${new Date().toLocaleDateString()}
        </div>
      </div>
      <div class="overall ${t.color}">
        <div class="overall-num">${overallAvg.toFixed(2)}</div>
        <div class="overall-label">${t.label}</div>
        <div class="overall-sub">Tier ${t.tier} of 4</div>
      </div>
    </div>
  `;

  document.getElementById("scoreSummary").innerHTML = `
    <h4>Summary</h4>
    <p>${t.narrative}</p>
    <ul class="stats">
      <li><strong>${totalAnswered}</strong> of ${totalPossible} controls answered</li>
      <li><strong>${overallAvg.toFixed(2)}</strong> average maturity (0–4 scale)</li>
      <li><strong>${topCategory(perCategory).name}</strong> is your strongest area</li>
      <li><strong>${bottomCategory(perCategory).name}</strong> has the largest gap</li>
    </ul>
    ${SECTOR_NOTES[profile.orgSector] ? `<p class="sector-note">${SECTOR_NOTES[profile.orgSector]}</p>` : ""}
  `;

  document.getElementById("tierChart").innerHTML = renderRadar(perCategory);

  const bars = Object.values(perCategory)
    .sort((a, b) => a.avg - b.avg)
    .map(c => {
      const pct = (c.avg / 4) * 100;
      const band = c.avg < 1.5 ? "low" : c.avg < 2.75 ? "mid" : "high";
      return `
        <div class="bar-row">
          <div class="bar-label">
            <code>${c.id}</code> <span>${c.name}</span>
            <span class="bar-val">${c.avg.toFixed(2)}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill band-${band}" style="width:${pct}%"></div>
          </div>
          <div class="bar-meta">${c.answered}/${c.total} answered${c.missing.length ? ` · ${c.missing.length} skipped` : ""}</div>
        </div>
      `;
    }).join("");
  document.getElementById("categoryBars").innerHTML = bars;

  // Recommendations: weakest 3 categories (or all below 2.75)
  const weak = Object.values(perCategory)
    .filter(c => c.answered > 0)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3);

  document.getElementById("recommendations").innerHTML = weak.map(c => {
    const band = recommendationBand(c.avg);
    const rec = RECOMMENDATIONS[c.id][band];
    return `
      <div class="rec">
        <div class="rec-header">
          <code>${c.id}</code>
          <strong>${c.name}</strong>
          <span class="rec-score">current ${c.avg.toFixed(2)} → target ${Math.min(4, Math.ceil(c.avg) + 1).toFixed(2)}</span>
        </div>
        <p>${rec}</p>
      </div>
    `;
  }).join("");
}

// ---------- helpers ----------
function topCategory(perCategory) {
  return Object.values(perCategory).reduce((a, b) => b.avg > a.avg ? b : a);
}
function bottomCategory(perCategory) {
  return Object.values(perCategory)
    .filter(c => c.answered > 0)
    .reduce((a, b) => b.avg < a.avg ? b : a);
}
function sectorLabel(v) {
  return ({ healthcare: "Healthcare", financial: "Financial Services",
    public: "Public Sector", critical: "Critical Infrastructure",
    tech: "Technology / SaaS", generic: "General" })[v];
}
function sizeLabel(v) {
  return ({ small: "Small", mid: "Mid-market", large: "Large", enterprise: "Enterprise" })[v];
}
function stageLabel(v) {
  return ({ forming: "Forming", building: "Building", mature: "Mature", optimizing: "Optimizing" })[v];
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// Radar / hex chart rendered as SVG so it prints cleanly.
function renderRadar(perCategory) {
  const cats = FRAMEWORK.categories.map(c => perCategory[c.id]);
  const cx = 160, cy = 160, radius = 110;
  const n = cats.length;
  const maxVal = 4;

  const angle = i => (Math.PI * 2 * i) / n - Math.PI / 2;
  const point = (i, v) => {
    const r = (v / maxVal) * radius;
    return [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];
  };

  // grid rings at 1,2,3,4
  let grid = "";
  for (let v = 1; v <= maxVal; v++) {
    const pts = cats.map((_, i) => point(i, v).join(",")).join(" ");
    grid += `<polygon points="${pts}" class="radar-grid" />`;
  }

  // spokes + labels
  let spokes = "", labels = "";
  cats.forEach((c, i) => {
    const [x, y] = point(i, maxVal);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="radar-spoke" />`;
    const lx = cx + (radius + 22) * Math.cos(angle(i));
    const ly = cy + (radius + 22) * Math.sin(angle(i));
    labels += `<text x="${lx}" y="${ly}" class="radar-label" text-anchor="middle" dy="4">${c.id}</text>`;
  });

  // data polygon
  const dataPts = cats.map((c, i) => point(i, c.avg).join(",")).join(" ");

  return `
    <svg viewBox="0 0 320 320" width="100%" role="img" aria-label="Category maturity radar">
      ${grid}
      ${spokes}
      <polygon points="${dataPts}" class="radar-data" />
      ${cats.map((c, i) => {
        const [x, y] = point(i, c.avg);
        return `<circle cx="${x}" cy="${y}" r="4" class="radar-dot" />`;
      }).join("")}
      ${labels}
    </svg>
    <div class="radar-caption">Maturity by category (outer ring = Managed / Tier 4)</div>
  `;
}

// ---------- wiring ----------
document.getElementById("btnScore").addEventListener("click", renderReport);
document.getElementById("btnBack").addEventListener("click", () => {
  document.getElementById("report").classList.add("hidden");
  document.getElementById("assessment").classList.remove("hidden");
  document.getElementById("assessment").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("btnReset").addEventListener("click", () => {
  if (!confirm("Clear all answers? This cannot be undone.")) return;
  state.scores = {};
  saveState();
  renderCategories();
});
document.getElementById("btnPrint").addEventListener("click", () => window.print());
document.getElementById("btnExport").addEventListener("click", () => {
  const { perCategory, overallAvg } = computeScores();
  const payload = {
    generatedAt: new Date().toISOString(),
    framework: "NIST CSF 2.0 — Govern",
    profile: state.profile,
    overallAvg,
    categories: perCategory,
    scores: state.scores
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `governance-assessment-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// ---------- init ----------
renderProfile();
renderCategories();
