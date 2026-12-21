/** Topic filter on the Journal page, with #engineering-style deep links. Shown once there is enough to filter. */

const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const posts = [...document.querySelectorAll<HTMLElement>('.journal__grid [data-category]')];

function select(filter: string) {
  const active = buttons.some((b) => b.dataset.filter === filter) ? filter : 'all';
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === active));
  for (const post of posts) post.hidden = active !== 'all' && post.dataset.category !== active;
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter ?? 'all';
    select(filter);
    history.replaceState(null, '', filter === 'all' ? location.pathname : `#${filter}`);
  });
}

window.addEventListener('hashchange', () => select(location.hash.slice(1)));
select(location.hash.slice(1));
