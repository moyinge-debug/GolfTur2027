const STORAGE_KEY = "mallorcaOpen2027_players_v1";

const tournamentRounds = [
  { id:"r1", no:1, date:"Onsdag 7. april", time:"18:01", course:"Son Muntaner", holes:9, format:"2-mann Best Ball Match", confirmed:true },
  { id:"r2", no:2, date:"Torsdag 8. april", time:"09:00", course:"Son Muntaner", holes:18, format:"2-mann Scramble Match", confirmed:true },
  { id:"r3", no:3, date:"Fredag 9. april", time:"14:00", course:"Son Vida", holes:18, format:"2-mann Greensome Match", confirmed:true },
  { id:"r4", no:4, date:"Lørdag 10. april", time:"14:00", course:"Son Quint", holes:18, format:"2-mann Best Ball Match Play", confirmed:true },
  { id:"r5", no:5, date:"Søndag 11. april", time:"07:49", course:"Son Muntaner", holes:18, format:"Single Match", confirmed:true }
];

const socialRounds = [
  { date:"Torsdag 8. april", time:"14:00", course:"Son Vida", title:"Valgfri runde", detail:"Scramble eller sosial lagrunde" },
  { date:"Fredag 9. april", time:"08:00", course:"Son Quint", title:"Valgfri runde", detail:"Slag netto eller sosiale spill" },
  { date:"Lørdag 10. april", time:"08:00", course:"Son Muntaner", title:"Valgfri runde", detail:"Sosial semifinale eller treningsrunde" }
];

const programMeals = [
  { day:1, date:"Onsdag 7. april", time:"Etter golf", title:"Sen middag", note:"Sjekk hotellrestaurant ved Arabella til kl. 21:00, for eksempel Es Carbó eller Castillo Hotel Son Vida." },
  { day:2, date:"Torsdag 8. april", time:"Mellom rundene", title:"Rask lunsj", note:"Kort lunsjpause mellom rundene – avklar mat og transport mellom banene." },
  { day:2, date:"Torsdag 8. april", time:"Kveld", title:"Tapas / pinchos i Palma", note:"Delingsretter. Bestill bord for 12." },
  { day:3, date:"Fredag 9. april", time:"Kveld", title:"Grillkveld eller tradisjonell celler", note:"Kjøtt-/grillkveld eller tradisjonell celler i Palma. Bestill bord for 12." },
  { day:4, date:"Lørdag 10. april", time:"Etter golf", title:"Avslutningsmiddag", note:"Middag etter turneringsrunden. Bestill bord for 12." },
  { day:5, date:"Søndag 11. april", time:"Før avreise", title:"Frokost og tidlig brunsj", note:"Frokost og tidlig lunsj/brunsj før transport til flyplassen." }
];

const seededPlayers = [
  { id:"p1", name:"Atle", hcp:13.8, team:"eu" },
  { id:"p2", name:"Henrik P", hcp:7.3, team:"eu" },
  { id:"p3", name:"Inge", hcp:5.7, team:"us" },
  { id:"p4", name:"Jon Sverre", hcp:16.8, team:"eu" },
  { id:"p5", name:"Kristian", hcp:10.9, team:"us" },
  { id:"p6", name:"Lars", hcp:21.7, team:"eu" },
  { id:"p7", name:"Mads O", hcp:25.9, team:"us" },
  { id:"p8", name:"Mathias", hcp:10.6, team:"eu" },
  { id:"p9", name:"Morgan", hcp:15.6, team:"us" },
  { id:"p10", name:"Morten", hcp:20.5, team:"eu" },
  { id:"p11", name:"Nikko", hcp:12.6, team:"us" },
  { id:"p12", name:"Ørjan", hcp:20.0, team:"us" }
];

