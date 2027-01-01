const STORAGE_KEY = "arabellaRyderCup2027_v1";

const tournamentRounds = [
  { id:"r1", no:1, date:"Onsdag 7. april", time:"18:01", course:"Son Muntaner", holes:9, format:"2-mann lagkamp", confirmed:true },
  { id:"r2", no:2, date:"Torsdag 8. april", time:"09:00", course:"Son Muntaner", holes:18, format:"Singles", confirmed:true },
  { id:"r3", no:3, date:"Fredag 9. april", time:"14:00", course:"Son Vida", holes:18, format:"4-mann lagkamp", confirmed:true },
  { id:"r4", no:4, date:"Lørdag 10. april", time:"14:00", course:"Son Quint", holes:18, format:"Match Play-finale", confirmed:true },
  { id:"r5", no:5, date:"Søndag 11. april", time:"07:49", course:"Son Muntaner", holes:18, format:"Singles", confirmed:true }
];

const socialRounds = [
  { date:"Torsdag 8. april", time:"14:00", course:"Son Vida", title:"Valgfri runde", detail:"Scramble eller sosial lagrunde" },
  { date:"Fredag 9. april", time:"08:00", course:"Son Quint", title:"Valgfri runde", detail:"Slag netto eller sosiale spill" },
  { date:"Lørdag 10. april", time:"08:00", course:"Son Muntaner", title:"Valgfri runde", detail:"Sosial semifinale eller treningsrunde" }
];

const seededPlayers = Array.from({ length:12 }, (_, i) => ({
  id:`p${i+1}`,
  name:`Spiller ${i+1}`,
  hcp:18,
  team:i % 2 === 0 ? "eu" : "us"
}));

function freshState() {
  return {
    players: seededPlayers.map(player => ({...player})),
    points:Object.fromEntries(tournamentRounds.map(round => [round.id,{eu:"",us:""}]))
  };
}

function loadState() {
  const initial = freshState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initial;
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed.players)) {
      initial.players = parsed.players
        .filter(player => player && typeof player.id === "string")
        .slice(0,12)
        .map(player => ({
          id:player.id,
          name:String(player.name || "Spiller"),
          hcp:Number.isFinite(Number(player.hcp)) ? Number(player.hcp) : 18,
          team:["eu","us"].includes(player.team) ? player.team : "eu"
        }));
    }
    if (parsed.points && typeof parsed.points === "object") {
      tournamentRounds.forEach(round => {
        if (parsed.points[round.id]) initial.points[round.id] = {
          eu:String(parsed.points[round.id].eu ?? ""),
          us:String(parsed.points[round.id].us ?? "")
        };
      });
    }
  } catch (error) {
    console.error("Kunne ikke lese lagrede data:", error);
  }
  return initial;
}

let state = loadState();
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
const $ = selector => document.querySelector(selector);

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function persist(message="") {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (message) notify(message);
  } catch (error) {
    console.error("Kunne ikke lagre appdata:", error);
    notify("Kunne ikke lagre på denne enheten.");
  }
}

function switchPage(page) {
  document.querySelectorAll(".page").forEach(section => section.classList.toggle("active", section.id === page));
  document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.page === page));
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => switchPage(button.dataset.page));
});

function teamTotals() {
  let eu=0, us=0;
  tournamentRounds.forEach(round => {
    eu += Number(state.points[round.id]?.eu) || 0;
    us += Number(state.points[round.id]?.us) || 0;
  });
  return {eu,us};
}

function renderFront() {
  const totals = teamTotals();
  $("#forside").innerHTML = `
    <div class="card hero">
      <div class="hero-inner">
        <div class="eyebrow">The Arabella Cup · Mallorca 2027</div>
        <h2>Europa møter USA over fem turneringsrunder.</h2>
        <p>7.–11. april · 12 spillere · 2 lag · 6 spillere på hvert lag</p>
        <div class="scoreboard">
          <div class="team-score"><div class="score-number eu">${totals.eu}</div><div class="score-name">Team Europa</div></div>
          <div class="score-vs">VS</div>
          <div class="team-score us"><div class="score-name">Team USA</div><div class="score-number us-score">${totals.us}</div></div>
        </div>
      </div>
    </div>
    <h2 class="section-title">Fem bekreftede turneringsrunder</h2>
    <div class="round-grid">
      ${tournamentRounds.map(round => `
        <article class="card round-card">
          <div class="round-no">${round.no}</div>
          <div>
            <div class="row"><span class="badge confirmed">Bekreftet</span></div>
            <h3>${round.course}</h3>
            <p><strong>${esc(round.date)}</strong> · kl. ${esc(round.time)}</p>
            <p>${round.holes} hull · ${esc(round.format)}</p>
          </div>
        </article>`).join("")}
    </div>
    <h2 class="section-title">Valgfrie eller sosiale runder</h2>
    <div class="social-grid">
      ${socialRounds.map(round => `
        <article class="social-card">
          <span class="badge optional">Valgfri / sosial</span>
          <h3>${esc(round.title)}</h3>
          <p><strong>${esc(round.date)}</strong> · kl. ${esc(round.time)}</p>
          <p>${esc(round.course)} · ${esc(round.detail)}</p>
        </article>`).join("")}
    </div>`;
}

