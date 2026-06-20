const cases = [
  {
    id: "absorption",
    title: "A + AB",
    original: "\\[A + AB\\]",
    simplified: "\\[A\\]",
    variables: ["A", "B"],
    originalFn: row => row.A || (row.A && row.B),
    simplifiedFn: row => row.A,
    steps: [
      "Se factoriza A: A + AB = A(1 + B).",
      "Por dominación: 1 + B = 1.",
      "Por identidad: A · 1 = A.",
      "Resultado: A."
    ]
  },
  {
    id: "demorgan",
    title: "¬(A + B)",
    original: "\\[\\neg(A + B)\\]",
    simplified: "\\[\\neg A \\cdot \\neg B\\]",
    variables: ["A", "B"],
    originalFn: row => !(row.A || row.B),
    simplifiedFn: row => !row.A && !row.B,
    steps: [
      "Se identifica la negación de una suma lógica.",
      "Por De Morgan: ¬(A + B) = ¬A · ¬B.",
      "Resultado: ¬A · ¬B."
    ]
  },
  {
    id: "complement",
    title: "A · ¬A + B",
    original: "\\[A\\neg A + B\\]",
    simplified: "\\[B\\]",
    variables: ["A", "B"],
    originalFn: row => (row.A && !row.A) || row.B,
    simplifiedFn: row => row.B,
    steps: [
      "Por complemento: A · ¬A = 0.",
      "La expresión queda 0 + B.",
      "Por identidad: 0 + B = B.",
      "Resultado: B."
    ]
  },
  {
    id: "idempotent",
    title: "A + A + AB",
    original: "\\[A + A + AB\\]",
    simplified: "\\[A\\]",
    variables: ["A", "B"],
    originalFn: row => row.A || row.A || (row.A && row.B),
    simplifiedFn: row => row.A,
    steps: [
      "Por idempotencia: A + A = A.",
      "La expresión queda A + AB.",
      "Por absorción: A + AB = A.",
      "Resultado: A."
    ]
  },
  {
    id: "threevar",
    title: "AB + A¬B + AC",
    original: "\\[AB + A\\neg B + AC\\]",
    simplified: "\\[A\\]",
    variables: ["A", "B", "C"],
    originalFn: row => (row.A && row.B) || (row.A && !row.B) || (row.A && row.C),
    simplifiedFn: row => row.A,
    steps: [
      "Se agrupan los dos primeros términos: AB + A¬B.",
      "Se factoriza A: A(B + ¬B).",
      "Por complemento: B + ¬B = 1.",
      "La expresión queda A + AC.",
      "Por absorción: A + AC = A.",
      "Resultado: A."
    ]
  }
];

let copiedText = "";

function init() {
  cases.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.title;
    qs("#caseSelect").appendChild(option);
  });

  qs("#solveBtn").addEventListener("click", renderCase);
  qs("#caseSelect").addEventListener("change", renderCase);
  qs("#copyBtn").addEventListener("click", copySteps);
  renderCase();
}

function selected() {
  return cases.find(item => item.id === qs("#caseSelect").value) || cases[0];
}

function renderCase() {
  const item = selected();
  setMath(qs("#originalBox"), item.original);
  setMath(qs("#simplifiedBox"), item.simplified);
  qs("#stepsList").innerHTML = item.steps.map(step => `<li>${step}</li>`).join("");
  renderTruthTable(item);

  copiedText = [
    item.title,
    "Original: " + item.original.replaceAll("\\[", "").replaceAll("\\]", ""),
    "Simplificada: " + item.simplified.replaceAll("\\[", "").replaceAll("\\]", ""),
    "",
    "Pasos:",
    ...item.steps.map((step, index) => `${index + 1}. ${step}`)
  ].join("\n");
}

function rowsForVariables(variables) {
  const rows = [];
  const count = Math.pow(2, variables.length);

  for (let i = 0; i < count; i++) {
    const row = {};
    variables.forEach((variable, index) => {
      row[variable] = Boolean((i >> (variables.length - index - 1)) & 1);
    });
    rows.push(row);
  }

  return rows;
}

function renderTruthTable(item) {
  const rows = rowsForVariables(item.variables);
  const table = qs("#truthTable");

  table.innerHTML = `
    <thead>
      <tr>
        ${item.variables.map(variable => `<th>${variable}</th>`).join("")}
        <th>Original</th>
        <th>Simplificada</th>
        <th>Equiv.</th>
      </tr>
    </thead>
    <tbody>
      ${rows.map(row => {
        const original = item.originalFn(row);
        const simplified = item.simplifiedFn(row);
        return `
          <tr>
            ${item.variables.map(variable => `<td class="${truthClass(row[variable])}">${truthLabel(row[variable])}</td>`).join("")}
            <td class="${truthClass(original)}">${truthLabel(original)}</td>
            <td class="${truthClass(simplified)}">${truthLabel(simplified)}</td>
            <td>${original === simplified ? "✓" : "×"}</td>
          </tr>
        `;
      }).join("")}
    </tbody>
  `;
}

async function copySteps() {
  await navigator.clipboard.writeText(copiedText);
  qs("#copyBtn").textContent = "Copiado";
  setTimeout(() => qs("#copyBtn").textContent = "Copiar pasos", 1200);
}

init();
