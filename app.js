let vocab = [];
let quizGroups = [];
let quiz = [];
let currentIndex = 0;
let score = 0;
let answered = false;
let missedCards = [];

const quizSelect = document.getElementById("quizSelect");
const modeSelect = document.getElementById("modeSelect");
const newQuizBtn = document.getElementById("newQuizBtn");
const nextBtn = document.getElementById("nextBtn");

const progressEl = document.getElementById("progress");
const scoreEl = document.getElementById("score");
const promptLabelEl = document.getElementById("promptLabel");
const questionEl = document.getElementById("question");
const choicesEl = document.getElementById("choices");
const feedbackEl = document.getElementById("feedback");

async function loadVocab() {
  const response = await fetch("hsk6_vocab.json");
  vocab = await response.json();

  vocab.sort((a, b) => a.pinyin.localeCompare(b.pinyin));

  makeQuizGroups();
  populateQuizMenu();
  startNewQuiz();
}

function makeQuizGroups() {
  quizGroups = [];

  for (let i = 0; i < vocab.length; i += 50) {
    quizGroups.push(vocab.slice(i, i + 50));
  }
}

function populateQuizMenu() {
  quizSelect.innerHTML = "";

  quizGroups.forEach((group, index) => {
    const first = group[0];
    const last = group[group.length - 1];

    const option = document.createElement("option");
    option.value = index;
    option.textContent = `Quiz ${index + 1}: ${first.pinyin} — ${last.pinyin}`;

    quizSelect.appendChild(option);
  });
}

function startNewQuiz() {
  const selectedGroup = Number(quizSelect.value);

  // Copy + shuffle the selected quiz group
  quiz = shuffle([...quizGroups[selectedGroup]]);

  currentIndex = 0;
  score = 0;
  answered = false;

  showQuestion();
  missedCards = [];
}

function getModeFields(card) {
  const mode = modeSelect.value;

  if (mode === "zh-en") {
    return {
      label: "Choose the correct English meaning:",
      question: card.word,
      answer: card.translation,
      choiceField: "translation"
    };
  }

  if (mode === "en-zh") {
    return {
      label: "Choose the correct Chinese word:",
      question: card.translation,
      answer: card.word,
      choiceField: "word"
    };
  }

  if (mode === "py-zh") {
    return {
      label: "Choose the correct Chinese word:",
      question: card.pinyin,
      answer: card.word,
      choiceField: "word"
    };
  }

  if (mode === "py-en") {
    return {
      label: "Choose the correct English meaning:",
      question: card.pinyin,
      answer: card.translation,
      choiceField: "translation"
    };
  }
}

function showQuestion() {
  answered = false;
  nextBtn.classList.add("hidden");
  feedbackEl.textContent = "";
  choicesEl.innerHTML = "";

  const card = quiz[currentIndex];
  const fields = getModeFields(card);

  promptLabelEl.textContent = fields.label;
  questionEl.textContent = fields.question;

  progressEl.textContent = `Question ${currentIndex + 1} / ${quiz.length}`;
  scoreEl.textContent = `Score: ${score}`;

  const options = makeOptions(card, fields.choiceField);

  options.forEach(option => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.textContent = option;
    btn.addEventListener("click", () => chooseAnswer(btn, option, fields.answer));
    choicesEl.appendChild(btn);
  });
}

function makeOptions(correctCard, field) {
  const correctAnswer = correctCard[field];

  const wrongAnswers = shuffle(
    vocab
      .filter(card => card[field] !== correctAnswer)
      .map(card => card[field])
  ).slice(0, 3);

  return shuffle([correctAnswer, ...wrongAnswers]);
}

function chooseAnswer(button, selected, correct) {
  if (answered) return;

  answered = true;

  const allButtons = document.querySelectorAll(".choice");

  allButtons.forEach(btn => {
    btn.disabled = true;

    if (btn.textContent === correct) {
      btn.classList.add("correct");
    }
  });

  if (selected === correct) {
  score++;
  button.classList.add("correct");
  feedbackEl.textContent = "Correct!";
} else {
  missedCards.push(quiz[currentIndex]);
  button.classList.add("wrong");
  feedbackEl.textContent = `Not quite. Correct answer: ${correct}`;
}

  scoreEl.textContent = `Score: ${score}`;
  nextBtn.classList.remove("hidden");
}

function nextQuestion() {
  currentIndex++;

  if (currentIndex >= quiz.length) {
    showResults();
  } else {
    showQuestion();
  }
}

function showResults() {
  questionEl.textContent = "Quiz complete!";
  promptLabelEl.textContent = "";
  choicesEl.innerHTML = "";

  feedbackEl.innerHTML = `
    Final score: ${score} / ${quiz.length}<br>
    Missed questions: ${missedCards.length}
  `;

  progressEl.textContent = "Finished";
  nextBtn.classList.add("hidden");

  if (missedCards.length > 0) {
    const reviewBtn = document.createElement("button");
    reviewBtn.textContent = "Review Missed Questions";
    reviewBtn.className = "next";
    reviewBtn.addEventListener("click", startMissedReview);
    choicesEl.appendChild(reviewBtn);
  }
}
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function startMissedReview() {
  quiz = shuffle([...missedCards]);
  missedCards = [];
  currentIndex = 0;
  score = 0;
  answered = false;
  showQuestion();
}

quizSelect.addEventListener("change", startNewQuiz);
modeSelect.addEventListener("change", startNewQuiz);
newQuizBtn.addEventListener("click", startNewQuiz);
nextBtn.addEventListener("click", nextQuestion);

loadVocab();
document.addEventListener("keydown", event => {
  const choices = [...document.querySelectorAll(".choice")];

  if (event.key >= "1" && event.key <= "4" && !answered) {
    const choiceIndex = Number(event.key) - 1;
    if (choices[choiceIndex]) {
      choices[choiceIndex].click();
    }
  }

  if (event.key === "Enter" && answered) {
    nextBtn.click();
  }
});