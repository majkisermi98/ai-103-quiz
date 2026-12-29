const byId = (id) => document.getElementById(id);
const storageKey = 'ai103-study-desk-v1';
const progressKey = 'ai103-study-desk-progress-v1';
let state = { questions: [], results: {}, index: 0, range: null };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && Array.isArray(saved.questions) && saved.results && Number.isInteger(saved.index)) state = saved;
} catch {
  state = { questions: [], results: {}, index: 0, range: null };
}
state.range = state.range && Number.isInteger(state.range.start) && Number.isInteger(state.range.end)
  && state.range.start >= 1 && state.range.end >= state.range.start && state.range.end <= state.questions.length
  ? { start: state.range.start, end: state.range.end }
  : null;
state.exam = state.exam && Array.isArray(state.exam.ids) && state.exam.ids.length === 50
  && state.exam.ids.every((id) => typeof id === 'string') && Number.isInteger(state.exam.index)
  && state.exam.results && typeof state.exam.results === 'object'
  ? state.exam
  : null;
state.lastExamIds = Array.isArray(state.lastExamIds) && state.lastExamIds.every((id) => typeof id === 'string')
  ? state.lastExamIds
  : state.exam?.ids || [];
try {
  const progress = JSON.parse(localStorage.getItem(progressKey));
  if (progress && progress.results && Number.isInteger(progress.index)) {
    state.results = { ...state.results, ...progress.results };
    state.index = progress.index;
  }
} catch {}
let selected = [];
let selectedQuestionId = null;
let completionDismissed = false;
let rangePickerOpen = Boolean(state.range);
let examPickerOpen = false;
let rangeDraftDirty = false;
const { answerKey, gradeSelection, estimateSkillScore } = window.quizGrading;
const { createBalancedExam } = window.quizExamMode;

function save(resetProgress = false) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.questions) && saved.results) {
      mergeQuestions(saved.questions);
      if (!resetProgress) state.results = { ...saved.results, ...state.results };
    }
    const progress = JSON.parse(localStorage.getItem(progressKey));
    if (!resetProgress && progress?.results) state.results = { ...progress.results, ...state.results };
    localStorage.setItem(progressKey, JSON.stringify({ results: state.results, index: state.index }));
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      showMessage('Browser question cache is full. Answers are saved, but unsynchronized questions may be lost.');
    }
  } catch {
    showMessage('Browser storage is full or unavailable. Your current session will not be saved.');
  }
}

function showMessage(message) {
  byId('message').textContent = message;
  byId('message').hidden = !message;
}

function addImages(container, urls, description) {
  container.replaceChildren();
  for (const url of urls || []) {
    const image = document.createElement('img');
    image.src = url;
    image.alt = description;
    image.loading = 'lazy';
    container.append(image);
  }
}

function currentSession() {
  if (state.exam) {
    const questionsById = new Map(state.questions.map((question) => [question.id, question]));
    const questions = state.exam.ids.map((id) => questionsById.get(id)).filter(Boolean);
    state.exam.index = Math.min(Math.max(state.exam.index, 0), Math.max(0, questions.length - 1));
    return { start: 1, end: questions.length, questions, mode: 'exam' };
  }
  const start = state.range?.start || 1;
  const end = state.range?.end || state.questions.length;
  return {
    start,
    end,
    questions: state.range ? state.questions.slice(start - 1, end) : state.questions,
    mode: state.range ? 'range' : 'full',
  };
}

function currentQuestion() {
  const session = currentSession();
  const index = session.mode === 'exam' ? state.exam.index : state.index - session.start + 1;
  return session.questions[index];
}

function startNewExam() {
  const sections = Array.from(byId('section-select').options, (option) => ({ value: option.value }));
  try {
    const exam = createBalancedExam(state.questions, sections, Math.random, state.exam?.ids || state.lastExamIds);
    state.lastExamIds = exam.questions.map((question) => question.id);
    state.exam = { ids: state.lastExamIds, index: 0, results: {} };
    state.range = null;
    state.index = 0;
    rangePickerOpen = false;
    examPickerOpen = false;
    selected = [];
    selectedQuestionId = null;
    completionDismissed = false;
    save();
    render();
    window.scrollTo(0, 0);
  } catch (error) {
    showMessage(error.message);
  }
}

