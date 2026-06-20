const canvas = qs("#graphCanvas");
const ctx = canvas.getContext("2d");

function parseEdges(text) {
  return String(text)
    .split(/[,;\n]+/)
    .map(part => part.trim())
    .filter(Boolean)
    .map(part => {
      const pieces = part.split(/[->]+/).map(item => item.trim()).filter(Boolean);
      return pieces.length >= 2 ? [pieces[0], pieces[1]] : null;
    })
    .filter(Boolean);
}

function buildGraph() {
  const edges = parseEdges(qs("#edgesInput").value);
  const directed = qs("#directedSelect").value === "directed";
  const nodes = Array.from(new Set(edges.flat())).sort();
  const adjacency = new Map(nodes.map(node => [node, []]));

  edges.forEach(([a, b]) => {
    adjacency.get(a).push(b);
    if (!directed) adjacency.get(b).push(a);
  });

  return { nodes, edges, adjacency, directed };
}

function drawGraph() {
  const graph = buildGraph();
  const start = qs("#startInput").value.trim() || graph.nodes[0];

  drawGraphCanvas(graph);
  renderStats(graph, start);
  renderAdjacency(graph);
  renderTraversals(graph, start);
}

function drawGraphCanvas(graph) {
  drawGrid(ctx, canvas, "Grafo");

  const cx = canvas.width / 2;
  const cy = canvas.height / 2 + 25;
  const radius = 210;
  const positions = {};

  graph.nodes.forEach((node, index) => {
    const angle = (Math.PI * 2 * index) / graph.nodes.length - Math.PI / 2;
    positions[node] = {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius
    };
  });

  ctx.save();
  graph.edges.forEach(([a, b]) => {
    const p1 = positions[a];
    const p2 = positions[b];
    drawEdge(p1, p2, graph.directed);
  });

  graph.nodes.forEach(node => {
    const p = positions[node];
    ctx.fillStyle = "#2563eb";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px Segoe UI";
    ctx.fillText(node, p.x - 6, p.y + 6);
  });

  ctx.restore();
}

function drawEdge(p1, p2, directed) {
  line(ctx, p1.x, p1.y, p2.x, p2.y, "#64748b", 3);

  if (!directed) return;

  const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  const x = p2.x - Math.cos(angle) * 34;
  const y = p2.y - Math.sin(angle) * 34;

  ctx.save();
  ctx.fillStyle = "#64748b";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 12 * Math.cos(angle - Math.PI / 6), y - 12 * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x - 12 * Math.cos(angle + Math.PI / 6), y - 12 * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function bfs(graph, start) {
  if (!graph.adjacency.has(start)) return [];

  const visited = new Set([start]);
  const queue = [start];
  const order = [];

  while (queue.length) {
    const node = queue.shift();
    order.push(node);

    graph.adjacency.get(node).forEach(next => {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    });
  }

  return order;
}

function dfs(graph, start) {
  if (!graph.adjacency.has(start)) return [];

  const visited = new Set();
  const order = [];

  function visit(node) {
    visited.add(node);
    order.push(node);

    graph.adjacency.get(node).forEach(next => {
      if (!visited.has(next)) visit(next);
    });
  }

  visit(start);
  return order;
}

function renderTraversals(graph, start) {
  const bfsOrder = bfs(graph, start);
  const dfsOrder = dfs(graph, start);

  qs("#traversalBox").className = "feedback success";
  qs("#traversalBox").innerHTML = `
    Inicio: <strong>${start}</strong><br>
    BFS: <strong>${bfsOrder.join(" → ") || "No disponible"}</strong><br>
    DFS: <strong>${dfsOrder.join(" → ") || "No disponible"}</strong>
  `;
}

function isConnected(graph) {
  if (!graph.nodes.length) return false;
  const order = bfs(graph, graph.nodes[0]);
  return order.length === graph.nodes.length;
}

function hasCycleUndirected(graph) {
  const visited = new Set();

  function visit(node, parent) {
    visited.add(node);

    for (const next of graph.adjacency.get(node)) {
      if (!visited.has(next)) {
        if (visit(next, node)) return true;
      } else if (next !== parent) {
        return true;
      }
    }

    return false;
  }

  for (const node of graph.nodes) {
    if (!visited.has(node) && visit(node, null)) return true;
  }

  return false;
}

function renderStats(graph, start) {
  const connected = graph.directed ? "—" : (isConnected(graph) ? "Sí" : "No");
  const cycles = graph.directed ? "—" : (hasCycleUndirected(graph) ? "Sí" : "No");
  const tree = !graph.directed && isConnected(graph) && graph.edges.length === graph.nodes.length - 1;

  qs("#nodeCount").textContent = graph.nodes.length;
  qs("#edgeCount").textContent = graph.edges.length;
  qs("#connectedStat").textContent = connected;
  qs("#treeStat").textContent = graph.directed ? "—" : (tree ? "Sí" : "No");
  qs("#cycleStat").textContent = cycles;
  qs("#typeStat").textContent = graph.directed ? "Dirigido" : "No dirigido";
}

function renderAdjacency(graph) {
  qs("#adjacencyTable").innerHTML = graph.nodes.map(node => {
    const adjacent = graph.adjacency.get(node);
    return `<tr><td>${node}</td><td>${adjacent.join(", ") || "—"}</td><td>${adjacent.length}</td></tr>`;
  }).join("");
}

qs("#drawBtn").addEventListener("click", drawGraph);
qs("#directedSelect").addEventListener("change", drawGraph);
qs("#exampleTreeBtn").addEventListener("click", () => {
  qs("#edgesInput").value = "A-B, A-C, B-D, B-E, C-F, C-G";
  qs("#startInput").value = "A";
  qs("#directedSelect").value = "undirected";
  drawGraph();
});

drawGraph();
