(() => {
  const button = document.querySelector('#cv-download');
  const sheet = document.querySelector('.cv-sheet');
  if (!button || !sheet) return;
  button.addEventListener('click', () => {

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  const ascii = (value) => value.normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u00b7\u2022]/g, '-')
    .replace(/[^\x20-\x7e]/g, '');
  const escapePdf = (value) => ascii(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const measureContext = document.createElement('canvas').getContext('2d');
  const measure = (value, size, bold = false) => {
    measureContext.font = `${bold ? 'bold ' : ''}${size}px Helvetica, Arial, sans-serif`;
    return measureContext.measureText(ascii(value)).width;
  };

  const pages = [];
  let commands;
  let y;
  const newPage = () => {
    commands = [];
    pages.push(commands);
    y = pageHeight - margin;
  };
  const text = (value, x, baseline, size, bold = false) => {
    commands.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${baseline.toFixed(2)} Tm (${escapePdf(value)}) Tj ET`);
  };
  const line = (x1, py, x2, width = 0.7) => {
    commands.push(`${width} w ${x1.toFixed(2)} ${py.toFixed(2)} m ${x2.toFixed(2)} ${py.toFixed(2)} l S`);
  };
  const ensureSpace = (height) => {
    if (y - height < margin) newPage();
  };
  const wrapped = (value, { size = 10, bold = false, indent = 0, leading = size * 1.35, maxWidth = contentWidth - indent } = {}) => {
    const clean = ascii(value).replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const words = clean.split(' ');
    let row = '';
    for (const word of words) {
      const candidate = row ? `${row} ${word}` : word;
      if (row && measure(candidate, size, bold) > maxWidth) {
        ensureSpace(leading);
        text(row, margin + indent, y, size, bold);
        y -= leading;
        row = word;
      } else row = candidate;
    }
    if (row) {
      ensureSpace(leading);
      text(row, margin + indent, y, size, bold);
      y -= leading;
    }
  };

  newPage();
  y -= 14;
  const name = sheet.querySelector('h1')?.textContent.trim() || 'Scientist Egong';
  const title = sheet.querySelector('.cv-title')?.textContent.trim() || '';
  const contactItems = [...sheet.querySelectorAll('.cv-contact li')]
    .map((item) => ascii(item.textContent).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  text(name, margin + Math.max(0, (contentWidth - measure(name, 20, true)) / 2), y, 20, true);
  y -= 24;
  text(title, margin + Math.max(0, (contentWidth - measure(title, 11, true)) / 2), y, 11, true);
  y -= 16;
  const contactLines = [];
  let contactLine = '';
  for (const item of contactItems) {
    const candidate = contactLine ? `${contactLine}  |  ${item}` : item;
    if (contactLine && measure(candidate, 8.5) > contentWidth) {
      contactLines.push(contactLine);
      contactLine = item;
    } else contactLine = candidate;
  }
  if (contactLine) contactLines.push(contactLine);
  for (const item of contactLines) {
    text(item, margin + Math.max(0, (contentWidth - measure(item, 8.5)) / 2), y, 8.5);
    y -= 11;
  }
  y += 2;
  line(margin, y, pageWidth - margin, 1.5);
  y -= 16;

  for (const section of sheet.querySelectorAll('.cv-section')) {
    const heading = section.querySelector('h2');
    if (!heading) continue;
    const hasEntries = Boolean(section.querySelector('.cv-entry'));
    const hasSkills = Boolean(section.querySelector('.cv-skills'));
    const hasCredentials = Boolean(section.querySelector('.cv-credential-list'));
    ensureSpace(hasEntries ? 56 : hasSkills ? 46 : hasCredentials ? 64 : 34);
    y -= 2;
    wrapped(heading.textContent, { size: 10, bold: true, leading: 13 });
    line(margin, y + 7, pageWidth - margin, 0.65);
    y -= 5;

    if (hasSkills) {
      for (const row of section.querySelectorAll('.cv-skills > div')) {
        ensureSpace(24);
        const label = row.querySelector('dt')?.textContent || '';
        const detail = row.querySelector('dd')?.textContent || '';
        wrapped(label, { size: 8.6, bold: true, leading: 11 });
        wrapped(detail, { size: 9, indent: 8, leading: 12 });
      }
    } else if (hasEntries) {
      for (const entry of section.querySelectorAll('.cv-entry')) {
        ensureSpace(36);
        const headingRow = entry.querySelector('.cv-entry-heading');
        const role = headingRow?.querySelector('h3')?.textContent || '';
        const date = headingRow?.querySelector('span')?.textContent.trim() || '';
        if (date) text(date, pageWidth - margin - measure(date, 8.5, true), y, 8.5, true);
        const roleMaxWidth = date ? contentWidth - measure(date, 8.5, true) - 12 : contentWidth;
        wrapped(role, { size: 9.5, bold: true, leading: 12, maxWidth: roleMaxWidth });
        const org = entry.querySelector('.cv-org');
        if (org) wrapped(org.textContent, { size: 8.8, bold: true, leading: 11 });
        for (const paragraph of entry.querySelectorAll(':scope > p:not(.cv-org)')) wrapped(paragraph.textContent, { size: 9, leading: 12 });
        for (const bullet of entry.querySelectorAll('li')) wrapped(`- ${bullet.textContent}`, { size: 9, indent: 8, leading: 12 });
        y -= 5;
      }
    } else if (section.querySelector('.cv-credential-list')) {
      for (const item of section.querySelectorAll('.cv-credential-list li')) wrapped(`- ${item.textContent}`, { size: 9, indent: 8, leading: 12 });
    } else {
      for (const paragraph of section.querySelectorAll(':scope > p')) wrapped(paragraph.textContent, { size: 9.5, leading: 13 });
    }
  }

  const objects = [];
  const addObject = (body) => { objects.push(body); return objects.length; };
  const catalogId = addObject('');
  const pagesId = addObject('');
  const regularFontId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const boldFontId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pageIds = [];

  for (const pageCommands of pages) {
    const stream = `${pageCommands.join('\n')}\n`;
    const streamId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /Font << /F1 ${regularFontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${streamId} 0 R >>`);
    pageIds.push(pageId);
  }
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let index = 0; index < objects.length; index++) {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Scientist-Egong-CV.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
