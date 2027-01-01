const STORAGE_KEY = "arabellaMallorca2027_v1";

const roundsSeed = [
  { id: "r1", n: 1, day: 1, date: "Onsdag 7. april", time: "18:01", course: "Son Muntaner", holes: 9, format: "2-mann Best Ball", side: "Slag netto", confirmed: true, kind: "bestball" },
  { id: "r2", n: 2, day: 2, date: "Torsdag 8. april", time: "09:00", course: "Son Muntaner", holes: 18, format: "Slag netto", side: "", confirmed: true, kind: "stroke" },
  { id: "r3", n: 3, day: 2, date: "Torsdag 8. april", time: "14:00", course: "Son Vida", holes: 18, format: "2-mann Scramble", side: "", confirmed: false, kind: "scramble" },
  { id: "r4", n: 4, day: 3, date: "Fredag 9. april", time: "08:00", course: "Son Quint", holes: 18, format: "Slag netto", side: "", confirmed: false, kind: "stroke" },
  { id: "r5", n: 5, day: 3, date: "Fredag 9. april", time: "14:00", course: "Son Vida", holes: 18, format: "4-mann Irish Rumble", side: "Slag netto", confirmed: true, kind: "irish" },
  { id: "r6", n: 6, day: 4, date: "Lørdag 10. april", time: "08:00", course: "Son Muntaner", holes: 18, format: "2-mann Match Play – semifinale", side: "", confirmed: false, kind: "match" },
  { id: "r7", n: 7, day: 4, date: "Lørdag 10. april", time: "14:00", course: "Son Quint", holes: 18, format: "2-mann Match Play – finale", side: "", confirmed: true, kind: "match" },
  { id: "r8", n: 8, day: 5, date: "Søndag 11. april", time: "07:49", course: "Son Muntaner", holes: 18, format: "Slag netto", side: "", confirmed: true, kind: "stroke" }
];

const mealsSeed = [
  { id: "m1", day: 1, date: "Onsdag 7. april", time: "Etter golf", title: "Sen middag", note: "Sjekk hotellrestaurant ved Arabella til kl. 21:00, f.eks. Es Carbó / Castillo Hotel Son Vida. Klubbhuset stenger typisk rundt 18:00.", venue: "", status: "Ikke bestilt", deposit: "", pickup: "", checks: { twelve: true, menu: false, transport: false } },
  { id: "m2", day: 2, date: "Torsdag 8. april", time: "Mellom rundene", title: "Rask lunsj", note: "Kort lunsjpause mellom 36 hull – avklar mat og transport mellom banene.", venue: "", status: "Ikke bestilt", deposit: "", pickup: "", checks: { twelve: true, menu: false, transport: false } },
  { id: "m3", day: 2, date: "Torsdag 8. april", time: "Kveld", title: "Tapas / pinchos i Palma", note: "Delingsretter. Bestill bord for 12.", venue: "", status: "Ikke bestilt", deposit: "", pickup: "", checks: { twelve: true, menu: false, transport: false } },
  { id: "m4", day: 3, date: "Fredag 9. april", time: "Kveld", title: "Grillkveld eller tradisjonell celler", note: "Kjøtt-/grillkveld eller tradisjonell celler i Palma. Bestill bord for 12.", venue: "", status: "Ikke bestilt", deposit: "", pickup: "", checks: { twelve: true, menu: false, transport: false } },
  { id: "m5", day: 4, date: "Lørdag 10. april", time: "Etter finalen", title: "Avslutningsmiddag", note: "Middag etter match play-finalene. Bestill bord for 12.", venue: "", status: "Ikke bestilt", deposit: "", pickup: "", checks: { twelve: true, menu: false, transport: false } },
  { id: "m6", day: 5, date: "Søndag 11. april", time: "Før avreise", title: "Frokost og tidlig brunsj", note: "Frokost + tidlig lunsj/brunsj før transport til flyplassen.", venue: "", status: "Ikke bestilt", deposit: "", pickup: "", checks: { twelve: true, menu: false, transport: false } }
];

const flights = [
  { day: 1, title: "Utreise · til Palma", date: "Onsdag 7. april", depart: "06:30", arrive: "14:50", duration: "8 t 20 min", stops: "1 stopp", cost: 1500, detail: "Avreise 06:30 · ankomst Palma 14:50" },
  { day: 5, title: "Hjemreise · Palma → Kristiansand", date: "Søndag 11. april", depart: "16:15", arrive: "23:00", duration: "6 t 45 min", stops: "1 stopp", cost: 2500, detail: "Avreise 16:15 · ankomst Kristiansand 23:00" }
];

