// dijkstra.js — Core shortest path algorithm

function dijkstra(adjList, nodes, source) {
  const dist = {}, prev = {}, visited = new Set(), steps = [];

  for (const n of nodes) { dist[n] = Infinity; prev[n] = null; }
  dist[source] = 0;
  steps.push({ text: `Start: set dist[${source}] = 0, all others = ∞`, type: 'highlight' });

  const unvisited = new Set(nodes);
  let iter = 0;

  while (unvisited.size > 0) {
    // Pick unvisited node with smallest distance
    let u = null;
    for (const n of unvisited) {
      if (u === null || dist[n] < dist[u]) u = n;
    }
    if (dist[u] === Infinity) break; // remaining nodes unreachable
    unvisited.delete(u);
    visited.add(u);
    iter++;
    steps.push({ text: `Step ${iter}: Visit "${u}" (dist = ${dist[u]} km)`, type: 'highlight' });

    for (const { neighbor, weight } of (adjList[u] || [])) {
      if (visited.has(neighbor)) continue;
      const alt = dist[u] + weight;
      if (alt < dist[neighbor]) {
        const old = dist[neighbor] === Infinity ? '∞' : dist[neighbor];
        dist[neighbor] = alt;
        prev[neighbor] = u;
        steps.push({ text: `  Update ${neighbor}: ${old} → ${alt} km via ${u}`, type: 'done' });
      } else {
        steps.push({ text: `  Skip ${neighbor}: current ${dist[neighbor]} ≤ ${alt}`, type: '' });
      }
    }
  }

  steps.push({ text: `Done! Processed ${iter} node(s).`, type: 'done' });
  return { dist, prev, steps };
}

function getPath(prev, source, target) {
  const path = [];
  let cur = target;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
    if (cur === undefined) return null;
  }
  return path[0] === source ? path : null;
}
