const primaryCourseData = [
  ...window.primaryMathLessons,
  ...window.primaryFrenchLessons,
  ...window.primaryHistoryLessons,
  ...window.secondaryCourseLessons,
  ...window.otherSecondaryLessons,
  ...window.extraSecondaryLessons,
  ...window.minimumSupplementLessons,
  ...window.additionalCourseLessons,
  ...window.fivePerSubjectCourseLessons
];
const primaryLevelNames = {
  cp: "CP",
  ce1: "CE1",
  ce2: "CE2",
  cm1: "CM1",
  cm2: "CM2",
  ...window.secondaryLevelNames
};
const courseParameters = new URLSearchParams(window.location.search);
const selectedLevel = courseParameters.get("classe");
const selectedLesson = primaryCourseData.find((lesson) =>
  lesson.id === courseParameters.get("notion") &&
  window.schoolSubjectsByLevel[selectedLevel]?.includes(lesson.subject)
);
const selectedContent = selectedLesson?.levels[selectedLevel];
const lessonPage = document.querySelector("#lesson-page");

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

if (!selectedContent || !primaryLevelNames[selectedLevel]) {
  lessonPage.innerHTML = `
    <section class="lesson-hero">
      <div>
        <p class="eyebrow"><span class="eyebrow-dot"></span> Leçon indisponible</p>
        <h1>Ce cours est introuvable.</h1>
        <p class="lesson-intro">Le lien ne correspond à aucune leçon de ce parcours.</p>
        <a class="button button-primary" href="../../../index.html#cours">Revenir aux cours</a>
      </div>
    </section>`;
  throw new Error(`Unknown primary lesson: ${selectedLevel}/${courseParameters.get("notion")}`);
}