function updateRangeControls() {
  const total = state.questions.length;
  const first = byId('range-first');
  const last = byId('range-last');
  first.max = Math.max(1, total);
  last.max = Math.max(1, total);
  if (!rangeDraftDirty) {
    first.value = state.range?.start || (total ? 1 : '');
    last.value = state.range?.end || (total || '');
  }
  const start = Number(first.value);
  const end = Number(last.value);
  const valid = total > 0 && Number.isInteger(start) && Number.isInteger(end)
    && start >= 1 && end >= start && end <= total;
  byId('range-preview').textContent = valid
    ? `${end - start + 1} questions selected`
    : total ? `Choose a range from 1 to ${total}` : 'Load questions to choose a range';
  byId('range-start').disabled = !valid;
  byId('range-start').textContent = state.range ? 'Apply range' : 'Start range';
  byId('range-controls').hidden = !rangePickerOpen;
  byId('exam-controls').hidden = !examPickerOpen;
  byId('range-mode-full').setAttribute('aria-pressed', String(!state.range && !state.exam && !rangePickerOpen && !examPickerOpen));
  byId('range-mode-select').setAttribute('aria-pressed', String(rangePickerOpen || Boolean(state.range)));
  byId('range-mode-exam').setAttribute('aria-pressed', String(examPickerOpen || Boolean(state.exam)));
  byId('range-mode-select').disabled = total === 0;
  byId('range-mode-exam').disabled = total < 50;
  byId('scope-status').textContent = state.exam
    ? 'Balanced exam · 50 questions'
    : state.range
    ? `Questions ${state.range.start}-${state.range.end} of ${total}`
    : `All ${total} questions`;
  const sections = Array.from(byId('section-select').options, (option) => ({ value: option.value }));
  try {
    createBalancedExam(state.questions, sections, () => 0);
    byId('exam-start').disabled = false;
    byId('exam-preview').textContent = '50 questions · 8 per area, with 2 extra slots assigned randomly';
  } catch (error) {
    byId('exam-start').disabled = true;
    byId('exam-preview').textContent = error.message;
  }
}

function mergeQuestions(incoming, updateSections = false) {
  const key = (question) => {
    const exam = question.id.match(/^qqq(\d+)$/);
    if (exam) return `1-${Number(exam[1])}`;
    const discussion = question.source.match(/topic-(\d+)-question-(\d+)-discussion/i);
    return discussion ? `${Number(discussion[1])}-${Number(discussion[2])}` : question.id;
  };
  const known = new Map(state.questions.map((question) => [key(question), question]));
  let changed = false;
  for (const question of incoming) {
    const identifier = key(question);
    if (!known.has(identifier)) {
      state.questions.push(question);
      known.set(identifier, question);
      changed = true;
    } else if (updateSections) {
      const existing = known.get(identifier);
      if (['automatic', 'manual'].includes(question.sectionSource)
        && (existing.sectionSource !== 'manual' || question.sectionSource === 'manual')
        && (existing.section !== question.section || existing.sectionSource !== question.sectionSource)) {
        existing.section = question.section;
        existing.sectionSource = question.sectionSource;
        changed = true;
      }
      const normalize = (text) => text.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
      const sameSource = existing.id === question.id && existing.source === question.source;
      if ((sameSource || normalize(existing.text).length >= 15) && normalize(existing.text) === normalize(question.text)) {
        if (sameSource && JSON.stringify(existing.research || null) !== JSON.stringify(question.research || null)) {
          if (question.research) existing.research = question.research;
          else delete existing.research;
          changed = true;
        }
        if (sameSource && JSON.stringify(existing.imageChoices || null) !== JSON.stringify(question.imageChoices || null)) {
          if (question.imageChoices) existing.imageChoices = question.imageChoices;
          else delete existing.imageChoices;
          changed = true;
        }
        const images = [...new Set([...existing.answerImages, ...question.answerImages])];
        if (images.length !== existing.answerImages.length) { existing.answerImages = images; changed = true; }
        if (question.answer && (!existing.answer || (question.answerSource === 'examtopics' && existing.answerSource !== 'examtopics'))) {
          existing.answer = question.answer;
          existing.answerSource = question.answerSource || null;
          changed = true;
        }
        const comments = [...(existing.discussionComments || [])];
        const knownComments = new Set(comments.map((comment) => JSON.stringify(comment)));
        for (const comment of question.discussionComments || []) {
          const entry = JSON.stringify(comment);
          if (!knownComments.has(entry)) { comments.push(comment); knownComments.add(entry); changed = true; }
        }
        if (comments.length) existing.discussionComments = comments;
        const matchingChoices = existing.choices.length === question.choices.length && existing.choices.every((choice, index) => choice.letter === question.choices[index].letter && normalize(choice.text) === normalize(question.choices[index].text));
        if (matchingChoices && !existing.choices.some((choice) => choice.correct) && question.choices.some((choice) => choice.correct)) {
          existing.choices = existing.choices.map((choice, index) => ({ ...choice, correct: question.choices[index].correct }));
          changed = true;
        }
      }
    }
  }
  return changed;
}

