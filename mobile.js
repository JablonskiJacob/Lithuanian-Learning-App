const menuDrawings = [
  'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',
  'M12 2a10 10 0 1 0 .01 0Z M15.5 8.5l-2 5-5 2 2-5Z',
  'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  'M2 9l10-5 10 5-10 5Z M6 11v6q6 5 12 0v-6 M22 9v7',
  'M6 3h14v18H6z M3 7h5M3 12h5M3 17h5M11 8h5M11 12h4',
]
function menuIcon(i) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${menuDrawings[i]}"/></svg>`
}
