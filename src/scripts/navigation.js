const header = document.querySelector('.site-header');
const menu = header.querySelector('.nav');
const toggle = document.querySelector('.nav-toggle');
const group = document.querySelector('.nav-group');
const dharma = group.querySelector('button');
function expand(button, target, open) {
  button.setAttribute('aria-expanded', String(open));
  target.classList.toggle('open', open);
}
function close() {
  expand(dharma, group, false);
  expand(toggle, menu, false);
}
toggle.addEventListener('click', () => {
  if (menu.classList.contains('open')) close();
  else expand(toggle, menu, true);
});
dharma.addEventListener('click', () => expand(dharma, group, !group.classList.contains('open')));
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, e => {
    if (!e.target.closest('.nav-group')) expand(dharma, group, false);
    if (!header.contains(e.target)) close();
  });
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !(group.classList.contains('open') || menu.classList.contains('open'))) return;
  e.stopImmediatePropagation();
  if (group.classList.contains('open')) {
    expand(dharma, group, false);
    dharma.focus();
  } else if (menu.classList.contains('open')) {
    close();
    toggle.focus();
  }
}, true);
matchMedia('(max-width: 900px)').addEventListener('change', close);
