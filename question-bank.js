const { sections, tagSection } = require('./section-classifier');
const { attachResearch, fingerprint } = require('./researched-answers');
const { attachImageChoices } = require('./image-question-options');

function questionKey(question) {
  const exam = question.id.match(/^qqq(\d+)$/);
  if (exam) return `1-${Number(exam[1])}`;
  const discussion = question.source.match(/topic-(\d+)-question-(\d+)-discussion/i);
  return discussion ? `${Number(discussion[1])}-${Number(discussion[2])}` : question.id;
}

function validQuestion(question) {
  if (!question || typeof question.id !== 'string' || !question.id || typeof question.source !== 'string' || typeof question.text !== 'string' || !Array.isArray(question.choices) || !Array.isArray(question.images) || !Array.isArray(question.answerImages) || typeof question.answer !== 'string') return false;
  if (question.discussionComments !== undefined && (!Array.isArray(question.discussionComments) || !question.discussionComments.every((comment) => comment && typeof comment.text === 'string' && typeof comment.selected === 'string' && Array.isArray(comment.images)))) return false;
  try {
    const source = new URL(question.source);
    if (source.origin !== 'https://www.examtopics.com') return false;
    const imageLists = [question.images, question.answerImages];
    for (const comment of question.discussionComments || []) imageLists.push(comment.images);
    for (const choice of [...question.choices, ...(question.imageChoices || [])]) {
      if (!choice || typeof choice.letter !== 'string' || typeof choice.text !== 'string' || typeof choice.correct !== 'boolean') return false;
      if (choice.images !== undefined && !Array.isArray(choice.images)) return false;
      imageLists.push(choice.images || []);
    }
    return imageLists.every((images) => images.every((image) => typeof image === 'string' && ['http:', 'https:'].includes(new URL(image).protocol)));
  } catch {
    return false;
  }
}

function enrichQuestion(existing, incoming) {
  const normalize = (text) => text.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
  const original = normalize(existing.text);
  const sameSource = existing.id === incoming.id && existing.source === incoming.source;
  if ((!sameSource && original.length < 15) || original !== normalize(incoming.text)) return existing;
  const sameFingerprint = fingerprint(existing) === fingerprint(incoming);
  const merged = { ...existing };
  let changed = false;
  const answerImages = [...new Set([...existing.answerImages, ...incoming.answerImages])];
  if (answerImages.length !== existing.answerImages.length) { merged.answerImages = answerImages; changed = true; }
  const researched = sameFingerprint && incoming.research?.origin === 'microsoft-learn-review';
  if (researched && JSON.stringify(existing.research) !== JSON.stringify(incoming.research)) {
    merged.research = incoming.research;
    changed = true;
  }
  if (sameFingerprint && Array.isArray(incoming.imageChoices) && (JSON.stringify(existing.imageChoices || null) !== JSON.stringify(incoming.imageChoices) || existing.imageChoicesGradeable !== incoming.imageChoicesGradeable)) {
    merged.imageChoices = incoming.imageChoices;
    merged.imageChoicesGradeable = incoming.imageChoicesGradeable;
    changed = true;
  }
  if (incoming.answer && (researched || !existing.answer || (incoming.answerSource === 'examtopics' && existing.answerSource !== 'examtopics'))) {
    merged.answer = incoming.answer;
    merged.answerSource = incoming.answerSource || null;
    changed = true;
  }
  const comments = [...(existing.discussionComments || [])];
  const knownComments = new Set(comments.map((comment) => JSON.stringify(comment)));
  for (const comment of incoming.discussionComments || []) {
    const key = JSON.stringify(comment);
    if (!knownComments.has(key)) { comments.push(comment); knownComments.add(key); changed = true; }
  }
  if (comments.length || Array.isArray(incoming.discussionComments)) {
    merged.discussionComments = comments;
    if (!Array.isArray(existing.discussionComments)) changed = true;
  }
  const choiceMatch = existing.choices.length === incoming.choices.length && existing.choices.every((choice, index) => choice.letter === incoming.choices[index].letter && normalize(choice.text) === normalize(incoming.choices[index].text));
  if (choiceMatch && !existing.choices.some((choice) => choice.correct) && incoming.choices.some((choice) => choice.correct)) {
    merged.choices = existing.choices.map((choice, index) => ({ ...choice, correct: incoming.choices[index].correct }));
    changed = true;
  }
  return changed ? merged : existing;
}

function createQuestionBank(store) {
  const saved = store.load();
  if (saved && (saved.version !== 1 || !Array.isArray(saved.questions) || !saved.questions.every(validQuestion))) throw new Error('Invalid shared question bank');
  function withSection(question) {
    const validSection = question.section === null || Object.hasOwn(sections, question.section);
    const tagged = validSection && ['automatic', 'manual'].includes(question.sectionSource) ? question : tagSection(question);
    return attachImageChoices(attachResearch(tagged));
  }
  let questions = saved ? saved.questions.map(withSection) : [];
  if (saved && questions.some((question, index) => question !== saved.questions[index])) {
    store.save({ version: 1, questions });
  }

  function add(incoming) {
    if (!Array.isArray(incoming) || !incoming.every(validQuestion)) throw new TypeError('Invalid question data');
    const updated = [...questions];
    const known = new Map(updated.map((question, index) => [questionKey(question), index]));
    let changed = false;
    for (const question of incoming) {
      const key = questionKey(question);
      if (!known.has(key)) {
        known.set(key, updated.length);
        updated.push(withSection(question));
        changed = true;
      } else {
        const index = known.get(key);
        const enriched = enrichQuestion(updated[index], withSection(question));
        if (enriched !== updated[index]) { updated[index] = enriched; changed = true; }
      }
    }
    if (changed) {
      store.save({ version: 1, questions: updated });
      questions = updated;
    }
    return questions;
  }

  function setSection(reference, section) {
    if (!validQuestion(reference) || (section !== null && !Object.hasOwn(sections, section))) throw new TypeError('Invalid question or section');
    const key = questionKey(reference);
    const index = questions.findIndex((question) => questionKey(question) === key);
    if (index < 0) throw new RangeError('Question not found');
    const updated = [...questions];
    updated[index] = { ...updated[index], section, sectionSource: 'manual' };
    store.save({ version: 1, questions: updated });
    questions = updated;
    return questions;
  }

  return { add, list: () => questions, setSection };
}

module.exports = { createQuestionBank, enrichQuestion };