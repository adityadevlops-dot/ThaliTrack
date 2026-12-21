/* ThaliTrack app — gallery, thali tray, live macros, photo check-ins, history. State persists in localStorage. */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const LS = { thali:"tt_thali_v1", goal:"tt_goal_v1", history:"tt_history_v1", photo:"tt_photo_v1" };
const load = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k,v) => localStorage.setItem(k, JSON.stringify(v));
const CAT_LABELS = { All:"All", Breakfast:"🌅 Breakfast", Lunch:"🍛 Lunch", Dinner:"🌙 Dinner", Snacks:"☕ Snacks & Sweets" };

let goal = load(LS.goal, 2000);
let tray = load(LS.thali, []);            // [{id, qty}]
let history = load(LS.history, []);       // [{date:"YYYY-MM-DD", kcal, items:[{name,qty}], photo:bool}]
let mealPhoto = load(LS.photo, null);     // dataURL (compressed client-side)
let activeCat = "All";

const foodById = id => FOODS.find(f => f.id === id);
const fmt = n => Math.round(n).toLocaleString("en-IN");
const todayKey = () => new Date().toISOString().slice(0,10);

/* ---------- toast ---------- */
let toastT;
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("show"),2600); }

/* ---------- food gallery ---------- */
function renderChips(){
  $("#catChips").innerHTML = Object.entries(CAT_LABELS).map(([k,v]) =>
    `<button class="chip-btn ${k===activeCat?"on":""}" data-cat="${k}" role="tab">${v}</button>`).join("");
  $$("#catChips .chip-btn").forEach(b => b.onclick = () => { activeCat=b.dataset.cat; renderChips(); renderFoods(); });
}
function filteredFoods(){
  const q = $("#search").value.trim().toLowerCase();
  return FOODS.filter(f =>
    (activeCat==="All" || f.cat===activeCat) &&
    (!$("#vegOnly").checked || f.veg) &&
    (!$("#proteinOnly").checked || f.p>=15) &&
    (!q || f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)));
}
function renderFoods(){
  const list = filteredFoods();
  $("#resultCount").textContent = `${list.length} dish${list.length===1?"":"es"}`;
  $("#noResults").classList.toggle("hidden", list.length>0);
  $("#foodGrid").innerHTML = list.map(f => `
    <article class="food-card" data-id="${f.id}">
      <figure>
        <img src="${f.imgSrc}" alt="${f.name}" loading="lazy"/>
        <span class="vegdot ${f.veg?"":"nonveg"}" title="${f.veg?"Veg":"Non-veg"}"></span>
        <span class="kcal-badge">${fmt(f.kcal)} kcal</span>
      </figure>
      <div class="food-body">
        <div><h3>${f.name}</h3><p class="food-sub">${f.portion} · ${f.cat}</p></div>
        <div class="macros"><span><b class="p">${f.p}g</b> protein</span><span><b class="c">${f.c}g</b> carbs</span><span><b class="f">${f.f}g</b> fat</span></div>
        <div class="food-foot">
          <div class="portion"><button data-act="dec" aria-label="Less">−</button><span data-qty>1</span><button data-act="inc" aria-label="More">+</button></div>
          <button class="add-btn" data-act="add">Add to thali</button>
        </div>
      </div>
    </article>`).join("");
  $$(".food-card").forEach(card => {
    const id = +card.dataset.id; let qty = 1;
    const qEl = card.querySelector("[data-qty]");
    card.querySelector('[data-act="inc"]').onclick = () => { qty=Math.min(9,qty+1); qEl.textContent=qty; };
    card.querySelector('[data-act="dec"]').onclick = () => { qty=Math.max(1,qty-1); qEl.textContent=qty; };
    card.querySelector('[data-act="add"]').onclick = () => { addToTray(id, qty); toast(`${foodById(id).name} added to your thali`); };
  });
}

