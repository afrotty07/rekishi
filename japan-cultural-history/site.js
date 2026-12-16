(() => {
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PERIODS=[...new Set(ENTRIES.map(e=>e.period))].sort((a,b)=>Math.min(...ENTRIES.filter(e=>e.period===a).map(x=>x.order))-Math.min(...ENTRIES.filter(e=>e.period===b).map(x=>x.order)));
const THEMES=[...new Set(ENTRIES.map(e=>e.theme))];
const STATE={period:'すべて',theme:'すべて',q:'',core:false,saved:false,blind:false,desc:false};
const LS={saved:'culture-exam-saved-v2',wrong:'culture-exam-missed-v2',stats:'culture-exam-stats-v2'};
function readSet(key){try{let j=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(j)?j:[])}catch{return new Set()}}
function saveSet(key,set){try{localStorage.setItem(key,JSON.stringify([...set]))}catch{}}
const starred=readSet(LS.saved),wrong=readSet(LS.wrong),revealed=new Set();
let tab='timeline';
function activate(name,scroll=false){
 if(!['timeline','drill','figures','compare'].includes(name))return;
 tab=name;$$('.tab').forEach(b=>{const active=b.dataset.tab===name;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});
 $$('.tabpanel').forEach(p=>{p.hidden=p.id!==`panel-${name}`});
 if(scroll){$('.tab-strip').scrollIntoView({behavior:'smooth',block:'start'})}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)activate(b.dataset.tab,true)});
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
function matches(e){
 if(STATE.period!=='すべて'&&e.period!==STATE.period)return false;
 if(STATE.theme!=='すべて'&&e.theme!==STATE.theme)return false;
 if(STATE.core&&e.level!==3)return false;
 if(STATE.saved&&!starred.has(e.id))return false;
 if(STATE.q&&!normalize([e.title,e.person,e.work,e.year,e.exam,e.context,e.trap,e.period,e.theme].join(' ')).includes(normalize(STATE.q)))return false;
 return true;
}
function listEvents(){return ENTRIES.filter(matches).sort((a,b)=>STATE.desc?b.order-a.order:a.order-b.order)}
function renderFilters(){
 $('#era-menu').innerHTML=['すべて',...PERIODS].map(p=>`<button class="era-item ${p===STATE.period?'active':''}" type="button" data-era="${esc(p)}" aria-pressed="${p===STATE.period}"><span>${esc(p)}</span><span>${p==='すべて'?ENTRIES.length:ENTRIES.filter(x=>x.period===p).length}</span></button>`).join('');
 $('#theme-menu').innerHTML=['すべて',...THEMES].map(t=>`<button class="chip ${t===STATE.theme?'active':''}" type="button" data-theme="${esc(t)}" aria-pressed="${t===STATE.theme}">${esc(t)}</button>`).join('');
 for(const [id,on] of [['core-only',STATE.core],['saved-only',STATE.saved],['blind-toggle',STATE.blind]]){$('#'+id).classList.toggle('active',on);$('#'+id).setAttribute('aria-pressed',String(on))}
 $('#sort').value=STATE.desc?'desc':'asc';
}
function detail(e){
 const trap=e.trap?`<div class="detail-line trap"><span class="detail-label">ATTENTION / 間違えやすいポイント</span>${esc(e.trap)}</div>`:'';
 const context=e.context?`<div class="detail-line"><span class="detail-label">HISTORICAL CONTEXT / 背景と変化</span>${esc(e.context)}</div>`:'';
 const query=encodeURIComponent(e.title+' '+e.work);
 return `<details><summary>背景・ひっかけ・史料リンクを確認</summary><div class="detail-body">${context}${trap}<div class="source-links"><a href="https://bunka.nii.ac.jp/search?keyword=${query}" target="_blank" rel="noopener noreferrer">文化遺産オンライン ↗</a><a href="https://emuseum.nich.go.jp/" target="_blank" rel="noopener noreferrer">e国宝で所蔵作品を探す ↗</a><a href="https://www.google.com/search?tbm=isch&q=${query}" target="_blank" rel="noopener noreferrer">作品図版を検索 ↗</a></div></div></details>`;
}
function item(e){
 const hid=STATE.blind&&!revealed.has(e.id);
 const priorities=['','★','★★','★★★'];
 const person=(e.person==='作者未詳'||e.person==='作者不詳')?e.person:e.person;
 return `<article class="item ${e.level===3?'highlight':'low'} ${hid?'answer-hidden':'answer-visible'}" data-entry="${esc(e.id)}"><div class="event-row"><div class="event-meta"><span class="date">${esc(e.year)}</span><span class="field">${esc(e.theme)}</span><span class="priority" title="編集上の学習優先度">${priorities[e.level]}</span><button class="save ${starred.has(e.id)?'saved':''}" data-save="${esc(e.id)}" type="button" aria-pressed="${starred.has(e.id)}" aria-label="${esc(e.title)}を復習用に保存">${starred.has(e.id)?'★':'☆'}</button></div><h4>${esc(e.title)}</h4><p class="pairing"><strong>人物</strong>：<b>${esc(person)}</b><span style="color:#c5cdce;margin:0 6px">/</span><strong>作品・史料</strong>：<b>${esc(e.work)}</b></p><p class="exam-note"><span class="detail-label">EXAM POINT</span>${esc(e.exam)}</p>${STATE.blind?`<button class="show-answer" data-reveal="${esc(e.id)}" type="button">答えを表示する</button>`:''}${detail(e)}</div></article>`;
}
function renderTimeline(){
 renderFilters();const es=listEvents();$('#result-count').textContent=`${es.length}件 / 全${ENTRIES.length}件`;
 const labels=[STATE.period!=='すべて'?STATE.period:null,STATE.theme!=='すべて'?STATE.theme:null,STATE.core?'基礎核のみ':null,STATE.saved?'保存済みのみ':null,STATE.q?`検索：${STATE.q}`:null].filter(Boolean);
 $('#filter-status').textContent=labels.length?labels.join(' ・ '):'文化区分をまたいで表示中';
 if(!es.length){$('#timeline').innerHTML='<div class="empty">一致する文化事項がありません。条件を変更してください。</div>';return}
 const groups=STATE.desc?[...PERIODS].reverse():PERIODS;
 $('#timeline').innerHTML=groups.map(p=>{const batch=es.filter(e=>e.period===p);if(!batch.length)return '';
 return `<section class="period-block"><div class="period-heading"><span class="period-name">CULTURE</span><h3>${esc(p)}</h3><span class="flowline"></span><small>${batch.length}項目</small></div><div class="timeline">${batch.map(item).join('')}</div></section>`}).join('');
}
$('#era-menu').addEventListener('click',e=>{const b=e.target.closest('[data-era]');if(b){STATE.period=b.dataset.era;renderTimeline()}});
$('#theme-menu').addEventListener('click',e=>{const b=e.target.closest('[data-theme]');if(b){STATE.theme=b.dataset.theme;renderTimeline()}});
$('#search').addEventListener('input',e=>{STATE.q=e.target.value;renderTimeline()});
$('#core-only').addEventListener('click',()=>{STATE.core=!STATE.core;renderTimeline()});
$('#saved-only').addEventListener('click',()=>{STATE.saved=!STATE.saved;renderTimeline()});
$('#blind-toggle').addEventListener('click',()=>{STATE.blind=!STATE.blind;revealed.clear();renderTimeline()});
$('#sort').addEventListener('change',e=>{STATE.desc=e.target.value==='desc';renderTimeline()});
$('#clear').addEventListener('click',()=>{Object.assign(STATE,{period:'すべて',theme:'すべて',q:'',core:false,saved:false,blind:false,desc:false});$('#search').value='';revealed.clear();renderTimeline()});
$('#timeline').addEventListener('click',e=>{
 const b=e.target.closest('[data-save]');if(b){let id=b.dataset.save;starred.has(id)?starred.delete(id):starred.add(id);saveSet(LS.saved,starred);b.classList.toggle('saved',starred.has(id));b.setAttribute('aria-pressed',String(starred.has(id)));b.textContent=starred.has(id)?'★':'☆';if(STATE.saved)renderTimeline();return}
 const r=e.target.closest('[data-reveal]');if(r){const id=r.dataset.reveal;revealed.add(id);const x=r.closest('.item');x.classList.remove('answer-hidden');x.classList.add('answer-visible');r.remove();}
});
$('#csv-download').addEventListener('click',()=>{
 const head=['文化区分','年代','分野','文化事項','人物','代表作品・史料','入試ポイント','ひっかけ','背景・変化','学習優先度'];
 const rows=listEvents().map(e=>[e.period,e.year,e.theme,e.title,e.person,e.work,e.exam,e.trap,e.context,e.level]);
 const q=x=>'"'+String(x??'').replaceAll('"','""')+'"';const csv='\ufeff'+[head,...rows].map(r=>r.map(q).join(',')).join('\r\n')+'\r\n';
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='日本文化史_大学受験対策_表示中の項目.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
/* EXAM DRILL — fixed, editorially checked items; don't invent options from arbitrary records. */
const quiz={set:[],index:0,right:0,answers:[],currentAnswer:null,started:false};
function shuffled(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function filteredQuestions(){return QUESTIONS.filter(q=>($('#drill-type').value==='すべて'||q.type===$('#drill-type').value)&&($('#drill-period').value==='すべて'||q.period===$('#drill-period').value)&&($('#drill-scope').value!=='wrong'||wrong.has(q.id)))}
function startQuiz(){
 const pool=filteredQuestions();
 if(!pool.length){$('#drill-stage').innerHTML='<div class="empty">この条件の問題がありません。出題範囲を広げてください。</div>';return}
 Object.assign(quiz,{set:shuffled(pool).slice(0,10),index:0,right:0,answers:[],currentAnswer:null,started:true});showQuestion();
}
function showQuestion(){
 if(quiz.index>=quiz.set.length){finishQuiz();return}
 const q=quiz.set[quiz.index];quiz.currentAnswer=null;
 $('#drill-stage').innerHTML=`<div class="question-card"><div class="question-head"><span class="qid">QUESTION ${quiz.index+1} / ${quiz.set.length}　・　${esc(q.type)}</span><span>${esc(q.period)}</span></div><div class="question-body"><div class="progress-track"><div class="progress-bar" style="width:${Math.floor((quiz.index/quiz.set.length)*100)}%"></div></div><h3>${esc(q.q)}</h3><div class="choice-grid">${q.options.map((opt,i)=>`<button class="choice" data-option="${i}" type="button"><b>${['ア','イ','ウ','エ'][i]}</b><span>${esc(opt)}</span></button>`).join('')}</div><div id="answer-feedback" aria-live="polite"></div><div class="quiz-actions"><span class="minor-stats">ここまでの正答　${quiz.right} / ${quiz.index}</span><button id="quiz-next" class="primary-btn" type="button" disabled>${quiz.index+1===quiz.set.length?'結果を見る':'次の問題へ →'}</button></div></div></div>`;
}
$('#start-drill').addEventListener('click',startQuiz);
$('#drill-stage').addEventListener('click',e=>{
 const opt=e.target.closest('[data-option]');if(opt){
  if(quiz.currentAnswer!==null)return;
  const q=quiz.set[quiz.index];const selected=Number(opt.dataset.option),good=selected===q.correct;
  quiz.currentAnswer=selected;quiz.right+=good?1:0;quiz.answers.push({q,selected,good});
  if(good)wrong.delete(q.id);else wrong.add(q.id);saveSet(LS.wrong,wrong);
  $$('.choice',$('#drill-stage')).forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add('correct');else if(i===selected&&!good)b.classList.add('wrong')});
  $('#answer-feedback').innerHTML=`<div class="feedback ${good?'':'error'}"><strong>${good?'正解です！':'不正解：正しくは「'+esc(q.options[q.correct])+'」'}</strong>${esc(q.explain)}</div>`;
  $('#quiz-next').disabled=false;return;
 }
 if(e.target.closest('#quiz-next')){quiz.index++;showQuestion();return}
 if(e.target.closest('#quiz-restart'))startQuiz();
});
function finishQuiz(){
 const score=quiz.right,n=quiz.set.length,ratio=n?Math.round(100*score/n):0;
 const missed=quiz.answers.filter(x=>!x.good);
 $('#drill-stage').innerHTML=`<div class="question-card result-summary"><span class="kicker">PRACTICE RESULT</span><h3>今回の演習結果</h3><div class="big-score">${score}<span style="font-size:22px;color:#6e8491"> / ${n}</span></div><p>正答率 ${ratio}%。${missed.length?'間違えた問題は復習リストに保存しました。':'全問正解。ほかの文化区分も試してみましょう。'}</p>${missed.length?`<details><summary>間違えた問題を確認（${missed.length}問）</summary><div class="detail-body">${missed.map(x=>`<div class="detail-line"><strong>${esc(x.q.q)}</strong><div>正解：${esc(x.q.options[x.q.correct])}</div><div>${esc(x.q.explain)}</div></div>`).join('')}</div></details>`:''}<div class="quiz-actions"><button type="button" class="primary-btn" id="quiz-restart">別の10問に挑戦する ↗</button><button type="button" class="simple-btn" id="quiz-review-wrong">間違えた問題だけ復習</button></div></div>`;
 $('#quiz-review-wrong').addEventListener('click',()=>{$('#drill-type').value='すべて';$('#drill-period').value='すべて';$('#drill-scope').value='wrong';startQuiz()});
}
PERIODS.forEach(p=>{const o=document.createElement('option');o.value=p;o.textContent=p;$('#drill-period').appendChild(o)});
/* FIGURES — Public Domain source images from a museum, still loaded only if network available. */
const figureAnswers=new Map();
function renderFigures(){
 $('#figures-grid').innerHTML=FIGURES.map((f,i)=>{const answer=figureAnswers.get(f.id);
 const choices=f.choices.map((c,j)=>`<button class="figure-choice ${answer!==undefined?(j===f.correct?'ok':answer===j?'ng':''):''}" type="button" data-figure="${esc(f.id)}" data-guess="${j}" ${answer!==undefined?'disabled':''}>${['ア','イ','ウ','エ'][j]}　${esc(c)}</button>`).join('');
 return `<article class="figure-card"><div class="figure-image"><img src="${esc(f.image)}" alt="${esc(f.title)}の作品図版" loading="lazy" decoding="async"></div><div class="figure-info"><span class="kicker">ARTWORK ${String(i+1).padStart(2,'0')}</span><div class="figure-question">この図版を制作した人物は誰か？</div><div class="figure-choices">${choices}</div>${answer!==undefined?`<div class="figure-explain"><strong>${answer===f.correct?'正解！':'正解：'+esc(f.author)}</strong><div>${esc(f.explain)}</div><div style="margin-top:5px;font-size:11px">作品：${esc(f.title)}（${esc(f.year)}）</div></div>`:''}<div class="figure-source">画像：<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.source)} ↗</a></div></div></article>`}).join('');
}
$('#figures-grid').addEventListener('click',e=>{const b=e.target.closest('[data-figure]');if(!b)return;figureAnswers.set(b.dataset.figure,Number(b.dataset.guess));renderFigures()});
/* Comparison: curated grids with academically distinct reference periods and features. */
const TABLES=[
 {title:'① 仏像・彫刻の技法',subtitle:'飛鳥・天平・平安・鎌倉を材料と様式で見分ける',headers:['文化','代表作品','技法・材質','判別の手がかり'],rows:[
 ['飛鳥文化','法隆寺金堂釈迦三尊像','金銅仏','鞍作鳥（止利仏師）、古式の様式'],
 ['飛鳥文化','法隆寺百済観音像','木造','細身の身体、長い衣文'],
 ['天平文化','興福寺阿修羅像','脱活乾漆造','八部衆、繊細な表現'],
 ['天平文化','東大寺戒壇院四天王像','塑造','粘土による造形、動きのある姿'],
 ['天平文化','東大寺法華堂不空羂索観音像','乾漆造','法華堂の本尊。戒壇院四天王と材質を比較'],
 ['弘仁・貞観文化','神護寺薬師如来立像','木造','量感、翻波式衣文など'],
 ['国風文化','平等院阿弥陀如来坐像','寄木造','定朝・1053年'],
 ['鎌倉文化','東大寺南大門金剛力士像','寄木造','運慶・快慶ら、力強い写実'] ],tip:'入試のひっかけ：「興福寺阿修羅＝乾漆」「東大寺戒壇院四天王＝塑像」「定朝＝寄木造」。制作年や作者に異説があるものは断定しない。'},
 {title:'② 鎌倉新仏教と著書',subtitle:'人物・宗派・教義・著作の4点セット',headers:['宗派','人物','教義・主張','関連著作・特徴'],rows:[
 ['浄土宗','法然','専修念仏','『選択本願念仏集』'],['浄土真宗','親鸞','悪人正機など','『教行信証』／『歎異抄』は唯円による聞書とされる'],['時宗','一遍','踊念仏・賦算','『一遍聖絵』（絵師・円伊）'],['臨済宗','栄西','公案・禅','『興禅護国論』『喫茶養生記』'],['曹洞宗','道元','只管打坐','『正法眼蔵』'],['日蓮宗','日蓮','題目・法華経','『立正安国論』'] ],tip:'『歎異抄』は親鸞の著作と単純にしない（親鸞の言葉を唯円が記録したとされる）。'},
 {title:'③ 書の系譜',subtitle:'三筆と三蹟は必ず分ける',headers:['文化','呼び名','人物','要点'],rows:[['弘仁・貞観文化','三筆','空海・嵯峨天皇・橘逸勢','唐風書道'],['国風文化','三蹟（三跡）','小野道風・藤原佐理・藤原行成','和様の書']],tip:'三筆＝弘仁・貞観文化、三蹟＝国風文化。人物の入れ替えに注意。'},
 {title:'④ 室町建築と権力',subtitle:'写真や平面図から様式を見分ける',headers:['建築様式・文化','代表建築','関連人物・背景','特色'],rows:[['和様','石山寺多宝塔など','中世の伝統建築','水平・緩やかな意匠'],['大仏様','東大寺南大門','重源・鎌倉初期','貫・挿肘木など力強い構造'],['禅宗様','円覚寺舎利殿（現建物は室町期）','禅宗・宋由来','花頭窓・詰組・扇垂木など'],['北山文化','鹿苑寺金閣','足利義満','公家・武家・禅宗の様式融合'],['東山文化','慈照寺銀閣・東求堂同仁斎','足利義政','書院造・侘びの美意識']],tip:'「円覚寺舎利殿＝鎌倉文化の禅宗様の例」は様式の説明。現存する舎利殿そのものは室町時代の建物。'},
 {title:'⑤ 江戸儒学・国学・蘭学',subtitle:'学派・人物・作品がそのまま選択肢になる',headers:['学問・学派','中心人物','著作','見分けるキーワード'],rows:[['朱子学','林羅山','『本朝編年録』など','幕府の学問、上下秩序'],['陽明学','中江藤樹','『翁問答』','熊沢蕃山へつながる'],['古義学','伊藤仁斎','『童子問』『語孟字義』','『論語』『孟子』を重視'],['古文辞学','荻生徂徠','『政談』『弁道』','古代制度と政治論'],['国学','賀茂真淵','『万葉考』','万葉研究'],['国学','本居宣長','『古事記伝』','古典の文献考証'],['蘭学','杉田玄白・前野良沢ら','『解体新書』','人体解剖書を翻訳'],['蘭学','大槻玄沢','『蘭学階梯』','蘭学入門書'],['蘭学','宇田川榕菴','『舎密開宗』','化学の紹介']],tip:'江戸の思想史は著書を交換した誤文がよく作られる。人物・学派・著作の3要素で確認。'},
 {title:'⑥ 江戸町人文学と浮世絵',subtitle:'書物のジャンルや図版の主題で判別',headers:['ジャンル','人物','作品・主題','特徴'],rows:[['浮世草子','井原西鶴','『好色一代男』『日本永代蔵』','町人生活'],['浄瑠璃脚本','近松門左衛門','『曽根崎心中』','語り手は竹本義太夫'],['読本','上田秋成・滝沢馬琴','『雨月物語』『南総里見八犬伝』','伝奇・長編'],['滑稽本','十返舎一九・式亭三馬','『東海道中膝栗毛』『浮世風呂』','庶民の会話・旅'],['合巻','柳亭種彦','『偐紫田舎源氏』','娯楽性の強い草双紙'],['人情本','為永春水','『春色梅児誉美』','恋愛・人情'],['美人画','喜多川歌麿','美人大首絵','女性の顔の表現'],['役者絵','東洲斎写楽','役者大首絵','歌舞伎役者の表情'],['風景版画','葛飾北斎・歌川広重','富嶽三十六景・東海道五十三次','北斎と広重を比較']],tip:'『富嶽三十六景』葛飾北斎／『東海道五十三次』歌川広重。図版の主題が大きな手掛かり。'},
 {title:'⑦ 近代文学の流派と著書',subtitle:'明治〜昭和の人物・作品を流派でも整理',headers:['流れ','人物','代表作品','年代・注意'],rows:[['写実主義','坪内逍遥・二葉亭四迷','『小説神髄』『浮雲』','1880年代'],['浪漫主義','森鴎外・樋口一葉など','『舞姫』『たけくらべ』','明治中後期'],['自然主義','島崎藤村・田山花袋','『破戒』『蒲団』','1906・1907年'],['白樺派','志賀直哉・武者小路実篤','『城の崎にて』『暗夜行路』など','大正期'],['新感覚派','横光利一・川端康成','『日輪』『伊豆の踊子』など','大正末〜昭和'],['プロレタリア文学','小林多喜二・徳永直','『蟹工船』『太陽のない街』','1929年'],['戦後文学','太宰治・坂口安吾など','『斜陽』『堕落論』','1940年代後半']],tip:'「流派」は文学史の学習上の整理で、すべての作品が一つの区分にきれいに収まるわけではありません。'},
 ];
function renderCompare(){
 $('#compare-grid').innerHTML=TABLES.map(s=>`<section class="compare-section"><h3>${esc(s.title)}</h3><p class="sub">${esc(s.subtitle)}</p><div class="scroll-table"><table class="compare-table"><thead><tr>${s.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(row=>`<tr>${row.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="tip">POINT：${esc(s.tip)}</div></section>`).join('');
}
renderTimeline();renderFigures();renderCompare();
})();