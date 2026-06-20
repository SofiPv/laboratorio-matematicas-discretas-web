function qs(selector) {
  return document.querySelector(selector);
}

function qsa(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function format(value, digits = 4) {
  if (!Number.isFinite(value)) return "No definido";
  const rounded = Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  if (Object.is(rounded, -0)) return "0";
  return String(rounded);
}

function normalizeToken(value) {
  return String(value).trim().toUpperCase();
}

function parseSet(text) {
  const clean = String(text || "")
    .replace(/[{}]/g, "")
    .trim();

  if (!clean) return [];

  const seen = new Set();
  return clean
    .split(/[,;\s]+/)
    .map(item => item.trim())
    .filter(Boolean)
    .filter(item => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function union(a, b) {
  return Array.from(new Set([...a, ...b]));
}

function intersection(a, b) {
  const bSet = new Set(b.map(item => item.toLowerCase()));
  return a.filter(item => bSet.has(item.toLowerCase()));
}

function difference(a, b) {
  const bSet = new Set(b.map(item => item.toLowerCase()));
  return a.filter(item => !bSet.has(item.toLowerCase()));
}

function complement(universal, a) {
  return difference(universal, a);
}

function setText(values) {
  return "{ " + values.join(", ") + " }";
}

function truth(value) {
  return Boolean(value);
}

function truthLabel(value) {
  return value ? "V" : "F";
}

function truthClass(value) {
  return value ? "truth-true" : "truth-false";
}

function boolToInt(value) {
  return value ? 1 : 0;
}

function drawGrid(ctx, canvas, title) {
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = "#e7eef8";
  ctx.lineWidth = 1;

  for (let x = 50; x <= width - 50; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 50);
    ctx.lineTo(x, height - 50);
    ctx.stroke();
  }

  for (let y = 50; y <= height - 50; y += 50) {
    ctx.beginPath();
    ctx.moveTo(50, y);
    ctx.lineTo(width - 50, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#121a2a";
  ctx.font = "bold 18px Segoe UI";
  ctx.fillText(title, 22, 34);

  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color = "#121a2a", width = 2, dash = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function circle(ctx, x, y, radius, label, color = "#2563eb", fill = "rgba(37, 99, 235, 0.12)") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = fill;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = "bold 18px Segoe UI";
  ctx.fillText(label, x - radius + 14, y - radius + 24);
  ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius, fill, stroke = "#d9e4f2") {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

function renderMath(element) {
  if (window.MathJax) {
    MathJax.typesetPromise([element]);
  }
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
