(function (root) {
  function answerKey(question) {
    const choices = question.choices || [];
    const sourceMarked = choices.filter((choice) => choice.correct).map((choice) => choice.letter);
    if (sourceMarked.length) return { letters: sourceMarked, source: 'site' };

    const manualPrefix = 'Microsoft Learn manual answer: ';
    if (question.answer?.startsWith(manualPrefix) && choices.length) {
      const letters = [...question.answer.slice(manualPrefix.length).matchAll(/[A-H]/g)].map((match) => match[0]);
      const available = new Set(choices.map((choice) => choice.letter));
      if (letters.length && new Set(letters).size === letters.length && letters.every((letter) => available.has(letter))) {
        return { letters, source: 'manual' };
      }
      return null;
    }

    const prefix = 'Community selections (unverified): ';
    if (!question.answer || !question.answer.startsWith(prefix) || !choices.length) return null;
    const votes = question.answer.slice(prefix.length).split(', ').map((entry) => {
      const match = entry.match(/^([A-H]+) \((\d+)\)$/);
      return match ? { letters: [...match[1]], count: Number(match[2]) } : null;
    });
    if (!votes.length || votes.some((vote) => !vote || !Number.isSafeInteger(vote.count) || vote.count < 1)) return null;
    votes.sort((left, right) => right.count - left.count);
    if (votes.length > 1 && votes[0].count === votes[1].count) return null;
    const available = new Set(choices.map((choice) => choice.letter));
    if (new Set(votes[0].letters).size !== votes[0].letters.length || !votes[0].letters.every((letter) => available.has(letter))) return null;
    return { letters: votes[0].letters, source: 'community' };
  }

  function gradeSelection(key, selected) {
    if (!key || !Array.isArray(selected) || !selected.length) return null;
    return JSON.stringify([...selected].sort()) === JSON.stringify([...key.letters].sort());
  }

  const skillWeights = {
    planning: 27.5,
    generative: 32.5,
    vision: 12.5,
    language: 12.5,
    extraction: 12.5,
  };

  function estimateSkillScore(questions, results) {
    let weightedTotal = 0;
    let includedWeight = 0;
    let scoredQuestions = 0;
    let correctAnswers = 0;
    let includedAreas = 0;

    for (const [section, weight] of Object.entries(skillWeights)) {
      const outcomes = questions
        .filter((question) => question.section === section && results[question.id])
        .map((question) => gradeSelection(answerKey(question), results[question.id].selected))
        .filter((outcome) => outcome !== null);
      if (!outcomes.length) continue;

      const correct = outcomes.filter(Boolean).length;
      weightedTotal += (correct / outcomes.length) * weight;
      includedWeight += weight;
      scoredQuestions += outcomes.length;
      correctAnswers += correct;
      includedAreas += 1;
    }

    return {
      score: includedWeight ? weightedTotal / includedWeight : null,
      scoredQuestions,
      correctAnswers,
      includedAreas,
    };
  }

  const grading = { answerKey, gradeSelection, estimateSkillScore };
  if (typeof module !== 'undefined') module.exports = grading;
  else root.quizGrading = grading;
})(typeof globalThis !== 'undefined' ? globalThis : this);