const seededPlayers = Array.from({ length: 12 }, (_, i) => ({ id: `p${i + 1}`, name: `Spiller ${i + 1}`, hcp: 18 }));
const defaultMatches = () => ({
  semi: [
    { a: "Lag 1", b: "Lag 2", winner: "" },
    { a: "Lag 3", b: "Lag 4", winner: "" },
    { a: "Lag 5", b: "Lag 6", winner: "" }
  ],
  finalA: "",
  finalB: "",
  finalWinner: ""
});

function freshState() {
  return {
    players: seededPlayers.map(p => ({ ...p })),
    rounds: Object.fromEntries(roundsSeed.map(r => [r.id, { scores: {}, teamScores: {}, teams: [], sideNotes: {} }])),
    meals: mealsSeed.map(m => structuredClone(m)),
    matches: defaultMatches()
  };
}

function loadState(source, strict = false) {
  const initial = freshState();
  try {
    const saved = source === undefined ? localStorage.getItem(STORAGE_KEY) : source;
    if (!saved) return initial;
    const parsed = typeof saved === "string" ? JSON.parse(saved) : saved;
    if (!parsed || typeof parsed !== "object") throw new Error("Ugyldig lagret appdata.");
    if (Array.isArray(parsed.players)) initial.players = parsed.players.filter(p => p && typeof p.id === "string").map(p => ({
      id: p.id, name: String(p.name || "Spiller"), hcp: Number.isFinite(Number(p.hcp)) ? Number(p.hcp) : 18
    }));
    if (parsed.rounds && typeof parsed.rounds === "object") {
      for (const round of roundsSeed) {
        const old = parsed.rounds[round.id];
        if (old && typeof old === "object") initial.rounds[round.id] = {
          scores: old.scores && typeof old.scores === "object" ? old.scores : {},
          teamScores: old.teamScores && typeof old.teamScores === "object" ? old.teamScores : {},
          teams: Array.isArray(old.teams) ? old.teams : [],
          sideNotes: old.sideNotes && typeof old.sideNotes === "object" ? old.sideNotes : {}
        };
      }
    }
    if (Array.isArray(parsed.meals)) {
      initial.meals = initial.meals.map(meal => {
        const old = parsed.meals.find(item => item && item.id === meal.id);
        return old ? { ...meal, venue: String(old.venue || ""), status: String(old.status || "Ikke bestilt"), deposit: String(old.deposit || ""), pickup: String(old.pickup || ""), note: String(old.note || meal.note), checks: { ...meal.checks, ...(old.checks || {}) } } : meal;
      });
    }
    if (parsed.matches && typeof parsed.matches === "object") {
      initial.matches = { ...defaultMatches(), ...parsed.matches };
      initial.matches.semi = defaultMatches().semi.map((item, i) => ({ ...item, ...(parsed.matches.semi?.[i] || {}) }));
    }
  } catch (error) {
    if (strict) throw error;
    console.error("Kunne ikke lese lagrede data:", error);
    setTimeout(() => notify("Lagrede data kunne ikke leses. En tom grunnplan er lastet."), 0);
  }
  return initial;
}

let state = loadState();
let activeRound = "r1";
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const roundFor = id => roundsSeed.find(round => round.id === id);
const savedRound = id => state.rounds[id];

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function persist(message = "") {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (message) notify(message);
  } catch (error) {
    console.error("Kunne ikke lagre appdata:", error);
    notify("Kunne ikke lagre data. Kontroller lagringsplassen i nettleseren.");
  }
}

function switchPage(page) {
  document.querySelectorAll(".page").forEach(section => section.classList.toggle("active", section.id === page));
  document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  if (page === "scoring") renderScoring();
  if (page === "travel") renderTravel();
  if (page === "program") renderProgram();
}

document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => switchPage(button.dataset.page)));
$("#day-filter").addEventListener("change", renderProgram);
$("#round-select").addEventListener("change", event => { activeRound = event.target.value; renderScoring(); });