function roster(team) {
  return state.players
    .filter(player => player.team === team)
    .map((player,index) => {
      const originalIndex = state.players.findIndex(item => item.id === player.id);
      return `
        <div class="player-row">
          <div class="player-no">${index+1}</div>
          <input aria-label="Spillernavn" data-player="${esc(player.id)}" data-field="name" value="${esc(player.name)}">
          <input aria-label="Spillehandicap" type="number" min="0" max="54" step="0.1" data-player="${esc(player.id)}" data-field="hcp" value="${esc(player.hcp)}">
          <select aria-label="Lag" data-player="${esc(player.id)}" data-field="team">
            <option value="eu" ${team==="eu"?"selected":""}>Team Europa</option>
            <option value="us" ${team==="us"?"selected":""}>Team USA</option>
          </select>
        </div>`;
    }).join("");
}

function renderPlayers() {
  const euCount = state.players.filter(player => player.team==="eu").length;
  const usCount = state.players.filter(player => player.team==="us").length;
  $("#spillere").innerHTML = `
    <div class="page-head"><div><h2>Spillere</h2><p>To lag. Seks spillere på hvert lag.</p></div></div>
    <div class="team-roster-grid">
      <section class="card roster-card">
        <div class="roster-head eu"><h3>Team Europa</h3><span>${euCount} / 6 spillere</span></div>
        ${roster("eu") || `<div style="padding:16px;color:var(--muted)">Ingen spillere</div>`}
      </section>
      <section class="card roster-card">
        <div class="roster-head us"><h3>Team USA</h3><span>${usCount} / 6 spillere</span></div>
        ${roster("us") || `<div style="padding:16px;color:var(--muted)">Ingen spillere</div>`}
      </section>
    </div>
    <p class="footnote">Endringer lagres automatisk på denne enheten. Et lag kan ha maks 6 spillere.</p>`;

  $("#spillere").querySelectorAll("[data-player]").forEach(input => {
    input.addEventListener(input.tagName==="SELECT" || input.type==="number" ? "change":"input", () => {
      const player = state.players.find(item => item.id === input.dataset.player);
      if (!player) return;
      if (input.dataset.field==="name") player.name = input.value.trim() || "Spiller";
      if (input.dataset.field==="hcp") player.hcp = Math.max(0,Math.min(54,Number(input.value)||0));
      if (input.dataset.field==="team") {
        const target = input.value;
        const targetCount = state.players.filter(item => item.team===target).length;
        if (targetCount >= 6 && target !== player.team) {
          input.value = player.team;
          notify("Lagene kan bare ha 6 spillere.");
          return;
        }
        player.team = target;
      }
      persist();
      if (input.dataset.field==="team") renderPlayers();
    });
  });
}

function renderTeams() {
  const totals = teamTotals();
  $("#lag").innerHTML = `
    <div class="page-head"><div><h2>Lag</h2><p>Turneringspoeng og lagkampoppfølging.</p></div></div>
    <div class="card team-summary">
      <div class="summary-team eu"><span>Team Europa</span><strong>${totals.eu}</strong></div>
      <div class="summary-vs">VS</div>
      <div class="summary-team us"><span>Team USA</span><strong>${totals.us}</strong></div>
    </div>
    <h2 class="section-title">Turneringsrunder</h2>
    <div class="match-grid">
      ${tournamentRounds.map(round => {
        const points = state.points[round.id];
        return `
          <article class="card match-card">
            <div class="eyebrow">Runde ${round.no} · ${esc(round.date)}</div>
            <h3>${esc(round.course)} · ${esc(round.format)}</h3>
            <p>kl. ${esc(round.time)} · ${round.holes} hull</p>
            <div class="point-row">
              <strong>Lagpoeng</strong>
              <input aria-label="Europa poeng" type="number" min="0" max="18" step="0.5" data-round="${round.id}" data-team="eu" value="${esc(points.eu)}" title="Team Europa">
              <input aria-label="USA poeng" type="number" min="0" max="18" step="0.5" data-round="${round.id}" data-team="us" value="${esc(points.us)}" title="Team USA">
            </div>
            <p class="footnote">Skriv poeng til Team Europa og Team USA.</p>
          </article>`;
      }).join("")}
    </div>
    <p class="footnote">Poengene brukes i sammendraget på forsiden og lag siden.</p>`;

  $("#lag").querySelectorAll("[data-round]").forEach(input => {
    input.addEventListener("change", () => {
      const value = input.value === "" ? "" : Math.max(0,Math.min(18,Number(input.value)||0));
      state.points[input.dataset.round][input.dataset.team] = String(value);
      persist();
      renderFront();
      renderTeams();
    });
  });
}

renderFront();
renderPlayers();
renderTeams();
