// Makes a one-page A4 PDF of an appointment request in the browser. The page is drawn on a canvas,
// so names and notes in any script (Hindi, Urdu, English) come out as the patient typed them.
const W = 1654, H = 2339, M = 130, INK = '#14261f', SOFT = '#54645c', GREEN = '#17503f', GOLD = '#e9a13a', CREAM = '#fbf6ea';
const DOCTOR = ['BHMS (Gold Medalist), Jodhpur', 'MD (Hom), Agra', 'NDDY, Delhi', 'Assistant Professor,', 'Bakson Homoeopathic Medical College', 'Reg. No. H035000'];
// The logo: staff and leaves, the snake, then its eye
const STAFF = 'M55.2 9.8L55.06 8.79L54.72 7.82L54.21 6.94L53.53 6.18L52.72 5.57L51.8 5.12L50.81 4.86L49.8 4.8L48.79 4.94L47.82 5.28L46.94 5.79L46.18 6.47L45.57 7.28L45.12 8.2L44.86 9.19L44.8 10.2L44.94 11.21L45.28 12.18L45.79 13.06L46.47 13.82L47.28 14.43L48.2 14.88L49.19 15.14L50.2 15.2L51.21 15.06L52.18 14.72L53.06 14.21L53.82 13.53L54.43 12.72L54.88 11.8L55.14 10.81ZM46.23 32.19L45.52 29.49L44.94 27.77L44.27 26.12L43.12 23.77L42.26 22.28L41.32 20.87L40.29 19.52L39.19 18.25L37.4 16.48L36.11 15.39L34.75 14.38L32.57 13L31.02 12.18L29.41 11.44L26.85 10.48L25.06 9.94L23.2 9.49L20.29 8.97L18.27 8.73L16.18 8.58L12.93 8.52L9.53 8.65L6 9L6.51 10.18L7.59 12.43L8.15 13.5L9.33 15.54L9.95 16.5L11.23 18.33L13.24 20.84L15.36 23.08L17.57 25.07L19.84 26.82L21.38 27.87L22.94 28.83L25.3 30.11L27.66 31.23L30.01 32.19L32.33 33.02L34.59 33.74L36.79 34.36L44.49 36.28L47 37L46.88 35.91L46.64 36.23L46.25 36.44L45.87 36.46L45.46 36.31L40.73 32.26L36.3 28.67L31.71 25.14L27.09 21.78L23.68 19.44L20.38 17.29L18.26 16L16.24 14.83L12.94 13.1L12.88 13L12.93 12.9L13.04 12.89L13.51 13.08L15.43 13.95L17.48 14.96L19.62 16.11L23.55 18.38L28.24 21.33L33.01 24.54L37.77 27.93L42.33 31.36L46.73 34.86ZM53.27 34.86L57.67 31.36L62.23 27.93L66.99 24.54L71.76 21.33L76.45 18.38L80.38 16.11L84.07 14.19L86.02 13.29L86.96 12.89L87.06 12.9L87.12 13L87.06 13.1L83.76 14.83L81.74 16L79.62 17.29L76.32 19.44L72.34 22.18L67.71 25.57L63.13 29.11L58.73 32.71L54.54 36.31L54.13 36.46L53.75 36.44L53.36 36.23L53.12 35.91L53 37L55.51 36.28L61.11 34.91L63.94 34.16L66.16 33.51L68.44 32.76L71.55 31.57L73.91 30.5L76.27 29.28L78.62 27.87L80.93 26.26L83.18 24.43L85.36 22.36L87.44 20.03L88.77 18.33L89.42 17.43L90.67 15.54L91.26 14.54L92.41 12.43L92.96 11.32L94 9L90.47 8.65L88.19 8.54L85.97 8.51L82.77 8.64L80.71 8.84L78.72 9.12L75.86 9.71L74.03 10.2L72.28 10.78L70.59 11.44L68.98 12.18L67.43 13L65.96 13.9L63.89 15.39L62.6 16.48L61.38 17.64L60.25 18.88L59.19 20.19L57.74 22.28L56.88 23.77L56.09 25.32L55.06 27.77L54.48 29.49L53.99 31.28L53.57 33.12ZM47.7 52.31L49.62 51.48L52.3 50.48L52.3 18L47.7 18ZM47.7 100L47.74 100.45L47.88 100.88L48.22 101.46L48.54 101.78L48.92 102.03L49.33 102.2L49.77 102.29L50.23 102.29L50.67 102.2L51.08 102.03L51.46 101.78L51.78 101.46L52.03 101.08L52.2 100.67L52.29 100.23L52.3 59.72L47.7 61.54Z';
const SNAKE = 'M33.46 62.21L32.93 63.24L32.74 63.74L32.47 64.74L32.33 65.75L32.32 66.32L32.37 67.25L32.57 68.34L32.98 69.59L33.63 70.88L34.46 72.06L35.1 72.78L35.89 73.48L36.83 74.11L38.37 74.87L39.54 75.32L41.18 75.86L46.3 77.28L46.3 73.11L43.03 72.05L41 71.3L39.76 70.73L39.13 70.36L38.69 70.03L38.21 69.49L37.78 68.84L37.45 68.15L37.25 67.47L37.17 66.8L37.2 66.19L37.41 65.45L37.69 64.95L37.94 64.64L38.29 64.32L39.53 63.48L40.87 62.77L43.03 61.79L52.81 57.93L55.36 57.08L61.5 55.16L64.13 54.23L65.36 53.72L66.53 53.17L67.63 52.55L68.59 51.91L69.46 51.23L70.27 50.51L70.99 49.76L71.64 49L72.22 48.21L72.72 47.41L73.15 46.6L73.66 45.38L73.91 44.56L74.08 43.74L74.19 42.71L74.17 41.91L74.09 41.36L73.84 40.47L73.61 39.89L73.16 39.05L72.65 38.28L71.78 37.26L71.14 36.65L70.12 35.83L69.1 35.17L68.24 34.74L67.38 34.43L66.39 34.22L65.77 34.18L65.1 34.22L64.61 34.3L63.64 34.57L62.79 34.91L61.62 35.5L60.76 35.77L60.1 36.13L59.06 36.59L59.11 37.12L58.93 37.44L58.48 37.92L58.14 38.46L57.98 38.85L57.63 40.07L57.58 40.57L57.67 41.24L57.84 41.71L58.11 42.14L58.46 42.51L58.87 42.8L59.33 43.01L59.82 43.12L61.07 43.17L61.5 43.14L62.12 42.99L62.7 42.73L63.16 42.63L63.59 42.84L64.22 42.13L64.73 41.71L65.16 41.18L65.77 40.85L65.9 40.91L66.5 41.29L66.97 41.68L67.49 42.22L67.8 42.69L67.61 43.56L67.27 44.35L66.72 45.23L65.95 46.13L65.23 46.81L64.37 47.45L63.32 48.05L62.41 48.48L59.6 49.58L53.55 51.63L50.83 52.62L42.74 56.05L39.62 57.48L37.33 58.71L35.79 59.73L34.89 60.48L34.45 60.92L34.06 61.36ZM53.72 79.97L55.61 80.75L56.89 81.39L57.83 82.01L58.16 82.29L58.42 82.6L58.59 83.04L58.65 83.45L58.63 84.46L58.44 85.6L57.96 87.71L57.89 88.37L58.02 88.7L58.18 88.94L58.61 89.25L59.13 89.34L59.42 89.28L59.69 89.14L59.92 88.94L60.11 88.64L60.82 86.64L61.21 85.35L61.43 84.17L61.49 83.01L61.41 82.25L61.15 81.38L60.77 80.65L60.21 79.95L59.67 79.43L58.34 78.45L56.31 77.32L53.7 76.1Z';
const EYE = 'M63.55 41.2L63.48 40.84L63.27 40.53L62.96 40.32L62.6 40.25L62.24 40.32L61.93 40.53L61.72 40.84L61.65 41.2L61.72 41.56L61.93 41.87L62.24 42.08L62.6 42.15L62.96 42.08L63.27 41.87L63.48 41.56Z';

