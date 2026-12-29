(function exposeExamMode(root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.quizExamMode = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  function shuffle(items, random) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }

  function createBalancedExam(questions, sections, random = Math.random) {
    if (!Array.isArray(questions) || !Array.isArray(sections) || sections.length !== 6) {
      throw new TypeError('An exam requires a question bank and exactly six skill areas');
    }
    const pools = new Map(sections.map((section) => [section.value, []]));
    for (const question of questions) {
      const key = pools.has(question.section || '') ? question.section || '' : '';
      pools.get(key)?.push(question);
    }

    if ([...pools.values()].some((pool) => pool.length < 8)) {
      throw new RangeError('Each of the six skill areas needs at least eight questions for exam mode');
    }
    const extraEligible = shuffle(sections.filter((section) => pools.get(section.value).length >= 9), random);
    if (extraEligible.length < 2) {
      throw new RangeError('At least two skill areas need nine questions to make a balanced 50-question exam');
    }
    const extraAreas = new Set(extraEligible.slice(0, 2).map((section) => section.value));
    const quotas = {};
    const selected = [];
    for (const section of sections) {
      const quota = 8 + Number(extraAreas.has(section.value));
      quotas[section.value] = quota;
      selected.push(...shuffle(pools.get(section.value), random).slice(0, quota));
    }
    return { questions: shuffle(selected, random), quotas };
  }

  return { createBalancedExam };
});