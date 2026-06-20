const canvas = qs("#circuitCanvas");
const ctx = canvas.getContext("2d");

const circuits = [
  {
    id: "and",
    name: "A AND B",
    expression: "A ∧ B",
    variables: ["A", "B"],
    fn: row => row.A && row.B,
    gates: [{ type: "AND", inputs: ["A", "B"], output: "S" }]
  },
  {
    id: "or",
    name: "A OR B",
    expression: "A ∨ B",
    variables: ["A", "B"],
    fn: row => row.A || row.B,
    gates: [{ type: "OR", inputs: ["A", "B"], output: "S" }]
  },
  {
    id: "nand",
    name: "A NAND B",
    expression: "¬(A ∧ B)",
    variables: ["A", "B"],
    fn: row => !(row.A && row.B),
    gates: [{ type: "NAND", inputs: ["A", "B"], output: "S" }]
  },
  {
    id: "xor",
    name: "A XOR B",
    expression: "A ⊕ B",
    variables: ["A", "B"],
    fn: row => row.A !== row.B,
    gates: [{ type: "XOR", inputs: ["A", "B"], output: "S" }]
  },
  {
    id: "combined",
    name: "(A AND B) OR NOT C",
    expression: "(A ∧ B) ∨ ¬C",
    variables: ["A", "B", "C"],
    fn: row => (row.A && row.B) || !row.C,
    gates: [
      { type: "AND", inputs: ["A", "B"], output: "X" },
      { type: "NOT", inputs: ["C"], output: "Y" },
      { type: "OR", inputs: ["X", "Y"], output: "S" }
    ]
  }
];

function init() {
  circuits.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    qs("#circuitSelect").appendChild(option);
  });

  qs("#simulateBtn").addEventListener("click", simulate);
  qs("#truthBtn").addEventListener("click", renderTruthTable);
  qs("#circuitSelect").addEventListener("change", () => {
    simulate();
    renderTruthTable();
  });

  ["#inputA", "#inputB", "#inputC"].forEach(id => qs(id).addEventListener("change", simulate));

  simulate();
  renderTruthTable();
}

function selected() {
  return circuits.find(item => item.id === qs("#circuitSelect").value) || circuits[0];
}

function currentInputs() {
  return {
    A: qs("#inputA").checked,
    B: qs("#inputB").checked,
    C: qs("#inputC").checked
  };
}

function simulate() {
  const circuit = selected();
  const row = currentInputs();
  const output = circuit.fn(row);

  qs("#outputBox").className = output ? "feedback success" : "feedback error";
  qs("#outputBox").innerHTML = `
    Circuito: <strong>${circuit.expression}</strong><br>
    A=${truthLabel(row.A)}, B=${truthLabel(row.B)}, C=${truthLabel(row.C)}<br>
    Salida S=<strong>${truthLabel(output)}</strong>
  `;

  drawCircuit(circuit, row, output);
}

function drawCircuit(circuit, row, output) {
  drawGrid(ctx, canvas, "Circuito lógico");

  ctx.save();
  ctx.font = "bold 16px Segoe UI";
  ctx.fillStyle = "#121a2a";
  ctx.fillText(`Expresión: ${circuit.expression}`, 24, 62);

  if (circuit.id !== "combined") {
    drawSingleGate(circuit, row, output);
  } else {
    drawCombinedCircuit(row, output);
  }

  ctx.restore();
}

function drawSingleGate(circuit, row, output) {
  const gate = circuit.gates[0];
  const inputs = gate.inputs;

  drawInput(inputs[0], row[inputs[0]], 120, 250);
  drawInput(inputs[1], row[inputs[1]], 120, 350);

  line(ctx, 170, 250, 380, 250, valueColor(row[inputs[0]]), 4);
  line(ctx, 170, 350, 380, 350, valueColor(row[inputs[1]]), 4);

  drawGate(gate.type, 380, 230, 160, 140);
  line(ctx, 540, 300, 780, 300, valueColor(output), 4);
  drawOutput(output, 800, 300);
}

function drawCombinedCircuit(row, output) {
  const x = row.A && row.B;
  const y = !row.C;

  drawInput("A", row.A, 90, 190);
  drawInput("B", row.B, 90, 270);
  drawInput("C", row.C, 90, 430);

  line(ctx, 140, 190, 285, 190, valueColor(row.A), 4);
  line(ctx, 140, 270, 285, 270, valueColor(row.B), 4);
  drawGate("AND", 285, 160, 140, 140);

  line(ctx, 425, 230, 590, 230, valueColor(x), 4);

  line(ctx, 140, 430, 285, 430, valueColor(row.C), 4);
  drawGate("NOT", 285, 390, 140, 90);
  line(ctx, 425, 435, 590, 365, valueColor(y), 4);

  drawGate("OR", 590, 260, 150, 140);
  line(ctx, 740, 330, 850, 330, valueColor(output), 4);
  drawOutput(output, 870, 330);

  ctx.fillStyle = "#121a2a";
  ctx.font = "13px Segoe UI";
  ctx.fillText(`X=A∧B=${truthLabel(x)}`, 460, 218);
  ctx.fillText(`Y=¬C=${truthLabel(y)}`, 460, 395);
}

function drawInput(label, value, x, y) {
  ctx.save();
  ctx.fillStyle = valueColor(value);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 16px Segoe UI";
  ctx.fillText(label, x - 5, y + 5);

  ctx.fillStyle = "#121a2a";
  ctx.font = "13px Segoe UI";
  ctx.fillText(truthLabel(value), x - 6, y + 45);
  ctx.restore();
}

function drawOutput(value, x, y) {
  ctx.save();
  ctx.fillStyle = valueColor(value);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 16px Segoe UI";
  ctx.fillText("S", x - 5, y + 5);
  ctx.restore();
}

function drawGate(type, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 18, "#eff6ff", "#2563eb");
  ctx.save();
  ctx.fillStyle = "#1d4ed8";
  ctx.font = "bold 20px Segoe UI";
  ctx.fillText(type, x + 34, y + h / 2 + 7);
  ctx.restore();
}

function valueColor(value) {
  return value ? "#15803d" : "#dc2626";
}

function renderTruthTable() {
  const circuit = selected();
  const variables = circuit.variables;
  const count = Math.pow(2, variables.length);
  const rows = [];

  for (let i = 0; i < count; i++) {
    const row = {};
    variables.forEach((variable, index) => {
      row[variable] = Boolean((i >> (variables.length - index - 1)) & 1);
    });
    rows.push(row);
  }

  qs("#truthTable").innerHTML = `
    <thead>
      <tr>${variables.map(v => `<th>${v}</th>`).join("")}<th>S</th></tr>
    </thead>
    <tbody>
      ${rows.map(row => {
        const out = circuit.fn(row);
        return `
          <tr>
            ${variables.map(v => `<td class="${truthClass(row[v])}">${truthLabel(row[v])}</td>`).join("")}
            <td class="${truthClass(out)}">${truthLabel(out)}</td>
          </tr>
        `;
      }).join("")}
    </tbody>
  `;
}

init();
