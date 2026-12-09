(() => {
  // ============================================================
  // 1. Export setup and document references
  // ============================================================
  const buttons = document.querySelectorAll('[data-cv-download], #cv-download');
  const sheet = document.querySelector('.cv-sheet');
  if (!buttons.length || !sheet) return;
  const exportPdf = () => {

  // ============================================================
  // 2. PDF page, text, and measurement helpers
  // ============================================================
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

  // ============================================================
  // 3. PDF page construction
  // ============================================================
  const pages = [];
  const pageLinks = [];
  let commands;
  let links;
  let y;
  const newPage = () => {
    commands = [];
    links = [];
    pages.push(commands);
    pageLinks.push(links);
    y = pageHeight - margin;
  };
  const addLink = (x, baseline, width, size, uri) => {
    if (!uri || width <= 0) return;
    links.push({ rect: [x, baseline - 2, x + width, baseline + size], uri });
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
  const wrapped = (value, { size = 10, bold = false, indent = 0, leading = size * 1.35, maxWidth = contentWidth - indent, uri = '' } = {}) => {
    const clean = ascii(value).replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const words = clean.split(' ');
    let row = '';
    for (const word of words) {
      const candidate = row ? `${row} ${word}` : word;
      if (row && measure(candidate, size, bold) > maxWidth) {
        ensureSpace(leading);
        text(row, margin + indent, y, size, bold);
        if (uri) addLink(margin + indent, y, measure(row, size, bold), size, uri);
        y -= leading;
        row = word;
      } else row = candidate;
    }
    if (row) {
      ensureSpace(leading);
      text(row, margin + indent, y, size, bold);
      if (uri) addLink(margin + indent, y, measure(row, size, bold), size, uri);
      y -= leading;
    }
  };

  newPage();
  y -= 14;
  const name = sheet.querySelector('h1')?.textContent.trim() || 'Scientist Egong';
  const title = sheet.querySelector('.cv-title')?.textContent.trim() || '';
  const contactItems = [...sheet.querySelectorAll('.cv-contact li')]
    .map((item) => ({
      label: ascii(item.textContent).replace(/\s+/g, ' ').trim(),
      href: item.querySelector('a')?.getAttribute('href') || ''
    }))
    .filter((item) => Boolean(item.label));
  text(name, margin + Math.max(0, (contentWidth - measure(name, 20, true)) / 2), y, 20, true);
  y -= 24;
  text(title, margin + Math.max(0, (contentWidth - measure(title, 11, true)) / 2), y, 11, true);
  y -= 16;
  const contactSep = '  |  ';
  const contactSepWidth = measure(contactSep, 8.5);
  const contactLines = [];
  let contactLine = [];
  let contactLineWidth = 0;
  for (const item of contactItems) {
    const itemWidth = measure(item.label, 8.5);
    const addedWidth = contactLine.length ? contactSepWidth + itemWidth : itemWidth;
    if (contactLine.length && contactLineWidth + addedWidth > contentWidth) {
      contactLines.push({ items: contactLine, width: contactLineWidth });
      contactLine = [item];
      contactLineWidth = itemWidth;
    } else {
      contactLine.push(item);
      contactLineWidth += addedWidth;
    }
  }
  if (contactLine.length) contactLines.push({ items: contactLine, width: contactLineWidth });
  for (const row of contactLines) {
    let cx = margin + Math.max(0, (contentWidth - row.width) / 2);
    row.items.forEach((item, index) => {
      if (index > 0) {
        text(contactSep, cx, y, 8.5);
        cx += contactSepWidth;
      }
      text(item.label, cx, y, 8.5);
      const itemWidth = measure(item.label, 8.5);
      if (item.href) {
        line(cx, y - 1.5, cx + itemWidth, 0.45);
        addLink(cx, y, itemWidth, 8.5, item.href);
      }
      cx += itemWidth;
    });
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
        const roleHeading = headingRow?.querySelector('h3');
        const role = roleHeading?.textContent || '';
        const roleHref = roleHeading?.querySelector('a')?.getAttribute('href') || '';
        let roleUri = '';
        if (roleHref) {
          try {
            const resolved = new URL(roleHref, window.location.href);
            if (resolved.protocol === 'http:' || resolved.protocol === 'https:') roleUri = resolved.href;
          } catch (_) {}
        }
        const date = headingRow?.querySelector('span')?.textContent.trim() || '';
        if (date) text(date, pageWidth - margin - measure(date, 8.5, true), y, 8.5, true);
        const roleMaxWidth = date ? contentWidth - measure(date, 8.5, true) - 12 : contentWidth;
        wrapped(role, { size: 9.5, bold: true, leading: 12, maxWidth: roleMaxWidth, uri: roleUri });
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

  for (let i = 0; i < pages.length; i++) {
    const pageCommands = pages[i];
    const linksForPage = pageLinks[i] || [];
    const annotIds = [];
    for (const item of linksForPage) {
      const [x1, y1, x2, y2] = item.rect.map((n) => n.toFixed(2));
      const annotId = addObject(`<< /Type /Annot /Subtype /Link /Rect [${x1} ${y1} ${x2} ${y2}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${escapePdf(item.uri)}) >> >>`);
      annotIds.push(annotId);
    }
    const stream = `${pageCommands.join('\n')}\n`;
    const streamId = addObject(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    const annotsEntry = annotIds.length ? ` /Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]` : '';
    const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}]${annotsEntry} /Resources << /Font << /F1 ${regularFontId} 0 R /F2 ${boldFontId} 0 R >> >> /Contents ${streamId} 0 R >>`);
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
  };
  for (const button of buttons) button.addEventListener('click', exportPdf);
})();
