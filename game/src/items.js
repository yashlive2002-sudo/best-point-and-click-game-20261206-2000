// Everything Isla can carry: its name, what she says when she looks at it, and its icon, drawn in
// code for the inventory strip and for the cursor while it is held.

export const ITEMS = {
  pipe: { name: "Bram's clay pipe", look: "A clay pipe, still warm. Bram's initials are scratched on the stem: B.H." },
  boathook: { name: 'Boathook', look: 'A long ash pole with an iron hook. Smells of tar and herring.' },
  key: { name: 'Brass door key', look: "Gran's spare key to the tower, green with salt. A tag reads: FOR THE LIGHT." },
  oilcan: { name: 'Empty oil can', look: 'A tin oil can with a long spout. Bone dry.' },
  oilfull: { name: 'Can of lamp oil', look: 'Full to the brim with paraffin. It sloshes heavily.' },
  wick: { name: 'Spare lamp wick', look: 'A coil of woven cotton wick, still in its paper.' },
  cloth: { name: 'Chamois cloth', look: "Soft leather for the lens. Gran's rule: never paper, never sleeve." },
  matches: { name: 'Dry matches', look: "Bram's storm matches, wrapped in oilcloth. Three left." },
};

export const ITEM_COUNT = Object.keys(ITEMS).length;

/** Draw the icon of item `id`, centred on (x, y), fitting a box `size` wide. */
export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const k = size / 64;
  ctx.scale(k, k);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (id) {
    case 'pipe':
      ctx.strokeStyle = '#f2eee0';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-24, 6);
      ctx.lineTo(12, -4);
      ctx.stroke();
      ctx.fillStyle = '#f2eee0';
      ctx.beginPath();
      ctx.roundRect(10, -20, 16, 22, 4);
      ctx.fill();
      ctx.fillStyle = '#3a2a20';
      ctx.fillRect(13, -20, 10, 4);
      break;
    case 'boathook':
      ctx.strokeStyle = '#c8a26a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-26, 26);
      ctx.lineTo(20, -20);
      ctx.stroke();
      ctx.strokeStyle = '#8a8f98';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(18, -18);
      ctx.lineTo(26, -28);
      ctx.moveTo(20, -20);
      ctx.quadraticCurveTo(30, -10, 22, -4);
      ctx.stroke();
      break;
    case 'key':
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-14, 0, 10, 0, Math.PI * 2);
      ctx.moveTo(-4, 0);
      ctx.lineTo(26, 0);
      ctx.moveTo(18, 0);
      ctx.lineTo(18, 9);
      ctx.moveTo(25, 0);
      ctx.lineTo(25, 7);
      ctx.stroke();
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-30, 10, 16, 12);
      break;
    case 'oilcan':
    case 'oilfull':
      ctx.fillStyle = id === 'oilfull' ? '#c0392b' : '#7a7f88';
      ctx.beginPath();
      ctx.roundRect(-20, -10, 30, 34, 5);
      ctx.fill();
      ctx.strokeStyle = id === 'oilfull' ? '#e8a060' : '#a8acb4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.lineTo(28, -26);
      ctx.moveTo(-14, -10);
      ctx.quadraticCurveTo(-5, -24, 4, -10);
      ctx.stroke();
      if (id === 'oilfull') {
        ctx.fillStyle = '#ffd27a';
        ctx.beginPath();
        ctx.arc(29, -22, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'wick':
      ctx.strokeStyle = '#efe6d0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.2) {
        const r = 4 + a * 1.4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.7;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    case 'cloth':
      ctx.fillStyle = '#e3c98a';
      ctx.beginPath();
      ctx.moveTo(-24, -14);
      ctx.quadraticCurveTo(0, -24, 24, -12);
      ctx.quadraticCurveTo(18, 6, 24, 20);
      ctx.quadraticCurveTo(0, 12, -22, 22);
      ctx.quadraticCurveTo(-16, 4, -24, -14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,30,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    case 'matches':
      ctx.fillStyle = '#2f5a45';
      ctx.fillRect(-22, -6, 44, 24);
      ctx.fillStyle = '#e8dcc0';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(-14 + i * 10, -22, 4, 22);
      ctx.fillStyle = '#c0392b';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(-12 + i * 10, -22, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    default:
      break;
  }
  ctx.restore();
}
