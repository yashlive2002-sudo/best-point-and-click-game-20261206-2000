// The people of Saltmere, drawn in code so they read by silhouette alone: Isla (long teal coat,
// red scarf, bobble hat, Gran's lantern), Bram the ferryman (yellow oilskins on his bollard) and
// Gran's echo (a pale shawled figure only the Memory Lantern shows).
import { contactShadow, glow } from './paint.js';

/**
 * Isla, standing on (x, y) with her feet at y. `facing` is 1 (right) or -1 (left); `walk` is
 * the walk cycle phase in radians (0 when standing); `lantern` 0..1 is how brightly it burns.
 */
export function drawIsla(ctx, x, y, scale, facing, walk, lantern, time) {
  contactShadow(ctx, x, y + 2, 44 * scale, 9 * scale, 0.45);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const stride = Math.sin(walk) * 16;
  const bob = Math.abs(Math.cos(walk)) * 3;
  ctx.translate(0, -bob);
  // Boots and legs.
  ctx.fillStyle = '#2a1d1a';
  ctx.beginPath();
  ctx.roundRect(-14 + stride * 0.6, -46, 12, 44, 4);
  ctx.roundRect(3 - stride * 0.6, -46, 12, 44, 4);
  ctx.fill();
  ctx.fillStyle = '#16100e';
  ctx.beginPath();
  ctx.ellipse(-6 + stride * 0.6, -3, 12, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(11 - stride * 0.6, -3, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long coat, flared at the hem and swinging with the stride.
  const sway = Math.sin(walk) * 5;
  ctx.fillStyle = '#1f6f78';
  ctx.beginPath();
  ctx.moveTo(-18, -142);
  ctx.quadraticCurveTo(-30, -96, -36 - sway, -40);
  ctx.lineTo(34 - sway, -40);
  ctx.quadraticCurveTo(28, -96, 18, -142);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#18565d';
  ctx.beginPath();
  ctx.moveTo(2, -138);
  ctx.lineTo(6, -40);
  ctx.lineTo(34 - sway, -40);
  ctx.quadraticCurveTo(28, -96, 18, -142);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and belt.
  ctx.fillStyle = '#e0b04a';
  for (const by of [-120, -100, -80]) {
    ctx.beginPath();
    ctx.arc(-3, by, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(-24, -96, 50, 7);
  // Back arm.
  ctx.strokeStyle = '#195c63';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -134);
  ctx.lineTo(-20 - stride * 0.5, -88);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#e9b98f';
  ctx.beginPath();
  ctx.ellipse(2, -158, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a3a22';
  ctx.beginPath();
  ctx.ellipse(-8, -154, 9, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1a14';
  ctx.fillRect(7, -161, 3, 3);
  ctx.fillStyle = 'rgba(220,110,90,0.55)';
  ctx.beginPath();
  ctx.arc(6, -152, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a07e';
  ctx.beginPath();
  ctx.moveTo(14, -158);
  ctx.lineTo(18, -153);
  ctx.lineTo(13, -152);
  ctx.closePath();
  ctx.fill();
  // Knitted hat with bobble.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(1, -168, 16, 11, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-15, -169, 32, 6);
  ctx.beginPath();
  ctx.arc(-2, -182, 6, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf with a tail that streams behind her in the sea wind.
  ctx.fillStyle = '#c8352e';
  ctx.beginPath();
  ctx.roundRect(-14, -146, 30, 10, 4);
  ctx.fill();
  const flutter = Math.sin(time * 6 + walk) * 5;
  ctx.beginPath();
  ctx.moveTo(-12, -144);
  ctx.quadraticCurveTo(-34, -142 + flutter, -48, -128 + flutter);
  ctx.lineTo(-44, -120 + flutter);
  ctx.quadraticCurveTo(-30, -132, -10, -136);
  ctx.closePath();
  ctx.fill();
  // Front arm holding the lantern out.
  ctx.strokeStyle = '#1f6f78';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(12, -132);
  ctx.lineTo(30, -98);
  ctx.stroke();
  ctx.fillStyle = '#e9b98f';
  ctx.beginPath();
  ctx.arc(31, -96, 5, 0, Math.PI * 2);
  ctx.fill();
  drawLanternBody(ctx, 33, -92, lantern);
  ctx.restore();
  if (lantern > 0) glow(ctx, x + 33 * scale * facing, y - 76 * scale, 90 * scale * (0.6 + lantern), '#ffc35a', 0.35 + 0.3 * lantern);
}

/** Gran's brass lantern: the frame, its glass and the flame inside. */
export function drawLanternBody(ctx, x, y, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#3a2a14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#b8903a';
  ctx.fillRect(-9, 4, 18, 4);
  ctx.fillStyle = lit > 0 ? `rgba(255,214,120,${0.55 + 0.4 * lit})` : 'rgba(120,140,150,0.5)';
  ctx.fillRect(-7, 8, 14, 20);
  ctx.fillStyle = '#b8903a';
  ctx.fillRect(-9, 28, 18, 4);
  if (lit > 0) {
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.ellipse(0, 18, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Bram, sitting on his bollard with his feet at (x, y). `pipe` says whether he has his clay pipe
 * back (then it smokes); `mood` 'gruff' | 'warm' tilts his brow.
 */
export function drawBram(ctx, x, y, pipe, mood, time) {
  ctx.save();
  ctx.translate(x, y);
  // Boots.
  ctx.fillStyle = '#1a1414';
  ctx.beginPath();
  ctx.ellipse(-20, -4, 16, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(22, -4, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oilskin trousers and the big yellow coat.
  ctx.fillStyle = '#c89a1e';
  ctx.beginPath();
  ctx.roundRect(-30, -54, 22, 50, 6);
  ctx.roundRect(10, -54, 22, 50, 6);
  ctx.fill();
  ctx.fillStyle = '#e8b52a';
  ctx.beginPath();
  ctx.moveTo(-40, -60);
  ctx.quadraticCurveTo(-46, -120, -26, -150);
  ctx.lineTo(28, -150);
  ctx.quadraticCurveTo(48, -120, 42, -60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8901c';
  ctx.beginPath();
  ctx.moveTo(4, -150);
  ctx.lineTo(28, -150);
  ctx.quadraticCurveTo(48, -120, 42, -60);
  ctx.lineTo(8, -60);
  ctx.closePath();
  ctx.fill();
  // Arms folded on his knees.
  ctx.fillStyle = '#d4a422';
  ctx.beginPath();
  ctx.ellipse(0, -76, 38, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, white beard and sou'wester.
  ctx.fillStyle = '#d9a07a';
  ctx.beginPath();
  ctx.ellipse(0, -168, 17, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eeeae0';
  ctx.beginPath();
  ctx.moveTo(-18, -168);
  ctx.quadraticCurveTo(-20, -128, 0, -122);
  ctx.quadraticCurveTo(20, -128, 18, -168);
  ctx.quadraticCurveTo(0, -156, -18, -168);
  ctx.fill();
  ctx.fillStyle = '#2a1a14';
  const brow = mood === 'warm' ? 0 : 2;
  ctx.fillRect(-9, -175 + brow, 5, 3);
  ctx.fillRect(4, -175 + brow, 5, 3);
  ctx.fillStyle = '#eeeae0';
  ctx.fillRect(-11, -180 + brow, 8, 3);
  ctx.fillRect(3, -180 + brow, 8, 3);
  ctx.fillStyle = '#c8705a';
  ctx.beginPath();
  ctx.arc(0, -166, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b52a';
  ctx.beginPath();
  ctx.ellipse(0, -186, 32, 9, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -194, 19, 13, 0, Math.PI, 0);
  ctx.fill();
  if (pipe) {
    ctx.strokeStyle = '#f2eee0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -150);
    ctx.lineTo(28, -146);
    ctx.stroke();
    ctx.fillStyle = '#f2eee0';
    ctx.fillRect(26, -156, 8, 11);
    glow(ctx, 30, -156, 10, '#ff8a3d', 0.7);
    for (let i = 0; i < 4; i += 1) {
      const t = (time * 0.6 + i / 4) % 1;
      ctx.fillStyle = `rgba(230,230,240,${0.35 * (1 - t)})`;
      ctx.beginPath();
      ctx.arc(32 + Math.sin(t * 6 + i) * 6, -162 - t * 60, 4 + t * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Gran's echo: a translucent figure in a shawl, seen only by the Memory Lantern. `pose` is
 * 'stand' | 'reach' | 'write'; `alpha` fades her in.
 */
export function drawGranEcho(ctx, x, y, scale, pose, alpha, time) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + Math.sin(time * 1.7) * 3);
  ctx.scale(scale, scale);
  ctx.globalCompositeOperation = 'lighter';
  const inner = ctx.createLinearGradient(0, -170, 0, 0);
  inner.addColorStop(0, 'rgba(190,250,255,0.6)');
  inner.addColorStop(0.6, 'rgba(90,210,240,0.42)');
  inner.addColorStop(1, 'rgba(60,180,220,0)');
  const edge = 'rgba(210,252,255,0.8)';
  ctx.fillStyle = inner;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  // Long skirt, its hem unravelling into mist.
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.quadraticCurveTo(-34, -50, -42, -8);
  for (let i = 0; i <= 6; i += 1) ctx.lineTo(-42 + i * 14, -8 + (i % 2 ? 10 : 0) + Math.sin(time * 3 + i) * 3);
  ctx.quadraticCurveTo(34, -50, 16, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Bodice and the knitted shawl over her shoulders, its fringe hanging to a point.
  ctx.beginPath();
  ctx.moveTo(-14, -132);
  ctx.lineTo(-16, -94);
  ctx.lineTo(16, -94);
  ctx.lineTo(14, -132);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, -134);
  ctx.quadraticCurveTo(0, -142, 26, -134);
  ctx.lineTo(30, -116);
  ctx.lineTo(0, -88);
  ctx.lineTo(-30, -116);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (let i = -24; i <= 24; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, -116 + Math.abs(i) * -0.0 + (24 - Math.abs(i)) * 1.1);
    ctx.lineTo(i, -108 + (24 - Math.abs(i)) * 1.1);
    ctx.stroke();
  }
  // Head in profile, hair in a bun, spectacles glinting.
  ctx.beginPath();
  ctx.ellipse(2, -152, 12, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, -154);
  ctx.lineTo(17, -149);
  ctx.lineTo(12, -147);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-9, -160, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(8, -155, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arms: out to the rope or the lens, bent to write, or folded.
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(150,235,255,0.6)';
  ctx.beginPath();
  ctx.moveTo(18, -126);
  if (pose === 'reach') {
    ctx.lineTo(42, -122);
    ctx.lineTo(62, -132);
  } else if (pose === 'write') {
    ctx.lineTo(30, -100);
    ctx.lineTo(48, -96);
  } else {
    ctx.lineTo(16, -100);
    ctx.lineTo(-6, -98);
  }
  ctx.stroke();
  // Mist curling up from the hem.
  for (let i = 0; i < 5; i += 1) {
    const t = (time * 0.4 + i / 5) % 1;
    ctx.fillStyle = `rgba(140,240,255,${0.22 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(-30 + i * 15 + Math.sin(t * 5 + i) * 6, -6 - t * 40, 5 + t * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
