/**
 * Entry point for the contact page composer. Preselects ?type= right away, and loads the composer
 * logic asynchronously so the page stays well inside its critical JavaScript budget.
 */
const root = document.querySelector<HTMLElement>('[data-composer]');

if (root) {
  // ?type=partnership preselects the enquiry type (the homepage chips link here that way).
  const wanted = new URLSearchParams(location.search).get('type');
  const preset = wanted && root.querySelector<HTMLInputElement>(`input[name="type"][value="${CSS.escape(wanted)}"]`);
  if (preset) preset.checked = true;

  import('./contact-composer').then(({ mountComposer }) => mountComposer(root));
}

export {};