function render() {
  const bankTotal = state.questions.length;
  const session = currentSession();
  const sessionQuestions = session.questions;
  const total = sessionQuestions.length;
  const firstIndex = session.start - 1;
  if (session.mode !== 'exam') state.index = total ? Math.min(Math.max(state.index, firstIndex), session.end - 1) : 0;
  const sessionIndex = session.mode === 'exam' ? state.exam.index : state.index - firstIndex;
  const results = session.mode === 'exam' ? state.exam.results : state.results;
  const reviewed = sessionQuestions.filter((question) => results[question.id]).length;
  const correct = sessionQuestions.filter((question) => {
    const result = results[question.id];
    return result && gradeSelection(answerKey(question), result.selected) === true;
  }).length;
  const estimate = estimateSkillScore(sessionQuestions, results);
  const showCompletion = total > 0 && reviewed === total && !completionDismissed;
  byId('total').textContent = total;
  byId('bank-count').textContent = bankTotal;
  byId('side-total').textContent = bankTotal;
  byId('summary-label').textContent = state.exam ? 'EXAM MODE' : state.range ? 'SELECTED RANGE' : 'QUESTION BANK';
  byId('summary-scope').textContent = state.exam
    ? '50 randomly selected · evenly split across 6 areas'
    : state.range
    ? `Questions ${state.range.start}-${state.range.end} of ${bankTotal}`
    : 'available questions';
  updateRangeControls();
  byId('completed').textContent = reviewed;
  byId('correct').textContent = correct;
  const progress = total ? Math.round(reviewed / total * 100) : 0;
  byId('progress').style.width = `${progress}%`;
  byId('progress-text').textContent = `${progress}% complete`;
  byId('empty').hidden = total > 0;
  byId('quiz').hidden = total === 0;
  byId('completion').hidden = !showCompletion;
  byId('restart-quiz').hidden = Boolean(state.range || state.exam);
  byId('reset-range').hidden = !state.range;
  byId('reset-exam').hidden = !state.exam;
  byId('question-toolbar').hidden = showCompletion;
  byId('question-panel').hidden = showCompletion;
  byId('question-navigation').hidden = showCompletion;
  byId('show-summary').hidden = !(total > 0 && reviewed === total && completionDismissed);
  byId('completion-copy').textContent = state.exam
    ? 'Your exam responses are saved on this device. Review your results or start a new balanced exam with a fresh question draw.'
    : state.range
    ? 'Your responses are saved on this device. Review this range or reset its answers for another run.'
    : 'Your responses are saved on this device. Review the answers or start a fresh run.';
  byId('completion-reviewed').textContent = `${reviewed} / ${total}`;
  byId('completion-score').textContent = estimate.score === null ? 'Not enough data' : `${Math.round(estimate.score * 100)}%`;
  byId('completion-accuracy').textContent = estimate.scoredQuestions ? `${estimate.correctAnswers} / ${estimate.scoredQuestions}` : 'No scored items';
  byId('completion-self-review').textContent = String(reviewed - estimate.scoredQuestions);
  byId('completion-coverage').textContent = estimate.scoredQuestions
    ? `Based on ${estimate.scoredQuestions} answerable responses; ${estimate.unclassifiedQuestions} unclassified responses are included at raw accuracy. Domain weighting covers ${estimate.includedAreas} of 5 skill areas.`
    : 'No responses have a selectable answer and usable answer key yet.';
  byId('status').textContent = total ? `${total} questions loaded` : 'Ready to import';
  const skillList = byId('skill-list');
  skillList.replaceChildren();
  for (const option of byId('section-select').options) {
    const sectionQuestions = sessionQuestions.filter((item) => (item.section || '') === option.value);
    const graded = sectionQuestions.map((item) => {
      const result = results[item.id];
      return result ? gradeSelection(answerKey(item), result.selected) : null;
    }).filter((result) => result !== null);
    const matched = graded.filter(Boolean).length;
    const row = document.createElement('div');
    row.className = 'skill-row';
    const name = document.createElement('span');
    name.textContent = option.textContent;
    const score = document.createElement('span');
    score.textContent = graded.length ? `${sectionQuestions.length} questions · ${matched}/${graded.length} matched (${Math.round(matched / graded.length * 100)}%)` : `${sectionQuestions.length} questions · no graded answers`;
    row.append(name, score);
    skillList.append(row);
  }
  if (!total) return;

  const question = sessionQuestions[sessionIndex];
  const result = results[question.id];
  const key = answerKey(question);
  const choices = question.imageChoices || question.choices;
  const graded = result ? gradeSelection(key, result.selected) : null;
  const gradable = Boolean(key);
  if (selectedQuestionId !== question.id || result) selected = result ? [...result.selected] : [];
  selectedQuestionId = question.id;
  byId('question-counter').textContent = `${sessionIndex + 1} OF ${total}`;
  byId('question-number').textContent = String(sessionIndex + 1).padStart(2, '0');
  byId('question-text').textContent = question.text;
  byId('section-select').value = question.section || '';
  byId('section-source').textContent = question.sectionSource === 'manual' ? (question.section ? 'Manually set' : 'Manually cleared') : question.section ? 'Automatic estimate' : 'Not classified';
  byId('nav-current').textContent = sessionIndex + 1;
  byId('nav-total').textContent = total;
  byId('source').href = question.source;
  byId('previous').disabled = sessionIndex === 0;
  byId('next').disabled = sessionIndex === total - 1;
  addImages(byId('question-images'), question.images, 'Question illustration');
  const options = byId('options');
  options.replaceChildren();
  for (const choice of choices) {
    const label = document.createElement('label');
    label.className = 'option';
    const input = document.createElement('input');
    input.type = key?.letters.length === 1 ? 'radio' : 'checkbox';
    input.name = 'answer';
    input.value = choice.letter;
    input.checked = selected.includes(choice.letter);
    input.disabled = Boolean(result);
    input.addEventListener('change', () => {
      selected = Array.from(options.querySelectorAll('input:checked'), (item) => item.value);
      byId('reveal').disabled = gradable && selected.length === 0;
    });
    const letter = document.createElement('span');
    letter.className = 'option-letter';
    letter.textContent = choice.letter;
    const content = document.createElement('span');
    content.className = 'option-content';
    content.textContent = choice.text;
    const images = document.createElement('span');
    images.className = 'images';
    addImages(images, choice.images, `Option ${choice.letter} illustration`);
    content.append(images);
    label.append(input, letter, content);
    if (result && key && (key.letters.includes(choice.letter) || selected.includes(choice.letter))) {
      const suggested = key.letters.includes(choice.letter);
      label.classList.add(suggested ? 'suggested' : 'not-suggested');
      const indicator = document.createElement('span');
      indicator.className = 'option-result';
      indicator.textContent = suggested ? 'Suggested answer' : 'Your selection';
      content.append(indicator);
    }
    options.append(label);
  }
  byId('self-review').hidden = gradable;
  byId('answer').hidden = !result;
  byId('answer-title').textContent = result ? (graded === null ? 'Solution for review' : graded ? 'Matches suggested answer' : 'Does not match suggested answer') : '';
  const label = key?.source === 'community' ? 'Most common visible community selection (unverified)' : key?.source === 'image-review' ? 'Reviewed answer for image question' : 'ExamTopics suggested answer';
  byId('answer-text').textContent = key ? `${label}: ${key.letters.join(', ')}${question.answer ? `\n${question.answer}` : ''}` : question.answer || (question.answerImages.length ? 'ExamTopics provided the solution image below.' : question.research ? 'No answer was available from ExamTopics. See the analysis below.' : 'No answer was available from ExamTopics.');
  addImages(byId('answer-images'), question.answerImages, 'Solution illustration');
  const research = question.research?.origin === 'microsoft-learn-review' && typeof question.research.explanation === 'string' && Array.isArray(question.research.sources) ? question.research : null;
  byId('research').hidden = !research;
  byId('research-text').textContent = research?.explanation || '';
  const sources = byId('research-sources');
  sources.replaceChildren();
  for (const source of research?.sources || []) {
    try {
      const url = new URL(source.url);
      if (url.protocol !== 'https:' || url.hostname !== 'learn.microsoft.com' || typeof source.title !== 'string') continue;
      const link = document.createElement('a');
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = source.title;
      sources.append(link);
    } catch {}
  }
  const comments = question.discussionComments || [];
  byId('discussion').hidden = !comments.length;
  byId('discussion-summary').textContent = `Community discussion (${comments.length}, unverified)`;
  const discussion = byId('discussion-comments');
  discussion.replaceChildren();
  for (const comment of comments) {
    const item = document.createElement('div');
    item.className = 'discussion-comment';
    if (comment.selected) {
      const selection = document.createElement('div');
      selection.className = 'discussion-selection';
      selection.textContent = `Selected: ${comment.selected}`;
      item.append(selection);
    }
    const text = document.createElement('div');
    text.textContent = comment.text;
    item.append(text);
    const images = document.createElement('div');
    images.className = 'images';
    addImages(images, comment.images, 'Community discussion image');
    item.append(images);
    discussion.append(item);
  }
  byId('reveal').hidden = Boolean(result);
  byId('reveal').disabled = gradable && !selected.length;
  byId('answer-hint').textContent = result ? '' : question.imageChoices ? (gradable ? 'Select the correct field/value choices' : 'Select the values, then review the analysis') : gradable ? 'Select your answer to check' : 'Self-review question';
}

