/* ---------- Colors ---------- */
const COLORS = { grain:'#D9A441', veg:'#4C7A3D', fruit:'#D65B4A', dairy:'#4E86AD', protein:'#A5603A' };
const GROUP_META = {
  grain:{label:'الحبوب'}, veg:{label:'الخضروات'}, fruit:{label:'الفاكهة'}, dairy:{label:'الحليب ومشتقاته'}, protein:{label:'البروتينات'}
};

/* ---------- BMI-for-age reference (approximate, educational use only) ---------- */
const BMI_REF = {
  male:{5:[13.0,16.2,17.9],6:[13.0,16.6,18.4],7:[13.0,17.0,19.1],8:[13.1,17.5,19.9],9:[13.3,18.0,20.9],
    10:[13.6,18.6,21.8],11:[13.9,19.3,22.8],12:[14.3,19.9,23.6],13:[14.7,20.5,24.4],14:[15.2,21.1,25.1],
    15:[15.8,21.7,25.8],16:[16.3,22.2,26.4],17:[16.8,22.7,26.8],18:[17.2,23.1,27.2],19:[17.5,23.4,27.5]},
  female:{5:[12.8,16.0,17.7],6:[12.9,16.4,18.3],7:[13.0,16.9,19.1],8:[13.1,17.5,20.1],9:[13.3,18.2,21.3],
    10:[13.6,19.0,22.5],11:[14.0,19.8,23.7],12:[14.4,20.6,24.8],13:[14.9,21.3,25.6],14:[15.4,21.9,26.2],
    15:[15.9,22.4,26.7],16:[16.2,22.7,27.0],17:[16.5,23.0,27.2],18:[16.7,23.2,27.4],19:[16.9,23.4,27.5]}
};
function bmiCutoffs(gender, age){
  const t = BMI_REF[gender]; const a = Math.min(19, Math.max(5, age));
  const lo = Math.floor(a), hi = Math.ceil(a);
  if(lo===hi) return t[lo];
  const f = a-lo, [l5,l85,l95]=t[lo], [h5,h85,h95]=t[hi];
  return [l5+(h5-l5)*f, l85+(h85-l85)*f, l95+(h95-l95)*f];
}
function classifyBmi(bmi,[p5,p85,p95]){
  if(bmi<p5) return {label:'نقص وزن مقارنة بعمرك', color:'var(--warn)'};
  if(bmi<p85) return {label:'ضمن النطاق الصحي لعمرك', color:'var(--brand)'};
  if(bmi<p95) return {label:'زيادة وزن مقارنة بعمرك', color:'var(--over)'};
  return {label:'يستدعي متابعة مختص', color:'var(--warn)'};
}

/* ---------- Energy ---------- */
const ENERGY = {
  "9-13":{male:{low:1600,mid:1800,high:2200}, female:{low:1400,mid:1600,high:1800}},
  "14-18":{male:{low:2000,mid:2400,high:2800}, female:{low:1800,mid:2000,high:2200}}
};
function estimateEnergy(age,gender,activity){
  const bracket = age<=13 ? "9-13" : "14-18";
  return ENERGY[bracket][gender][activity];
}
const BASE_SERVINGS = {grain:6,veg:3,fruit:2,dairy:3,protein:5};
function servingsFor(kcal){
  const ratio = kcal/2000, round = n => Math.max(1, Math.round(n*2)/2);
  const out = {}; for(const k in BASE_SERVINGS) out[k]=round(BASE_SERVINGS[k]*ratio);
  return out;
}
function macrosFor(kcal){
  return { carbs:Math.round(kcal*0.55/4), protein:Math.round(kcal*0.15/4), fat:Math.round(kcal*0.3/9), fiber:Math.round(kcal/1000*14), water:2.1 };
}
function microsFor(age,gender){
  const teen = age>=14;
  return {
    calcium:1300, vitaminD:15,
    iron: teen ? (gender==='female'?15:11) : 8,
    zinc: teen ? (gender==='female'?9:11) : 8,
    vitaminA: teen ? (gender==='female'?700:900) : 600,
    vitaminC: teen ? (gender==='female'?65:75) : 45
  };
}