const subjectName = {
  francais: "Français",
  mathematiques: "Mathématiques",
  histoire: "Histoire",
  anglais: "Anglais",
  svt: "SVT",
  "physique-chimie": "Physique-chimie",
  technologie: "Technologie",
  geographie: "Géographie",
  emc: "EMC",
  ses: "SES",
  "enseignement-scientifique": "Enseignement scientifique",
  philosophie: "Philosophie"
}[selectedLesson.subject];
const title = escapeHtml(selectedContent.title);
const summary = escapeHtml(selectedContent.summary);
const explanation = escapeHtml(selectedContent.explanation);
const example = escapeHtml(selectedContent.example);
const levelSubjectLessons = primaryCourseData.filter(
  (lesson) => lesson.subject === selectedLesson.subject && lesson.levels[selectedLevel]?.question
);
const uniqueCourseQuestions = [...new Map(
  levelSubjectLessons.map((lesson) => {
    const content = lesson.levels[selectedLevel];
    return [content.question, content];
  })
).values()];
const questions = selectedContent.quizQuestions || [
  selectedContent,
  ...uniqueCourseQuestions
    .filter((item) => item.question !== selectedContent.question)
    .slice(0, 9)
];
if (questions.length !== 10) {
  throw new Error(`Missing course questions: ${selectedLevel}/${selectedLesson.subject}`);
}
const quizMarkup = questions.map((item, index) => {
  const questionName = `q${index + 1}`;
  const options = item.options.map((option, optionIndex) => `
    <label class="answer-option"><input type="radio" name="${questionName}" value="${optionIndex}"> ${escapeHtml(option)}</label>`
  ).join("");

  return `<fieldset class="question"><legend><span>${index + 1}</span> ${escapeHtml(item.question)}</legend>${options}</fieldset>`;
}).join("");
const methodBySubject = {
  mathematiques: `Lis ce qu’on cherche, puis repère les nombres, les unités ou les figures utiles. Choisis une stratégie et montre les étapes de ton raisonnement. Pour vérifier, estime le résultat ou utilise une opération inverse quand c’est possible.`,
  francais: `Lis la phrase entière avant de choisir une réponse. Repère les mots importants, demande-toi quel rôle ils jouent et vérifie que ta réponse respecte le sens de la phrase. Relis-la une dernière fois pour contrôler les accords et la ponctuation.`,
  histoire: `Replace chaque événement dans le temps : cherche les dates, les lieux et les personnes. Compare les événements du plus ancien au plus récent, puis raconte avec tes mots ce qui s’est passé et pourquoi c’est important.`,
  anglais: `Repère la situation et le sens des mots avant de répondre. Appuie-toi sur les indices du contexte, les verbes et les mots de liaison, puis vérifie que ta phrase correspond bien à ce que tu veux dire.`,
  svt: `Observe les faits, repère les êtres vivants ou les organes concernés, puis relie chaque indice à une explication scientifique. Distingue ce que tu observes de ce que tu en déduis.`,
  "physique-chimie": `Repère les grandeurs, les unités et les éléments de l’expérience. Utilise une observation ou une relation connue, puis vérifie que ton résultat est cohérent avec la situation.`,
  technologie: `Identifie le besoin, les composants du système et leur rôle. Suis le trajet de l’information ou de l’énergie, puis vérifie que la solution répond aux contraintes.`,
  geographie: `Repère le lieu, l’échelle et les acteurs concernés. Utilise les informations des cartes, des paysages ou des documents pour expliquer l’organisation du territoire.`,
  emc: `Identifie les personnes, les droits et les règles concernés. Appuie ta réponse sur les principes du vivre-ensemble, le respect des libertés et des faits vérifiables.`,
  ses: `Repère les acteurs économiques et les notions utilisées. Distingue les faits de l’explication, puis appuie ton raisonnement sur les données et le modèle étudié.`,
  philosophie: `Définis les mots importants de la question. Examine plusieurs réponses possibles, justifie chacune par un argument et formule une conclusion nuancée.`,
  "enseignement-scientifique": `Relie les observations aux connaissances scientifiques. Identifie les causes et les conséquences, puis vérifie si les données soutiennent l’explication proposée.`
};
const methodStepsBySubject = {
  mathematiques: [
    ["Je repère", "Souligne la question, les données utiles et les unités."],
    ["Je choisis", "Sélectionne la règle, l’opération ou la propriété adaptée."],
    ["Je vérifie", "Refais le calcul autrement ou estime si le résultat est plausible."]
  ],
  francais: [
    ["J’observe", "Relis la phrase entière et repère le mot ou le groupe étudié."],
    ["J’analyse", "Cherche son rôle et applique la règle qui correspond."],
    ["Je relis", "Vérifie le sens, les accords, l’orthographe et la ponctuation."]
  ],
  histoire: [
    ["Je situe", "Repère les dates, les lieux, les personnes et la nature du document."],
    ["Je compare", "Relie les indices à ce que tu sais et distingue fait et interprétation."],
    ["J’explique", "Rédige une réponse dans l’ordre et appuie-la sur des éléments précis."]
  ],
  anglais: [
    ["Je comprends", "Repère la situation, les mots connus et le sens général."],
    ["Je construis", "Choisis le vocabulaire et la forme du verbe qui correspondent."],
    ["Je vérifie", "Relis ou prononce la phrase pour vérifier qu’elle exprime ton idée."]
  ],
  svt: [
    ["J’observe", "Décris précisément ce que montrent le document ou l’expérience."],
    ["Je relie", "Associe les indices aux connaissances scientifiques de la leçon."],
    ["Je conclus", "Réponds à la question en séparant observations et interprétations."]
  ],
  "physique-chimie": [
    ["Je relève", "Note les grandeurs, les unités et les observations disponibles."],
    ["J’applique", "Choisis une relation ou une méthode adaptée et détaille les étapes."],
    ["Je contrôle", "Vérifie l’unité, l’ordre de grandeur et la cohérence du résultat."]
  ],
  technologie: [
    ["Je définis", "Précise le besoin et les contraintes que la solution doit respecter."],
    ["J’analyse", "Repère les composants et le trajet de l’information ou de l’énergie."],
    ["J’évalue", "Vérifie que la solution répond au besoin et peut être testée."]
  ],
  geographie: [
    ["Je localise", "Repère le territoire, l’échelle et les éléments de la légende."],
    ["Je prélève", "Relève des informations précises dans la carte ou le document."],
    ["J’explique", "Relie les observations aux acteurs, aux activités et à l’organisation du lieu."]
  ],
  emc: [
    ["Je repère", "Identifie les personnes, les droits et les règles concernés."],
    ["Je confronte", "Examine les faits et les différents points de vue avec respect."],
    ["Je justifie", "Propose une réponse qui respecte les droits et les principes communs."]
  ],
  ses: [
    ["Je définis", "Repère les acteurs et définis les notions économiques ou sociales."],
    ["J’analyse", "Utilise les données et distingue constat, explication et exemple."],
    ["Je conclus", "Réponds à la question en justifiant chaque lien de causalité."]
  ],
  philosophie: [
    ["Je questionne", "Définis les termes et fais apparaître le problème posé."],
    ["J’argumente", "Construis une idée, justifie-la et examine une objection possible."],
    ["Je nuance", "Formule une conclusion qui répond à la question sans simplifier le problème."]
  ],
  "enseignement-scientifique": [
    ["Je présente", "Identifie la question, les données et la méthode utilisée."],
    ["J’interprète", "Relie les résultats aux connaissances et au modèle scientifique."],
    ["Je discute", "Vérifie la conclusion et précise les limites des données."]
  ]
};
const selectedLessonIndex = levelSubjectLessons.findIndex((lesson) => lesson.id === selectedLesson.id);
const relatedLessons = Array.from({ length: levelSubjectLessons.length - 1 }, (_, index) => (
  levelSubjectLessons[(selectedLessonIndex + index + 1) % levelSubjectLessons.length]
))
  .slice(0, 2)
  .map((lesson) => lesson.levels[selectedLevel]);