async function importBank() {
  byId('import').disabled = true;
  byId('empty-import').disabled = true;
  byId('import-label').textContent = 'Importing...';
  showMessage('Importing available pages. This may take a little while.');
  try {
    const response = await fetch('/api/import', { method: 'POST' });
    if (!response.ok) throw new Error(`Local API returned HTTP ${response.status}`);
    const data = await response.json();
    if (data.questions.length) {
      mergeQuestions(data.questions);
      save();
      showMessage([data.warning, data.issue || (data.questions.length !== data.expected ? `Imported ${data.questions.length} of the ${data.expected} advertised questions.` : '')].filter(Boolean).join('. '));
      render();
    } else {
      showMessage(data.issue || 'No questions were available.');
    }
  } catch (error) {
    showMessage(`Import failed: ${error.message}`);
  } finally {
    byId('import').disabled = false;
    byId('empty-import').disabled = false;
    byId('import-label').textContent = 'Import questions';
  }
}

let discussionPolling = false;
let lastDiscussionCount = -1;
let lastUploadedQuestions = '';
async function syncQuestionBank() {
  try {
    const fingerprint = state.questions.map((question) => question.id).join('\n');
    const upload = fingerprint !== lastUploadedQuestions && state.questions.length > 0;
    const response = await fetch('/api/questions', upload ? {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions: state.questions })
    } : {});
    if (!response.ok) throw new Error('Shared question bank is unavailable');
    const data = await response.json();
    if (byId('message').textContent.startsWith('Question sync failed:')) showMessage('');
    if (upload) lastUploadedQuestions = fingerprint;
    if (mergeQuestions(data.questions, true)) {
      save();
      render();
    }
  } catch (error) {
    showMessage(`Question sync failed: ${error.message}`);
  } finally {
    setTimeout(syncQuestionBank, 5000);
  }
}

