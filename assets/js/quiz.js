const questions = [
  {
    prompt: "¿Cuándo es verdadera la conjunción P ∧ Q?",
    options: ["Cuando al menos una es verdadera", "Sólo cuando P y Q son verdaderas", "Sólo cuando P es falsa", "Siempre"],
    correct: "Sólo cuando P y Q son verdaderas",
    explanation: "La conjunción exige que ambas proposiciones sean verdaderas."
  },
  {
    prompt: "¿Cuándo es falso el condicional P → Q?",
    options: ["Cuando P es verdadera y Q es falsa", "Cuando P es falsa y Q es verdadera", "Cuando ambas son falsas", "Nunca"],
    correct: "Cuando P es verdadera y Q es falsa",
    explanation: "El único caso falso del condicional es V → F."
  },
  {
    prompt: "Si A={1,2,3} y B={3,4}, ¿cuál es A ∩ B?",
    options: ["{1,2,3,4}", "{3}", "{1,2}", "{4}"],
    correct: "{3}",
    explanation: "La intersección conserva los elementos comunes."
  },
  {
    prompt: "¿Qué ley booleana simplifica A + AB como A?",
    options: ["Absorción", "Complemento", "De Morgan", "Conmutativa"],
    correct: "Absorción",
    explanation: "La ley de absorción establece A + AB = A."
  },
  {
    prompt: "¿Qué compuerta produce verdadero cuando exactamente una entrada es verdadera?",
    options: ["AND", "OR", "XOR", "NOR"],
    correct: "XOR",
    explanation: "XOR representa disyunción exclusiva."
  },
  {
    prompt: "En un grafo no dirigido, un árbol conectado con n nodos tiene:",
    options: ["n aristas", "n-1 aristas", "2n aristas", "0 aristas"],
    correct: "n-1 aristas",
    explanation: "Un árbol conectado y acíclico con n nodos tiene n-1 aristas."
  }
];

function renderQuiz() {
  qs("#quizArea").innerHTML = questions.map((question, index) => `
    <article class="quiz-question">
      <h3>Pregunta ${index + 1}</h3>
      <p>${question.prompt}</p>
      <div class="quiz-options">
        ${question.options.map(option => `
          <label>
            <input type="radio" name="q-${index}" value="${escapeHtml(option)}">
            <span>${option}</span>
          </label>
        `).join("")}
      </div>
    </article>
  `).join("");

  qs("#resultBox").className = "feedback";
  qs("#resultBox").textContent = "Responde todas las preguntas y presiona Calificar.";
}

function gradeQuiz() {
  let score = 0;
  const feedback = [];

  questions.forEach((question, index) => {
    const selected = document.querySelector(`input[name="q-${index}"]:checked`);
    const answer = selected ? selected.value : "";
    const ok = answer === question.correct;

    if (ok) score++;

    feedback.push(`${ok ? "✅" : "❌"} Pregunta ${index + 1}: ${ok ? "correcta" : `respuesta correcta: ${question.correct}`}. ${question.explanation}`);
  });

  const percent = Math.round((score / questions.length) * 100);
  qs("#resultBox").className = percent >= 70 ? "feedback success" : "feedback warning";
  qs("#resultBox").innerHTML = `Puntaje: <strong>${score}/${questions.length}</strong> (${percent}%).<br><br>${feedback.join("<br>")}`;
}

qs("#gradeBtn").addEventListener("click", gradeQuiz);
qs("#resetBtn").addEventListener("click", renderQuiz);
renderQuiz();
