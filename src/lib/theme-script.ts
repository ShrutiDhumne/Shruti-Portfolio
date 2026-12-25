/**
 * Runs in <head> before anything is painted, so the page never flashes the wrong
 * colours. The site always opens dark, with the lights off. Light lasts until the page is loaded again.
 */
export const THEME_SCRIPT = `(function(){var r=document.documentElement;r.dataset.theme='dark';r.classList.add('js')})()`;