window.addEventListener('storage', (event) => {
  if ((event.key !== storageKey && event.key !== progressKey) || !event.newValue) return;
  try {
    const saved = JSON.parse(event.newValue);
    if (!saved.results) return;
    const changed = Array.isArray(saved.questions) ? mergeQuestions(saved.questions, true) : false;
    const previousCount = Object.keys(state.results).length;
    state.results = { ...saved.results, ...state.results };
    if (changed || Object.keys(state.results).length !== previousCount) render();
  } catch {}
});

async function pollDiscussions() {
  if (discussionPolling) return;
  discussionPolling = true;
  try {
    const response = await fetch('/api/discussions/status');
    if (!response.ok) throw new Error('Could not read discussion import status');
    const result = await response.json();
    if (result.questions.length && result.imported !== lastDiscussionCount) {
      mergeQuestions(result.questions);
      save();
      render();
      lastDiscussionCount = result.imported;
    }
    if (result.running) {
      byId('discussion-import').disabled = true;
      if (result.phase === 'waiting') {
        const reason = result.issue.includes('429') ? 'Rate limited' : 'Temporarily unavailable';
        showMessage(`${reason}. Automatic retry after ${new Date(result.retryAt).toLocaleString()}. ${result.imported} discussion questions loaded.`);
      } else {
        showMessage(`Finding discussions: page ${result.scanned} of ${result.pages || '?'}, ${result.imported} questions loaded.`);
      }
      if (result.rechecking) byId('message').textContent += ` ${result.rechecking} earlier discussions queued for evidence review.`;
      if (result.checkpointError) byId('message').textContent += ` ${result.checkpointError}.`;
      setTimeout(() => { discussionPolling = false; pollDiscussions(); }, 3000);
      return;
    }
    byId('discussion-import').disabled = false;
    byId('discussion-import').textContent = result.phase === 'stopped' ? 'Resume discussions' : 'Import discussions';
    if (result.phase !== 'idle') {
      showMessage(`${result.issue ? `Import stopped: ${result.issue}. ` : ''}Imported ${result.questions.length} discussion questions. Community selections are unverified.`);
      if (result.checkpointError) byId('message').textContent += ` ${result.checkpointError}.`;
    }
  } catch (error) {
    byId('discussion-import').disabled = true;
    showMessage(`Discussion import failed: ${error.message}`);
    setTimeout(() => { discussionPolling = false; pollDiscussions(); }, 5000);
    return;
  }
  discussionPolling = false;
}

