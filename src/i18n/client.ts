/** The page's language, for client scripts (set on <html lang> by Base.astro). */
export const pt = document.documentElement.lang.startsWith('pt');

/** Pick a string: t('Copied', 'Copiado'). */
export const t = (en: string, ptText: string) => (pt ? ptText : en);
