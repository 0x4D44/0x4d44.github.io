// The projected centre of a distant ring moves as the ship closes on it.
// These four brackets mark the *crossing point* in the ship's plane.
export function guide(scene, sky, run) {
  const { ctx, w, h } = scene;
  const gate = run.gates[run.cursor];
  ctx.clearRect(0,0,w,h);
  if (!gate) return;
  ctx.save();
  ctx.scale(w/sky.w,h/sky.h);
  const [x,y,scale] = sky.project(gate.x,gate.y);
  const [sx,sy] = sky.project(run.x,run.y);
  const aligned = run.inside(gate);
  const near = Math.max(0,1 - (gate.beat-run.beat));
  const r = scale*run.radius*(.63+.14*near);
  const thickness = Math.max(1.5*sky.w/w, scale*.042);
  ctx.strokeStyle = '#fffbdcaa';
  ctx.lineWidth = thickness*.58;
  ctx.shadowColor = '#060520';
  ctx.shadowBlur = 4;
  if (!aligned) {
    ctx.setLineDash([5,7]);
    ctx.beginPath();
    ctx.moveTo(sx,sy); ctx.lineTo(x,y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.translate(x,y);
  ctx.lineWidth = thickness;
  ctx.strokeStyle = aligned ? '#61fff5' : '#fff18c';
  for (let j=0;j<4;j++) {
    ctx.beginPath();
    ctx.arc(0,0,r,.52,1.05);
    ctx.stroke();
    ctx.rotate(Math.PI/2);
  }
  ctx.restore();
}