const seededMatches = {
  r1:[
    { black1:"p2", black2:"p10", gold1:"p5", gold2:"p11", result:"" },
    { black1:"p4", black2:"p6", gold1:"p7", gold2:"p12", result:"" },
    { black1:"p1", black2:"p8", gold1:"p3", gold2:"p9", result:"" }
  ],
  r2:[
    { black1:"p1", black2:"p6", gold1:"p3", gold2:"p5", result:"" },
    { black1:"p8", black2:"p10", gold1:"p11", gold2:"p12", result:"" },
    { black1:"p2", black2:"p4", gold1:"p7", gold2:"p9", result:"" }
  ],
  r3:[
    { black1:"p6", black2:"p10", gold1:"p9", gold2:"p12", result:"" },
    { black1:"p1", black2:"p4", gold1:"p3", gold2:"p11", result:"" },
    { black1:"p2", black2:"p8", gold1:"p5", gold2:"p7", result:"" }
  ],
  r4:[
    { black1:"p2", black2:"p6", gold1:"p5", gold2:"p12", result:"" },
    { black1:"p1", black2:"p10", gold1:"p3", gold2:"p7", result:"" },
    { black1:"p4", black2:"p8", gold1:"p9", gold2:"p11", result:"" }
  ],
  r5:[
    { black1:"p8", gold1:"p7", result:"" },
    { black1:"p10", gold1:"p9", result:"" },
    { black1:"p1", gold1:"p12", result:"" },
    { black1:"p2", gold1:"p3", result:"" },
    { black1:"p6", gold1:"p11", result:"" },
    { black1:"p4", gold1:"p5", result:"" }
  ]
};