/* ---------- Foods ---------- */
const FOODS = [
  {name:'خبز',group:'grain',icon:'🥖'}, {name:'أرز',group:'grain',icon:'🍚'},
  {name:'خيار',group:'veg',icon:'🥒'}, {name:'طماطم',group:'veg',icon:'🍅'},
  {name:'تفاح',group:'fruit',icon:'🍎'}, {name:'موز',group:'fruit',icon:'🍌'},
  {name:'حليب',group:'dairy',icon:'🥛'}, {name:'لبنة',group:'dairy',icon:'🧀'},
  {name:'دجاج',group:'protein',icon:'🍗'}, {name:'بيض',group:'protein',icon:'🥚'},
  {name:'عدس',group:'protein',icon:'🍲'}, {name:'زعتر',group:'grain',icon:'🌿'}
];

/* ---------- Quiz ---------- */
const QUIZ = [
  {q:'أي مجموعة غذائية يعطيها الجسم الأولوية كمصدر رئيسي للطاقة؟', options:['الحبوب','الدهون','الفيتامينات'], a:0},
  {q:'أي عنصر مهم جدًا لبناء العظام في مرحلة المراهقة؟', options:['الكالسيوم','فيتامين C','الصوديوم'], a:0},
  {q:'الفتيات في عمر 14-18 يحتجن حديدًا أكثر من الفتيان غالبًا بسبب:', options:['النشاط البدني الأعلى','الدورة الشهرية','الطول الأكبر'], a:1},
  {q:'مؤشر كتلة الجسم للمراهقين يُقارن بـ:', options:['تصنيف البالغين مباشرة','مخطط عمر وجنس مماثل','لا يُقاس أصلًا'], a:1},
  {q:'الألياف الغذائية مفيدة بشكل أساسي لـ:', options:['صحة الجهاز الهضمي','زيادة الطاقة الفورية','بناء العضلات'], a:0}
];

/* ---------- State ---------- */
let profile = {ageYears:13, ageMonths:0, gender:'male', height:155, weight:45, activity:'mid'};
let currentMeal = 'breakfast';
let log = { breakfast:{}, lunch:{}, dinner:{}, snack:{} };
let quizIdx=0, quizScore=0, quizAnswered=null, badges=0;

/* ---------- Tabs ---------- */
document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.card').forEach(c=>c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-'+btn.dataset.tab).classList.add('active');
  });
});

/* ---------- Profile inputs ---------- */
function bindChoiceRow(rowId, onSelect){
  document.getElementById(rowId).querySelectorAll('.choice-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById(rowId).querySelectorAll('.choice-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(btn.dataset.val);
    });
  });
}
bindChoiceRow('genderRow', v=>{ profile.gender=v; renderAll(); });
bindChoiceRow('activityRow', v=>{ profile.activity=v; renderAll(); });
['ageYears','ageMonths','height','weight'].forEach(id=>{
  document.getElementById(id).addEventListener('input', e=>{
    profile[id] = Number(e.target.value)||0;
    renderAll();
  });
});

/* ---------- BMI render ---------- */
function renderBmi(){
  const ageDec = profile.ageYears + profile.ageMonths/12;
  const heightM = profile.height/100;
  const bmi = profile.weight / (heightM*heightM);
  const cutoffs = bmiCutoffs(profile.gender, ageDec);
  const cls = classifyBmi(bmi, cutoffs);
  document.getElementById('bmiValue').textContent = isFinite(bmi) ? bmi.toFixed(1) : '--';
  document.getElementById('bmiLabel').textContent = cls.label;
  document.getElementById('bmiLabel').style.color = cls.color;
  document.getElementById('bmiSub').textContent = `بالنسبة لعمر ${profile.ageYears} سنة و${profile.gender==='male'?'الذكور':'الإناث'}`;
  const ring = document.getElementById('bmiRing');
  const circumference = 2*Math.PI*45.5;
  ring.style.strokeDasharray = circumference;
  ring.style.strokeDashoffset = 0;
  ring.style.stroke = cls.color;
  const pos = Math.min(96, Math.max(2, ((bmi - cutoffs[0]) / (cutoffs[2]*1.3 - cutoffs[0]))*100));
  document.getElementById('rangeMarker').style.right = pos+'%';
  return {bmi, cutoffs, ageDec};
}

