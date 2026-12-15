// Build the dumbbell as a set of rings around the handle axis.
const canvas = document.querySelector('#dumbbell');
const ctx = canvas.getContext('2d');
const faces = [];
function cylinder(center, length, radius, material, segments = 48) {
  const bevel = Math.min(length * .22, 4);
  const ends = [-1, 1].map(side => center + side * length / 2);
  const rings = [
    [ends[0], radius - bevel], [ends[0] + bevel, radius],
    [ends[1] - bevel, radius], [ends[1], radius - bevel]
  ].map(([x, r]) => Array.from({length: segments}, (_, i) => {
    const a = i * 2 * Math.PI / segments;
    return [x, Math.cos(a) * r, Math.sin(a) * r];
  }));
  faces.push({points:rings[0].slice().reverse(), material}, {points:rings[3], material});
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    for (let k = 0; k < 3; k++) {
      faces.push({points:[rings[k][i], rings[k][j], rings[k+1][j], rings[k+1][i]], material});
    }
  }
}
cylinder(0, 160, 13, 'steel');
for (const side of [-1, 1]) {
  cylinder(side * 73, 18, 23, 'steel');
  cylinder(side * 94, 30, 62, 'rubber', 8);
  cylinder(side * 112, 6, 61, 'lime', 8);
  cylinder(side * 130, 30, 62, 'rubber', 8);
  cylinder(side * 146, 4, 43, 'steel');
  cylinder(side * 150, 6, 39, 'rubber');
  cylinder(side * 155, 5, 16, 'lime', 8);
}
let yaw = .52;
let roll = .2;
function draw() {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  ctx.translate(canvas.width/2, canvas.height/2);
  const zoom = Math.min(canvas.width/375, canvas.height/230);
  ctx.scale(zoom, zoom);
  ctx.rotate(-.21);
  function rotate([x,y,z]) {
    const depth = y*Math.sin(roll) + z*Math.cos(roll);
    return [x*Math.cos(yaw)-depth*Math.sin(yaw), y*Math.cos(roll)-z*Math.sin(roll), x*Math.sin(yaw)+depth*Math.cos(yaw)];
  }
  const polygons = faces.map(({points,material}) => {
    const vertices = points.map(rotate);
    return {vertices,material,depth:vertices.reduce((sum,p)=>sum+p[2],0)/vertices.length};
  });
  polygons.sort((a,b)=>a.depth-b.depth);
  for (const {vertices,material} of polygons) {
    const [a,b,c] = vertices;
    const u = b.map((v,i)=>v-a[i]);
    const v = c.map((n,i)=>n-a[i]);
    const nx=u[1]*v[2]-u[2]*v[1], ny=u[2]*v[0]-u[0]*v[2], nz=u[0]*v[1]-u[1]*v[0];
    if (nx*a[0]+ny*a[1]+nz*(a[2]-700)>=0) continue;
    const light = Math.max(0, (-.22*nx-.78*ny+.57*nz)/Math.hypot(nx,ny,nz));
    const tone = material==='steel' ? 23+light*66 : 8+light*24;
    ctx.fillStyle = material==='lime' ? 'hsl(82 100% '+(30+light*30)+'%)' : 'hsl(215 4% '+tone+'%)';
    ctx.beginPath();
    for (const [x,y,z] of vertices) ctx.lineTo(x*700/(700-z),y*700/(700-z));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = .75;
    ctx.stroke();
  }
}
new ResizeObserver(draw).observe(canvas);
canvas.onpointerdown = event => canvas.setPointerCapture(event.pointerId);
canvas.onpointermove = event => {
  if (!canvas.hasPointerCapture(event.pointerId)) return;
  yaw += event.movementX*.012;
  roll += event.movementY*.012;
  draw();
};
canvas.onkeydown = event => {
  if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  yaw += (Number(event.key==='ArrowRight')-Number(event.key==='ArrowLeft'))*.14;
  roll += (Number(event.key==='ArrowDown')-Number(event.key==='ArrowUp'))*.14;
  draw();
};
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  for (const card of document.querySelectorAll('.card')) {
    card.onpointermove = event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX-rect.left)/rect.width-.5;
      const y = (event.clientY-rect.top)/rect.height-.5;
      card.style.transform = 'perspective(850px) rotateY('+x*17+'deg) rotateX('+-y*17+'deg)';
    };
    card.onpointerleave = () => card.style.transform = '';
  }
}
