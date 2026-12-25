/* The made-up product in the demo ads: a coffee mug. */
export const INK = '#14181d';
export const mug = (x, y, z, body, mood) => `<g transform="translate(${x} ${y}) scale(${z})">
  <path d="M58 -24h14a32 32 0 0 1 0 64h-18" fill="none" stroke="${body}" stroke-width="17" stroke-linecap="round"/>
  <path d="M-64 -56h128v84a42 42 0 0 1-42 42h-44a42 42 0 0 1-42-42z" fill="${body}"/><ellipse cx="0" cy="-56" rx="64" ry="13" fill="#5f3218"/>${mood ? `
  <g stroke="${INK}" stroke-width="6.5" stroke-linecap="round" fill="none">${{ sad: '<path d="M-22 0v6M22 0v6M-14 34q14-15 28 0"/>', glad: '<path d="M-22 -2v7M22 -2v7M-18 24q18 21 36 0"/>', wink: '<path d="M-22 -2v7M13 2h18M-17 24q17 19 34 0"/>' }[mood]}</g>` : ''}</g>`;
export const steam = (x, y, z = 1) => `<g transform="translate(${x} ${y}) scale(${z})" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9">${[-34, 0, 34].map((d, i) => `<path d="M${d} 0c-14-16 14-30 0-${i === 1 ? 62 : 48}"/>`).join('')}</g>`;