/* ---------- Needs render ---------- */
function renderNeeds(){
  const kcal = estimateEnergy(profile.ageYears, profile.gender, profile.activity);
  const servings = servingsFor(kcal);
  const macros = macrosFor(kcal);
  const micros = microsFor(profile.ageYears, profile.gender);
  document.getElementById('kcalValue').textContent = kcal;

  const sg = document.getElementById('servingsGrid');
  sg.innerHTML = '';
  for(const k in GROUP_META){
    sg.innerHTML += `<div class="group-row"><span class="dot" style="background:${COLORS[k]}"></span><span>${GROUP_META[k].label}</span><b>${servings[k]}</b></div>`;
  }
  document.getElementById('macrosGrid').innerHTML = `
    <div>كربوهيدرات: <b>${macros.carbs} غ</b></div>
    <div>بروتين: <b>${macros.protein} غ</b></div>
    <div>دهون: <b>${macros.fat} غ</b></div>
    <div>ألياف: <b>${macros.fiber} غ</b></div>
    <div>ماء: <b>${macros.water} لتر</b></div>`;
  document.getElementById('microsGrid').innerHTML = `
    <div>كالسيوم: <b>${micros.calcium} mg</b></div>
    <div>حديد: <b>${micros.iron} mg</b></div>
    <div>فيتامين D: <b>${micros.vitaminD} µg</b></div>
    <div>زنك: <b>${micros.zinc} mg</b></div>
    <div>فيتامين A: <b>${micros.vitaminA} µg</b></div>
    <div>فيتامين C: <b>${micros.vitaminC} mg</b></div>`;
  return {kcal, servings};
}

/* ---------- Plate wheel ---------- */
function getTotalByGroup(){
  const totals = {};
  for(const group in GROUP_META){ totals[group]=0; }
  Object.values(log).forEach(mealLog => {
    for(const group in GROUP_META){ totals[group] += mealLog[group] || 0; }
  });
  return totals;
}

function renderPlateWheel(servings){
  const groups = Object.keys(GROUP_META);
  const totals = getTotalByGroup();
  const total = groups.reduce((s,g)=>s+servings[g],0);
  const size=220, r=92, cx=110, cy=110;
  let cursor=0, svg='';
  groups.forEach(g=>{
    const share = servings[g]/total;
    const start = cursor*2*Math.PI - Math.PI/2;
    cursor += share;
    const end = cursor*2*Math.PI - Math.PI/2;
    const x1=cx+r*Math.cos(start), y1=cy+r*Math.sin(start);
    const x2=cx+r*Math.cos(end), y2=cy+r*Math.sin(end);
    const large = end-start>Math.PI ? 1:0;
    const filled = Math.min(1, (totals[g]||0)/servings[g]);
    const opacity = 0.16 + filled*0.84;
    svg += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${COLORS[g]}" opacity="${opacity}" stroke="var(--card)" stroke-width="2"/>`;
  });
  svg += `<circle cx="${cx}" cy="${cy}" r="40" fill="var(--card)" stroke="var(--line)"/>
    <text x="${cx}" y="${cy-2}" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="13" fill="var(--ink)">طبقي</text>
    <text x="${cx}" y="${cy+16}" text-anchor="middle" font-family="Tajawal" font-size="10" fill="var(--inkSoft)">اليوم</text>`;
  document.getElementById('plateWheel').innerHTML = svg;
}