function programItems() {
  const items = [
    { day: 1, time: "06:30", type: "flight", title: "Utreise · til Palma", note: "Ankomst 14:50 · 1 stopp · reisetid 8 t 20 min." },
    { day: 1, time: "15:00", type: "transport", title: "Transport fra flyplassen", note: "Legg inn hentetid og transferbuffer når fly og transport er bekreftet." },
    ...roundsSeed.map(r => ({ day: r.day, time: r.time, type: "golf", title: `Runde ${r.n} · ${r.course}`, note: `${r.holes} hull · ${r.format}${r.side ? ` · Sidespill: ${r.side}` : ""}`, confirmed: r.confirmed })),
    ...mealsSeed.map(m => ({ day: m.day, time: m.time, type: "meal", title: m.title, note: m.note, status: m.status })),
    { day: 5, time: "13:30", type: "transport", title: "Transport til flyplassen", note: "Avtal hentetid for minibuss/taxi etter runden og før avreise 16:15." },
    { day: 5, time: "16:15", type: "flight", title: "Hjemreise · Palma → Kristiansand", note: "Ankomst 23:00 · 1 stopp · reisetid 6 t 45 min." }
  ];
  return items.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
}

function eventStatus(item) {
  if (item.type === "golf") return `<span class="badge ${item.confirmed ? "" : "pending"}">${item.confirmed ? "Bekreftet" : "Ikke bekreftet"}</span>`;
  if (item.type === "meal") {
    const status = state.meals.find(meal => meal.title === item.title)?.status || "Ikke bestilt";
    return `<span class="badge ${status === "Bekreftet" ? "" : "pending"}">${esc(status)}</span>`;
  }
  return "";
}

function renderProgram() {
  const filter = $("#day-filter").value;
  const items = programItems().filter(item => filter === "all" || item.day === Number(filter));
  const dayLabels = ["", "Onsdag 7. april", "Torsdag 8. april", "Fredag 9. april", "Lørdag 10. april", "Søndag 11. april"];
  const grouped = [...new Set(items.map(item => item.day))];
  $("#program-count").textContent = `${items.length} hendelser`;
  $("#program-list").innerHTML = grouped.map(day => `
    <div class="row between" style="margin:18px 0 8px"><h3 style="margin:0">${dayLabels[day]}</h3><span class="badge neutral">Dag ${day}</span></div>
    <div class="timeline">${items.filter(item => item.day === day).map(item => `
      <article class="event ${esc(item.type)}"><div class="row">
        <div class="event-time">${esc(item.time)}</div><div class="event-main"><div class="event-meta"><h3>${esc(item.title)}</h3>${eventStatus(item)}</div><p>${esc(item.note)}</p></div>
      </div></article>`).join("")}</div>`).join("") || `<div class="card empty">Ingen hendelser denne dagen.</div>`;
}

function strokeCount(hcp, hole, holes) {
  const playingHcp = Math.max(0, Math.round(Number(hcp) * holes / 18));
  const full = Math.floor(playingHcp / holes);
  const remainder = playingHcp % holes;
  return full + (hole <= remainder ? 1 : 0);
}

function scoreValue(round, player, hole) {
  const gross = Number(savedRound(round.id).scores[player.id]?.[hole]);
  return Number.isFinite(gross) && gross > 0 ? gross : null;
}

function playerTotals(round, player) {
  const scores = savedRound(round.id).scores[player.id] || {};
  const entries = Array.from({ length: round.holes }, (_, i) => Number(scores[i + 1])).filter(value => Number.isFinite(value) && value > 0);
  if (!entries.length) return { gross: null, net: null, entered: 0 };
  const gross = entries.reduce((sum, value) => sum + value, 0);
  const net = Array.from({ length: round.holes }, (_, i) => {
    const value = Number(scores[i + 1]);
    return Number.isFinite(value) && value > 0 ? value - strokeCount(player.hcp, i + 1, round.holes) : 0;
  }).reduce((sum, value) => sum + value, 0);
  return { gross, net, entered: entries.length };
}

function teamSize(round) {
  return round.kind === "irish" ? 4 : round.kind === "bestball" || round.kind === "scramble" || round.kind === "match" ? 2 : 1;
}

function getTeams(round) {
  const saved = savedRound(round.id).teams;
  const size = teamSize(round);
  const teams = Array.from({ length: Math.ceil(state.players.length / size) }, (_, index) => ({
    id: `team${index + 1}`, name: `Lag ${index + 1}`,
    members: saved.find(team => team.id === `team${index + 1}`)?.members || []
  }));
  const assigned = new Set(teams.flatMap(team => team.members));
  state.players.forEach((player, index) => {
    if (!assigned.has(player.id)) teams[Math.floor(index / size)]?.members.push(player.id);
  });
  return teams;
}

function saveTeams(round, teams) {
  savedRound(round.id).teams = teams.map(team => ({ id: team.id, name: team.name, members: team.members }));
}