function wrap(c, text, width) {
  const lines = []; let line = '';
  for (let word of text.replace(/\s+/g, ' ').trim().split(' ')) {
    if (line && c.measureText(line + ' ' + word).width > width) { lines.push(line); line = ''; }
    while (c.measureText(word).width > width) { // one very long word
      const letters = [...word]; let n = letters.length;
      while (n > 1 && c.measureText(letters.slice(0, n).join('')).width > width) n--;
      lines.push(letters.slice(0, n).join('')); word = letters.slice(n).join('');
    }
    line = line ? line + ' ' + word : word;
  }
  return line ? [...lines, line] : lines;
}

function draw({ reference, sent, rows, made }) {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d'), font = (weight, size, family = 'Poppins') => { c.font = `${weight} ${size}px ${family}, "Noto Sans Devanagari", "Noto Nastaliq Urdu", system-ui, sans-serif`; };
  const text = (s, x, y, weight, size, color, family) => { font(weight, size, family); c.fillStyle = color; c.fillText(s, x, y); };
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  c.fillStyle = GREEN; c.fillRect(0, 0, W, 430); c.fillStyle = GOLD; c.fillRect(0, 430, W, 10);
  c.save(); c.translate(M - 11, 68); c.scale(2.75, 2.75); for (const [shape, color] of [[STAFF, '#fff'], [SNAKE, '#f5c878'], [EYE, GREEN]]) { c.fillStyle = color; c.fill(new Path2D(shape)); } c.restore();
  text('Nizami', M + 288, 220, 700, 78, '#fff', 'Figtree'); text('Homoeopathy', M + 291, 272, 500, 40, '#f5c878', 'Figtree');
  c.textAlign = 'right'; text('Dr. Imran Ahmad', W - M, 100, 700, 46, '#fff');
  DOCTOR.forEach((l, i) => text(l, W - M, 152 + i * 44, 400, 30, '#dcebe3')); c.textAlign = 'left';

  let y = 565; text('Appointment request', M, y, 700, 72, INK);
  if (!sent) { y += 64; text('This request has not been sent. Please call the clinic on 89553 33239 to book.', M, y, 500, 34, '#a1341f'); }
  if (reference) { y += 50; c.fillStyle = CREAM; c.beginPath(); c.roundRect(M, y, W - 2 * M, 120, 24); c.fill(); text('Reference', M + 40, y + 74, 500, 34, SOFT); text(reference, M + 420, y + 75, 700, 42, GREEN); y += 120; }
  y += 40;
  for (const [label, value] of rows) {
    let size = 40, step, lines;
    do { size -= 2; step = size * 1.4; font(600, size); lines = wrap(c, value, W - 2 * M - 460); } while (size > 16 && y + 94 + lines.length * step > H - 420); // long notes get smaller so they always fit
    text(label, M + 40, y + 58, 500, 34, SOFT); lines.forEach((l, i) => text(l, M + 420, y + 58 + i * step, 600, size, INK));
    y += 58 + (lines.length - 1) * step + 36; c.fillStyle = '#e8dfcb'; c.fillRect(M, y, W - 2 * M, 2);
  }
  if (y < H - 760) {
    y += 90; text('Please bring', M, y, 700, 42, INK);
    for (const l of ['Recent test reports and scans', 'A list of every medicine you take, with doses', 'Notes on when symptoms started and what changes them']) { y += 58; c.fillStyle = GOLD; c.beginPath(); c.arc(M + 10, y - 11, 8, 0, 7); c.fill(); text(l, M + 40, y, 400, 34, INK); }
  }
  c.fillStyle = CREAM; c.fillRect(0, H - 400, W, 400);
  [['Clinic', 'Ch. Haroon Complex, Bisrakh Road,', 'Haldoni More, Greater Noida'], ['Hours', 'Sunday, 10 am to 8 pm', 'Mon to Sat, 4:30 pm to 8:30 pm'], ['Contact', 'Mobile 89553 33239', 'www.nizamihomoeopathy.com']]
    .forEach(([h, ...l], i) => { const x = [M, 650, 1130][i]; text(h, x, H - 300, 700, 34, GREEN); l.forEach((t, n) => text(t, x, H - 248 + n * 44, 400, 26, INK)); });
  text('In an emergency call 112. Do not wait for an appointment.', M, H - 120, 600, 28, INK); text(made, M, H - 72, 400, 25, SOFT);
  return canvas;
}

export async function appointmentPdf(details) {
  await Promise.all([...[400, 500, 600, 700].map(w => document.fonts.load(`${w} 40px Poppins`)), document.fonts.load('700 40px Figtree')]).catch(() => {});
  const jpeg = await new Promise((ok, no) => draw(details).toBlob(b => b ? ok(b) : no(new Error('The PDF could not be drawn.')), 'image/jpeg', .93));
  const parts = [], at = []; let size = 0;
  const add = p => { parts.push(p); size += typeof p === 'string' ? p.length : p.size; }; // the strings are plain ASCII
  const object = (n, ...body) => { at[n] = size; add(`${n} 0 obj\n`); body.forEach(add); add('\nendobj\n'); };
  const page = 'q 595.28 0 0 841.89 0 0 cm /P Do Q';
  add('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>'); object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /P 5 0 R >> >> /Contents 4 0 R >>');
  object(4, `<< /Length ${page.length} >>\nstream\n${page}\nendstream`);
  object(5, `<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`, jpeg, '\nendstream');
  object(6, '<< /Title (Appointment request, Nizami Homoeopathy) >>');
  const xref = size;
  add('xref\n0 7\n0000000000 65535 f \n' + at.slice(1).map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
