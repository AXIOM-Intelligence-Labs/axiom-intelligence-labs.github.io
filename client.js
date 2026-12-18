const search = document.querySelector("#tools input[type=search]");
if (search) {
  const filters = document.querySelectorAll("[data-group]");
  let group = "All";
  function update() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of document.querySelectorAll("[data-family]")) {
      card.hidden =
        (group !== "All" && group !== card.dataset.family) ||
        !(card.textContent + " " + card.dataset.topics).toLowerCase().includes(query);
      if (!card.hidden) count++;
    }
    document.getElementById("reset").hidden = count !== 0;
    document.querySelector("output").textContent = count
      ? count + (count === 1 ? " tool" : " tools")
      : "No matches. Try another term or clear the search and filters.";
  }
  for (const button of filters)
    button.onclick = () => {
      group = button.dataset.group;
      for (const item of filters)
        item.setAttribute("aria-pressed", String(item === button));
      update();
    };
  document.getElementById("reset").onclick = () => {
    search.value = "";
    filters[0].click();
    search.focus();
  };
  search.addEventListener("input", update);
  update();
}

const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const player = document.querySelector(".player");
if (player) {
const play = player.querySelector("[data-play]");
const results = player.querySelector(".results");
const steps = [...player.querySelectorAll("[data-step]")];
let current = 0,
  timer,
  started = 0,
  remaining = 5000;
function mode(action) {
  player.dataset.mode = action;
  play.title = action + " example";
  play.setAttribute("aria-label", play.title);
  results.setAttribute("aria-live", action === "Pause" ? "off" : "polite");
}
function show(index) {
  current = index;
  player.dataset.index = String(index);
  for (const [i, button] of steps.entries()) {
    const active = i === index;
    button.setAttribute("aria-pressed", String(active));
    const frame = document.getElementById(button.dataset.step);
    frame.toggleAttribute("inert", !active);
    frame.setAttribute("aria-hidden", String(!active));
  }
}
function pause() {
  if (timer === undefined) return;
  clearTimeout(timer);
  timer = undefined;
  remaining = Math.max(1, remaining - (performance.now() - started));
  for (const animation of player.getAnimations({ subtree: true })) {
    if (
      animation instanceof CSSAnimation &&
      animation.animationName !== "timer"
    )
      animation.finish();
  }
  player.toggleAttribute("data-frozen", true);
  mode("Play");
}
function resume() {
  player.removeAttribute("data-frozen");
  started = performance.now();
  mode("Pause");
  timer = setTimeout(() => {
    timer = undefined;
    remaining = 5000;
    if (current === steps.length - 1) {
      mode("Replay");
      return;
    }
    show(current + 1);
    resume();
  }, remaining);
}
function restartAnimations() {
  for (const animation of player.getAnimations({ subtree: true })) {
    if (
      animation instanceof CSSAnimation &&
      animation.animationName !== "timer"
    )
      animation.currentTime = 0;
  }
}
play.onclick = () => {
  if (timer !== undefined) {
    pause();
    return;
  }
  if (
    player.dataset.mode === "Replay" ||
    (current === steps.length - 1 && remaining === 5000)
  ) {
    show(0);
    restartAnimations();
  }
  resume();
};
steps.forEach(
  (button, index) =>
    (button.onclick = () => {
      pause();
      mode("Play");
      remaining = 5000;
      player.removeAttribute("data-frozen");
      show(index);
      restartAnimations();
    }),
);
player.classList.add("ready");
show(0);
player.addEventListener("focusin", (event) => {
  if (
    event.target.matches(":focus-visible") &&
    !player.contains(event.relatedTarget)
  )
    pause();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", pause);
motion.addEventListener("change", pause);
if (!motion.matches && !document.hidden) resume();
else mode("Play");

}
if (document.getElementById("op")) {
  const a = document.getElementById("a"),
    b = document.getElementById("b"),
    op = document.getElementById("op");
  const answer = document.querySelector(".answer");
  function calculate() {
    if (!a.validity.valid || !b.validity.valid) {
      answer.textContent = "Use whole numbers from 0 to 99 for both amounts.";
      answer.dataset.result = "invalid";
      return;
    }
    const left = a.valueAsNumber,
      right = b.valueAsNumber,
      sum = left + right;
    const actual = op.value === "+" ? sum : left - right;
    answer.dataset.result = actual === sum ? "pass" : "fail";
    answer.textContent =
      left +
      " " +
      op.selectedOptions[0].text +
      " " +
      right +
      " = " +
      actual +
      " · Expected " +
      sum +
      " · " +
      (actual === sum ? "Pass" : "Fail");
    if (!motion.matches)
      answer.animate(
        [
          { transform: "translateY(4px)", opacity: 0.7 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 240 },
      );
  }
  for (const field of [a, b, op]) field.addEventListener("input", calculate);
  calculate();
}

for (const question of document.querySelectorAll(".challenge")) {
  const options = question.querySelectorAll("[data-option]");
  for (const button of options) {
    button.hidden = false;
    button.addEventListener("click", () => {
      for (const b of options) b.setAttribute("aria-pressed", String(b === button));
      const answer = question.querySelector("template").content.textContent;
      question.querySelector("[role=status]").textContent =
        (button.dataset.option === "true" ? "Correct. " : "Look again. ") + answer;
    });
  }
}
for (const button of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard) continue;
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      const sample = button.closest(".sample")?.querySelector("code");
      if (!sample?.textContent) throw Error("No code in sample");
      await navigator.clipboard.writeText(sample.textContent);
      button.textContent = "Copied";
    } catch { button.textContent = "Select the text to copy"; }
    setTimeout(() => { button.textContent = "Copy"; }, 2500);
  });
}
for (const input of document.querySelectorAll("[data-filter]")) {
  input.closest("label").hidden=false;
  const rows = document.querySelectorAll("[data-entry]");
  const clear = document.querySelector("[data-clear]");
  if (clear) clear.onclick = () => {
    input.value = "";
    input.dispatchEvent(new Event("input"));
    input.focus();
  };
  input.addEventListener("input", () => {
    if (clear) clear.hidden = !input.value;
    let count=0;
    for (const row of rows) {
      row.hidden = !row.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
      if (!row.hidden) count++;
    }
    document.getElementById("matches").textContent = count ? count + (count === 1 ? " match" : " matches") : "No match. Clear the search or try another task.";
  });
}

