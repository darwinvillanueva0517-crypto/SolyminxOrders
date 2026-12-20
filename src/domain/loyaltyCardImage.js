import { LOYALTY_TARGET } from './loyalty';

export const LOYALTY_CARD_WIDTH = 1080;
export const LOYALTY_CARD_HEIGHT = 620;

const drawFlowerStamp = (ctx, cx, cy, r, petalColor, centerColor) => {
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6);
    ctx.fillStyle = petalColor;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.48, r * 0.3, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const drawRoundedRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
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

export const renderLoyaltyCardCanvas = async (status) => {
  const width = LOYALTY_CARD_WIDTH;
  const height = LOYALTY_CARD_HEIGHT;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try { await document.fonts.ready; } catch {}
  }

  // Soft cream-blush background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#fffdfd');
  bg.addColorStop(1, '#fff1f5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Delicate double blush border
  ctx.strokeStyle = '#f9a8d4';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 26, 26, width - 52, height - 52, 28);
  ctx.stroke();

  ctx.strokeStyle = '#fbcfe8';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 40, 40, width - 80, height - 80, 22);
  ctx.stroke();

  // Soft corner watercolor blooms
  drawFlowerStamp(ctx, 88, height - 84, 34, 'rgba(244, 114, 182, 0.25)', 'rgba(251, 191, 36, 0.45)');
  drawFlowerStamp(ctx, 136, height - 66, 22, 'rgba(167, 139, 250, 0.25)', 'rgba(253, 224, 71, 0.45)');
  drawFlowerStamp(ctx, width - 88, height - 84, 34, 'rgba(147, 197, 253, 0.28)', 'rgba(244, 114, 182, 0.35)');
  drawFlowerStamp(ctx, width - 136, height - 66, 22, 'rgba(244, 114, 182, 0.24)', 'rgba(251, 191, 36, 0.4)');

  // Optional logo top-left
  const logoImg = await loadPublicImage('/1by1 logo orders app.png');
  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(106, 108, 36, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, 70, 72, 72, 72);
    ctx.restore();
  }

  // Brand title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#be185d';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText('SOLYMINX FLOWERS', width / 2, 82);

  ctx.fillStyle = '#831843';
  ctx.font = 'italic 700 44px "Playfair Display", Georgia, serif';
  ctx.fillText('Digital Loyalty Card', width / 2, 128);

  // Customer name & handle
  const displayName = status?.customerName || 'Valued Customer';
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText(displayName, width / 2, 190);

  if (status?.username) {
    ctx.fillStyle = '#db2777';
    ctx.font = '600 17px sans-serif';
    ctx.fillText(`@${status.username}`, width / 2, 220);
  }

  // 5 Stamp Circles + 6th Reward Circle
  const target = status?.target || LOYALTY_TARGET;
  const filled = Math.min(target, Math.max(0, status?.displayStamps || 0));
  const totalCircles = target + 1;
  const spacing = 148;
  const startX = width / 2 - ((totalCircles - 1) * spacing) / 2;
  const centerY = 335;

  for (let i = 0; i < totalCircles; i++) {
    const cx = startX + i * spacing;
    const isReward = i === target;
    const r = isReward ? 54 : 46;

    ctx.save();
    if (isReward) {
      // Reward circle (6th)
      const rewardGrad = ctx.createRadialGradient(cx, centerY - 10, 8, cx, centerY, r);
      rewardGrad.addColorStop(0, status?.isEligible ? '#fde68a' : '#fffbeb');
      rewardGrad.addColorStop(1, status?.isEligible ? '#f9a8d4' : '#fce7f3');
      ctx.fillStyle = rewardGrad;
      ctx.strokeStyle = status?.isEligible ? '#d97706' : '#f472b6';
      ctx.lineWidth = status?.isEligible ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(cx, centerY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#831843';
      ctx.font = '800 13px sans-serif';
      ctx.fillText('FREE', cx, centerY - 12);
      ctx.font = '800 12px sans-serif';
      ctx.fillText('MINI', cx, centerY + 5);
      ctx.fillText('BOUQUET', cx, centerY + 21);
    } else if (i < filled) {
      // Earned stamp
      ctx.fillStyle = '#fce7f3';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, centerY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawFlowerStamp(ctx, cx, centerY, 26, '#ec4899', '#fbbf24');
    } else {
      // Empty dashed stamp circle
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#f9a8d4';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(cx, centerY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d8b4c8';
      ctx.font = '700 22px Georgia, serif';
      ctx.fillText(String(i + 1), cx, centerY + 2);
    }
    ctx.restore();
  }

  // Status pill
  const statusText = status?.isEligible
    ? `🎉 ${filled} / ${target} COMPLETE • FREE Mini Bouquet Unlocked!`
    : `${filled} / ${target} Blooms Collected • ${status?.remaining || target - filled} more to unlock FREE Mini Bouquet`;
  ctx.fillStyle = status?.isEligible ? '#047857' : '#be185d';
  ctx.font = '800 20px sans-serif';
  ctx.fillText(statusText, width / 2, 448);

  // Fine print footer
  ctx.fillStyle = '#64748b';
  ctx.font = '600 14px sans-serif';
  ctx.fillText('100% Digital • Tracked automatically under your name • 1 stamp per order', width / 2, 512);
  ctx.fillText('Reward applies on your next order • Not valid on Feb 13–15 peak days', width / 2, 536);

  return canvas;
};

export const loyaltyCardToPngBlob = async (status) => {
  const canvas = await renderLoyaltyCardCanvas(status);
  return new Promise((resolve, reject) => {
    try {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Could not generate loyalty card PNG.'));
        }, 'image/png');
      } else {
        const dataUrl = canvas.toDataURL('image/png');
        const byteString = atob(dataUrl.split(',')[1]);
        const bytes = new Uint8Array(byteString.length);
        for (let i = 0; i < byteString.length; i++) bytes[i] = byteString.charCodeAt(i);
        resolve(new Blob([bytes], { type: 'image/png' }));
      }
    } catch (err) {
      reject(err);
    }
  });
};
