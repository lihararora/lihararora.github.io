const filters = document.querySelectorAll('.filter');
const years = document.querySelectorAll('.year-group');
filters.forEach(button => button.addEventListener('click', () => {
  const topic = button.dataset.filter;
  filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  years.forEach(year => {
    year.querySelectorAll('.post-row').forEach(row => {
      row.hidden = topic !== 'all' && row.dataset.topic !== topic;
    });
    year.hidden = !year.querySelector('.post-row:not([hidden])');
  });
}));

// Shuffle once per visit so Previous retraces the same sequence.
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const grid = document.querySelector('.quote-grid');
if (grid) grid.replaceChildren(...shuffle([...grid.children]));

const quote = document.querySelector('[data-quotes]');
if (quote) {
  const list = shuffle(JSON.parse(quote.dataset.quotes));
  let index = 0;
  function renderQuote() {
    quote.querySelector('p').textContent = list[index].text;
    quote.querySelector('cite').textContent = list[index].by;
  }
  renderQuote();
  document.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => {
    index = (index + Number(b.dataset.dir) + list.length) % list.length;
    renderQuote();
  }));
}
