export const CARD_WIDTH = 1800;
export const CARD_HEIGHT = 1277;

export const CARD_FONT_STORAGE_KEY = 'solyminx_card_font';

export const CARD_FONT_OPTIONS = [
  {
    id: 'playfair',
    label: 'Playfair Display',
    subtitle: 'Classic italic serif',
    family: '"Playfair Display", Georgia, "Times New Roman", serif',
    style: 'italic',
    weight: '700',
    sizeScale: 1
  },
  {
    id: 'cormorant',
    label: 'Cormorant Garamond',
    subtitle: 'Elegant luxury serif',
    family: '"Cormorant Garamond", Georgia, serif',
    style: 'italic',
    weight: '700',
    sizeScale: 1.12
  },
  {
    id: 'lora',
    label: 'Lora',
    subtitle: 'Warm & easy to read',
    family: '"Lora", Georgia, serif',
    style: 'italic',
    weight: '600',
    sizeScale: 0.96
  },
  {
    id: 'dancing-script',
    label: 'Dancing Script',
    subtitle: 'Sweet handwritten script',
    family: '"Dancing Script", cursive',
    style: 'normal',
    weight: '700',
    sizeScale: 1.1
  },
  {
    id: 'great-vibes',
    label: 'Great Vibes',
    subtitle: 'Romantic calligraphy',
    family: '"Great Vibes", cursive',
    style: 'normal',
    weight: '400',
    sizeScale: 1.24
  },
  {
    id: 'sacramento',
    label: 'Sacramento',
    subtitle: 'Soft monoline cursive',
    family: '"Sacramento", cursive',
    style: 'normal',
    weight: '400',
    sizeScale: 1.3
  }
];

export const getCardFontOption = (fontId) =>
  CARD_FONT_OPTIONS.find((f) => f.id === fontId) || CARD_FONT_OPTIONS[0];

export const getSavedCardFontId = () => {
  try {
    const saved = localStorage.getItem(CARD_FONT_STORAGE_KEY);
    return getCardFontOption(saved).id;
  } catch {
    return CARD_FONT_OPTIONS[0].id;
  }
};

export const setSavedCardFontId = (fontId) => {
  const validId = getCardFontOption(fontId).id;
  try {
    localStorage.setItem(CARD_FONT_STORAGE_KEY, validId);
  } catch {}
  return validId;
};