const relatedTopics = selectedContent.relatedTopics || relatedLessons.map((lesson) => ({
  title: lesson.title,
  summary: lesson.summary,
  example: lesson.example
}));
const studyNotesMarkup = (selectedContent.studyNotes || []).map((note) => `
  <div class="property-card"><span class="example-label">COURS EN DÉTAIL</span><strong>${escapeHtml(note.title)}</strong><p>${escapeHtml(note.body)}</p><p><strong>Exemple :</strong> ${escapeHtml(note.example)}</p></div>`
).join("");
const displayedMethodSteps = selectedContent.methodSteps || methodStepsBySubject[selectedLesson.subject];
const methodIntroduction = selectedContent.methodIntroduction || methodBySubject[selectedLesson.subject];
const quizIntroduction = selectedContent.quizIntroduction || (
  selectedContent.quizQuestions
    ? "Ces dix questions reprennent les notions travaillées dans cette leçon."
    : "Réponds aux dix questions. Elles portent sur cette leçon et sur d’autres notions de la même matière pour t’aider à réviser et à faire des liens."
);
const gradeGuidance = {
  cp: "Tu peux dire la réponse à voix haute, montrer les éléments ou dessiner pour t’aider.",
  ce1: "Tu peux faire un dessin ou utiliser un exemple concret avant de répondre.",
  ce2: "Explique en une phrase comment tu as trouvé ta réponse.",
  cm1: "Justifie ton choix à l’aide d’une règle, d’un calcul ou d’un indice du récit."
};

document.title = `${selectedContent.title} — ${primaryLevelNames[selectedLevel]} · Mémento`;
document.querySelector('meta[name="description"]').content = summary;
window.lessonAnswers = Object.fromEntries(
  questions.map((item, index) => [`q${index + 1}`, String(item.answer)])
);

