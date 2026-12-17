const sections = {
  planning: 'Plan and manage an Azure AI solution',
  generative: 'Implement generative AI and agentic solutions',
  vision: 'Implement computer vision solutions',
  language: 'Implement text analysis solutions',
  extraction: 'Implement information extraction solutions'
};

const rules = {
  planning: [
    /\b(?:role[- ]based access control|rbac|managed identit(?:y|ies)|entra (?:id|authentication)|least privilege|private (?:endpoint|network)|keyless|api keys?|network security)\b/i,
    /\b(?:quota|rate limits?|scal(?:e|ing)|cost footprint|continuous integration|continuous deployment|ci\/cd|safety evaluation|content moderation|content filter(?:ing)?|prompt shields?)\b/i
  ],
  generative: [
    /\b(?:generative ai|foundry agent service|agentic|multi[- ]agent|agent orchestrat(?:ion|e)|tool calling|function calling|tool[- ]augmented|conversation memory|agent memory)\b/i,
    /\b(?:prompt engineering|large language models?|small language models?|llms?|chat completions?|responses api|model deployment|temperature|token usage|agent workflows?)\b/i
  ],
  vision: [
    /\b(?:computer vision|image (?:generation|editing|analysis|captioning|classification|moderation)|video (?:generation|analysis|indexer|editing)|object detection|visual understanding|inpainting|alt[- ]text)\b/i,
    /\b(?:generate|generates|generating|edit|analy[sz]e)\b.{0,50}\b(?:images?|videos?|pictures?|photographs?)\b/i
  ],
  language: [
    /\b(?:sentiment analysis|sentiment|key phrase extraction|named entity recognition|entity extraction|pii detection|personally identifiable information|text analysis|text analytics|language detection|azure (?:ai )?language|azure translator|text translation)\b/i,
    /\b(?:speech[- ]to[- ]text|text[- ]to[- ]speech|speech recognition|speech synthesis|custom speech|speech translation|azure speech)\b/i
  ],
  extraction: [
    /\b(?:document intelligence|content understanding|form recognizer|optical character recognition|ocr|invoice extraction|document extraction|layout analysis|field extraction|document analy[sz])\b/i,
    /\b(?:vector search|hybrid search|semantic search|search index(?:er|ing)?|indexing pipeline|retrieval[- ]augmented generation|\brag\b|grounding pipeline|document ingestion|chunking)\b/i
  ]
};

function focusQuestion(text) {
  const prompts = [...text.matchAll(/\b(?:you need to|what should you|which (?:service|feature|option|tool)|how should you|for each of the following)\b/gi)];
  const last = prompts.filter((match) => /^you need to$/i.test(match[0])).at(-1) || prompts.at(-1);
  if (!last || text.length < 1800) return text;
  return text.slice(last.index);
}

function classifySection(question) {
  if (!question || typeof question.text !== 'string') return null;
  const text = focusQuestion(question.text);
  const scores = Object.entries(rules).map(([section, patterns]) => ({
    section,
    score: patterns.reduce((total, pattern) => total + Number(pattern.test(text)), 0)
  })).sort((left, right) => right.score - left.score);
  if (!scores[0].score || scores[0].score === scores[1].score) return null;
  return scores[0].section;
}

function tagSection(question) {
  return { ...question, section: classifySection(question), sectionSource: 'automatic' };
}

module.exports = { sections, classifySection, tagSection };