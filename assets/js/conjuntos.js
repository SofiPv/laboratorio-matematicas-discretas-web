const canvas = qs("#vennCanvas");
const ctx = canvas.getContext("2d");
let resultText = "";

function readSets() {
  const U = parseSet(qs("#universalInput").value);
  const A = parseSet(qs("#setAInput").value);
  const B = parseSet(qs("#setBInput").value);

  const normalizedU = union(U, union(A, B));
  return { U: normalizedU, A, B };
}

function solveSets() {
  const { U, A, B } = readSets();
  const op = qs("#operationSelect").value;

  const onlyA = difference(A, B);
  const onlyB = difference(B, A);
  const both = intersection(A, B);
  const outside = difference(U, union(A, B));

  let result = [];
  let label = "";

  if (op === "union") {
    result = union(A, B);
    label = "A ∪ B";
  } else if (op === "intersection") {
    result = both;
    label = "A ∩ B";
  } else if (op === "differenceAB") {
    result = onlyA;
    label = "A - B";
  } else if (op === "differenceBA") {
    result = onlyB;
    label = "B - A";
  } else if (op === "complementA") {
    result = complement(U, A);
    label = "A'";
  } else {
    result = union(onlyA, onlyB);
    label = "A △ B";
  }

  resultText = `${label} = ${setText(result)}`;
  qs("#resultBox").className = "feedback success";
  qs("#resultBox").textContent = resultText;

  renderStats(U, A, B, both);
  renderRegionTable(onlyA, onlyB, both, outside);
  drawVenn(A, B, onlyA, onlyB, both, outside, label, result);
}

function isSubset(a, b) {
  const bSet = new Set(b.map(item => item.toLowerCase()));
  return a.every(item => bSet.has(item.toLowerCase()));
}

function renderStats(U, A, B, both) {
  qs("#uSize").textContent = U.length;
  qs("#aSize").textContent = A.length;
  qs("#bSize").textContent = B.length;
  qs("#intersectionSize").textContent = both.length;
  qs("#subsetAB").textContent = isSubset(A, B) ? "Sí" : "No";
  qs("#subsetBA").textContent = isSubset(B, A) ? "Sí" : "No";
}

function renderRegionTable(onlyA, onlyB, both, outside) {
  qs("#regionTable").innerHTML = `
    <tr><td>Sólo A</td><td>${setText(onlyA)}</td></tr>
    <tr><td>A ∩ B</td><td>${setText(both)}</td></tr>
    <tr><td>Sólo B</td><td>${setText(onlyB)}</td></tr>
    <tr><td>Fuera de A ∪ B</td><td>${setText(outside)}</td></tr>
  `;
}

function drawVenn(A, B, onlyA, onlyB, both, outside, label, result) {
  drawGrid(ctx, canvas, "Diagrama de Venn");

  ctx.save();
  ctx.strokeStyle = "#121a2a";
  ctx.lineWidth = 2;
  ctx.strokeRect(90, 100, 800, 420);
  ctx.fillStyle = "#121a2a";
  ctx.font = "bold 18px Segoe UI";
  ctx.fillText("U", 108, 130);

  circle(ctx, 390, 315, 165, "A", "#2563eb", "rgba(37, 99, 235, 0.14)");
  circle(ctx, 585, 315, 165, "B", "#7c3aed", "rgba(124, 58, 237, 0.14)");

  ctx.fillStyle = "#121a2a";
  ctx.font = "15px Segoe UI";

  drawItems(onlyA, 300, 315);
  drawItems(both, 490, 315);
  drawItems(onlyB, 680, 315);
  drawItems(outside, 160, 470);

  ctx.font = "bold 16px Segoe UI";
  ctx.fillText(`${label} = ${setText(result)}`, 100, 565);
  ctx.restore();
}

function drawItems(items, x, y) {
  const text = items.length ? items.join(", ") : "∅";
  const lines = splitText(text, 22);
  lines.forEach((lineText, index) => {
    ctx.fillText(lineText, x - 65, y + index * 20);
  });
}

function splitText(text, max) {
  const words = text.split(", ");
  const lines = [];
  let current = "";

  words.forEach(word => {
    const next = current ? current + ", " + word : word;
    if (next.length > max) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) lines.push(current);
  return lines;
}

async function copyResult() {
  await navigator.clipboard.writeText(resultText);
  qs("#copyBtn").textContent = "Copiado";
  setTimeout(() => qs("#copyBtn").textContent = "Copiar resultado", 1200);
}

qs("#solveBtn").addEventListener("click", solveSets);
qs("#operationSelect").addEventListener("change", solveSets);
qs("#copyBtn").addEventListener("click", copyResult);
solveSets();