function freshState() {
  return {
    players: seededPlayers.map(player => ({...player})),
    points:Object.fromEntries(tournamentRounds.map(round => [round.id,{eu:"",us:""}])),
    individualScores:Object.fromEntries(["r1","r4","r5"].map(roundId => [
      roundId,
      Object.fromEntries(seededPlayers.map(player => [player.id,{gross:"",net:""}]))
    ])),
    matches:Object.fromEntries(tournamentRounds.map(round => [
      round.id,
      seededMatches[round.id].map(match => ({ ...match }))
    ]))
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
    if (parsed.individualScores && typeof parsed.individualScores === "object") {
      ["r1","r4","r5"].forEach(roundId => {
        if (parsed.individualScores[roundId] && typeof parsed.individualScores[roundId] === "object") {
          statePlayerLoop: for (const player of seededPlayers) {
            const score = parsed.individualScores[roundId][player.id];
            if (score && typeof score === "object") {
              initial.individualScores[roundId][player.id] = {
                gross:String(score.gross ?? ""),
                net:String(score.net ?? "")
              };
            }
          }
        }
      });
    }
    if (parsed.matches && typeof parsed.matches === "object") {
      tournamentRounds.forEach(round => {
        if (Array.isArray(parsed.matches[round.id])) {
          const count = round.no===5 ? 6 : 3;
          initial.matches[round.id] = Array.from({ length:count }, (_, i) => ({
            black1:String(parsed.matches[round.id][i]?.black1 || seededMatches[round.id][i].black1 || ""),
            black2:String(parsed.matches[round.id][i]?.black2 || seededMatches[round.id][i].black2 || ""),
            gold1:String(parsed.matches[round.id][i]?.gold1 || seededMatches[round.id][i].gold1 || ""),
            gold2:String(parsed.matches[round.id][i]?.gold2 || seededMatches[round.id][i].gold2 || ""),
            result:String(parsed.matches[round.id][i]?.result || "")
          }));
        }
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
  if (page==="program") renderProgram();
  if (page==="runder") renderRoundsAndMatches();
  window.scrollTo({ top:0, behavior:"smooth" });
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

function individualLeaders() {
  const gross=[];
  const net=[];
  state.players.forEach(player => {
    let grossTotal=0, netTotal=0, grossEntries=0, netEntries=0;
    ["r1","r4","r5"].forEach(roundId => {
      const score=state.individualScores?.[roundId]?.[player.id];
      const grossValue=Number(score?.gross);
      const netValue=Number(score?.net);
      if (Number.isFinite(grossValue) && grossValue>0) {
        grossTotal+=grossValue;
        grossEntries++;
      }
      if (Number.isFinite(netValue) && netValue>0) {
        netTotal+=netValue;
        netEntries++;
      }
    });
    if (grossEntries) gross.push({player,gross:grossTotal,entries:grossEntries});
    if (netEntries) net.push({player,net:netTotal,entries:netEntries});
  });
  gross.sort((a,b)=>a.gross-b.gross);
  net.sort((a,b)=>a.net-b.net);
  return {gross:gross[0]||null,net:net[0]||null};
}

function renderFront() {
  const totals = teamTotals();
  const leaders=individualLeaders();
  const nextItem = programItems()[0];
  const dayLabels = ["","Onsdag 7. april","Torsdag 8. april","Fredag 9. april","Lørdag 10. april","Søndag 11. april"];
  $("#forside").innerHTML = `
    <div class="front-overview">
      <article class="card overview-card">
        <div class="eyebrow">Neste på programmet</div>
        <div class="overview-next">
          <div class="overview-time">${esc(nextItem.time)}</div>
          <div>
            <h2>${esc(nextItem.title)}</h2>
            <p>${dayLabels[nextItem.day]} · ${esc(nextItem.note)}</p>
          </div>
        </div>
      </article>
      <article class="card overview-card">
        <div class="eyebrow">Sammenlagtstilling</div>
        <div class="overview-standing">
          <div><strong>${totals.eu}</strong><span>Lag Svart</span></div>
          <div class="versus">VS</div>
          <div><strong>${totals.us}</strong><span>Lag Gull</span></div>
        </div>
        <div class="individual-leaders">
          <div><span>Beste brutto</span><strong>${leaders.gross ? `${esc(leaders.gross.player.name)} · ${leaders.gross.gross}` : "–"}</strong></div>
          <div><span>Beste netto</span><strong>${leaders.net ? `${esc(leaders.net.player.name)} · ${leaders.net.net}` : "–"}</strong></div>
        </div>
      </article>
    </div>
    <div class="card hero">
      <div class="hero-inner">
        <div class="eyebrow">Mallorca Open 2027 · Mallorca</div>
        <h2>Tolv kompiser fra Norge møtes over fem turneringsrunder.</h2>
        <p>7.–11. april · 12 spillere · 2 lag · 6 spillere på hvert lag</p>
        <div class="scoreboard">
          <div class="team-score"><div class="score-number eu">${totals.eu}</div><div class="score-name">Lag Svart</div></div>
          <div class="score-vs">VS</div>
          <div class="team-score us"><div class="score-name">Lag Gull</div><div class="score-number us-score">${totals.us}</div></div>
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

function programItems() {
  const items = [
    { day:1, time:"06:30", type:"flight", title:"Utreise · til Palma", note:"Avreise 06:30 · ankomst Palma 14:50 · 1 stopp · reisetid 8 t 20 min." },
    { day:1, time:"15:00", type:"transport", title:"Transport fra flyplassen", note:"Avtal hentetid og transfer til hotellet." },
    ...tournamentRounds.map(round => ({
      day:round.no === 5 ? 5 : round.no === 4 ? 4 : round.no === 3 ? 3 : round.no === 2 ? 2 : 1,
      time:round.time,
      type:"golf",
      title:`Runde ${round.no} · ${round.course}`,
      note:`${round.holes} hull · ${round.format} · Bekreftet`
    })),
    ...programMeals.map(meal => ({ day:meal.day, time:meal.time, type:"meal", title:meal.title, note:meal.note })),
    { day:5, time:"13:30", type:"transport", title:"Transport til flyplassen", note:"Avtal hentetid for minibuss eller taxi før avreise." },
    { day:5, time:"16:15", type:"flight", title:"Hjemreise · Palma → Kristiansand", note:"Avreise 16:15 · ankomst Kristiansand 23:00 · 1 stopp · reisetid 6 t 45 min." }
  ];
  return items.sort((a,b) => a.day-b.day || a.time.localeCompare(b.time));
}

function renderProgram() {
  const dayLabels = ["","Onsdag 7. april","Torsdag 8. april","Fredag 9. april","Lørdag 10. april","Søndag 11. april"];
  const filter = $("#program-day")?.value || "all";
  const items = programItems().filter(item => filter==="all" || item.day===Number(filter));
  const days = [...new Set(items.map(item => item.day))];
  $("#program").innerHTML = `
    <div class="page-head"><div><h2>Program</h2><p>Fly, transport, golf og måltider.</p></div></div>
    <div class="toolbar">
      <select id="program-day" aria-label="Vis dag">
        <option value="all" ${filter==="all"?"selected":""}>Alle dager</option>
        ${dayLabels.slice(1).map((day,index) => `<option value="${index+1}" ${filter===String(index+1)?"selected":""}>${day}</option>`).join("")}
      </select>
      <span class="muted">${items.length} hendelser</span>
    </div>
    ${days.map(day => `
      <div class="day-plan">
        <h3>${dayLabels[day]}</h3>
        <div class="timeline">
          ${items.filter(item => item.day===day).map(item => `
            <article class="timeline-event ${esc(item.type)}">
              <div class="timeline-time">${esc(item.time)}</div>
              <div><h4>${esc(item.title)}</h4><p>${esc(item.note)}</p></div>
            </article>`).join("")}
        </div>
      </div>`).join("") || `<div class="card">Ingen hendelser denne dagen.</div>`}`;
  $("#program-day").addEventListener("change", renderProgram);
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
            <option value="eu" ${team==="eu"?"selected":""}>Lag Svart</option>
            <option value="us" ${team==="us"?"selected":""}>Lag Gull</option>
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
        <div class="roster-head eu"><h3>Lag Svart</h3><span>${euCount} / 6 spillere</span></div>
        ${roster("eu") || `<div style="padding:16px;color:var(--muted)">Ingen spillere</div>`}
      </section>
      <section class="card roster-card">
        <div class="roster-head us"><h3>Lag Gull</h3><span>${usCount} / 6 spillere</span></div>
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
      <div class="summary-team eu"><span>Lag Svart</span><strong>${totals.eu}</strong></div>
      <div class="summary-vs">VS</div>
      <div class="summary-team us"><span>Lag Gull</span><strong>${totals.us}</strong></div>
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
              <input aria-label="Lag Svart poeng" type="number" min="0" max="18" step="0.5" data-round="${round.id}" data-team="eu" value="${esc(points.eu)}" title="Lag Svart">
              <input aria-label="Lag Gull poeng" type="number" min="0" max="18" step="0.5" data-round="${round.id}" data-team="us" value="${esc(points.us)}" title="Lag Gull">
            </div>
            <p class="footnote">Skriv poeng til Lag Svart og Lag Gull.</p>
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

function individualScoreTable(round) {
  if (![ "r1","r4","r5"].includes(round.id)) return "";
  const scores=state.individualScores[round.id];
  return `
    <article class="card individual-score-card">
      <div class="score-head">
        <div><div class="eyebrow">Individuell score</div><h3>Brutto og netto</h3></div>
        <span class="badge confirmed">${round.holes} hull</span>
      </div>
      <div class="individual-score-list">
        ${state.players.map(player => `
          <div class="individual-score-row">
            <div class="individual-player"><strong>${esc(player.name)}</strong><span>HCP ${esc(player.hcp)}</span></div>
            <label>Brutto<input type="number" min="1" max="300" inputmode="numeric" data-individual-round="${round.id}" data-player="${player.id}" data-score-kind="gross" value="${esc(scores[player.id]?.gross || "")}" placeholder="–"></label>
            <label>Netto<input type="number" min="1" max="300" inputmode="numeric" data-individual-round="${round.id}" data-player="${player.id}" data-score-kind="net" value="${esc(scores[player.id]?.net || "")}" placeholder="–"></label>
          </div>`).join("")}
      </div>
    </article>`;
}

function renderRoundsAndMatches() {
  const blackPlayers = state.players.filter(player => player.team==="eu");
  const goldPlayers = state.players.filter(player => player.team==="us");
  const playerOptions = players => `<option value="">Velg spiller</option>${players.map(player =>
    `<option value="${esc(player.id)}">${esc(player.name)} · HCP ${esc(player.hcp)}</option>`
  ).join("")}`;

  $("#runder").innerHTML = `
    <div class="page-head"><div><h2>Scoring</h2><p>Se rundene og sett opp kampene mellom lagene.</p></div></div>
    ${tournamentRounds.map(round => {
      const matches = state.matches[round.id];
      return `
        <h2 class="section-title">Runde ${round.no} · ${esc(round.date)}</h2>
        <article class="card" style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;gap:10px">
            <div><div class="eyebrow">${esc(round.course)} · kl. ${esc(round.time)}</div><h3 style="margin:4px 0 0">${esc(round.format)} · ${round.holes} hull</h3></div>
            <span class="badge confirmed">Bekreftet</span>
          </div>
        </article>
        ${individualScoreTable(round)}
        <div class="round-matches">
          ${matches.map((match,index) => `
            <article class="round-match-card">
              <h3>${round.no===5 ? `Single Match ${index+1}` : `Lagmatch ${index+1}`}</h3>
              <div class="match-side">
                ${round.no===5 ? `
                  <select data-match-round="${round.id}" data-match-index="${index}" data-match-side="black1" aria-label="Lag Svart spiller">
                    ${playerOptions(blackPlayers).replace(`value="${esc(match.black1)}"`, `value="${esc(match.black1)}" selected`)}
                  </select>
                ` : `
                  <div class="grid" style="grid-template-columns:1fr;gap:6px">
                    <select data-match-round="${round.id}" data-match-index="${index}" data-match-side="black1" aria-label="Lag Svart spiller 1">
                      ${playerOptions(blackPlayers).replace(`value="${esc(match.black1)}"`, `value="${esc(match.black1)}" selected`)}
                    </select>
                    <select data-match-round="${round.id}" data-match-index="${index}" data-match-side="black2" aria-label="Lag Svart spiller 2">
                      ${playerOptions(blackPlayers).replace(`value="${esc(match.black2)}"`, `value="${esc(match.black2)}" selected`)}
                    </select>
                  </div>
                `}
                <strong>VS</strong>
                ${round.no===5 ? `
                  <select data-match-round="${round.id}" data-match-index="${index}" data-match-side="gold1" aria-label="Lag Gull spiller">
                    ${playerOptions(goldPlayers).replace(`value="${esc(match.gold1)}"`, `value="${esc(match.gold1)}" selected`)}
                  </select>
                ` : `
                  <div class="grid" style="grid-template-columns:1fr;gap:6px">
                    <select data-match-round="${round.id}" data-match-index="${index}" data-match-side="gold1" aria-label="Lag Gull spiller 1">
                      ${playerOptions(goldPlayers).replace(`value="${esc(match.gold1)}"`, `value="${esc(match.gold1)}" selected`)}
                    </select>
                    <select data-match-round="${round.id}" data-match-index="${index}" data-match-side="gold2" aria-label="Lag Gull spiller 2">
                      ${playerOptions(goldPlayers).replace(`value="${esc(match.gold2)}"`, `value="${esc(match.gold2)}" selected`)}
                    </select>
                  </div>
                `}
              </div>
              <div class="match-result">
                <select data-match-round="${round.id}" data-match-index="${index}" data-match-result aria-label="Matchresultat">
                  ${["", "Lag Svart", "Lag Gull", "Delt"].map(result =>
                    `<option value="${esc(result)}" ${match.result===result?"selected":""}>${result || "Ikke avgjort"}</option>`
                  ).join("")}
                </select>
              </div>
            </article>`).join("")}
        </div>`;
    }).join("")}`;

  $("#runder").querySelectorAll("[data-individual-round]").forEach(input => {
    input.addEventListener("change", () => {
      const roundId=input.dataset.individualRound;
      const playerId=input.dataset.player;
      const kind=input.dataset.scoreKind;
      const value=input.value === "" ? "" : String(Math.max(1,Number(input.value)||1));
      state.individualScores[roundId][playerId][kind]=value;
      persist("Individuell score oppdatert");
      renderFront();
    });
  });

  $("#runder").querySelectorAll("[data-match-round]").forEach(select => {
    select.addEventListener("change", () => {
      const roundId = select.dataset.matchRound;
      const match = state.matches[roundId][Number(select.dataset.matchIndex)];
      if (select.dataset.matchResult !== undefined) match.result = select.value;
      else match[select.dataset.matchSide] = select.value;
      persist("Match oppdatert");
      renderRoundsAndMatches();
    });
  });
}

renderFront();
renderProgram();
renderPlayers();
renderTeams();
renderRoundsAndMatches();
