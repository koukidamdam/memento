(function randomizeQuiz() {
  function shuffle(items) {
    for (let index = items.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
    }

    return items;
  }

  const questions = [...document.querySelectorAll(".question")];
  const quiz = questions[0] && questions[0].parentElement;
  const submitButton = quiz && quiz.querySelector('button[type="submit"]');

  if (quiz && submitButton) {
    shuffle(questions).forEach((question, index) => {
      const number = question.querySelector("legend span");
      if (number) number.textContent = String(index + 1);
      quiz.insertBefore(question, submitButton);
    });
  }

  questions.forEach((question) => {
    const choices = [...question.querySelectorAll(".answer-option")];
    shuffle(choices).forEach((choice) => question.append(choice));

    question.querySelectorAll("select").forEach((select) => {
      const placeholder = [...select.options].filter((option) => option.value === "");
      const answers = [...select.options].filter((option) => option.value !== "");
      select.replaceChildren(...placeholder, ...shuffle(answers));
    });
  });
}());
