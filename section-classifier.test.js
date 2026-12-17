const { test } = require('node:test');
const assert = require('node:assert/strict');
const { classifySection, sections } = require('./section-classifier');

test('maps distinct Microsoft Learn objectives to the five skill areas', () => {
  const examples = [
    ['Use role-based access control and a managed identity.', 'planning'],
    ['Use prompt engineering for an LLM chat completion.', 'generative'],
    ['Generate images using image generation.', 'vision'],
    ['Use Azure Speech for speech-to-text.', 'language'],
    ['Use document intelligence and OCR for field extraction.', 'extraction']
  ];
  for (const [text, expected] of examples) assert.equal(classifySection({ text }), expected);
  assert.equal(Object.keys(sections).length, 5);
});

test('leaves conflicting or unspecified objectives unclassified', () => {
  assert.equal(classifySection({ text: 'Configure an API key and sentiment analysis.' }), null);
  assert.equal(classifySection({ text: 'Choose the appropriate solution.' }), null);
});

test('focuses long case studies on the question rather than unrelated background', () => {
  const background = 'Azure Speech sentiment analysis. '.repeat(100);
  assert.equal(classifySection({ text: `${background} You need to use OCR and document intelligence for field extraction. What should you do?` }), 'extraction');
});