;(() => {
  const canvas = document.querySelector('.scene canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const host = canvas.closest('.cover');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2*Math.PI;
  let visible = true, frame = 0, last = 0, elapsed = 0;
  let target = 0, angle = 0, phase = 0;
  const c = context;
  const tone = ['#48f2d5','#65baff','#aa91ff'];
  function stroke(points,color,width=1) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.lineWidth=width;
    c.strokeStyle=color;
    c.stroke();
  }
  function spot(x,y,r,color) {
    c.fillStyle=color;
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fill();
  }
  function shade(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    spot(x,y,r,g);
  }
  // Orthographic projection. Draw each slab from the back edge to the front bevel.
  function draw() {
    c.setTransform(canvas.width/580,0,0,canvas.height/360,0,0);
    c.clearRect(0,0,580,360);
    const stage=Number(host.dataset.index);
    const azimuth=.71+angle+Math.sin(elapsed*.00062)*.052;
    const a=Math.cos(azimuth), b=Math.sin(azimuth);
    const tilt=.425+.022*Math.cos(elapsed*.0007);
    const point=(u,v,h)=>[282+u*a-v*b,h+(u*b+v*a)*tilt];
    const plane=h=>c.setTransform(a*2,b*tilt*2,-b*2,a*tilt*2,564,h*2);
    const hover=Math.sin(elapsed*.0015)*3;
    const heights=[90,175,260].map((h,i)=>h+hover+Math.min(1,Math.abs(phase-i))*6);
    const colors=tone.slice();
    if(stage===1) colors[1]='#ff966c';
    if(stage===2) colors[2]='#61efca';
    c.lineCap='round';
    c.lineJoin='round';
    shade(280,183,211,'#1975ca35');
    c.save();
    plane(257);
    // Traces on the board below the three stages.
    for (let i=0;i<4;i++) {
      c.rotate(Math.PI/2);
      for(let j=-4;j<=4;j++) {
        const y=j*19, n=164+(j*j%5)*12, sign=j<0?-1:1;
        const pts=[[72,y],[n-46,y],[n-16,y+sign*30],[n+45,y+sign*30]];
        stroke(pts,'#4f9ed038',1);
        spot(n+45,y+sign*30,2.6,'#6da6ff60');
        const f=(elapsed*.00038+j*.112+i*.32+1)%1;
        const t=f*3,k=Math.floor(t);
        const x=pts[k][0]+(pts[k+1][0]-pts[k][0])*(t-k);
        const yy=pts[k][1]+(pts[k+1][1]-pts[k][1])*(t-k);
        spot(x,yy,2.5,'#75cfffaa');
      }
    }
    for(let j=0;j<112;j++){
      const t=j*tau/112;
      stroke([180, j%7===0?196:186].map(r=>[Math.cos(t)*r,Math.sin(t)*r]),'#91c6ff49',1.3);
    }
    c.restore();
    for(let i=2;i>=0;i--){
      const y=heights[i],color=colors[i],on=i===stage;
      const ext=108+(on?3:0);
      // Light columns only connect adjacent, correctly projected surfaces.
      if(i<2) for(const u of [-87,87]) for(const v of [-87,87]) {
        const p=point(u,v,y), q=point(u,v,heights[i+1]);
        const light=c.createLinearGradient(...p,...q);
        light.addColorStop(0,color+'25'); light.addColorStop(1,color+'80');
        stroke([p,q],light,1);
        const pct=(elapsed*.00081+u*.005+v*.001+1)%1;
        const py=p[1]+pct*(q[1]-p[1]);
        shade(p[0],py,9,color+'99');spot(p[0],py,1.7,'#c9f9ff');
      }
      c.save();
      plane(y+18);
      const rect=(r,rad=14)=>{c.beginPath();c.roundRect(-r,-r,2*r,2*r,rad)};
      rect(ext);
      c.shadowBlur=on?34:15;
      c.shadowColor=color;
      c.fillStyle=color+'57';c.fill();
      c.shadowBlur=0;
      c.restore();
      for(let depth=16;depth>=0;depth-=2){
        c.save();plane(y+depth);
        rect(ext);
        const edge=c.createLinearGradient(-ext,ext,ext,-ext);
        for(const [stop,opacity] of [[0,'92'],[.08,'38'],[.41,'24'],[.5,'86'],[.55,'30'],[.87,'17'],[1,'95']])edge.addColorStop(stop,color+opacity);
        c.fillStyle='#081934';c.fill();
        c.fillStyle=edge;c.fill();
        if(depth===14||depth===6){
          c.lineWidth=depth===14?2.3:1.2;c.strokeStyle=color+(depth===14?'df':'9a');c.stroke();
        }
        c.restore();
      }
      // Edge lights and etched surface paths.
      for(let j=-7;j<=7;j++){
        const bright=j<-4||j===5;
        stroke([point(j*11,ext,y+10),point(j*11+4,ext,y+10)],color+(bright?'ff':'66'),bright?2.6:1.6);
        spot(...point(ext,j*11,y+9),1.2,color+(j%3===0?'ff':'59'));
      }
      c.save();plane(y);
      rect(ext);
      const g=c.createLinearGradient(-90,-100,95,100);
      g.addColorStop(0,color);g.addColorStop(.13,'#144063');g.addColorStop(.57,'#081d35');g.addColorStop(1,'#112d4c');
      c.fillStyle=g;c.fill();
      c.strokeStyle=color;c.lineWidth=2.3;c.stroke();
      rect(ext-5);c.strokeStyle='#e8faff73';c.lineWidth=1.2;c.stroke();
      c.clip();
      for(let j=-10;j<=10;j++){
        stroke([[-110,j*10],[110,j*10]],color+'20',.8);
        stroke([[j*10,-110],[j*10,110]],color+'20',.8);
      }
      const sweep=(elapsed*.00042+i*.3)%1*340-170;
      const wash=c.createLinearGradient(sweep-60,0,sweep+40,0);
      wash.addColorStop(0,'#ffffff00');wash.addColorStop(.63,color+'31');wash.addColorStop(1,color+'00');
      c.fillStyle=wash;c.fillRect(-115,-115,230,230);
      for(let j=0;j<4;j++){
        c.rotate(Math.PI/2);
        for(let m=-4;m<=4;m++){
          const y0=m*8,tail=y0+m*7;
          stroke([[44,y0],[55,y0],[55+Math.abs(m*7),tail],[96,tail]],color+(m%2?'5f':'92'),1.5);
          spot(96,tail,1.55,color);
        }
        stroke([[56,78],[65,78],[78,65],[78,57]],color+'bf',1.6);
        spot(86,86,4.7,color);spot(86,86,2,'#dcffff');
      }
      shade(0,0,105,color+(on?'cd':'82'));
      rect(49,10);c.fillStyle='#0c2641';c.fill();c.strokeStyle=color;c.lineWidth=2.5;c.stroke();
      rect(44,8);c.strokeStyle=color+'66';c.lineWidth=1.4;c.stroke();
      if(i===0){
        c.rotate(-Math.PI/2);
        c.shadowBlur=20;c.shadowColor=color;
        c.fillStyle='#defffa';
        c.translate(-31,-29);c.scale(1.28,1.28);
        c.fill(new Path2D('M1 40 22 3h5l-3 11L9 40zM15 40l12-21 4 7-8 14zM28 12l3-6 16 34h-8z'));
        c.fillStyle=color;c.fill(new Path2D('m27 40 5-9 4 9z'));
      }
      c.restore();
    }
    // Each label refers to the same stage as the keyboard-accessible playback strip.
    for(let i=0;i<3;i++){
      const left=i===1, x=left?155:404, y=heights[i]+(left?14:20);
      const targetY=[64,172,270][i], edge=left?105:444, color=colors[i];
      stroke([[x,y],[x+(left?-15:12),y],[edge+(left?14:-14),targetY],[edge,targetY]],color+'cf',1.25);
      shade(x,y,12,color+'c0');spot(x,y,3.5,color);spot(x,y,1.6,'white');
      spot(edge,targetY,1.6,color);
    }
  }
  function tick(now){
    frame=0;
    if(!visible||document.hidden)return;
    const run=host.dataset.mode==='Pause'&&!reduced.matches;
    const dt=Math.min(60,now-last);
    if(dt>30||!run){
      last=now;
      if(run)elapsed+=dt;
      const t=reduced.matches?1:.16;
      angle+=(target-angle)*t;
      phase+=(Number(host.dataset.index)-phase)*t;
      draw();
    }
    if(run||Math.abs(target-angle)>.001||Math.abs(phase-Number(host.dataset.index))>.005) request();
  }
  function request(){if(!frame)frame=requestAnimationFrame(tick)}
  canvas.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType!=='mouse'||host.dataset.mode!=='Pause')return;
    target=(e.offsetX/canvas.clientWidth-.5)*.55;request();
  });
  canvas.addEventListener('pointerleave',()=>{target=0;request()});
  new MutationObserver(request).observe(host,{attributes:true,attributeFilter:['data-index','data-mode']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(canvas);
  reduced.addEventListener('change',request);
  document.addEventListener('visibilitychange',request);
  draw();
})();