function teamMembers(team) {
  return team.members.map(id => state.players.find(player => player.id === id)).filter(Boolean);
}

function teamHoleScore(round, team, hole) {
  if (round.kind === "bestball") {
    const vals = teamMembers(team).map(player => {
      const gross = scoreValue(round, player, hole);
      return gross === null ? null : gross - strokeCount(player.hcp, hole, round.holes);
    }).filter(value => value !== null);
    return vals.length ? Math.min(...vals) : null;
  }
  const value = Number(savedRound(round.id).teamScores[team.id]?.[hole]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function teamTotals(round, team) {
  const scores = Array.from({ length: round.holes }, (_, i) => teamHoleScore(round, team, i + 1));
  const valid = scores.filter(value => value !== null);
  return { total: valid.length ? valid.reduce((sum, value) => sum + value, 0) : null, entered: valid.length };
}

function scoreTable(round) {
  const isTeamScore = ["scramble", "irish"].includes(round.kind);
  const teams = isTeamScore ? getTeams(round) : [];
  if (isTeamScore) saveTeams(round, teams);
  const rows = isTeamScore ? teams.map(team => {
    const members = teamMembers(team);
    return `<tr><td><strong>${esc(team.name)}</strong><small style="display:block;color:var(--muted)">${members.map(p => esc(p.name)).join(", ") || "Ingen spillere"}</small></td>${Array.from({ length: round.holes }, (_, i) => {
      const val = savedRound(round.id).teamScores[team.id]?.[i + 1] ?? "";
      return `<td><input inputmode="numeric" pattern="[0-9]*" type="number" min="1" max="20" aria-label="${esc(team.name)} hull ${i + 1}" data-team="${esc(team.id)}" data-hole="${i + 1}" value="${esc(val)}"></td>`;
    }).join("")}<td class="total">${teamTotals(round, team).total ?? "–"}</td></tr>`;
  }).join("") : state.players.map(player => {
    const totals = playerTotals(round, player);
    return `<tr><td><strong>${esc(player.name)}</strong><small style="display:block;color:var(--muted)">HCP ${esc(player.hcp)}</small></td>${Array.from({ length: round.holes }, (_, i) => {
      const val = savedRound(round.id).scores[player.id]?.[i + 1] ?? "";
      return `<td><input inputmode="numeric" pattern="[0-9]*" type="number" min="1" max="20" aria-label="${esc(player.name)} hull ${i + 1}" data-player="${esc(player.id)}" data-hole="${i + 1}" value="${esc(val)}"></td>`;
    }).join("")}<td class="total">${totals.net ?? "–"}</td></tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="score-table"><thead><tr><th>${isTeamScore ? "Lag" : "Spiller"}</th>${Array.from({ length: round.holes }, (_, i) => `<th>${i + 1}</th>`).join("")}<th>${isTeamScore ? "Lagscore" : "Netto"}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function teamAssignmentEditor(round) {
  if (!["bestball", "scramble", "irish"].includes(round.kind) && !(round.kind === "match" && round.id === "r6")) return "";
  const teams = getTeams(round);
  saveTeams(round, teams);
  return `<div style="border:1px solid var(--line);border-radius:12px;padding:12px;margin:12px 0">
    <div class="row between"><strong>Lagtrekning · ${teamSize(round)}-mannslag</strong><span class="muted">${teams.length} lag</span></div>
    <div class="grid" style="margin-top:7px">${state.players.map(player => {
      const current = teams.find(team => team.members.includes(player.id))?.id || teams[0]?.id || "";
      return `<label class="row between" style="margin:0;padding:5px 0"><span>${esc(player.name)}</span><select data-assign-player="${esc(player.id)}" style="width:auto;min-width:100px;padding:7px">${teams.map(team => `<option value="${esc(team.id)}" ${team.id === current ? "selected" : ""}>${esc(team.name)}</option>`).join("")}</select></label>`;
    }).join("")}</div><p class="footnote">Lagene er foreløpig fordelt i spillerrekkefølge. Tilpass dem etter trekningen.</p></div>`;
}

function scoreSummary(round) {
  if (round.kind === "bestball" || round.kind === "scramble" || round.kind === "irish") {
    return getTeams(round).map(team => {
      const result = teamTotals(round, team);
      return { label: team.name, sub: teamMembers(team).map(p => p.name).join(" · "), value: result.total, entered: result.entered, team };
    }).filter(item => item.value !== null).sort((a, b) => a.value - b.value);
  }
  return state.players.map(player => {
    const totals = playerTotals(round, player);
    return { label: player.name, sub: `Netto ${totals.net ?? "–"} · brutto ${totals.gross ?? "–"}`, value: totals.net, entered: totals.entered, player };
  }).filter(item => item.value !== null).sort((a, b) => a.value - b.value);
}

function renderLeaderboard(round) {
  const rows = scoreSummary(round);
  const label = round.kind === "bestball" ? "Lag · beste netto per hull" :
    round.kind === "scramble" ? "Lag · registrert bruttoscore" :
    round.kind === "irish" ? "Lag · registrert bruttoscore" : "Individuell · netto";
  $("#leaderboard-content").innerHTML = `<div class="card"><div class="score-head"><h3>Live leaderboard</h3><span class="badge neutral">${esc(label)}</span></div>${rows.length ? rows.map((row, i) => `<div class="rank"><div class="rank-no">${i + 1}</div><div><strong>${esc(row.label)}</strong><br><small>${esc(row.sub)} · ${row.entered}/${round.holes} hull</small></div><strong>${row.value}</strong></div>`).join("") : `<div class="empty">Før inn score for å se resultatlisten.</div>`}</div>`;
}

function sideGame(round) {
  if (!round.side) return "";
  const notes = savedRound(round.id).sideNotes;
  return `<div class="card"><div class="score-head"><h3>Sidespill · ${esc(round.side)}</h3><span class="badge neutral">Individuell netto</span></div>
    ${state.players.map(player => `<div class="rank"><div class="rank-no">•</div><div><strong>${esc(player.name)}</strong><br><small>Netto ${playerTotals(round, player).net ?? "–"}</small></div><input class="side-note" data-player="${esc(player.id)}" placeholder="Notat / premie" value="${esc(notes[player.id] || "")}" style="width:160px;padding:8px"></div>`).join("") || `<div class="empty">Legg inn spillere for å føre sidespill.</div>`}
    <p class="footnote">Nærmest pinnen / lengste drive kan føres i notatfeltet. Slag netto-sidespill bruker spillerens netto leaderboard.</p></div>`;
}

function renderMatchPlay() {
  const round = roundFor("r6");
  const teams = getTeams(round);
  const teamNames = teams.map(team => team.name);
  const matches = state.matches.semi;
  const options = choices => `<option value="">Velg lag</option>${choices.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join("")}`;
  const winnerOptions = match => `<option value="">Ikke avgjort</option>${[match.a, match.b].filter(Boolean).map(name => `<option value="${esc(name)}" ${match.winner === name ? "selected" : ""}>${esc(name)}</option>`).join("")}`;
  const matchCards = matches.map((match, index) => {
    const others = teamNames.filter(name => name !== match.a);
    return `<div class="match"><h4>Semifinale ${index + 1}</h4><div class="grid" style="grid-template-columns:1fr 1fr;gap:6px"><select data-semi="${index}" data-side="a">${options(teamNames).replace(`value="${esc(match.a)}"`, `value="${esc(match.a)}" selected`)}</select><select data-semi="${index}" data-side="b">${options(others).replace(`value="${esc(match.b)}"`, `value="${esc(match.b)}" selected`)}</select></div><label class="field-label" style="margin-top:8px">Vinner</label><select data-winner="${index}">${winnerOptions(match)}</select></div>`;
  }).join("");
  const winners = matches.map(match => match.winner).filter(Boolean);
  const finalists = [...new Set([...winners, state.matches.finalA, state.matches.finalB].filter(Boolean))];
  const finalChoices = `<option value="">Velg lag</option>${finalists.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join("")}`;
  const finalWinnerChoices = [state.matches.finalA, state.matches.finalB].filter(Boolean);
  $("#matchplay-content").innerHTML = `<div class="card"><div class="score-head"><h3>Match Play-bracket</h3><span class="badge pending">Rediger etter trekning</span></div>
    <p class="muted">12 spillere er forhåndsfordelt i seks tomannslag. Velg semifinaleoppsett og registrer vinnerne manuelt; velg deretter finalistene. Bracketet er foreløpig til trekningen er kjent.</p>
    <div class="match-grid">${matchCards}</div>
    <div class="match match-final" style="margin-top:12px"><h4>Finale · Runde 7</h4><div class="grid" style="grid-template-columns:1fr 1fr;gap:6px"><select id="final-a">${finalChoices}</select><select id="final-b">${finalChoices}</select></div><label class="field-label" style="margin-top:8px">Vinner</label><select id="final-winner"><option value="">Ikke avgjort</option>${finalWinnerChoices.map(name => `<option value="${esc(name)}" ${state.matches.finalWinner === name ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></div>
    <p class="footnote">Tee time: semifinale 08:00 Son Muntaner · finale 14:00 Son Quint.</p></div>`;
  $("#matchplay-content").querySelectorAll("[data-semi]").forEach(select => select.addEventListener("change", () => {
    const index = Number(select.dataset.semi);
    const side = select.dataset.side;
    const newValue = select.value;
    const otherSide = side === "a" ? "b" : "a";
    if (matches[index][otherSide] === newValue) matches[index][otherSide] = "";
    matches[index][side] = newValue;
    if (matches[index].winner !== matches[index].a && matches[index].winner !== matches[index].b) matches[index].winner = "";
    persist();
    renderMatchPlay();
  }));
  $("#matchplay-content").querySelectorAll("[data-winner]").forEach(select => select.addEventListener("change", () => {
    matches[Number(select.dataset.winner)].winner = select.value;
    if (state.matches.finalWinner && !matches.some(match => match.winner === state.matches.finalWinner)) state.matches.finalWinner = "";
    persist();
    renderMatchPlay();
  }));
  $("#final-a").value = state.matches.finalA;
  $("#final-b").value = state.matches.finalB;
  $("#final-winner").value = state.matches.finalWinner;
  $("#final-a").addEventListener("change", event => { state.matches.finalA = event.target.value; state.matches.finalWinner = ""; persist(); renderMatchPlay(); });
  $("#final-b").addEventListener("change", event => { state.matches.finalB = event.target.value; state.matches.finalWinner = ""; persist(); renderMatchPlay(); });
  $("#final-winner").addEventListener("change", event => { state.matches.finalWinner = event.target.value; persist("Match Play oppdatert"); });
}

function renderScoring() {
  const select = $("#round-select");
  select.innerHTML = roundsSeed.map(round => `<option value="${round.id}">Runde ${round.n} · ${round.date} · ${round.time} · ${round.course}</option>`).join("");
  select.value = activeRound;
  const round = roundFor(activeRound);
  $("#round-confirmation").innerHTML = `<span class="badge ${round.confirmed ? "" : "pending"}">${round.confirmed ? "Bekreftet" : "Ikke bekreftet"}</span>`;
  const typeHelp = round.kind === "bestball" ? "Før hver spillers brutto slag. Lagresultatet beregnes som beste netto score per hull." :
    round.kind === "scramble" ? "Før lagets brutto score per hull. Lagfordelingen kan tilpasses i lagtrekningen nedenfor." :
    round.kind === "irish" ? "Før lagets brutto score per hull. Lagfordelingen kan tilpasses i lagtrekningen nedenfor." :
    round.kind === "match" ? "Matchutfall føres manuelt i bracketet. For semifinalen kan du tilpasse tomannslag og føre brutto hullscore per spiller." :
    "Før brutto slag per hull. Netto beregnes automatisk med spillehandicap.";
  $("#score-content").innerHTML = `<div class="card"><div class="score-head"><div><div class="eyebrow">Runde ${round.n} · ${round.date} · kl. ${round.time}</div><h3>${esc(round.course)} · ${round.holes} hull</h3></div><span class="badge">${esc(round.format)}</span></div><p class="muted">${typeHelp}</p>${state.players.length ? `${teamAssignmentEditor(round)}${scoreTable(round)}` : `<div class="empty">Legg til spillere i Mat &amp; reise før du fører score.</div>`}
    <div class="row between" style="margin-top:12px"><span class="score-status">Score lagres automatisk på denne enheten.</span><button id="clear-round" class="btn danger small">Nullstill runde</button></div></div>${sideGame(round)}`;
  $("#score-content").querySelectorAll(".score-table input").forEach(input => input.addEventListener("input", () => {
    const hole = input.dataset.hole;
    const value = input.value === "" ? "" : Math.max(1, Number(input.value));
    if (input.dataset.player) {
      const scores = savedRound(round.id).scores;
      scores[input.dataset.player] ||= {};
      scores[input.dataset.player][hole] = value;
    } else {
      const scores = savedRound(round.id).teamScores;
      scores[input.dataset.team] ||= {};
      scores[input.dataset.team][hole] = value;
    }
    persist();
    renderLeaderboard(round);
  }));
  $("#score-content").querySelectorAll("[data-assign-player]").forEach(select => select.addEventListener("change", () => {
    const teams = getTeams(round);
    const playerId = select.dataset.assignPlayer;
    const source = teams.find(team => team.members.includes(playerId));
    const target = teams.find(team => team.id === select.value);
    if (source && target && source !== target) {
      const displaced = target.members[0];
      source.members = source.members.filter(id => id !== playerId);
      if (displaced) {
        target.members = target.members.map(id => id === displaced ? playerId : id);
        source.members.push(displaced);
      } else {
        target.members.push(playerId);
      }
    }
    saveTeams(round, teams);
    persist("Lagoppsett oppdatert");
    renderScoring();
  }));
  $("#score-content").querySelector("#clear-round").addEventListener("click", () => {
    if (!confirm(`Nullstille all score for runde ${round.n}?`)) return;
    savedRound(round.id).scores = {};
    savedRound(round.id).teamScores = {};
    savedRound(round.id).sideNotes = {};
    persist("Rundescore nullstilt");
    renderScoring();
  });
  $("#score-content").querySelectorAll(".side-note").forEach(input => input.addEventListener("input", () => {
    savedRound(round.id).sideNotes[input.dataset.player] = input.value;
    persist();
  }));
  renderLeaderboard(round);
  renderMatchPlay();
}

function renderTravel() {
  $("#flight-list").innerHTML = flights.map(flight => `<div class="expense"><div><strong>${esc(flight.title)}</strong><div class="muted">${esc(flight.date)} · ${flight.stops}</div><div class="muted">${esc(flight.depart)} → ${esc(flight.arrive)} · ${esc(flight.duration)}</div></div><strong>✈</strong></div>`).join("");
  $("#expense-list").innerHTML = flights.map(flight => `<div class="expense"><div>${esc(flight.title)}<div class="muted">${flight.date} · ${flight.cost.toLocaleString("nb-NO")} kr × 12</div></div><strong>${(flight.cost * 12).toLocaleString("nb-NO")} kr</strong></div>`).join("") + `<div class="expense"><strong>Sum per person</strong><strong>${flights.reduce((sum, flight) => sum + flight.cost, 0).toLocaleString("nb-NO")} kr</strong></div><div class="expense"><strong>Sum for 12</strong><strong>${(flights.reduce((sum, flight) => sum + flight.cost, 0) * 12).toLocaleString("nb-NO")} kr</strong></div>`;
  $("#meal-list").innerHTML = state.meals.map((meal, index) => `<article class="card meal">
    <div class="row between"><div><div class="eyebrow">${esc(meal.date)} · ${esc(meal.time)}</div><h3 style="margin:4px 0">${esc(meal.title)}</h3></div><span class="badge ${meal.status === "Bekreftet" ? "" : "pending"}">${esc(meal.status)}</span></div>
    <p class="muted">${esc(meal.note)}</p>
    <div class="field"><label for="venue-${meal.id}">Restaurant / adresse / kartlenke</label><input id="venue-${meal.id}" data-meal="${meal.id}" data-key="venue" value="${esc(meal.venue)}" placeholder="Navn, adresse eller kartlenke"></div>
    <div class="grid"><div class="field"><label for="status-${meal.id}">Bookingstatus</label><select id="status-${meal.id}" data-meal="${meal.id}" data-key="status">${["Ikke bestilt", "Forespurt", "Bekreftet"].map(option => `<option ${meal.status === option ? "selected" : ""}>${option}</option>`).join("")}</select></div>
      <div class="field"><label for="deposit-${meal.id}">Depositum (NOK)</label><input id="deposit-${meal.id}" type="number" min="0" data-meal="${meal.id}" data-key="deposit" value="${esc(meal.deposit)}" placeholder="Beløp"></div>
      <div class="field"><label for="pickup-${meal.id}">Taxi / minibuss hentetid</label><input id="pickup-${meal.id}" data-meal="${meal.id}" data-key="pickup" value="${esc(meal.pickup)}" placeholder="Klokkeslett / avtale"></div>
      <div class="field"><label for="menu-${meal.id}">Notater / meny</label><input id="menu-${meal.id}" data-meal="${meal.id}" data-key="note" value="${esc(meal.note)}" placeholder="Delingsretter, menyvalg"></div></div>
    <div class="checklist" style="margin-top:11px"><label class="checkline"><input type="checkbox" data-meal="${meal.id}" data-check="twelve" ${meal.checks.twelve ? "checked" : ""}> Bord for 12 bekreftet</label><label class="checkline"><input type="checkbox" data-meal="${meal.id}" data-check="menu" ${meal.checks.menu ? "checked" : ""}> Meny / allergier avklart</label><label class="checkline"><input type="checkbox" data-meal="${meal.id}" data-check="transport" ${meal.checks.transport ? "checked" : ""}> Taxi / minibuss avtalt</label></div>
  </article>`).join("");
  $("#players-list").innerHTML = state.players.map(player => `<div class="player-row"><input class="player-name" data-player="${esc(player.id)}" data-player-key="name" aria-label="Spillernavn" value="${esc(player.name)}"><input type="number" min="0" max="54" step="0.1" data-player="${esc(player.id)}" data-player-key="hcp" aria-label="Spillehandicap" value="${esc(player.hcp)}"><button class="btn danger small remove-player" data-player="${esc(player.id)}" aria-label="Fjern ${esc(player.name)}">×</button></div>`).join("") + `<div class="row" style="margin-top:10px"><button id="add-player" class="btn light small">+ Legg til spiller</button></div><p class="footnote">Placeholder-spillerne starter på HCP 18,0. Endre spillehandicap til gruppens faktiske verdier.</p>`;
  $("#player-count").textContent = `${state.players.length} spillere`;
  $("#meal-list").querySelectorAll("[data-meal]").forEach(input => {
    const save = () => {
      const meal = state.meals.find(item => item.id === input.dataset.meal);
      if (input.dataset.check) meal.checks[input.dataset.check] = input.checked;
      else meal[input.dataset.key] = input.value;
      persist();
      if (input.dataset.key === "status") renderProgram();
    };
    input.addEventListener(input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "input", save);
  });
  $("#players-list").querySelectorAll("[data-player-key]").forEach(input => input.addEventListener("change", () => {
    const player = state.players.find(item => item.id === input.dataset.player);
    if (!player) return;
    if (input.dataset.playerKey === "hcp") player.hcp = Math.max(0, Math.min(54, Number(input.value) || 0));
    else player.name = input.value.trim() || player.name;
    persist("Spiller oppdatert");
    renderTravel();
    if ($("#scoring").classList.contains("active")) renderScoring();
  }));
  $("#players-list").querySelectorAll(".remove-player").forEach(button => button.addEventListener("click", () => {
    if (state.players.length <= 1) return notify("Minst én spiller må være med.");
    if (!confirm(`Fjerne ${state.players.find(p => p.id === button.dataset.player)?.name || "spilleren"}?`)) return;
    state.players = state.players.filter(player => player.id !== button.dataset.player);
    persist("Spiller fjernet");
    renderTravel();
    renderScoring();
  }));
  $("#add-player").addEventListener("click", () => {
    const id = `p-${Date.now()}`;
    state.players.push({ id, name: `Spiller ${state.players.length + 1}`, hcp: 18 });
    persist("Spiller lagt til");
    renderTravel();
    renderScoring();
  });
}

$("#export-data").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "arabella-mallorca-2027-backup.json";
  link.click();
  URL.revokeObjectURL(url);
});

$("#import-file").addEventListener("change", async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (!imported || !Array.isArray(imported.players) || !imported.rounds || typeof imported.rounds !== "object") throw new Error("Filen mangler spiller- eller rundedata.");
    if (!confirm("Importere sikkerhetskopien og erstatte dataene på denne enheten?")) return;
    const backup = state;
    state = loadStateFromImport(imported);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { state = backup; throw error; }
    notify("Sikkerhetskopi importert");
    renderTravel();
    renderScoring();
    renderProgram();
  } catch (error) {
    console.error("Import av sikkerhetskopi feilet:", error);
    notify(`Kunne ikke importere filen: ${error.message}`);
  } finally {
    event.target.value = "";
  }
});

function loadStateFromImport(imported) {
  return loadState(imported, true);
}

function updateConnectivity() {
  $("#offline-state").textContent = navigator.onLine ? "På nett · offline klar" : "Frakoblet · lagrer lokalt";
  $("#offline-state").style.background = navigator.onLine ? "var(--mint)" : "#fff1d2";
}
window.addEventListener("online", updateConnectivity);
window.addEventListener("offline", updateConnectivity);

renderProgram();
renderScoring();
renderTravel();
updateConnectivity();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(error => {
    console.error("Offline-worker kunne ikke startes:", error);
    notify("Offline-lagring kan ikke aktiveres i denne nettleseren.");
  }));
}
