/**
 * Entry point for the unified /contact/ page. Preselects ?type= right away and loads the form
 * controller asynchronously so the page stays well inside its critical JavaScript budget.
 */
const root = document.querySelector<HTMLElement>('[data-contact]');

if (root) {
  const wanted = new URLSearchParams(location.search).get('type');
  const preset = wanted && root.querySelector<HTMLInputElement>(`input[name="topic"][value="${CSS.escape(wanted)}"]`);
  if (preset) preset.checked = true;

  import('./contact-composer').then(({ mountContact }) => mountContact(root));
}

export {};
