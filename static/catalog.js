import { getCatalog } from './firebase-core.js';
const FACULTY_ICONS={business:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',engineering:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>',physiotherapy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/></svg>',computer:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></svg>'};function facultyIcon(id){return FACULTY_ICONS[id]||'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3-3 3 3 0 0 0-3 3z"/></svg>'}
const esc = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const arr = value => Array.isArray(value) ? value : [];
const imageUrl = value => {
  if (typeof value !== 'string' || !value.trim()) return '';
  try { const url = new URL(value, location.origin); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
  catch (_) { return ''; }
};
const image = (value, className) => {
  const url = imageUrl(value);
  return url ? `<img class="${className}" src="${esc(url)}" alt="" loading="lazy" decoding="async">` : '';
};
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement && event.target.classList.contains('catalog-image')) event.target.hidden = true;
}, true);
const facultyNames = (course, data) => arr(course.facultyIds).map(id => data.faculties.find(f => f.id === id)?.name).filter(Boolean);
const teacherNames = (course, data) => arr(course.instructorIds).map(id => data.instructors.find(i => i.id === id)?.displayName).filter(Boolean);
const teacherAvatar = (course, data) => { const t = arr(course.instructorIds).map(id => data.instructors.find(i => i.id === id)).find(x => x && x.photoUrl); return t ? `<img class="card-teacher-photo" src="${esc(t.photoUrl)}" alt="${esc(t.displayName || '')}" loading="lazy">` : ''; };
const teacherChips = (course, data, cls='') => { const list = arr(course.instructorIds).map(id => data.instructors.find(i => i.id === id)).filter(Boolean); return list.length ? `<div class="teachers ${cls}">` + list.map(t => `<span class="teacher">${t.photoUrl ? `<img src="${esc(t.photoUrl)}" alt="" loading="lazy">` : ''}<span>${esc(t.displayName || '')}</span></span>`).join('') + '</div>' : ''; };
const shared = course => arr(course.facultyIds).length > 1;
const PROFESSIONAL_IDS = new Set(['computer-skills', 'data-analysis', 'principles-of-accounting']);
const audiencesOf = course => { const stored = arr(course.audiences).filter(x => x === 'students' || x === 'professionals'); if (stored.length) return stored; const list = ['students']; if (PROFESSIONAL_IDS.has(course.id)) list.push('professionals'); return list; };
const audienceTags = course => audiencesOf(course).map(a => a === 'professionals' ? '<span class="aud-tag pro">للمحترفين</span>' : '<span class="aud-tag">للطلاب</span>').join('');
const courseLink = c => '/course/?id=' + encodeURIComponent(c.id);
const facultyLink = f => '/faculty/?id=' + encodeURIComponent(f.id);
export function renderCourses(element, courses, data) {
  element.innerHTML = courses.map(c => {
    const link = esc(courseLink(c));
    return `<article class="course-card"><a class="course-art ${shared(c)?'art-orange':'art-teal'}" href="${link}">${image(c.imageUrl,'catalog-image course-image')}<span class="course-badge">${shared(c)?'مشترك':'تخصصي'}</span><span class="art-mark">✳</span>${teacherAvatar(c,data)}</a><div class="card-body"><div class="meta"><span>${shared(c)?'مشترك':'تخصصي'}</span><span>${esc(c.level || '')}</span>${audienceTags(c)}</div><h3><a href="${link}">${esc(c.title || 'كورس')}</a></h3><p>${esc(c.description || '')}</p>${teacherChips(c,data)}<div class="course-foot"><a href="${link}" aria-label="تفاصيل الكورس">←</a></div></div></article>`;
  }).join('');
}
export async function populateFaculties(select) {
  const {faculties} = await getCatalog(); const previous = select.value;
  select.innerHTML = '<option value="">اختر كليتك</option>';
  faculties.forEach(f => { const option = document.createElement('option'); option.value=f.id; option.textContent=f.name || f.id; select.append(option); });
  select.disabled = faculties.length === 0; if (previous) select.value=previous;
  return faculties;
}
function renderFaculties(element,data) {
  if (!data.faculties.length) { element.textContent='لا توجد كليات متاحة حاليًا.'; return; }
  element.innerHTML=data.faculties.map(f=>`<a class="faculty-card" href="${esc(facultyLink(f))}"><div class="faculty-icon teal">${facultyIcon(f.id)}</div><div><h3>${esc(f.name || 'كلية')}</h3><p>${data.courses.filter(c=>arr(c.facultyIds).includes(f.id)).length} كورسات متاحة</p></div><span class="faculty-arrow">↖</span></a>`).join('');
}
function options(select, values) { [...new Set(values.filter(Boolean))].sort().forEach(value => { const o=document.createElement('option');o.value=value;o.textContent=value;select.append(o); }); }
function setupCatalog(data) {
  const grid=document.querySelector('#course-grid'); if(!grid)return;
  const faculty=document.querySelector('#faculty-filter'); data.faculties.forEach(f=>{const o=document.createElement('option');o.value=f.id;o.textContent=f.name||f.id;faculty.append(o);});
  options(document.querySelector('#level-filter'),data.courses.map(c=>c.level));options(document.querySelector('#language-filter'),data.courses.map(c=>c.language));options(document.querySelector('#teacher-filter'),data.instructors.map(i=>i.displayName));
  const ids=['faculty','shared','level','language','teacher']; const filters=Object.fromEntries(ids.map(id=>[id,document.querySelector(`#${id}-filter`)]));const search=document.querySelector('#search');
  const tabs=[...document.querySelectorAll('.aud-tab')]; let audience=new URLSearchParams(location.search).get('audience')||''; if(!['students','professionals'].includes(audience))audience='';
  const markTabs=()=>tabs.forEach(t=>t.classList.toggle('active',(t.dataset.audience||'')===audience));
  tabs.forEach(t=>t.addEventListener('click',()=>{audience=t.dataset.audience||'';markTabs();run();})); markTabs();
  const run=()=>{const q=search.value.trim().toLocaleLowerCase('ar');const onlyShared=document.querySelector('.catalog').dataset.sharedOnly==='true';const found=data.courses.filter(c=>{
    const fn=facultyNames(c,data).join(' '),tn=teacherNames(c,data).join(' '),words=`${c.title||''} ${c.description||''} ${fn} ${tn}`.toLocaleLowerCase('ar');
    return (!onlyShared||shared(c)) && (!audience||audiencesOf(c).includes(audience)) && (!q||words.includes(q)) && (!filters.faculty.value||arr(c.facultyIds).includes(filters.faculty.value)) && (!filters.shared.value||String(shared(c))===filters.shared.value) && (!filters.level.value||c.level===filters.level.value) && (!filters.language.value||c.language===filters.language.value) && (!filters.teacher.value||teacherNames(c,data).includes(filters.teacher.value));});
    renderCourses(grid,found,data);document.querySelector('#result-count').textContent=found.length;document.querySelector('#catalog-message').textContent=found.length?'':'لا توجد كورسات مطابقة حاليًا.';document.querySelector('#catalog-message').classList.remove('loading');
  }; search.addEventListener('input',run);Object.values(filters).forEach(f=>f.addEventListener('change',run));document.querySelector('#reset-filters').addEventListener('click',()=>{search.value='';Object.values(filters).forEach(f=>f.value='');audience='';markTabs();run();});run();
}
function renderDetails(data) {
 const id=new URLSearchParams(location.search).get('id');const faculty=document.getElementById('faculty-detail');const course=document.getElementById('course-detail');
 if(faculty){const f=data.faculties.find(x=>x.id===id);if(!f){faculty.textContent='الكلية غير موجودة أو غير متاحة.';return;}const courses=data.courses.filter(c=>arr(c.facultyIds).includes(f.id));const groups=new Map();courses.forEach(c=>{const key=`الفرقة ${c.year || 'غير محددة'} / الفصل ${c.term || 'غير محدد'}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c);});faculty.innerHTML=`<div class="detail-intro"><div><span class="eyebrow">عن الكلية</span><h2>${esc(f.name)}</h2></div><div><p>${esc(f.description || 'لا توجد نبذة مضافة بعد.')}</p><strong>البرامج</strong><p>${esc(arr(f.programs).join(' · ') || 'لم تُضف برامج بعد.')}</p></div></div><div class="section-divider"></div><h2>كورسات الكلية</h2><div id="faculty-groups"></div>`;const target=document.getElementById('faculty-groups');if(!groups.size)target.textContent='لا توجد كورسات متاحة لهذه الكلية حاليًا.';groups.forEach((items,label)=>{const title=document.createElement('h3');title.className='group-heading';title.textContent=label;const list=document.createElement('div');list.className='course-grid';renderCourses(list,items,data);target.append(title,list);});}
 if(course){const c=data.courses.find(x=>x.id===id);if(!c){course.textContent='الكورس غير موجود أو غير متاح.';return;}const names=teacherNames(c,data),faculties=arr(c.facultyIds).map(fid=>data.faculties.find(f=>f.id===fid)).filter(Boolean);course.innerHTML=`<div class="course-detail"><div><div class="detail-block"><span class="eyebrow">${shared(c)?'كورس مشترك':'كورس تخصصي'}</span><h2>${esc(c.title)}</h2><p>${esc(c.description||'لا يوجد وصف مضاف بعد.')}</p></div><div class="detail-block"><h2>الكليات المرتبطة</h2><div class="chips">${faculties.map(f=>`<a href="${esc(facultyLink(f))}">${esc(f.name)}</a>`).join('')||'لم تُضف كليات بعد.'}</div></div><div class="detail-block"><h2>المحاضرون</h2>${teacherChips(c,data,'teachers-lg')||'<p>لم يُحدد محاضر بعد.</p>'}</div></div><aside class="enroll-card"><div class="enroll-art"><span>✳</span>${image(c.imageUrl,'catalog-image course-image')}</div><div><h3>تفاصيل الكورس</h3><ul><li>المستوى: ${esc(c.level||'غير محدد')}</li><li>الجمهور: ${audiencesOf(c).map(a=>a==='students'?'للطلاب':'للمحترفين').join(' · ')}</li><li>اللغة: ${esc(c.language||'غير محددة')}</li><li>الفرقة ${esc(c.year||'غير محددة')} · الفصل ${esc(c.term||'غير محدد')}</li></ul><p>محتوى الكورس والاشتراك غير متاحين بعد.</p></div></aside></div>`;if(c.id==='computer-skills') mountVisualLesson(course);}
}
function renderInstructors(data) {const el=document.getElementById('instructor-list');if(!el)return;if(!data.instructors.length){el.textContent='لا يوجد محاضرون متاحون حاليًا.';return;}el.innerHTML=data.instructors.map(i=>{const faculties=arr(i.facultyIds).map(id=>data.faculties.find(f=>f.id===id)?.name).filter(Boolean);const courses=data.courses.filter(c=>arr(c.instructorIds).includes(i.id));return `<article class="faculty-card"><div class="instructor-photo"><span aria-hidden="true">✳</span>${image(i.photoUrl,'catalog-image instructor-image')}</div><h3>${esc(i.displayName||'محاضر')}</h3><p>${esc(i.bio||'')}</p><p>${esc(faculties.join('، ')||'الكليات غير محددة')}</p><p>${courses.length} كورسات</p></article>`;}).join('');}
const targets=['home-faculties','home-courses','faculty-list','course-grid','faculty-detail','course-detail','instructor-list'];
if(targets.some(id=>document.getElementById(id))) getCatalog().then(data=>{const hf=document.getElementById('home-faculties'),hc=document.getElementById('home-courses'),fl=document.getElementById('faculty-list');if(hf)renderFaculties(hf,data);if(fl)renderFaculties(fl,data);if(hc){renderCourses(hc,data.courses.slice(0,3),data);if(!data.courses.length)hc.textContent='لا توجد كورسات متاحة حاليًا.';}setupCatalog(data);renderDetails(data);renderInstructors(data);}).catch(()=>{targets.forEach(id=>{const el=document.getElementById(id);if(el)el.textContent='تعذّر تحميل البيانات من Firebase. حاول مرة أخرى لاحقًا.';});const message=document.getElementById('catalog-message');if(message){message.textContent='تعذّر تحميل البيانات من Firebase. حاول مرة أخرى لاحقًا.';message.classList.remove('loading');}});

/* Original visual micro-lesson; public sample, not third-party footage. */
function mountVisualLesson(course){
 const el=document.createElement('section');el.className='avl';el.setAttribute('aria-label','درس مرئي تجريبي');
 el.innerHTML=`<style>
 .avl{margin:2rem 0;padding:clamp(1rem,3vw,2rem);border:1px solid #dce7ef;border-radius:24px;background:#f7fafc;color:#17334e}
 .avl-grid{display:grid;grid-template-columns:minmax(0,330px) minmax(0,1fr);gap:2rem;align-items:center}
 .avl-stage{position:relative;isolation:isolate;overflow:hidden;aspect-ratio:9/16;max-width:330px;width:100%;margin:auto;border-radius:20px;background:radial-gradient(ellipse at 50% 45%,#17465f,#061b2b 75%);color:white;display:flex;flex-direction:column;padding:16px;box-sizing:border-box;text-align:center}
 .avl-stage:before{content:'';position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#70cce312 1px,transparent 1px),linear-gradient(90deg,#70cce312 1px,transparent 1px);background-size:24px 24px}
 .avl-top{display:flex;justify-content:space-between;align-items:center;font-weight:700;direction:ltr}
 .avl-top strong{font-size:1.4rem}.avl-top b{color:#ffb978}
 .avl-art{flex:1;min-height:0;display:grid;place-items:center}
 .avl-art svg{width:100%;max-height:100%;overflow:visible}
 .avl-stage[data-play=true] .avl-object{transform-origin:center;transform-box:fill-box;animation:avl-float 3s ease-in-out infinite}
 .avl-stage[data-play=true] .avl-flow{animation:avl-dash 1.5s linear infinite}
 @keyframes avl-float{50%{transform:translateY(-8px)}}@keyframes avl-dash{to{stroke-dashoffset:-36}}
 .avl-label{color:#8ee9fb;font-size:1.2rem;font-weight:800}
 .avl-caption{min-height:5.5em;display:grid;place-items:center;padding:.6rem;background:#061522dd;border-radius:10px;color:#fff4a4;font-size:.92rem;font-weight:700;line-height:1.65;margin:.6rem 0}
 .avl-progress{height:5px;background:#ffffff30;border-radius:5px;overflow:hidden}.avl-progress i{display:block;height:100%;background:#ffb978;width:0}
 .avl-controls{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:1rem 0}
 .avl button{background:white;color:#17334e;border:1px solid #b9ccdb;border-radius:10px;padding:.65rem .85rem;cursor:pointer;font:inherit}
 .avl button[data-action=play]{background:#173b58;color:white}.avl button:disabled{opacity:.45;cursor:default}
 .avl-quiz{border-top:1px solid #dce7ef;margin-top:1.2rem;padding-top:1rem}.avl-quiz button{margin:.2rem}
 @media(max-width:680px){.avl-grid{grid-template-columns:1fr}}
 @media(prefers-reduced-motion:reduce){.avl-stage *{animation:none!important}}
 </style><span class="eyebrow">AMIGO VISUAL LESSONS · نموذج مجاني</span><h2>الكمبيوتر بيشتغل إزاي؟</h2><div class="avl-grid"><div class="avl-stage" data-play="false"><div class="avl-top"><strong>amigo<b>.</b></strong><span class="avl-count"></span></div><div class="avl-art" aria-hidden="true"></div><div class="avl-label" dir="ltr"></div><p class="avl-caption"></p><div class="avl-progress" role="progressbar" aria-label="تقدّم الدرس" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div><div><span class="eyebrow">Computer Skills · درس تمهيدي</span><h3 class="avl-title"></h3><p>شوف الفكرة وهي بتحصل قدامك برسوم متحركة ونص متزامن مع كل مشهد.</p><div class="avl-controls"><button type="button" data-action="play">ابدأ الشرح ▶</button><button type="button" data-action="prev">السابق</button><button type="button" data-action="next">التالي</button><button type="button" data-action="restart">إعادة</button><label><input type="checkbox" data-action="voice"> قراءة صوتية تجريبية</label></div><p class="avl-note" role="status">الصوت اختياري ويعتمد على توفر صوت عربي في جهازك.</p><div class="avl-quiz"><h3>اختبر فهمك</h3><p>إيه الجزء اللي بيحتفظ ببيانات البرامج أثناء تشغيلها مؤقتاً؟</p><button type="button" data-answer="cpu">CPU</button><button type="button" data-answer="ram">RAM</button><button type="button" data-answer="ssd">SSD</button><p class="avl-feedback" aria-live="polite"></p></div></div></div>`;
 course.append(el);
 const chip='<g class="avl-object"><path d="M55 112 150 64 245 112 150 160Z" fill="#428ca3"/><path d="M55 112v30l95 48v-30Z" fill="#1b425d"/><path d="M150 160 245 112v30l-95 48Z" fill="#25596c"/><path d="m79 111 71-36 71 36-71 36Z" fill="#8ee9fb" stroke="#c6faff" stroke-width="2"/><path d="m74 146-11 15m30-6-11 15m30-6-11 15m30-6-11 15m55-10 11 15m8-24 11 15m8-24 11 15m8-24 11 15" stroke="#ffc87b" stroke-width="5" stroke-linecap="round"/><text x="150" y="117" font-size="19" font-weight="bold" fill="#062a3d" text-anchor="middle">CPU</text></g>';
 const ram='<g class="avl-object"><path d="M38 100 220 74 265 110 83 139Z" fill="#2e9587" stroke="#71e3c8" stroke-width="2"/><path d="M83 139 265 110v14L83 153Z" fill="#1d5e63"/>'+[0,1,2,3].map(i=>'<g transform="translate('+(i*43)+' '+(-i*6)+')"><path d="m58 104 29-4 16 13-29 5Z" fill="#143043" stroke="#94d8ec"/><path d="m78 139 7 11" stroke="#ffc87b" stroke-width="4"/></g>').join('')+'<text x="150" y="190" font-size="23" fill="#8ee9fb" text-anchor="middle">RAM</text></g>';
 const ssd='<g class="avl-object"><path d="M47 111 170 66 253 121 130 168Z" fill="#537187" stroke="#91c1db" stroke-width="2"/><path d="M47 111v20l83 55v-18Z" fill="#213c51"/><path d="M130 168 253 121v20l-123 45Z" fill="#34536d"/><path d="m68 109 101-36 63 44-102 38Z" fill="#253e54"/><path d="m145 170 41-15" stroke="#ffc87b" stroke-width="6"/><text x="150" y="122" fill="#c4edfb" font-weight="bold" font-size="23" text-anchor="middle">SSD</text></g>';
 const overview='<path class="avl-flow" d="M150 110V142M150 142H72V190M150 142H228V190" fill="none" stroke="#6ae6ee" stroke-width="3" stroke-dasharray="9 9"/><g><rect x="86" y="42" width="128" height="68" rx="10" fill="#245f7c" stroke="#8ee9fb" stroke-width="2"/><text x="150" y="82" text-anchor="middle" fill="white" font-size="19">CPU</text><rect x="24" y="190" width="96" height="53" rx="8" fill="#287c79" stroke="#7ee3d7"/><text x="72" y="221" fill="white" text-anchor="middle">RAM</text><rect x="180" y="190" width="96" height="53" rx="8" fill="#36556e" stroke="#a2b8ca"/><text x="228" y="221" fill="white" text-anchor="middle">SSD</text></g>';
 const scenes=[
 ['المعالج: عقل الكمبيوتر','CPU · Processor','لما تفتح برنامج، المعالج بينفّذ التعليمات ويعمل العمليات الحسابية. تخيّله زي الشخص اللي بينفّذ الشغل.',chip,14000],
 ['الذاكرة: مساحة الشغل المؤقتة','RAM · Memory','الرام زي ترابيزة الشغل. البرنامج وبياناته بيبقوا عليها مؤقتاً وإنت بتستخدمهم، وبيختفوا منها لما الكهرباء تتقطع.',ram,14000],
 ['التخزين: مكان حفظ ملفاتك','SSD · Storage','وحدة التخزين زي الدولاب: بتحفظ ملفاتك حتى بعد ما تقفل الكمبيوتر.',ssd,11000],
 ['كل جزء له وظيفة','CPU + RAM + SSD','التخزين بيحفظ البرنامج، والرام بتحمل البيانات اللي شغال عليها، والمعالج بينفّذ التعليمات. التلاتة بيشتغلوا مع بعض.',overview,14000]];
 const $=s=>el.querySelector(s),stage=$('.avl-stage'),progress=$('.avl-progress'),play=$('[data-action=play]'),voice=$('[data-action=voice]'),speech=window.speechSynthesis;
 let index=0,elapsed=0,playing=false,last=0,frame=0,utterance=null;
 const total=scenes.reduce((n,s)=>n+s[4],0);
 function stopVoice(){if(utterance&&speech){speech.cancel();utterance=null;}}
 function speak(){if(!voice.checked||!speech)return;const voices=speech.getVoices(),v=voices.find(x=>x.lang.toLowerCase().startsWith('ar-eg'))||voices.find(x=>x.lang.toLowerCase().startsWith('ar'));if(!v){$('.avl-note').textContent='لا يوجد صوت عربي متاح؛ تابع النص المكتوب.';return;}stopVoice();utterance=new SpeechSynthesisUtterance(scenes[index][2]);utterance.voice=v;utterance.lang=v.lang;utterance.rate=.92;speech.speak(utterance);}
 function draw(){const p=Math.min(100,(scenes.slice(0,index).reduce((n,s)=>n+s[4],0)+elapsed)/total*100);progress.firstElementChild.style.width=p+'%';progress.setAttribute('aria-valuenow',String(Math.round(p)));}
 function show(){const s=scenes[index];$('.avl-art').innerHTML='<svg viewBox="0 0 300 280" xmlns="http://www.w3.org/2000/svg">'+s[3]+'</svg>';$('.avl-title').textContent=s[0];$('.avl-label').textContent=s[1];$('.avl-caption').textContent=s[2];$('.avl-count').textContent=(index+1)+' / '+scenes.length;$('[data-action=prev]').disabled=index===0;$('[data-action=next]').disabled=index===scenes.length-1;draw();}
 function pause(){playing=false;cancelAnimationFrame(frame);stopVoice();stage.dataset.play='false';play.textContent='كمّل الشرح ▶';}
 function tick(now){if(!playing||!el.isConnected){pause();return;}elapsed+=Math.min(250,now-last);last=now;if(elapsed>=scenes[index][4]){if(index===scenes.length-1){elapsed=scenes[index][4];draw();pause();play.textContent='شاهد من البداية ▶';return;}index++;elapsed=0;show();speak();}draw();frame=requestAnimationFrame(tick);}
 function start(){if(elapsed>=scenes[index][4]){index=0;elapsed=0;show();}playing=true;stage.dataset.play='true';play.textContent='إيقاف مؤقت';last=performance.now();speak();frame=requestAnimationFrame(tick);}
 function go(i){stopVoice();index=Math.max(0,Math.min(scenes.length-1,i));elapsed=0;show();if(playing){last=performance.now();speak();}}
 play.addEventListener('click',()=>playing?pause():start());$('[data-action=prev]').addEventListener('click',()=>go(index-1));$('[data-action=next]').addEventListener('click',()=>go(index+1));$('[data-action=restart]').addEventListener('click',()=>go(0));
 voice.disabled=!speech||!window.SpeechSynthesisUtterance;voice.addEventListener('change',()=>voice.checked?(playing&&speak()):stopVoice());
 el.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{$('.avl-feedback').textContent=b.dataset.answer==='ram'?'صح! الرام مساحة العمل المؤقتة.':'جرّب تاني: فكّر في ترابيزة الشغل.';}));window.addEventListener('pagehide',pause,{once:true});show();
}