byId('discussion-import').addEventListener('click', async () => {
  byId('discussion-import').disabled = true;
  try {
    const response = await fetch('/api/discussions/start', { method: 'POST' });
    if (!response.ok) throw new Error('Could not start discussion import');
    await pollDiscussions();
  } catch (error) {
    byId('discussion-import').disabled = false;
    showMessage(error.message);
  }
});
byId('sign-in').addEventListener('click', async () => {
  byId('sign-in').disabled = true;
  showMessage('Opening a separate browser window for ExamTopics sign-in...');
  try {
    const response = await fetch('/api/sign-in', { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not open sign-in');
    byId('sign-out').hidden = false;
    showMessage('Sign in in the ExamTopics window, keep it open, then select Import questions here.');
  } catch (error) {
    showMessage(error.message);
  } finally {
    byId('sign-in').disabled = false;
  }
});
byId('sign-out').addEventListener('click', async () => {
  try {
    const response = await fetch('/api/sign-out', { method: 'POST' });
    if (!response.ok) throw new Error('Could not close the sign-in session');
    byId('sign-out').hidden = true;
    showMessage('The temporary ExamTopics session has been closed.');
  } catch (error) {
    showMessage(error.message);
  }
});
byId('import').addEventListener('click', importBank);
byId('range-mode-full').addEventListener('click', () => {
  state.range = null;
  state.exam = null;
  rangePickerOpen = false;
  examPickerOpen = false;
  rangeDraftDirty = false;
  completionDismissed = false;
  state.index = Math.min(state.index, Math.max(0, state.questions.length - 1));
  save();
  render();
});
byId('range-mode-select').addEventListener('click', () => {
  rangePickerOpen = true;
  examPickerOpen = false;
  rangeDraftDirty = false;
  render();
});
byId('range-mode-exam').addEventListener('click', () => {
  rangePickerOpen = false;
  examPickerOpen = true;
  rangeDraftDirty = false;
  render();
});
for (const id of ['range-first', 'range-last']) {
  byId(id).addEventListener('input', () => {
    rangeDraftDirty = true;
    updateRangeControls();
  });
}
byId('range-start').addEventListener('click', () => {
  const start = Number(byId('range-first').value);
  const end = Number(byId('range-last').value);
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end > state.questions.length) return;
  state.range = { start, end };
  state.exam = null;
  state.index = start - 1;
  selected = [];
  selectedQuestionId = null;
  completionDismissed = false;
  rangeDraftDirty = false;
  save();
  render();
  window.scrollTo(0, 0);
});
byId('exam-start').addEventListener('click', () => {
  startNewExam();
});
byId('section-select').addEventListener('change', async (event) => {
  const control = event.currentTarget;
  const question = currentQuestion();
  const section = control.value || null;
  control.disabled = true;
  try {
    if (document.documentElement.dataset.staticSite === 'true') {
      question.section = section;
      question.sectionSource = 'manual';
      save();
      render();
      return;
    }
    const response = await fetch('/api/questions/section', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, section })
    });
    if (!response.ok) throw new Error('Could not save the skill area');
    const data = await response.json();
    mergeQuestions(data.questions, true);
    save();
    render();
  } catch (error) {
    control.value = question.section || '';
    showMessage(error.message);
  } finally {
    control.disabled = false;
  }
});
byId('empty-import').addEventListener('click', importBank);
byId('previous').addEventListener('click', () => { if (state.exam) state.exam.index -= 1; else state.index -= 1; save(); render(); window.scrollTo(0, 0); });
byId('next').addEventListener('click', () => { if (state.exam) state.exam.index += 1; else state.index += 1; save(); render(); window.scrollTo(0, 0); });
byId('reveal').addEventListener('click', () => {
  const session = currentSession();
  const results = session.mode === 'exam' ? state.exam.results : state.results;
  const question = currentQuestion();
  results[question.id] = { selected, correct: gradeSelection(answerKey(question), selected) };
  if (session.questions.every((item) => results[item.id])) completionDismissed = false;
  save();
  render();
});

