'use strict';

const times = [-60, -20, 20, 60];
const offsets = {
  A: [0, 2, 5, 8],
  B: [0, 0, 3, 8]
};
const select = selector => document.querySelector(selector);
const cycles = document.querySelectorAll('[data-cycle]');
const strip = select('#frames');
const reveal = select('#reveal');
const bracket = select('#bracket');
const hint = select('#hint');
const initialHint = hint.textContent;
const comparison = {
  A: 'Try cycle B. Both cycles have the same first and last frames.',
  B: 'Compare the yellow mark at −20 ms with the same frame in cycle A.'
};
const stamps = times.map(t => (t < 0 ? '−' : '+') + Math.abs(t) + ' ms');
let cycle = 'A';
let expanded = false;

const frames = times.map((time, i) => {
  const frame = select('#frame').content.firstElementChild.cloneNode(true);
  frame.querySelector('.time').textContent = stamps[i];
  strip.append(frame);
  return frame;
});

// With a single downward slip, onset is in (last aligned, first displaced].
function review(samples) {
  const right = samples.findIndex(sample => sample.px > 0);
  const start = samples[right - 1];
  const end = samples[right];
  return { start, end, before: end.time < 0 };
}

function render() {
  const visible = [];
  frames.forEach((frame, i) => {
    const shown = expanded || i === 0 || i === frames.length - 1;
    const px = shown ? offsets[cycle][i] : null;
    frame.classList.toggle('withheld', !shown);
    const description = !shown ? 'frame hidden' : px === 0 ? 'aligned, offset 0 pixels' : px + ' pixels down';
    frame.querySelector('.image').setAttribute('aria-label', stamps[i] + ', ' + description);
    frame.querySelector('.part').setAttribute('y', (px ?? 0) * 5);
    frame.querySelector('.offset').textContent = shown ? (px ? '↓ ' : '') + px + ' px' : '';
    if (shown) visible.push({ time: times[i], index: i, px });
  });

  const { start, end, before } = review(visible);
  const duration = end.time - start.time;
  const step = 100 / frames.length;
  bracket.style.left = (start.index + 0.5) * step + '%';
  bracket.style.width = (end.index - start.index) * step + '%';
  select('#duration').textContent = duration + ' ms';
  select('#frame-count').textContent = visible.length + ' / ' + frames.length;
  hint.textContent = expanded ? comparison[cycle] : initialHint;
  select('#cycle-name').textContent = '· Cycle ' + cycle;
  select('#label').textContent = before ? 'Before command' : 'Order unclear';
  select('#observation').textContent = before
    ? 'Already slipping ' + Math.abs(end.time) + ' ms before the command.'
    : 'The command falls inside the ' + duration + ' ms window.';
  select('#reason').textContent = 'The slip began after ' + stamps[start.index] + ' and by ' + stamps[end.index] + '.';

  cycles.forEach(button => button.setAttribute('aria-pressed', button.dataset.cycle === cycle));
  reveal.setAttribute('aria-expanded', expanded);
  reveal.querySelector('span').textContent = expanded ? 'Hide middle frames' : 'Show middle frames';
}

cycles.forEach(button => button.addEventListener('click', () => {
  cycle = button.dataset.cycle;
  render();
}));
reveal.addEventListener('click', () => {
  expanded = !expanded;
  render();
});
select('#reset').addEventListener('click', () => {
  cycle = 'A';
  expanded = false;
  render();
});

render();
