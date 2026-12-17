const cheerio = require('cheerio');
const { imageUrls } = require('./image-urls');

const origin = 'https://www.examtopics.com';
const discussionPath = /^\/discussions\/microsoft\/view\/\d+-exam-ai-103-topic-\d+-question-\d+-discussion\/$/i;

function parseListing(html) {
  const $ = cheerio.load(html);
  const links = new Set();
  $('a[href]').each((_, element) => {
    try {
      const url = new URL($(element).attr('href'), origin);
      if (url.origin === origin && discussionPath.test(url.pathname)) links.add(url.href);
    } catch {}
  });
  const indicator = $('.discussion-list-page-indicator');
  const pages = Number(indicator.find('strong').eq(1).text().replace(/,/g, '')) || 1;
  return { links: [...links], pages, valid: indicator.length > 0 };
}

function parseDiscussion(html, url) {
  const $ = cheerio.load(html);
  const question = $('.question-body .card-text').first().clone();
  if (!question.length) return null;
  const images = imageUrls($, question, url);
  const solution = $('.question-answer, .correct-answer, .suggested-answer-container, .answer-container').filter((_, element) => !$(element).closest('.comment-container').length);
  const answerImages = imageUrls($, solution, url);
  question.find('br').replaceWith('\n');
  const text = question.text().replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n[ \t]*/g, '\n').trim();
  if (!text && !images.length) return null;
  const markers = [...text.matchAll(/(?:^|\n)\s*([A-H])\.\s*/g)];
  const isChoices = markers.length >= 2 && markers[0][1] === 'A' && markers.every((match, index) => match[1].charCodeAt(0) === 65 + index);
  const choices = isChoices ? markers.map((match, index) => ({
    letter: match[1],
    text: text.slice(match.index + match[0].length, index + 1 < markers.length ? markers[index + 1].index : text.length).trim(),
    images: [],
    correct: false
  })).filter((choice) => choice.text) : [];
  const sourceAnswer = $('.correct-answer').first().text().trim().replace(/^(?:correct|suggested)\s+answer\s*:\s*/i, '').toUpperCase();
  const normalizedAnswer = sourceAnswer.replace(/[\s,;/&]+/g, '');
  const available = new Set(choices.map((choice) => choice.letter));
  if (/^[A-H]+$/.test(normalizedAnswer) && new Set(normalizedAnswer).size === normalizedAnswer.length && [...normalizedAnswer].every((letter) => available.has(letter))) {
    choices.forEach((choice) => { choice.correct = normalizedAnswer.includes(choice.letter); });
  }
  const votes = {};
  try {
    const tally = JSON.parse($('.voted-answers-tally script').first().text());
    if (Array.isArray(tally)) {
      for (const vote of tally) {
        const selection = typeof vote.voted_answers === 'string' ? vote.voted_answers.trim().toUpperCase() : '';
        const count = Number(vote.vote_count);
        if (/^[A-H]{1,8}$/.test(selection) && Number.isSafeInteger(count) && count > 0) votes[selection] = (votes[selection] || 0) + count;
      }
    }
  } catch {}
  if (!Object.keys(votes).length) {
    $('.comment-container').each((_, element) => {
      const selection = $(element).find('.comment-body').first().find('.badge strong').first().text().trim().toUpperCase();
      if (/^[A-H]{1,8}$/.test(selection)) votes[selection] = (votes[selection] || 0) + 1;
    });
  }
  const sortedVotes = Object.entries(votes).sort((left, right) => right[1] - left[1]);
  const discussionComments = [];
  $('.comment-container').each((_, element) => {
    const body = $(element).find('.comment-body').first();
    const content = body.find('.comment-content').first().clone();
    content.find('br').replaceWith('\n');
    const commentText = content.text().replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n[ \t]*/g, '\n').trim();
    const commentImages = imageUrls($, content, url);
    const selected = body.find('.badge strong').first().text().trim().toUpperCase();
    if (commentText || commentImages.length) discussionComments.push({ text: commentText, selected: /^[A-H]{1,8}$/.test(selected) ? selected : '', images: commentImages });
  });
  const solutionText = solution.clone().find('script,style').remove().end().text().trim();
  const communityAnswer = sortedVotes.length ? `Community selections (unverified): ${sortedVotes.map(([selection, count]) => `${selection} (${count})`).join(', ')}` : '';
  return {
    id: `discussion-${new URL(url).pathname.match(/\/view\/(\d+)/)?.[1] || url}`,
    source: url,
    text: choices.length ? text.slice(0, markers[0].index).trim() : text,
    images,
    choices,
    answer: [solutionText, communityAnswer].filter(Boolean).join('\n'),
    answerImages,
    answerSource: solutionText || answerImages.length ? 'examtopics' : sortedVotes.length ? 'community' : null,
    discussionComments
  };
}

module.exports = { parseListing, parseDiscussion };