byId('review-answers').addEventListener('click', () => {
  completionDismissed = true;
  if (state.exam) state.exam.index = 0;
  else state.index = currentSession().start - 1;
  save();
  render();
  window.scrollTo(0, 0);
});

byId('restart-quiz').addEventListener('click', () => {
  if (!window.confirm('Start a new run and clear all saved answers?')) return;
  state.results = {};
  state.range = null;
  state.exam = null;
  rangePickerOpen = false;
  examPickerOpen = false;
  rangeDraftDirty = false;
  state.index = 0;
  selected = [];
  selectedQuestionId = null;
  completionDismissed = false;
  save(true);
  render();
  window.scrollTo(0, 0);
});

byId('reset-range').addEventListener('click', () => {
  if (!state.range) return;
  const { start, end } = state.range;
  if (!window.confirm(`Clear saved answers for questions ${start}-${end} and restart this range?`)) return;
  for (const question of state.questions.slice(start - 1, end)) delete state.results[question.id];
  state.index = start - 1;
  selected = [];
  selectedQuestionId = null;
  completionDismissed = false;
  save(true);
  render();
  window.scrollTo(0, 0);
});

byId('reset-exam').addEventListener('click', () => {
  if (!state.exam || !window.confirm('Discard this attempt and draw a new balanced 50-question exam?')) return;
  startNewExam();
});

byId('show-summary').addEventListener('click', () => {
  completionDismissed = false;
  render();
  window.scrollTo(0, 0);
});

async function loadStaticBank() {
  try {
    const response = await fetch('questions.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Question bank returned HTTP ${response.status}`);
    const data = await response.json();
    if (mergeQuestions(data.questions, true)) save();
  } catch (error) {
    showMessage(`Could not load the static question bank: ${error.message}`);
  } finally {
    render();
  }
}

for (const id of ['sign-in', 'sign-out', 'import', 'discussion-import', 'empty-import']) {
  const element = byId(id);
  if (element) element.hidden = true;
}

loadStaticBank();