import fs from 'node:fs';
import path from 'node:path';
import { createCanvas } from 'canvas';

const outDir = path.resolve('public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background: Dark Espresso (#392519)
  ctx.fillStyle = '#392519';
  ctx.fillRect(0, 0, size, size);

  // Center circle: Soft Bronze (#B89576)
  const center = size / 2;
  const radius = size * 0.36;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#B89576';
  ctx.fill();

  // Center text "JM": Warm Ivory (#F8F0E6)
  ctx.fillStyle = '#F8F0E6';
  ctx.font = `bold ${Math.round(size * 0.28)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JM', center, center + size * 0.02);

  const filePath = path.join(outDir, `icon-${size}.png`);
  fs.writeFileSync(filePath, canvas.toBuffer('image/png'));
  console.log(`Generated ${filePath}`);
}

generateIcon(192);
generateIcon(512);