/* ---------- Log render ---------- */
function renderFoodGrid(){
  const grid = document.getElementById('foodGrid');
  grid.innerHTML = '';
  FOODS.forEach(f=>{
    const btn = document.createElement('button');
    btn.className = 'food-btn';
    btn.innerHTML = `<span class="emoji">${f.icon}</span><span class="fname">${f.name}</span>`;
    btn.addEventListener('click', ()=>{
      log[currentMeal] = log[currentMeal] || {};
      log[currentMeal][f.group] = (log[currentMeal][f.group] || 0) + 1;
      renderAll();
    });
    grid.appendChild(btn);
  });
}

document.querySelectorAll('.meal-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.meal-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMeal = btn.dataset.val;
  });
});

document.getElementById('resetLogBtn').addEventListener('click', ()=>{ log = { breakfast:{}, lunch:{}, dinner:{}, snack:{} }; renderAll(); });

function renderProgress(servings){
  const list = document.getElementById('progressList');
  const totals = getTotalByGroup();
  list.innerHTML = '';
  for(const k in GROUP_META){
    const val = totals[k]||0, max = servings[k];
    const pct = Math.min(100, (val/max)*100);
    list.innerHTML += `
      <div class="prog-row">
        <div class="prog-head"><span>${GROUP_META[k].label}</span><b>${Math.min(val,max)}/${max}</b></div>
        <div class="prog-track"><div class="prog-fill" style="width:${pct}%; background:${COLORS[k]}"></div></div>
      </div>`;
  }
}

/* ---------- Quiz ---------- */
function renderQuiz(){
  const doneView = document.getElementById('quizResult');
  const activeView = document.getElementById('quizArea');
  if(quizIdx >= QUIZ.length){
    activeView.style.display = 'none';
    doneView.style.display = 'block';
    document.getElementById('quizScoreText').textContent = `${quizScore} / ${QUIZ.length}`;
    document.getElementById('quizMsg').textContent = quizScore>=4 ? 'أحسنت! لقد حصلت على شارة خبير التغذية 🎉' : 'استمر بالتعلم لتحسين نتيجتك';
    if(quizScore>=4){ badges=1; document.getElementById('badgeCount').style.display='flex'; document.getElementById('badgeNum').textContent=badges; }
    return;
  }
  activeView.style.display='block'; doneView.style.display='none';
  const item = QUIZ[quizIdx];
  document.getElementById('quizCounter').textContent = `سؤال ${quizIdx+1} من ${QUIZ.length}`;
  document.getElementById('quizQ').textContent = item.q;
  const optsWrap = document.getElementById('quizOpts');
  optsWrap.innerHTML = '';
  item.options.forEach((opt,i)=>{
    const b = document.createElement('button');
    b.className = 'quiz-opt';
    b.textContent = opt;
    b.addEventListener('click', ()=>{
      if(quizAnswered!==null) return;
      quizAnswered = i;
      if(i===item.a) quizScore++;
      renderQuizAnswerState();
    });
    optsWrap.appendChild(b);
  });
  document.getElementById('quizNextBtn').style.display='none';
}
function renderQuizAnswerState(){
  const item = QUIZ[quizIdx];
  document.querySelectorAll('#quizOpts .quiz-opt').forEach((btn,i)=>{
    if(i===item.a) btn.classList.add('correct');
    else if(i===quizAnswered) btn.classList.add('wrong');
  });
  const nextBtn = document.getElementById('quizNextBtn');
  nextBtn.style.display='block';
  nextBtn.textContent = quizIdx+1>=QUIZ.length ? 'عرض النتيجة' : 'التالي';
}
document.getElementById('quizNextBtn').addEventListener('click', ()=>{
  quizIdx++; quizAnswered=null; renderQuiz();
});
document.getElementById('restartQuizBtn').addEventListener('click', ()=>{
  quizIdx=0; quizScore=0; quizAnswered=null;
  document.getElementById('quizResult').style.display='none';
  renderQuiz();
});

/* ---------- Master render ---------- */
function renderAll(){
  renderBmi();
  const {servings} = renderNeeds();
  renderPlateWheel(servings);
  renderProgress(servings);
}

renderFoodGrid();
renderQuiz();
renderAll();