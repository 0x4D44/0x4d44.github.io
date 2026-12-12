// The projected centre of a distant ring moves as the ship closes on it.
// These four brackets mark the *crossing point* in the ship's plane.
export function guide(scene, sky, run) {
  const { ctx, w, h } = scene;
  const gate = run.gates[run.cursor];
  ctx.clearRect(0,0,w,h);
  if (!gate) return;
  ctx.save();
  ctx.scale(w/sky.w,h/sky.h);
  const [sx,sy] = sky.project(run.x,run.y);
  const remaining = Math.max(0,gate.beat-run.beat);
  const px = sky.w/w;
  ctx.shadowColor = '#060520';
  ctx.shadowBlur = 5;

  // Show the following turn in the same plane, even in a half-beat run.
  const next = run.gates[run.cursor+1];
  if (next && remaining < 1.2) {
    const [x,y,s] = sky.project(next.x,next.y);
    const from = run.atFork(gate) ? gate.fork : gate;
    const [ax,ay] = sky.project(from.x,from.y);
    ctx.strokeStyle = '#72f4ffbb';
    ctx.lineWidth = px*1.6;
    ctx.setLineDash([4*px,6*px]);
    ctx.beginPath();
    ctx.moveTo(ax,ay); ctx.lineTo(x,y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x,y,s*run.radius*.45,0,2*Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function target(point, pink) {
    const [x,y,scale] = sky.project(point.x,point.y);
    const r = (point.radius || run.radius)*scale;
    const aligned = pink ? run.atFork(gate) : Math.hypot(run.x-point.x,run.y-point.y) <= run.radius;
    const linked = gate.link || run.gates[run.cursor-1]?.link;
    const colour = aligned ? '#61fff5' : pink ? '#ff69bd' : linked ? '#76ff90' : '#ffeb77';
    const thickness = Math.max(2.2*px,scale*.05);
    if (!pink && !aligned && !run.atFork(gate)) {
      ctx.strokeStyle = '#fffbdcce';
      ctx.lineWidth = thickness*.53;
      ctx.setLineDash([5*px,7*px]);
      ctx.beginPath();
      ctx.moveTo(sx,sy); ctx.lineTo(x,y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.lineWidth = thickness;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    for (let j=0;j<4;j++) {
      const a = j*Math.PI/2;
      ctx.moveTo(x+r*Math.cos(a+.43),y+r*Math.sin(a+.43));
      ctx.arc(x,y,r,a+.43,a+1.14);
    }
    ctx.stroke();
    // Close the timing ring onto the brackets over the last beat.
    if (remaining < 1) {
      ctx.lineWidth = thickness*.62;
      ctx.globalAlpha = 1 - remaining;
      ctx.beginPath();
      ctx.arc(x,y,r*(1+.78*remaining),0,2*Math.PI);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (pink || linked) {
      const now = aligned && run.pulseGate() === gate;
      const label = pink ? (gate.pulse ? '4×' : now ? 'PULSE!' : 'PULSE 4×')
        : run.sustaining ? 'HOLD 2×' : gate.link ? 'HOLD' : '2×';
      ctx.font = '900 '+ Math.min(15*px,Math.max(11*px,scale*.27)) +'px Arial';
      ctx.fillStyle = pink ? (now ? '#ff9ed4' : '#5b063b') : (now ? '#76ff90' : '#07452f');
      ctx.textAlign = 'center';
      const width = ctx.measureText(label).width + 12*px;
      const top = y-r-21*px;
      ctx.fillRect(x-width/2,top,width,19*px);
      ctx.fillStyle = now ? '#35112c' : '#fff2fa';
      ctx.fillText(label,x,top+14*px);
    }
  }
  target(gate,false);
  if (gate.fork) target(gate.fork,true);
  ctx.restore();
}
