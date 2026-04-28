// app.js — UI + state

const state = { nodes: [], adjList: {}, edges: [] };

// ── Helpers ──────────────────────────────────────────────────────────
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast show ${type}`;
  setTimeout(() => el.className = 'toast', 2500);
}

function refreshSelects() {
  const ids = ['from-sel', 'to-sel', 'start-sel', 'end-sel'];
  const labels = ['From', 'To', '🍽️ Restaurant', '🏠 Destination'];
  ids.forEach((id, i) => {
    const sel = document.getElementById(id);
    const cur = sel.value;
    sel.innerHTML = `<option value="">${labels[i]}</option>`;
    state.nodes.forEach(n => {
      const opt = document.createElement('option');
      opt.value = n; opt.textContent = n;
      if (n === cur) opt.selected = true;
      sel.appendChild(opt);
    });
  });
}

function refreshRoads() {
  const sec = document.getElementById('roads-section');
  const box = document.getElementById('roads-list');
  if (state.edges.length === 0) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  box.innerHTML = `<table class="roads-table">
    <thead><tr><th>From</th><th>To</th><th>Distance</th></tr></thead>
    <tbody>${state.edges.map(e =>
      `<tr><td>${e.from}</td><td>${e.to}</td><td class="km">${e.weight} km</td></tr>`
    ).join('')}</tbody>
  </table>`;
}

// ── Add Node ─────────────────────────────────────────────────────────
function addNode() {
  const input = document.getElementById('node-input');
  const name = input.value.trim();
  if (!name) { toast('Enter a location name.', 'err'); return; }
  if (state.nodes.includes(name)) { toast(`"${name}" already exists.`, 'err'); return; }
  state.nodes.push(name);
  state.adjList[name] = [];
  input.value = '';
  refreshSelects();
  toast(`Added "${name}"`, 'ok');
}

// ── Add Edge ─────────────────────────────────────────────────────────
function addEdge() {
  const from = document.getElementById('from-sel').value;
  const to   = document.getElementById('to-sel').value;
  const w    = parseInt(document.getElementById('weight-input').value);

  if (!from || !to)      { toast('Select both locations.', 'err'); return; }
  if (from === to)       { toast('Cannot connect a location to itself.', 'err'); return; }
  if (!w || w < 1)       { toast('Enter a valid distance.', 'err'); return; }
  const dup = state.edges.some(e =>
    (e.from === from && e.to === to) || (e.from === to && e.to === from));
  if (dup) { toast('Road already exists.', 'err'); return; }

  state.edges.push({ from, to, weight: w });
  state.adjList[from].push({ neighbor: to,   weight: w });
  state.adjList[to].push  ({ neighbor: from, weight: w });
  document.getElementById('weight-input').value = '';
  refreshRoads();
  toast(`Road: ${from} ↔ ${to} (${w} km)`, 'ok');
}

// ── Find Route ───────────────────────────────────────────────────────
function findRoute() {
  const start = document.getElementById('start-sel').value;
  const end   = document.getElementById('end-sel').value;
  const sec   = document.getElementById('result-section');
  const box   = document.getElementById('result-box');

  if (!start || !end)   { toast('Select start and destination.', 'err'); return; }
  if (start === end)    { toast('Same start and destination.', 'err'); return; }
  if (state.nodes.length < 2) { toast('Add at least 2 locations.', 'err'); return; }

  const { dist, prev, steps } = dijkstra(state.adjList, state.nodes, start);
  const path = getPath(prev, start, end);
  sec.style.display = '';

  if (!path || dist[end] === Infinity) {
    box.innerHTML = `<div class="no-route">🚫 No route found between <strong>${start}</strong> and <strong>${end}</strong>.</div>`;
    renderSteps(steps, box);
    toast('No route found!', 'err');
    return;
  }

  // Distance card
  let html = `<div class="result-dist">
    <div><div class="label">Shortest Distance</div><div class="big">${dist[end]} km</div></div>
    <div style="text-align:right"><div class="label">Stops</div><div class="big" style="font-size:20px">${path.length - 1}</div></div>
  </div>`;

  // Path
  html += '<div class="path-row">';
  path.forEach((n, i) => {
    const cls = i === 0 ? 'start' : i === path.length - 1 ? 'end' : '';
    html += `<span class="path-node ${cls}">${n}</span>`;
    if (i < path.length - 1) html += `<span class="path-arrow">→</span>`;
  });
  html += '</div>';

  box.innerHTML = html;
  renderSteps(steps, box);
  toast(`Found! ${dist[end]} km`, 'ok');
}

function renderSteps(steps, container) {
  const div = document.createElement('div');
  div.className = 'steps';
  steps.forEach(s => {
    const el = document.createElement('div');
    el.className = `step ${s.type}`;
    el.textContent = s.text;
    div.appendChild(el);
  });
  container.appendChild(div);
}

// ── Load Sample ───────────────────────────────────────────────────────
function loadSample() {
  clearAll(true);
  const nodes = ['Burger Hub', 'North Gate', 'Crossroads', 'South Plaza', 'Delivery Zone'];
  const edges = [
    ['Burger Hub', 'North Gate', 5],
    ['Burger Hub', 'Crossroads', 7],
    ['North Gate', 'Crossroads', 4],
    ['Crossroads', 'South Plaza', 3],
    ['South Plaza', 'Delivery Zone', 4],
    ['North Gate', 'Delivery Zone', 9],
  ];
  nodes.forEach(n => { state.nodes.push(n); state.adjList[n] = []; });
  edges.forEach(([f, t, w]) => {
    state.edges.push({ from: f, to: t, weight: w });
    state.adjList[f].push({ neighbor: t, weight: w });
    state.adjList[t].push({ neighbor: f, weight: w });
  });
  refreshSelects();
  refreshRoads();
  toast('Sample map loaded!', 'ok');
}

// ── Clear ─────────────────────────────────────────────────────────────
function clearAll(silent = false) {
  state.nodes = []; state.adjList = {}; state.edges = [];
  refreshSelects(); refreshRoads();
  document.getElementById('result-section').style.display = 'none';
  document.getElementById('roads-section').style.display  = 'none';
  if (!silent) toast('Cleared.', '');
}

// Enter key on node input
document.getElementById('node-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addNode();
});
