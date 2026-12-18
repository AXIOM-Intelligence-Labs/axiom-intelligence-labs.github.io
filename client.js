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
  const feedback = document.querySelector('[data-feedback]');
  button.hidden = false;
  button.addEventListener("click", async () => {
    const sample = button.closest(".sample").querySelector("code");
    try {
      await navigator.clipboard.writeText(sample.textContent);
      button.textContent = "Copied";
      feedback.textContent = "Example copied to the clipboard.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(sample);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = "Code selected. Use the Copy command on your device.";
    }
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
      row.hidden = !input.value.toLowerCase().trim().split(/\s+/).every(term =>
        (row.textContent+' '+(row.dataset.keywords||'')).toLowerCase().includes(term));
      if (!row.hidden) count++;
    }
    document.getElementById("matches").textContent = count ? count + (count === 1 ? " match" : " matches") : "No match. Clear the search or try another task.";
  });
}

// The browser only selects among fixed Python examples recorded at build time.
(() => {
  const find = (s, root=document) => root.querySelector(s);
  const all = (s, root=document) => [...root.querySelectorAll(s)];
  function tag(name, text, className) {
    const node = document.createElement(name);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  for (const a of all('[data-interactive]'))a.hidden=false;
  const paths = find('[data-paths]');
  if (paths) {
    const tabs = all('[data-track]');
    function activate(track) {
      for (const b of tabs) b.setAttribute('aria-pressed', String(b.dataset.track === track));
      for (const path of all('[data-path]')) path.hidden = path.dataset.path !== track;
    }
    for (const button of tabs) button.onclick = () => activate(button.dataset.track);
    paths.hidden = false;
  }
  const complete = find('[data-complete]');
  if (paths || complete) {
    const prefix = 'axiom.learn.v1.';
    function progress() {
      try {
        const done = key => localStorage.getItem(prefix+key)==='done';
        if (paths) {
          const finished = new Set();
          for (const link of all('[data-progress]')) {
            const key = link.dataset.progress;
            const success = done(key);
            link.classList.toggle('done', success);
            if (success) {
              finished.add(key);
              link.setAttribute('aria-label', link.innerText + ' · Completed');
            } else link.removeAttribute('aria-label');
          }
          find('[data-total]').textContent = finished.size ? finished.size+' / 16 complete' : '4 paths';
        }
        if (complete) {
          complete.parentElement.hidden = false;
          const marked = done(complete.dataset.complete);
          complete.setAttribute('aria-pressed', String(marked));
          complete.textContent = marked ? '✓ Completed · Undo' : 'Mark lesson complete';
          complete.nextElementSibling.textContent = marked ? 'Saved in this browser.' : 'Progress stays in this browser.';
        }
      } catch { if (complete) complete.parentElement.hidden = true; }
    }
    progress();
    window.addEventListener('pageshow', progress);
    window.addEventListener('storage', progress);
    if (complete) complete.onclick = () => {
      const key=prefix+complete.dataset.complete;
      try {
        if (localStorage.getItem(key)==='done') localStorage.removeItem(key);
        else localStorage.setItem(key,'done');
        progress();
      } catch { complete.nextElementSibling.textContent='This browser could not save progress.'; }
    };
  }

  const area = find('#playground');
  if (!area) return;
  const pool=JSON.parse(find('[data-cases]',area).content.textContent);
  const select=find('[data-tool]');
  const ids=Object.keys(pool);
  const slots=find('[data-inputs]');
  const source=find('.sample pre code');
  const original=source?.textContent;
  const interpretation=find('[data-interpret]')?.textContent;
  const download=find('.sample a[download]');
  const link=download?.getAttribute('href');
  const bars=find('[data-bars]');
  const jump=find('[data-jump]');
  const query=new URLSearchParams(location.search);
  let key, settings, initial, blob, choice;
  const challenge=find('[data-goal]'), mission=find('#mission');
  function goalStatus(attempted) {
    const solved=choice===settings.goal[0];
    mission.classList.toggle('solved',solved);
    find('[data-verdict]').textContent=solved?'Solved! '+settings.variants[choice][3]+'.':
      attempted?'Try again. '+settings.goal[2]:'Use the controls above to reach the goal.';
  }
  challenge.onclick=()=>{
    mission.hidden=!mission.hidden;
    challenge.setAttribute('aria-expanded',String(!mission.hidden));
    challenge.textContent=mission.hidden?'Try a challenge':'Hide challenge';
    if(!mission.hidden)goalStatus(false);
  };
  if(source) {
    const wrap=find('[data-wrap]');
    wrap.checked=matchMedia('(max-width: 650px)').matches;
    wrap.onchange=()=>source.parentElement.classList.toggle('wrapped',wrap.checked);
    wrap.onchange();
  }
  function updateExample(current, variant) {
    const code=original.replace(settings.from,()=>variant[1]);
    source.textContent=code;
    find('#output + pre').textContent=variant[5];
    find('[data-interpret]').textContent=current===initial ? interpretation : variant[2];
    find('[data-feedback]').textContent='';
    find('[data-copy]').textContent='Copy';
    const patch=find('.patch');
    patch.hidden=current===initial;
    find('[data-original]').hidden=current===initial;
    find('.comparison').hidden=current===initial;
    find('#output').textContent=current===initial?'Read the result':'Output for your selection';
    if (blob) URL.revokeObjectURL(blob);
    if (current===initial) {
      download.setAttribute('href',link);
      blob=undefined;
      return;
    }
    blob=URL.createObjectURL(new Blob([code.trimEnd()+'\n'],{type:'text/plain;charset=utf-8'}));
    download.href=blob;
    const before=original.split('\n'), after=code.split('\n');
    while(before.length && before[0]===after[0]){before.shift();after.shift();}
    while(before.length && before.at(-1)===after.at(-1)){before.pop();after.pop();}
    const lines=find('pre',patch);
    lines.replaceChildren();
    for (const line of before) lines.append(tag('span','− '+line+'\n','removed'));
    for (const line of after) lines.append(tag('span','+ '+line+'\n','added'));
  }
  function draw(rows) {
    // Use the same scale across choices. Values in days get their own scale.
    const maxima = settings.variants.flatMap(v=>v[4]).filter(row=>!row[2].includes('days')).map(row=>row[1]);
    const limit = Math.max(1,...maxima);
    while (bars.childElementCount < rows.length) {
      const bar=tag('div',null,'metric');
      const rail=tag('span',null,'rail');
      rail.setAttribute('aria-hidden','true');
      rail.append(tag('i'));
      bar.append(tag('span'),rail,tag('b'));
      bars.append(bar);
    }
    rows.forEach(([label,value,display],i)=>{
      const bar=bars.children[i];
      const max=display.includes('days') ? 60 : limit;
      bar.firstChild.textContent=label;
      bar.lastChild.textContent=display;
      bar.classList.toggle('unbounded',value===null);
      find('i',bar).style.width=(value===null ? 100 : value/max*100)+'%';
    });
  }
  function change(i, share=true) {
    choice=i;
    if(!mission.hidden)goalStatus(share && i!==initial);
    const v=settings.variants[i];
    const range=find('input',slots);
    if(range) {
      range.value=v[0];
      const val=v[0]+' '+settings.slider.unit;
      range.setAttribute('aria-valuetext',val);
      find('[data-value]').textContent=val;
    } else for (const b of all('[data-pick]')) b.setAttribute('aria-pressed',String(Number(b.dataset.pick)===i));
    find('[data-summary]').textContent=v[3];
    draw(v[4]);
    find('[data-why]').textContent=v[2];
    const params=i===initial?'':'?case='+i;
    if (source) updateExample(i,v);
    else {
      find('[data-open]').href=(select?'':'../')+'learn/'+key+'/'+params+'#playground';
      if(select) {
        const about=find('[data-about]');
        about.href=key+'/'+params+'#playground';
        about.textContent='About '+settings.title;
      }
    }
    if(share) {
      const url=new URL(location.href);
      if(select)url.searchParams.set('tool',key);
      if(i===initial)url.searchParams.delete('case');
      else url.searchParams.set('case',String(i));
      url.hash='playground';
      try { history.replaceState(history.state,'',url); } catch { /* File previews may disallow changes. */ }
    }
  }
  function showTool(id,first=false) {
    key=id;
    settings=pool[key];
    initial=settings.defaults??0;
    find('[data-target]').textContent=settings.goal[1];
    if(select) select.value=key;
    if(!source) find('[data-question]').textContent=settings.problem;
    find('[data-task]').textContent=settings.task;
    find('legend',area).textContent=settings.control;
    slots.replaceChildren();
    bars.replaceChildren();
    if(settings.slider) {
      const {start,step}=settings.slider;
      const range=tag('input');
      range.type='range';
      range.min=start;
      range.max=start+(settings.variants.length-1)*step;
      range.step=step;
      range.setAttribute('aria-label',settings.control);
      range.oninput=()=>change((range.valueAsNumber-start)/step);
      const amount=tag('strong');
      amount.setAttribute('data-value','');
      slots.append(tag('span',range.min),range,tag('span',range.max),amount);
    } else {
      for (const [i,v] of settings.variants.entries()){
        const b=tag('button',v[0]);
        b.type='button';
        b.dataset.pick=i;
        b.onclick=()=>change(i);
        slots.append(b);
      }
    }
    const q=query.get('case');
    const selected=first && /^\d{1,2}$/.test(q) && Number(q)<settings.variants.length ? Number(q) : initial;
    change(selected,!first);
  }
  if(select){
    select.onchange=()=>showTool(select.value);
    find('[data-forward]').onclick=()=>showTool(ids[(ids.indexOf(key)+1)%ids.length]);
    find('[data-back]').onclick=()=>showTool(ids[(ids.indexOf(key)-1+ids.length)%ids.length]);
  }
  find('[data-restart]').onclick=()=>{change(initial);if(!mission.hidden)goalStatus(false);};
  showTool(ids.includes(query.get('tool'))?query.get('tool'):select?.value??ids[0],true);
  area.hidden=false;
  if(jump){
    jump.href='#playground';
    jump.firstChild.textContent=select?'Try a tool ':'Try it yourself ';
  }
})();