/* ---------- tray ---------- */
function addToTray(id, qty=1){
  const row = tray.find(t => t.id===id);
  if (row) row.qty = Math.min(20, row.qty+qty); else tray.push({id, qty});
  persistTray(); renderTray();
}
function setQty(id, qty){
  const row = tray.find(t => t.id===id); if(!row) return;
  row.qty = qty;
  if (row.qty<=0) tray = tray.filter(t => t.id!==id);
  persistTray(); renderTray();
}
function persistTray(){ save(LS.thali, tray); }
function totals(){
  return tray.reduce((a,t)=>{
    const f=foodById(t.id); const q=t.qty;
    a.kcal+=f.kcal*q; a.p+=f.p*q; a.c+=f.c*q; a.f+=f.f*q; a.fib+=f.fib*q; return a;
  }, {kcal:0,p:0,c:0,f:0,fib:0});
}
function renderTray(){
  const has = tray.length>0;
  $("#trayEmpty").classList.toggle("hidden", has);
  $("#trayList").innerHTML = tray.map(t=>{
    const f=foodById(t.id);
    return `<li class="tray-item">
      <img src="${f.imgSrc}" alt=""/>
      <div class="tray-info"><b>${f.name}</b><span>${f.portion} × ${t.qty} · ${f.p*t.qty|0}g protein</span></div>
      <span class="tray-kcal">${fmt(f.kcal*t.qty)} kcal</span>
      <button class="icon-btn" data-tact="dec" data-id="${f.id}" aria-label="Decrease">−</button>
      <button class="icon-btn" data-tact="inc" data-id="${f.id}" aria-label="Increase">+</button>
      <button class="icon-btn" data-tact="del" data-id="${f.id}" aria-label="Remove">✕</button>
    </li>`}).join("");
  $$("[data-tact]").forEach(b=>b.onclick=()=>{
    const id=+b.dataset.id, row=tray.find(t=>t.id===id);
    if(b.dataset.tact==="inc") setQty(id, row.qty+1);
    if(b.dataset.tact==="dec") setQty(id, row.qty-1);
    if(b.dataset.tact==="del") setQty(id, 0);
  });
  renderPanel();
}
function bar(label, val, max, cls, unit){
  const pct = Math.min(100, max? val/max*100 : 0);
  return `<div class="mbar"><span>${label}</span><span class="track"><span class="fill ${cls}" style="width:${pct}%"></span></span><span class="val">${Math.round(val)}${unit}</span></div>`;
}
function renderPanel(){
  const t = totals();
  $("#kcalBig").textContent = fmt(t.kcal);
  $("#kcalGoalLabel").textContent = `of ${fmt(goal)} kcal`;
  const C = 326.7, frac = goal? Math.min(1, t.kcal/goal) : 0;
  $("#ringVal").style.strokeDashoffset = C*(1-frac);
  $("#ringVal").style.stroke = t.kcal>goal ? "#9A3B1A" : "var(--terra)";
  $("#macroBars").innerHTML =
    bar("Protein", t.p, 120, "p", "g") +
    bar("Carbs", t.c, 275, "c", "g") +
    bar("Fat", t.f, 78, "f", "g") +
    bar("Fibre", t.fib, 30, "fib", "g");
  // donut of macro calories (protein 4, carbs 4, fat 9 kcal/g)
  const pk=t.p*4, ck=t.c*4, fk=t.f*9, tot=pk+ck+fk, R=44, C2=2*Math.PI*R;
  const seg=(v,off,color)=> tot? `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${color}" stroke-width="17" stroke-dasharray="${v/tot*C2} ${C2}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`:"";
  $("#donut").innerHTML = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="#F4EAD8" stroke-width="17"/>` +
    seg(pk,0,"#C4532A") + seg(ck,pk/tot*C2||0,"#E9A13B") + seg(fk,(pk+ck)/tot*C2||0,"#5F7A3A") +
    `<text x="60" y="66" text-anchor="middle" font-size="15" font-weight="800" fill="#2B1D12">${tot?Math.round(pk/tot*100)+"%":"—"}</text>`;
  $("#legP").textContent = `${Math.round(t.p)}g`; $("#legC").textContent = `${Math.round(t.c)}g`; $("#legF").textContent = `${Math.round(t.f)}g`;
  const tip = $("#thaliTip");
  if (!t.kcal) tip.textContent = "Add a protein-rich dish — dal, paneer, egg or chicken — to balance your thali.";
  else if (t.p < 20 && t.kcal > 400) tip.textContent = "Protein is a little low for this plate — add dal, curd, egg or sprouts.";
  else if (t.fib < 5 && t.kcal > 400) tip.textContent = "Fibre is low — add roti, sprouts or a veg sabzi to round out the thali.";
  else if (t.kcal > goal) tip.textContent = `You're ${fmt(t.kcal-goal)} kcal over today's goal. Totally fine occasionally — tomorrow's a fresh thali.`;
  else tip.textContent = "Nicely balanced thali! Save it below to keep your streak going.";
}

