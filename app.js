const surahs = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
const $=id=>document.getElementById(id);
const dbName='qassi-quran-cache';
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(dbName,1);r.onupgradeneeded=()=>r.result.createObjectStore('surahs',{keyPath:'number'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function dbGet(n){try{const db=await openDB();return await new Promise((res,rej)=>{const r=db.transaction('surahs').objectStore('surahs').get(n);r.onsuccess=()=>res(r.result?.data||null);r.onerror=()=>rej(r.error)})}catch(e){return null}}
async function dbPut(n,data){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction('surahs','readwrite').objectStore('surahs').put({number:n,data});r.onsuccess=()=>res();r.onerror=()=>rej(r.error)})}
async function dbCount(){try{const db=await openDB();return new Promise(res=>{const r=db.transaction('surahs').objectStore('surahs').count();r.onsuccess=()=>res(r.result);r.onerror=()=>res(0)})}catch(e){return 0}}
async function updateOfflineCount(){$('offlineCount').textContent=`${await dbCount()} سورة محفوظة`}
surahs.forEach((s,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=`${i+1}. ${s}`;$('surahSelect').append(o)});
async function fetchSurah(n){const cached=await dbGet(n);if(cached)return cached;const res=await fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);if(!res.ok)throw new Error('تعذر جلب السورة. تحقق من الاتصال بالإنترنت.');const j=await res.json();if(j.code!==200||!j.data?.ayahs)throw new Error('لم يصل نص السورة من المصدر.');return j.data}
function renderSurah(data){$('quranText').innerHTML='';const h=document.createElement('h4');h.textContent=data.name;$('quranText').append(h);data.ayahs.forEach(a=>{const span=document.createElement('span');span.textContent=a.text+' ';const n=document.createElement('span');n.className='ayahnum';n.textContent=` ﴿${a.numberInSurah}﴾ `;$('quranText').append(span,n)})}
$('loadSurah').onclick=async()=>{const n=+$('surahSelect').value;$('quranStatus').textContent='جارٍ فتح السورة...';try{const d=await fetchSurah(n);renderSurah(d);$('quranStatus').textContent=(await dbGet(n))?'تم فتح نسخة محفوظة على الجهاز.':'تم فتح السورة من الإنترنت؛ نزّلها لحفظها دون اتصال.'}catch(e){$('quranStatus').textContent=e.message}};
$('downloadSurah').onclick=async()=>{const n=+$('surahSelect').value;$('quranStatus').textContent='جارٍ تنزيل السورة وحفظها...';try{const d=await fetchSurah(n);await dbPut(n,d);renderSurah(d);$('quranStatus').textContent='تم حفظ السورة على هذا الجهاز ويمكن فتحها دون إنترنت.';await updateOfflineCount()}catch(e){$('quranStatus').textContent=e.message}};
$('downloadAll').onclick=async()=>{const btn=$('downloadAll');btn.disabled=true;let done=0;for(let n=1;n<=114;n++){try{const cached=await dbGet(n);if(!cached){const d=await fetchSurah(n);await dbPut(n,d)}done++}catch(e){$('quranStatus').textContent=`توقف التنزيل عند سورة ${n} (${surahs[n-1]}). تحقق من الإنترنت ثم أعد المحاولة.`;break}$('progressBar').style.width=(done/114*100)+'%';$('quranStatus').textContent=`تم حفظ ${done} من 114 سورة.`}btn.disabled=false;await updateOfflineCount();if(done===114)$('quranStatus').textContent='اكتمل تنزيل المصحف على هذا الجهاز. يمكنك الآن القراءة دون إنترنت.'};
updateOfflineCount();

const stories=[
['آدم عليه السلام','خلق الله آدم وعلّمه، وأسكنه الجنة، ثم تاب عليه بعد أن تلقّى كلمات من ربه. وفي قصته تذكير بالتوبة والرجوع إلى الله.','البقرة 30–39'],
['نوح عليه السلام','دعا نوح قومه إلى عبادة الله زمناً طويلاً، فصبر على أذاهم، ونجّاه الله ومن آمن معه في السفينة.','هود 25–49'],
['إبراهيم عليه السلام','جادل قومه بالحكمة في عبادة الله وحده، وابتُلي فصبر، وجعل الله في ذريته النبوة والكتاب.','الأنبياء 51–70'],
['يوسف عليه السلام','مرّ يوسف بابتلاءات متتابعة، فصبر وعفّ، ثم مكّنه الله في الأرض واجتمع بأهله.','سورة يوسف'],
['موسى عليه السلام','أرسله الله إلى فرعون، وأيّده بالآيات، ونجّى بني إسرائيل، وفي قصته دروس في الثقة بالله والثبات.','طه 9–98؛ القصص'],
['داود عليه السلام','آتاه الله الملك والحكمة، وعلّمه مما يشاء، وأمره بالعدل بين الناس.','ص 17–26'],
['سليمان عليه السلام','آتاه الله ملكاً عظيماً وعلّمه منطق الطير، فكان يشكر نعمة الله ويقرّ بفضله.','النمل 15–44'],
['أيوب عليه السلام','ابتلاه الله فصبر ودعاه، فكشف الله ما به من ضرّ وآتاه أهله ومثلهم معهم رحمةً منه.','الأنبياء 83–84'],
['يونس عليه السلام','نادَى يونس ربّه في الظلمات، فاستجاب الله له ونجّاه من الغم، وكذلك ينجي المؤمنين.','الأنبياء 87–88'],
['زكريا ويحيى عليهما السلام','دعا زكريا ربه دعاءً خفياً، فوهب له يحيى، وكان يحيى باراً تقياً.','مريم 2–15'],
['عيسى عليه السلام','بشّر الله مريم بعيسى آيةً للناس، وأيّده بالبينات، ودعا إلى عبادة الله ربه ورب الناس.','آل عمران 45–55؛ المائدة'],
['محمد ﷺ','بعثه الله رحمةً للعالمين، وجعل في سيرته أسوة حسنة في الصبر والرحمة والصدق وحسن الخلق.','الأحزاب 21؛ الأنبياء 107']
];
stories.forEach(([t,b,r])=>{const d=document.createElement('article');d.className='card';d.innerHTML=`<h4>${t}</h4><p>${b}</p><span class="pill">مواضع القصة: ${r}</span>`;$('storyCards').append(d)});

