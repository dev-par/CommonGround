// ...existing code...
function renderReadingTime(contentDiv) {
  if (!contentDiv || !(contentDiv instanceof Element)) return;

  // remove any previous badges we added
  document.querySelectorAll('.cg-reading-time').forEach(n => n.remove());

  const text = (contentDiv.innerText || contentDiv.textContent || '');
  const words = text.match(/[^\s]+/g) || [];
  const wordCount = words.length;
  const readingTime = Math.max(1, Math.round(wordCount / 200));

  const badge = document.createElement('div');
  badge.classList.add('cg-reading-time', 'color-secondary-text', 'type--caption');
  badge.textContent = `⏱️ ${readingTime} min read`;

  // preferred anchors outside the content so we don't inject into the measured div
  const anchorSelectors = ['.pv-top-card', 'header', '[role="banner"]', 'main'];
  let anchor = null;
  for (const sel of anchorSelectors) {
    const el = document.querySelector(sel);
    if (el) { anchor = el; break; }
  }

  // if no global anchor found, try a local safe spot (previous sibling or parent)
  if (!anchor) {
    anchor = contentDiv.previousElementSibling || contentDiv.parentElement || document.body;
  }

  if (anchor && anchor.insertAdjacentElement && anchor !== document.body) {
    anchor.insertAdjacentElement('afterend', badge);
  } else {
    (document.querySelector('main') || document.body).prepend(badge);
  }

  return { wordCount, readingTime };
}
// ...existing code...

// ...existing code...
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      if (!(node instanceof Element)) continue;

      // direct match (the div you saw)
      if (node.getAttribute && node.getAttribute('data-component-type') === 'LazyColumn') {
        renderReadingTime(node);
        continue;
      }

      // or nested match inside the added subtree
      const nested = node.querySelector && node.querySelector('[data-component-type="LazyColumn"]');
      if (nested) {
        renderReadingTime(nested);
      }
    }
  }
});

const observeRoot = document.querySelector('devsite-content') || document.body;
observer.observe(observeRoot, { childList: true, subtree: true });
// ...existing code...