/* ---------- photo check-in (compressed, stored locally) ---------- */
$("#photoInput").addEventListener("change", e=>{
  const file = e.target.files[0]; if(!file) return;
  const img = new Image();
  img.onload = ()=>{
    const max=720, s=Math.min(1, max/Math.max(img.width,img.height));
    const c=document.createElement("canvas"); c.width=img.width*s; c.height=img.height*s;
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    mealPhoto = c.toDataURL("image/jpeg", .72);
    URL.revokeObjectURL(img.src);
    try{ save(LS.photo, mealPhoto); }catch{ toast("Photo too large to save on this device — it will show for this session only."); }
    showPhoto(); toast("Meal photo added 📸");
  };
  img.src = URL.createObjectURL(file);
});
function showPhoto(){
  const el=$("#mealPhoto");
  if(mealPhoto){ el.src=mealPhoto; el.classList.remove("hidden"); } else el.classList.add("hidden");
}

/* ---------- save & history ---------- */
$("#saveBtn").onclick = ()=>{
  if(!tray.length) return toast("Add at least one dish to your thali first.");
  const t = totals();
  const entry = { date: todayKey(), kcal: Math.round(t.kcal),
    items: tray.map(r=>({name:foodById(r.id).name, qty:r.qty})),
    photo: !!mealPhoto, ts: Date.now() };
  history = history.filter(h=>h.date!==entry.date);
  history.unshift(entry); save(LS.history, history);
  renderHistory(); toast(`Saved! ${fmt(entry.kcal)} kcal logged for today 🎉`);
};
function renderHistory(){
  const byDate = {}; history.forEach(h=>byDate[h.date]=h);
  const days=[]; for(let i=6;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); const k=d.toISOString().slice(0,10);
    days.push({key:k, label:d.toLocaleDateString("en-IN",{weekday:"narrow"}), sub:d.toLocaleDateString("en-IN",{day:"numeric",month:"short"}), kcal:byDate[k]?.kcal||0}); }
  const max=Math.max(goal, ...days.map(d=>d.kcal), 1);
  $("#weekChart").innerHTML = days.map(d=>`
    <div class="day-col" title="${d.sub}: ${fmt(d.kcal)} kcal">
      <div class="day-bar ${d.kcal>goal?"over":""} ${d.kcal?"":"zero"}" style="height:${d.kcal? d.kcal/max*82 : 0}%"></div>
      <span class="day-lab">${d.label}</span>
    </div>`).join("");
  const logged = days.filter(d=>d.kcal>0);
  $("#weekSummary").textContent = logged.length
    ? `${logged.length} of 7 days logged · avg ${fmt(logged.reduce((a,d)=>a+d.kcal,0)/logged.length)} kcal/day · goal ${fmt(goal)} kcal`
    : "No days logged yet — save your first thali above.";
  $("#historyEmpty").classList.toggle("hidden", history.length>0);
  $("#historyList").innerHTML = history.slice(0,8).map(h=>{
    const d=new Date(h.date+"T00:00:00");
    return `<li><span>${d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})} ${h.photo?"📸":""}<br/>${h.items.map(i=>`${i.name}${i.qty>1?" ×"+i.qty:""}`).join(", ")}</span><b>${fmt(h.kcal)} kcal</b></li>`;
  }).join("");
}
$("#clearHistory").onclick = ()=>{ if(confirm("Clear all saved history?")){ history=[]; save(LS.history,history); renderHistory(); toast("History cleared."); } };

/* ---------- header / goal / actions ---------- */
$("#goalInput").value = goal;
$("#goalInput").addEventListener("change", e=>{
  goal = Math.min(6000, Math.max(800, +e.target.value||2000)); e.target.value=goal;
  save(LS.goal, goal); renderPanel(); renderHistory(); toast(`Daily goal set to ${fmt(goal)} kcal`);
});
$("#clearBtn").onclick = ()=>{ tray=[]; persistTray(); renderTray(); toast("Thali cleared."); };
const DEMO_THALI = [ {id:15,qty:2},{id:1,qty:1},{id:8,qty:1},{id:45,qty:1},{id:17,qty:1} ]; // 920 kcal · 33g protein
$("#demoBtn").onclick = ()=>{ DEMO_THALI.forEach(x=>addToTray(x.id,x.qty)); toast("Sample thali loaded — tweak it your way!"); document.querySelector("#thali").scrollIntoView({behavior:"smooth"}); };

/* ---------- init ---------- */
$("#year").textContent = new Date().getFullYear();
let searchT; $("#search").addEventListener("input", ()=>{ clearTimeout(searchT); searchT=setTimeout(renderFoods,120); });
$("#vegOnly").addEventListener("change", renderFoods);
$("#proteinOnly").addEventListener("change", renderFoods);
renderChips(); renderFoods(); renderTray(); showPhoto(); renderHistory();
// Shareable sample thali: open the page with #demo to preview a balanced plate.
if (location.hash === "#demo" && !tray.length) DEMO_THALI.forEach(x => addToTray(x.id, x.qty));
const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }), {threshold:.12});
$$(".reveal").forEach(el=>io.observe(el));
