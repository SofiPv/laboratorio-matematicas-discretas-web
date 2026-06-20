const expressions = [
  {
    id: "and",
    title: "P ∧ Q",
    latex: "\\[P \\land Q\\]",
    description: "Conjunción: sólo es verdadera cuando P y Q son verdaderas.",
    variables: ["P", "Q"],
    fn: row => row.P && row.Q,
    steps: ["Se evalúan P y Q.", "La conjunción P ∧ Q sólo es verdadera si ambas proposiciones son verdaderas."]
  },
  {
    id: "or",
    title: "P ∨ Q",
    latex: "\\[P \\lor Q\\]",
    description: "Disyunción inclusiva: es verdadera cuando al menos una proposición es verdadera.",
    variables: ["P", "Q"],
    fn: row => row.P || row.Q,
    steps: ["Se evalúan P y Q.", "La disyunción P ∨ Q es falsa únicamente si ambas son falsas."]
  },
  {
    id: "implication",
    title: "P → Q",
    latex: "\\[P \\rightarrow Q\\]",
    description: "Condicional: sólo es falso cuando P es verdadera y Q es falsa.",
    variables: ["P", "Q"],
    fn: row => !row.P || row.Q,
    steps: ["Se identifica antecedente P y consecuente Q.", "P → Q equivale a ¬P ∨ Q.", "Sólo falla en el caso V → F."]
  },
  {
    id: "biconditional",
    title: "P ↔ Q",
    latex: "\\[P \\leftrightarrow Q\\]",
    description: "Bicondicional: es verdadero cuando P y Q tienen el mismo valor.",
    variables: ["P", "Q"],
    fn: row => row.P === row.Q,
    steps: ["Se comparan los valores de P y Q.", "P ↔ Q es verdadero cuando ambos valores coinciden."]
  },
  {
    id: "xor",
    title: "P ⊕ Q",
    latex: "\\[P \\oplus Q\\]",
    description: "Disyunción exclusiva: es verdadera cuando P y Q son diferentes.",
    variables: ["P", "Q"],
    fn: row => row.P !== row.Q,
    steps: ["Se comparan P y Q.", "P ⊕ Q es verdadero cuando exactamente una proposición es verdadera."]
  },
  {
    id: "compound",
    title: "(P ∧ Q) → R",
    latex: "\\[(P \\land Q) \\rightarrow R\\]",
    description: "Condicional compuesto con tres variables.",
    variables: ["P", "Q", "R"],
    fn: row => !(row.P && row.Q) || row.R,
    steps: ["Se calcula P ∧ Q.", "El resultado funciona como antecedente.", "El condicional es falso sólo si P ∧ Q es verdadero y R es falso."]
  },
  {
    id: "demorgan",
    title: "¬(P ∨ Q) ↔ (¬P ∧ ¬Q)",
    latex: "\\[\\neg(P \\lor Q) \\leftrightarrow (\\neg P \\land \\neg Q)\\]",
    description: "Equivalencia de De Morgan.",
    variables: ["P", "Q"],
    fn: row => (!(row.P || row.Q)) === (!row.P && !row.Q),
    steps: ["Se calcula P ∨ Q y luego se niega.", "Se calculan ¬P y ¬Q.", "Se compara ¬(P ∨ Q) con ¬P ∧ ¬Q."]
  }
];

let tableText = "";

function init() {
  const select = qs("#expressionSelect");
  expressions.forEach(item => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.title;
    select.appendChild(option);
  });

  qs("#generateBtn").addEventListener("click", generate);
  qs("#expressionSelect").addEventListener("change", generate);
  qs("#copyBtn").addEventListener("click", copyTable);
  generate();
}

function selected() {
  return expressions.find(item => item.id === qs("#expressionSelect").value) || expressions[0];
}

function rowsForVariables(variables) {
  const count = Math.pow(2, variables.length);
  const rows = [];

  for (let i = 0; i < count; i++) {
    const row = {};
    variables.forEach((variable, index) => {
      row[variable] = Boolean((i >> (variables.length - index - 1)) & 1);
    });
    rows.push(row);
  }

  return rows;
}

function generate() {
  const item = selected();
  const rows = rowsForVariables(item.variables);
  const results = rows.map(row => item.fn(row));

  setMath(qs("#formulaBox"), item.latex);
  qs("#descriptionBox").textContent = item.description;
  renderTable(item, rows, results);
  renderClassification(results);
  qs("#stepsList").innerHTML = item.steps.map(step => `<li>${step}</li>`).join("");
}

function renderTable(item, rows, results) {
  const table = qs("#truthTable");
  const headers = [...item.variables, item.title];

  table.innerHTML = `
    <thead>
      <tr>${headers.map(header => `<th>${header}</th>`).join("")}</tr>
    </thead>
    <tbody>
      ${rows.map((row, index) => `
        <tr>
          ${item.variables.map(variable => `<td class="${truthClass(row[variable])}">${truthLabel(row[variable])}</td>`).join("")}
          <td class="${truthClass(results[index])}">${truthLabel(results[index])}</td>
        </tr>
      `).join("")}
    </tbody>
  `;

  tableText = [
    headers.join("\t"),
    ...rows.map((row, index) => [
      ...item.variables.map(variable => truthLabel(row[variable])),
      truthLabel(results[index])
    ].join("\t"))
  ].join("\n");
}

function renderClassification(results) {
  const allTrue = results.every(Boolean);
  const allFalse = results.every(value => !value);
  const box = qs("#classificationBox");

  if (allTrue) {
    box.className = "feedback success";
    box.textContent = "La proposición es una tautología.";
  } else if (allFalse) {
    box.className = "feedback error";
    box.textContent = "La proposición es una contradicción.";
  } else {
    box.className = "feedback warning";
    box.textContent = "La proposición es una contingencia.";
  }
}

async function copyTable() {
  await navigator.clipboard.writeText(tableText);
  qs("#copyBtn").textContent = "Copiado";
  setTimeout(() => qs("#copyBtn").textContent = "Copiar tabla", 1200);
}

init();
