function imageUrls($, container, baseUrl) {
  const urls = new Set();
  container.find('img').each((_, image) => {
    for (const attribute of ['data-src', 'data-lazy-src', 'src']) {
      const value = $(image).attr(attribute);
      if (!value) continue;
      try {
        const url = new URL(value, baseUrl);
        if (['http:', 'https:'].includes(url.protocol)) {
          urls.add(url.href);
          break;
        }
      } catch {}
    }
  });
  return [...urls];
}

module.exports = { imageUrls };