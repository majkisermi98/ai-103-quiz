const cheerio = require('cheerio');
const { imageUrls } = require('./image-urls');

function parsePage(html, pageUrl) {
  const $ = cheerio.load(html);
  return $('.exam-question-card').map((index, element) => {
    const card = $(element);
    const body = card.find('.question-body').first();
    const question = body.find('p.card-text').first();
    const solution = card.find('.question-answer').first();
    const images = (container) => imageUrls($, container, pageUrl);
    const choices = card.find('.multi-choice-item').map((_, choice) => {
      const item = $(choice).clone();
      const letter = item.find('.multi-choice-letter').attr('data-choice-letter');
      item.find('.multi-choice-letter, .most-voted-answer-badge').remove();
      const attributes = Object.keys(choice.attribs || {});
      return {
        letter,
        text: item.text().trim(),
        images: images(item),
        correct: attributes.some((attribute) => /^data-correct\d+$/i.test(attribute))
      };
    }).get().filter((choice) => choice.letter && (choice.text || choice.images.length));
    return {
      id: card.attr('id') || `${pageUrl}#${index + 1}`,
      source: pageUrl,
      text: question.text().trim(),
      images: images(question),
      choices,
      answer: solution.text().trim(),
      answerImages: images(solution),
      answerSource: 'examtopics'
    };
  }).get().filter((question) => question.text || question.images.length);
}

module.exports = { parsePage };