const adhkar={
morning:[['أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',1],['اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور.',1],['رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً.',3],['سبحان الله وبحمده.',100],['أستغفر الله وأتوب إليه.',100]],
evening:[['أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',1],['اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير.',1],['رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً.',3],['أعوذ بكلمات الله التامات من شر ما خلق.',3],['أستغفر الله وأتوب إليه.',100]],
general:[['سبحان الله.',33],['الحمد لله.',33],['الله أكبر.',34],['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',1],['اللهم صل وسلم على نبينا محمد.',10]]
};
let currentKind='morning';function renderAdhkar(kind){currentKind=kind;$('adhkarList').innerHTML='';adhkar[kind].forEach(([txt,target],i)=>{const key=`adhkar-${kind}-${i}`,count=+(localStorage.getItem(key)||0);const d=document.createElement('div');d.className='dua';d.innerHTML=`<p>${txt}</p><span class="muted">العدد المستهدف: ${target} · قرأت: <b id="${key}">${count}</b></span> <button class="btn light">تم</button>`;d.querySelector('button').onclick=()=>{const v=+(localStorage.getItem(key)||0)+1;localStorage.setItem(key,v);$(key).textContent=v};$('adhkarList').append(d)})}
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>renderAdhkar(b.dataset.kind));$('resetAdhkar').onclick=()=>{Object.keys(localStorage).filter(k=>k.startsWith('adhkar-')).forEach(k=>localStorage.removeItem(k));renderAdhkar(currentKind)};renderAdhkar('morning');

let count=+(localStorage.getItem('qassi-tasbeeh')||0);function showCount(){$('count').textContent=count}showCount();$('tap').onclick=()=>{count++;localStorage.setItem('qassi-tasbeeh',count);showCount()};$('resetCount').onclick=()=>{count=0;localStorage.setItem('qassi-tasbeeh',count);showCount()};

const duas=[
'اللهم اغفر لقصي عبدالله وارحمه، وعافه واعفُ عنه، وأكرم نزله، ووسّع مدخله، واغسله بالماء والثلج والبرد.',
'اللهم آنس وحشته، ونوّر قبره، واجعل قبره روضةً من رياض الجنة، وثبّته عند السؤال.',
'اللهم اجعل ما قُدّم من خيرٍ في ميزان حسناته، وارفع درجته في المهديين، واخلفه في عقبه في الغابرين.',
'اللهم أبدله داراً خيراً من داره، وأهلاً خيراً من أهله، وأدخله الجنة، وأعذه من عذاب القبر وعذاب النار.',
'اللهم اجزه عن الإحسان إحساناً، وعن الإساءة عفواً وغفراناً، واجعل الفردوس الأعلى مستقره.',
'اللهم اجعل القرآن العظيم شفيعاً له، ونوراً له في قبره، وسبباً لرفعة درجته.',
'اللهم اجمعنا به في جنات النعيم، واجعل لقاءنا لقاء رحمةٍ ورضوان، يا أرحم الراحمين.',
'اللهم ارحم موتانا وموتى المسلمين، واغفر لهم، واجمعنا بهم في مستقر رحمتك.'
];
duas.forEach(t=>{const d=document.createElement('div');d.className='dua';const p=document.createElement('p');p.textContent=t;const b=document.createElement('button');b.className='btn light';b.textContent='نسخ الدعاء';b.onclick=async()=>{try{await navigator.clipboard.writeText(t);b.textContent='تم النسخ'}catch(e){b.textContent='تعذر النسخ'}};d.append(p,b);$('duaList').append(d)});
const names=[['الرحمن','واسع الرحمة'],['الرحيم','كثير الرحمة بعباده'],['الغفور','كثير المغفرة'],['العفو','يمحو الذنب ويتجاوز عنه'],['الكريم','كثير الخير والعطاء'],['اللطيف','البر بعباده'],['السلام','السالم من كل نقص'],['الودود','المحب لعباده المؤمنين'],['الحكيم','المتقن لأمره'],['الرزاق','المتكفل بأرزاق خلقه'],['النور','هادي السماوات والأرض'],['الهادي','يهدي من يشاء إلى صراط مستقيم']];
names.forEach(([n,m])=>{const d=document.createElement('div');d.className='card';d.innerHTML=`<h4>${n}</h4><p>${m}</p>`;$('namesGrid').append(d)});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