const SIGN_OFF_LINE_RE = /^(?:[-–—~]\s*.+|(?:love|from|sincerely|yours|truly|nagmamahal|forever)\s*[:,]?\s*.+)$/i;
const INLINE_SIGN_OFF_RE = /^(.*?[.!?…])\s+([-–—~]\s*[A-Za-z][A-Za-z0-9 .,'-]{0,30})$/;
const GREETING_RE = /^(?:dear|hi|hello|hey|to|mahal|love|ate|kuya|tita|tito|mom|mommy|dad|daddy|ma|pa)\b[^.!?\n]{0,35}[,:]$/i;

export const normalizeCardMessage = (text) => {
  let normalized = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (normalized.length >= 2 && normalized.startsWith('"') && normalized.endsWith('"')) {
    normalized = normalized.slice(1, -1).trim();
  }
  return normalized;
};

export const parseCardLetterParts = (text) => {
  const normalized = normalizeCardMessage(text);
  if (!normalized) {
    return { greeting: '', paragraphs: [], signOff: '', isLetter: false };
  }

  const rawLines = normalized.split('\n').map(l => l.trim());
  while (rawLines.length && !rawLines[0]) rawLines.shift();
  while (rawLines.length && !rawLines[rawLines.length - 1]) rawLines.pop();

  let signOff = '';
  if (rawLines.length >= 2) {
    const lastLine = rawLines[rawLines.length - 1];
    if (lastLine.length <= 45 && SIGN_OFF_LINE_RE.test(lastLine)) {
      signOff = rawLines.pop();
      while (rawLines.length && !rawLines[rawLines.length - 1]) rawLines.pop();
    }
  }

  if (!signOff && rawLines.length >= 1) {
    const lastIdx = rawLines.length - 1;
    const inlineMatch = rawLines[lastIdx].match(INLINE_SIGN_OFF_RE);
    if (inlineMatch) {
      rawLines[lastIdx] = inlineMatch[1].trim();
      signOff = inlineMatch[2].trim();
    }
  }

  // Group remaining lines into paragraphs separated by blank lines
  const paragraphs = [];
  let currentPara = [];
  for (const line of rawLines) {
    if (!line) {
      if (currentPara.length) {
        paragraphs.push(currentPara.join(' '));
        currentPara = [];
      }
    } else {
      currentPara.push(line);
    }
  }
  if (currentPara.length) paragraphs.push(currentPara.join(' '));

  let greeting = '';
  if (paragraphs.length >= 2 && GREETING_RE.test(paragraphs[0])) {
    greeting = paragraphs.shift();
  }

  const isLetter = Boolean(greeting) || paragraphs.length >= 2;
  return { greeting, paragraphs, signOff, isLetter };
};

export const wrapParagraphLines = (measureText, text, maxWidth, firstLineIndent = 0) => {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines = [];
  let current = '';
  let isFirstLine = true;

  for (const word of words) {
    const limit = isFirstLine ? Math.max(80, maxWidth - firstLineIndent) : maxWidth;
    const candidate = current ? `${current} ${word}` : word;
    if (measureText(candidate) <= limit) {
      current = candidate;
    } else {
      if (current) {
        lines.push({ text: current, indent: isFirstLine ? firstLineIndent : 0 });
        isFirstLine = false;
      }
      if (measureText(word) > (isFirstLine ? Math.max(80, maxWidth - firstLineIndent) : maxWidth)) {
        let chunk = '';
        for (const ch of word) {
          const chunkLimit = isFirstLine ? Math.max(80, maxWidth - firstLineIndent) : maxWidth;
          if (measureText(chunk + ch) > chunkLimit && chunk) {
            lines.push({ text: chunk, indent: isFirstLine ? firstLineIndent : 0 });
            isFirstLine = false;
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }

  if (current) {
    lines.push({ text: current, indent: isFirstLine ? firstLineIndent : 0 });
  }

  // Prevent lonely single-word widows on the last line of a wrapped paragraph
  if (lines.length >= 2) {
    const lastIdx = lines.length - 1;
    const prevIdx = lastIdx - 1;
    const lastWords = lines[lastIdx].text.split(/\s+/).filter(Boolean);
    const prevWords = lines[prevIdx].text.split(/\s+/).filter(Boolean);

    if (lastWords.length === 1 && prevWords.length >= 2) {
      const movedWord = prevWords[prevWords.length - 1];
      const nextLastText = `${movedWord} ${lastWords[0]}`;
      const nextPrevText = prevWords.slice(0, -1).join(' ');
      if (measureText(nextLastText) <= maxWidth && nextPrevText.length > 0) {
        lines[prevIdx] = { ...lines[prevIdx], text: nextPrevText };
        lines[lastIdx] = { ...lines[lastIdx], text: nextLastText };
      }
    }
  }

  return lines;
};

export const fitCardLayout = (measureTextForSize, message, maxWidth, maxHeight) => {
  const parts = parseCardLetterParts(message);
  const candidateSizes = [68, 58, 50, 44, 38, 34, 30, 26, 22];

  for (const fontSize of candidateSizes) {
    const lineHeight = Math.round(fontSize * 1.38);
    const paraGap = Math.round(lineHeight * 0.45);
    const tabIndent = parts.isLetter ? Math.round(fontSize * 1.5) : 0;
    const measure = (str) => measureTextForSize(fontSize, str);

    const blocks = [];
    if (parts.greeting) {
      const gLines = wrapParagraphLines(measure, parts.greeting, maxWidth, 0);
      blocks.push({ align: 'left', lines: gLines });
    }

    for (const para of parts.paragraphs) {
      const pLines = wrapParagraphLines(measure, para, maxWidth, tabIndent);
      blocks.push({ align: parts.isLetter ? 'left' : 'center', lines: pLines });
    }

    if (parts.signOff) {
      const sLines = wrapParagraphLines(measure, parts.signOff, maxWidth, 0);
      blocks.push({ align: 'right', lines: sLines, isSignOff: true });
    }

    const totalLines = blocks.reduce((sum, b) => sum + b.lines.length, 0);
    const totalGaps = Math.max(0, blocks.length - 1) * paraGap;
    const totalHeight = totalLines * lineHeight + totalGaps;

    if (totalHeight <= maxHeight || fontSize === candidateSizes[candidateSizes.length - 1]) {
      return { fontSize, lineHeight, paraGap, blocks, totalHeight, parts };
    }
  }

  return { fontSize: 22, lineHeight: 30, paraGap: 14, blocks: [], totalHeight: 0, parts };
};

const drawWatercolorFlower = (ctx, cx, cy, radius, petalColor, centerColor, petalCount = 6) => {
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < petalCount; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / petalCount);
    ctx.fillStyle = petalColor;
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.55, radius * 0.36, radius * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const drawBottomFloralBorder = (ctx, width, height) => {
  ctx.save();
  // Soft stems & leaves along bottom edge
  const stems = [
    [190, height, 230, height - 180],
    [290, height, 270, height - 140],
    [390, height, 405, height - 210],
    [510, height, 485, height - 150],
    [620, height, 635, height - 230],
    [750, height, 735, height - 170],
    [880, height, 895, height - 215],
    [1010, height, 995, height - 185],
    [1110, height, 1085, height - 145],
  ];

  ctx.strokeStyle = 'rgba(134, 168, 134, 0.65)';
  ctx.lineWidth = 3;
  for (const [x1, y1, x2, y2] of stems) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 12, (y1 + y2) / 2, x2, y2);
    ctx.stroke();

    // Small sage leaves
    ctx.fillStyle = 'rgba(143, 178, 145, 0.55)';
    ctx.beginPath();
    ctx.ellipse((x1 + x2) / 2 - 10, (y1 + y2) / 2 + 15, 16, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse((x1 + x2) / 2 + 14, (y1 + y2) / 2 - 10, 15, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft pastel watercolor blooms matching Solyminx's floral aesthetic
  drawWatercolorFlower(ctx, 230, height - 180, 38, 'rgba(167, 139, 250, 0.42)', 'rgba(109, 40, 217, 0.45)', 6);
  drawWatercolorFlower(ctx, 270, height - 115, 32, 'rgba(244, 114, 182, 0.45)', 'rgba(251, 191, 36, 0.6)', 5);
  drawWatercolorFlower(ctx, 405, height - 210, 40, 'rgba(253, 186, 116, 0.45)', 'rgba(217, 119, 6, 0.45)', 7);
  drawWatercolorFlower(ctx, 485, height - 135, 35, 'rgba(192, 132, 252, 0.42)', 'rgba(253, 224, 71, 0.55)', 6);
  drawWatercolorFlower(ctx, 635, height - 230, 48, 'rgba(147, 197, 253, 0.48)', 'rgba(30, 58, 138, 0.45)', 5);
  drawWatercolorFlower(ctx, 735, height - 150, 36, 'rgba(249, 168, 212, 0.5)', 'rgba(219, 39, 119, 0.45)', 6);
  drawWatercolorFlower(ctx, 895, height - 215, 44, 'rgba(254, 215, 170, 0.55)', 'rgba(234, 88, 12, 0.45)', 8);
  drawWatercolorFlower(ctx, 995, height - 175, 38, 'rgba(167, 139, 250, 0.42)', 'rgba(250, 204, 21, 0.55)', 6);
  drawWatercolorFlower(ctx, 1085, height - 130, 34, 'rgba(244, 114, 182, 0.42)', 'rgba(190, 24, 93, 0.45)', 5);
  ctx.restore();
};

const loadPublicImage = (src) =>
  new Promise((resolve) => {
    if (typeof Image === 'undefined') return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

export const renderCardCanvas = async (message, { width = CARD_WIDTH, height = CARD_HEIGHT, fontId } = {}) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try { await document.fonts.ready; } catch {}
  }

  // Clean white printable card background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Use the user's exact Canva floral template if available; fall back to drawn border if offline/missing
  const templateImg = await loadPublicImage('/card-template.png');
  if (templateImg) {
    ctx.drawImage(templateImg, 0, 0, width, height);
  } else {
    drawBottomFloralBorder(ctx, width, height);
    const logoImg = await loadPublicImage('/1by1 logo orders app.png');
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(170, height - 200, 88, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(logoImg, 82, height - 288, 176, 176);
      ctx.restore();
    }
  }

  // Fit and draw message in the upper safe zone (matching the Canva text box above the flowers & logo)
  const boxLeft = Math.round(width * 0.088);
  const boxWidth = Math.round(width * 0.824);
  const boxTop = Math.round(height * 0.085);
  const boxHeight = Math.round(height * 0.54);

  const fontOption = getCardFontOption(fontId || getSavedCardFontId());
  const fontCss = (size) => {
    const scaled = Math.round(size * (fontOption.sizeScale || 1));
    return `${fontOption.style} ${fontOption.weight} ${scaled}px ${fontOption.family}`;
  };
  const layout = fitCardLayout(
    (size, str) => {
      ctx.font = fontCss(size);
      return ctx.measureText(str).width;
    },
    message,
    boxWidth,
    boxHeight
  );

  ctx.fillStyle = '#0f172a';
  ctx.font = fontCss(layout.fontSize);
  ctx.textBaseline = 'middle';

  let y = boxTop + Math.max(0, (boxHeight - layout.totalHeight) / 2) + layout.lineHeight / 2;

  for (let bi = 0; bi < layout.blocks.length; bi++) {
    const block = layout.blocks[bi];
    ctx.textAlign = block.align;
    const xBase = block.align === 'center'
      ? boxLeft + boxWidth / 2
      : block.align === 'right'
        ? boxLeft + boxWidth
        : boxLeft;

    for (const lineObj of block.lines) {
      const x = block.align === 'left' ? xBase + (lineObj.indent || 0) : xBase;
      ctx.fillText(lineObj.text, x, y);
      y += layout.lineHeight;
    }

    if (bi < layout.blocks.length - 1) {
      y += layout.paraGap;
    }
  }

  return canvas;
};

export const cardMessageToPngBlob = async (message, options) => {
  const canvas = await renderCardCanvas(message, options);
  return new Promise((resolve, reject) => {
    try {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Could not generate card PNG blob.'));
        }, 'image/png');
      } else {
        const dataUrl = canvas.toDataURL('image/png');
        const byteString = atob(dataUrl.split(',')[1]);
        const bytes = new Uint8Array(byteString.length);
        for (let i = 0; i < byteString.length; i++) bytes[i] = byteString.charCodeAt(i);
        resolve(new Blob([bytes], { type: 'image/png' }));
      }
    } catch (error) {
      reject(error);
    }
  });
};

export const safeCardFileName = (value, fallback = 'card') => {
  const cleaned = String(value || fallback)
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return cleaned || fallback;
};

export const triggerBlobDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
