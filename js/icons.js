const paths = {
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3.5"/><path d="M8.5 21.5h7"/>',
  play: '<path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11-7.2a1 1 0 0 0 0-1.72l-11-7.2A1 1 0 0 0 7 4.8Z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  chart: '<path d="M4 20V9"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  ear: '<path d="M6 9a6 6 0 0 1 12 0c0 4-4 4.5-4 8a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0c0 1.4-1.6 1.6-1.6 3.2"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  flame: '<path d="M12 22c4.4 0 7-2.8 7-6.6 0-3-1.8-5.5-4.6-8.4-.6 2.6-1.8 3.8-3.2 4.6.3-4.2-1.7-6.8-3.8-8.6.2 3.7-2.4 5.5-2.4 9.5C5 19.2 7.6 22 12 22Z"/><path d="M9.5 17.5c0-1.5 1.1-2.3 2.5-4 .2 1.5 1.3 2 1.3 3.7a2.5 2.5 0 0 1-3.8 2"/>',
  check: '<path d="m4 12.5 5 5L20 6.5"/>',
  x: '<path d="m6 6 12 12"/><path d="m18 6-12 12"/>',
  settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.09a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3v-4h.09A1.7 1.7 0 0 0 4.65 8.9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3h4v.09A1.7 1.7 0 0 0 15.06 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.56 1.03H21v4h-.09A1.7 1.7 0 0 0 19.4 15Z"/>',
  home: '<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5Z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/>',
  sparkles: '<path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/><path d="M5 15.5 5.6 17l1.4.6-1.4.6L5 19.6l-.6-1.4L3 17.6l1.4-.6L5 15.5Z"/>',
  volume: '<path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a9 9 0 0 1 0 12"/>',
  rotate: '<path d="M3 12a9 9 0 0 1 15.4-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.4 6.4L3 16"/><path d="M3 21v-5h5"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/>',
  hand: '<path d="M7 12V5.5a1.6 1.6 0 0 1 3.2 0V11"/><path d="M10.2 10.5V4a1.6 1.6 0 0 1 3.2 0v6.5"/><path d="M13.4 10.5V5.5a1.6 1.6 0 0 1 3.2 0V13"/><path d="M16.6 10.5v-1a1.6 1.6 0 0 1 3.2 0v5.6c0 3.6-2.4 6-6.2 6h-1.4a6 6 0 0 1-4.4-2l-3.2-3.6a1.7 1.7 0 0 1 2.4-2.4L8 14"/>',
  paper: '<path d="M6 3h9l4 4v14H6V3Z"/><path d="M15 3v5h5"/><path d="M9 12h7"/><path d="M9 16h5"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 14h10l1-14"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
  upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 4h16"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.5"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4.5" height="7" rx="2"/><rect x="17" y="13" width="4.5" height="7" rx="2"/>',
  wave: '<path d="M2 12h3l2-6 3 12 3-9 2 5 2-2h5"/>',
  flag: '<path d="M5 21V3"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
  heart: '<path d="M12 20.5s-8-4.7-8-10A4.5 4.5 0 0 1 12 7.7a4.5 4.5 0 0 1 8 2.8c0 5.3-8 10-8 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.9.8-1.5 1.8-1.5 2.5h-4c0-.7-.6-1.7-1.5-2.5Z"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9"/><path d="M12 8v13"/><path d="M12 8c-4 0-5.5-1.4-5.5-3.2A2.3 2.3 0 0 1 11 4c1 1 1 4 1 4Z"/><path d="M12 8c4 0 5.5-1.4 5.5-3.2A2.3 2.3 0 0 0 13 4c-1 1-1 4-1 4Z"/>',
  mouth: '<path d="M4 12c2.5 3 5 4.5 8 4.5s5.5-1.5 8-4.5c-2.5-3-5-4.5-8-4.5S6.5 9 4 12Z"/><path d="M8 12h8"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
};

export function icon(name, size = 24, className = '') {
  const body = paths[name] || paths.sparkles;
  return '<svg class="icon ' + className + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
}

export function logoMark(size = 38) {
  return '<svg class="logo-mark" width="' + size + '" height="' + size + '" viewBox="0 0 40 40" aria-hidden="true">' +
    '<rect width="40" height="40" rx="14" fill="#0C5B56"/>' +
    '<path d="M9 15h12.5a3.2 3.2 0 1 0-3.2-3.2" fill="none" stroke="#F8E8C8" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M9 21h17a3.4 3.4 0 1 1-3.4 3.4" fill="none" stroke="#F3B74B" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M9 27h8" fill="none" stroke="#F8E8C8" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';
}