lessonPage.innerHTML = `
  <nav class="breadcrumbs" aria-label="Fil d’Ariane">
    <a href="../../../index.html">Accueil</a><span>/</span>
    <a href="../../../index.html#cours">${primaryLevelNames[selectedLevel]}</a><span>/</span>
    <span>${subjectName}</span>
  </nav>
  <section class="lesson-hero">
    <div>
      <p class="eyebrow"><span class="eyebrow-dot"></span> ${primaryLevelNames[selectedLevel]} · ${subjectName}</p>
      <h1>${title}</h1>
      <p class="lesson-intro">${summary}</p>
      <div class="lesson-tags"><span>Adapté au niveau ${primaryLevelNames[selectedLevel]}</span><span>15 min</span><span>10 questions</span></div>
    </div>
    <div class="number-art">
      <span class="number-art-label">THÈME DU PARCOURS</span>
      <p><strong>${escapeHtml(selectedLesson.sourceTitle)}</strong></p>
      <p>Une notion à la fois.</p>
    </div>
  </section>
  <div class="lesson-layout">
    <aside class="lesson-sidebar" aria-label="Dans cette leçon">
      <p class="sidebar-title">DANS CETTE LEÇON</p>
      <a href="#notion" class="sidebar-link active">La notion</a>
      <a href="#exemple" class="sidebar-link">Un exemple guidé</a>
      <a href="#methode" class="sidebar-link">La méthode</a>
      <a href="#liens" class="sidebar-link">Je fais le lien</a>
      <a href="#entrainement" class="sidebar-link">Je m’entraîne</a>
      <a href="#exercices" class="sidebar-link">À toi de jouer</a>
    </aside>
    <article class="lesson-content">
      <section class="lesson-section" id="notion">
        <p class="section-number">01 <span>AU PROGRAMME DE TON NIVEAU</span></p>
        <h2>${title}</h2>
        <p><strong>${summary}</strong></p>
        <p>${explanation}</p>
        ${studyNotesMarkup ? `<div class="property-list">${studyNotesMarkup}</div>` : ""}
      </section>
      <section class="lesson-section" id="exemple">
        <p class="section-number">02 <span>ON OBSERVE</span></p>
        <h2>Un exemple pour comprendre</h2>
        <div class="example-card"><span class="example-label">À RETENIR</span><strong>${example}</strong></div>
      </section>
      <section class="lesson-section" id="methode">
        <p class="section-number">03 <span>LA MÉTHODE</span></p>
        <h2>Comment réussir l’exercice ?</h2>
        <p>${escapeHtml(methodIntroduction)}</p>
        <div class="property-list">
          ${displayedMethodSteps.map(([step, detail], index) => `
          <div class="property-card"><span class="example-label">ÉTAPE ${index + 1}</span><strong>${escapeHtml(step)}</strong><p>${escapeHtml(detail)} ${index === 0 && !selectedContent.methodSteps ? gradeGuidance[selectedLevel] || "" : ""}</p></div>`
          ).join("")}
        </div>
      </section>
      <section class="lesson-section" id="liens">
        <p class="section-number">04 <span>POUR ALLER PLUS LOIN</span></p>
        <h2>Je relie cette notion à d’autres</h2>
        <p>Une notion s’éclaire quand on la compare à d’autres idées étudiées dans la même matière. Lis ces rappels et cherche ce qui les rapproche de la leçon.</p>
        <div class="property-list">
          ${relatedTopics.map((lesson) => `
            <div class="property-card"><span class="example-label">NOTION À RELIER</span><strong>${escapeHtml(lesson.title)}</strong><p>${escapeHtml(lesson.summary)}</p><p><strong>Exemple :</strong> ${escapeHtml(lesson.example)}</p></div>`
          ).join("")}
        </div>
      </section>
      <section class="lesson-section" id="entrainement">
        <p class="section-number">05 <span>JE M’ENTRAÎNE</span></p>
        <h2>Je réutilise la notion</h2>
        <p>${escapeHtml(selectedContent.practiceInstructions || "Relis l’exemple, puis explique la notion sans regarder le cours. Applique ensuite la méthode à une autre situation : change un nombre, un mot, une date ou une donnée et vérifie si ton raisonnement reste valable. Enfin, justifie ta réponse avec une règle ou un indice précis.")}</p>
        <div class="example-card"><span class="example-label">MON RAPPEL</span><strong>${title}</strong><p>${escapeHtml(selectedContent.reminder || selectedContent.explanation)}</p></div>
      </section>
      <section class="lesson-section exercises" id="exercices">
        <p class="section-number">06 <span>À TOI DE JOUER</span></p>
        <h2>Vérifie ce que tu as compris</h2>
        <p>${escapeHtml(quizIntroduction)}</p>
        <form id="quiz">
          ${quizMarkup}
          <button class="button button-primary check-button" type="submit">Vérifier mes réponses →</button>
          <p class="quiz-feedback" id="quiz-feedback" role="status" aria-live="polite"></p>
        </form>
      </section>
    </article>
  </div>
  <nav class="next-course" aria-label="Navigation des cours">
    <a href="../../../index.html#cours">← Tous les cours</a>
    <span>${primaryLevelNames[selectedLevel]} · ${subjectName}</span>
  </nav>`;
