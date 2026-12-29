'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const categories=[
 {key:'letters',name:'Буквы',title:'Объёмные буквы',desc:'Отдельные буквы с видимым объёмом.',icon:'<path d="M9 29L21 5l12 24M13 21h16" stroke="#009c9f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 31L26 7l12 24" stroke="#164652" stroke-width="2" fill="none" opacity=".8"/>'},
 {key:'box',name:'Световые короба',title:'Световой короб',desc:'Сплошной корпус со светящейся панелью.',icon:'<path d="M5 8h38l5 4v23H10l-5-4z" fill="#156372"/><rect x="5" y="6" width="38" height="24" rx="3" fill="#d4f7f5" stroke="#16a8aa" stroke-width="2"/><path d="M14 18h20" stroke="#0a7c87" stroke-width="4"/>'},
 {key:'plaque',name:'Таблички',title:'Табличка',desc:'Информация у входа или внутри здания.',icon:'<rect x="7" y="7" width="35" height="25" rx="2" fill="#d7e9ed" stroke="#52929a" stroke-width="2"/><path d="M13 14h23m-23 6h18m-18 6h12" stroke="#164652" stroke-width="2"/>'},
 {key:'panel',name:'Световые панели',title:'Световая панель',desc:'Тонкая светящаяся рамка для графики.',icon:'<rect x="12" y="2" width="26" height="33" rx="2" fill="#196675"/><rect x="15" y="5" width="20" height="27" fill="#d3faf5"/><path d="M16 28l7-9 5 5 6-10v14z" fill="#5fadae"/>'},
 {key:'roof',name:'На крыше',title:'Крышная установка',desc:'Вывеска на отдельной опорной конструкции.',icon:'<path d="M6 31h38M12 30V13m26 17V13M12 29l26-16M12 13l26 16" stroke="#376c78" stroke-width="2"/><rect x="4" y="6" width="42" height="17" rx="2" fill="#d0f7f2" stroke="#009b9f" stroke-width="2"/><path d="M11 14h28" stroke="#007b83" stroke-width="3"/>'},
 {key:'stand',name:'Стенды',title:'Информационный стенд',desc:'Основа с карманами или меловой поверхностью.',icon:'<path d="M9 36V7h32v29" stroke="#496a72" stroke-width="3" fill="none"/><rect x="6" y="4" width="38" height="26" rx="2" fill="#cbefec" stroke="#26858a" stroke-width="2"/><rect x="11" y="13" width="13" height="12" fill="white"/><rect x="27" y="13" width="12" height="12" fill="white"/><path d="M12 9h26" stroke="#17727a" stroke-width="2"/>'}
];
const variants={
 letters:[['Лицевое свечение','Светится передняя поверхность.'],['Лицо и борта','Светятся передняя часть и боковины.'],['Лицо и контражур','Свет спереди и ореол на стене.'],['Объёмные без света','Объём и тень, без встроенного света.'],['Псевдообъёмные','Плоская буква с ореолом за ней.'],['Плоские без света','Тонкие буквы без подсветки.'],['Контражур','Свет направлен на фасад за буквой.']],
 box:[['Стандартный','Прямоугольная светящаяся панель.'],['Фигурный','Корпус со скруглёнными краями.'],['С инкрустацией','Буквы выступают над лицом короба.'],['Текстильный','Сплошная натянутая световая ткань.'],['Двусторонний','Два светящихся лица.']],
 plaque:[['Навигационная','Название или указатель у входа.'],['Режим работы','Информация на двери или рядом.'],['С гравировкой','Надпись углублена в поверхность.'],['С объёмными элементами','Рельефные буквы на основе.'],['С профилем','Панель в декоративной рамке.']],
 panel:[['Фреймлайт','Световой постер в рамке.'],['Кристалайт','Прозрачная световая кромка.'],['Двусторонняя','Два световых изображения.']],
 roof:[['Объёмные буквы','На металлической опорной раме.'],['Световой короб','Сплошная панель на раме.']],
 stand:[['Настенный','Карманы для объявлений.'],['Уличный','Стенд на самостоятельных опорах.'],['Меловая доска','Поверхность для записей мелом.']]
};
const bases=[['На фасад','Каждая буква крепится отдельно.'],['На подрамнике','Две металлические рейки держат буквы.'],['На подложке','Сплошное основание за буквами.'],['Световая подложка','Подсвечивается край основания.']];
const tips={types:['Как выбрать конструкцию?','Буквы сохраняют вид фасада. Короб выделяет целую панель и хорошо читается вечером. Табличка подходит для входа, а панели — для постеров и информации. Крышная вывеска требует специальных опор.'],light:['Как работает подсветка?','Лицевое свечение видно спереди. Светящиеся борта видны под углом. Контражур создаёт ореол на стене позади буквы. Включите ночь и сравните образцы.'],base:['Как крепится вывеска?','Без основания каждая буква крепится к стене. Подрамник объединяет буквы рейками, упрощая монтаж. Подложка — сплошная панель, которая может скрыть коммуникации и сделать фон контрастным.'],size:['Размеры в сантиметрах','В тестовой модели ширина каждой объёмной буквы принимается равной 80% высоты. Предпросмотр учитывает выбранный шрифт и показывает условный масштаб. Точные размеры уточняются по макету.'],depth:['Что такое глубина?','Это толщина корпуса от задней стенки до лицевой поверхности. Посмотрите крупный план: там хорошо виден борт.'],material:['Материал лицевой части','Акрил пропускает свет, ПВХ и зеркало подходят для непрозрачных лиц. Для светящихся боковин нужен светопропускающий борт.'],font:['Сложность шрифта','Простой шрифт имеет прямые формы, с засечками — дополнительные элементы, сложный — декоративные контуры. Для теста используются разные коэффициенты сложности.'],finish:['Оформление','Плёнка Oracal наносится на поверхность. Светопропускающая плёнка оставляет возможность свечения. УФ-печать наносит изображение на материал.'],calc:['Как считается стоимость?','В демо используются вымышленные тарифы. Исходные формулы Excel будут подключены на защищённом сервере.']};
const palette=['#ffffff','#13d3cd','#0ca9eb','#ffc95a','#ff875b','#ef555e','#183f49'];
const defaults=(kind='letters')=>({kind,variant:0,text:'КОФЕЙНЯ',h:kind==='letters'?50:kind==='plaque'?30:kind==='roof'?100:kind==='stand'?85:60,w:kind==='plaque'?45:kind==='panel'?65:kind==='stand'?100:kind==='roof'?450:320,d:kind==='letters'?15:kind==='box'?10:kind==='roof'?20:3,qty:kind==='plaque'?5:1,thick:3,font:'simple',material:kind==='plaque'?'pvc':'acrylic',edge:'pvc',finish:kind==='plaque'?'uv':kind==='box'?'film':'none',base:0,color:'#ffffff',panel:'#11727d',side:'#9daeb4',glow:'#d9ffff',facade:'auto',install:false,level:2,time:12,km:0});
let state=defaults(),cache={},night=false,detail=false,zoom=false,compare='variants',result=null,angle=.5;
try{let v=JSON.parse(localStorage.getItem('ural3d-sign-v1'));if(v&&categories.some(c=>c.key===v.kind))state={...defaults(v.kind),...v}}catch{}
zoom=state.kind==='plaque';
const cat=()=>categories.find(c=>c.key===state.kind),isLetters=()=>state.kind==='letters',save=()=>{try{localStorage.setItem('ural3d-sign-v1',JSON.stringify(state))}catch{}};
const question=k=>'<button type="button" class="hint" data-tip="'+k+'" aria-label="Подробнее">?</button>';
function field(k,label,unit='',tip='',type='number'){return '<div class="field"><label for="f-'+k+'">'+label+(tip?question(tip):'')+'</label><div class="unit"><input id="f-'+k+'" data-field="'+k+'" type="'+type+'" '+(type==='number'?'inputmode="decimal" step="any" min="0"':'maxlength="90"')+' value="'+esc(state[k])+'" '+(!unit?'style="padding-right:9px"':'')+'>'+(unit?'<span>'+unit+'</span>':'')+'</div></div>'}
function select(k,l,opts,tip=''){return '<div class="field"><label for="f-'+k+'">'+l+(tip?question(tip):'')+'</label><select id="f-'+k+'" data-field="'+k+'">'+opts.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(state[k])===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>'}
const row=(...html)=>'<div class="fields-row">'+html.join('')+'</div>';
const materials=[['acrylic','Акрил'],['pvc','ПВХ'],['mirror','Зеркало']];
function paintFields(){
 $('types').innerHTML=categories.map(c=>'<button type="button" data-kind="'+c.key+'" class="type '+(state.kind===c.key?'active':'')+'" title="'+esc(c.desc)+'"><svg viewBox="0 0 50 38" aria-hidden="true">'+c.icon+'</svg>'+c.name+'</button>').join('');
 const letters=isLetters(),flat=letters&&[4,5].includes(state.variant);
 const kind=state.kind;
 $('fields').innerHTML=row(field('text','Текст вывески','','','text'))+
 row(select('variant',letters?'Вид свечения':'Исполнение',variants[kind].map((v,i)=>[i,v[0]]),letters?'light':'types'))+
 (letters?row(field('h','Высота буквы','см','size'),flat?field('d','Толщина','см','depth'):field('d','Глубина','см','depth')):row(field('w','Ширина','см','size'),field('h','Высота','см'),kind==='plaque'?select('thick','Толщина',[[3,'3 мм'],[5,'5 мм']]):field('d','Глубина','см','depth')))+
 (letters?'<div class="font-pick"><label class="section-title">Сложность шрифта '+question('font')+'</label><div class="font-options">'+[['simple','Обычный'],['serif','С засечками'],['complex','Сложный']].map(([key,name])=>'<button type="button" data-font="'+key+'" class="'+(state.font===key?'active':'')+'" aria-pressed="'+(state.font===key)+'"><b>Аа</b>'+name+'</button>').join('')+'</div></div>':'')+
 (letters?row(select('material','Лицо',materials,'material'),select('base','Крепление',bases.map((b,i)=>[i,b[0]]),'base')):row(select('material','Материал',materials,'material'),field('qty','Количество','шт')))+
 '<div class="color-groups"><div><label class="section-title">Цвет надписи</label><div class="colors">'+(letters&&state.base<2?palette:palette.slice(0,4)).map(c=>'<button type="button" aria-label="Цвет '+c+'" title="'+c+'" data-color="'+c+'" class="swatch '+(state.color===c?'active':'')+'" style="background:'+c+'"></button>').join('')+'<input type="color" data-field="color" value="'+state.color+'" aria-label="Свой цвет надписи"></div></div>'+
 ((!letters||state.base>=2)?'<div class="base-colors"><label class="section-title">'+(letters?'Цвет подложки':'Цвет основы')+'</label><div class="colors">'+['#11727d','#ffffff','#183f49'].map(c=>'<button type="button" aria-label="Цвет основы '+c+'" data-panel="'+c+'" class="swatch '+(state.panel===c?'active':'')+'" style="background:'+c+'"></button>').join('')+'<input type="color" data-field="panel" value="'+state.panel+'" aria-label="Выбрать цвет основы"></div></div>':'')+'</div>'+
 '<button type="button" class="advanced" id="advanced">Материалы и монтаж <span>＋</span></button>';
 $('advanced').onclick=showAdvanced;
}
function selectKind(k){if(k===state.kind)return;cache[state.kind]={...state};state={...(cache[k]||defaults(k)),text:state.text,color:state.color,facade:state.facade};night=false;detail=false;zoom=k==='plaque';angle=.5;compare='variants';paintFields();refresh()}
function chooseVariant(v){state.variant=v;if(isLetters()){if([0,1,2].includes(v))state.material='acrylic';else state.material='pvc';if(v===1)state.edge='acrylic';if([4,5].includes(v))state.d=1;else if(state.d<3)state.d=10;night=![3,5].includes(v)}else night=['box','panel','roof'].includes(state.kind);paintFields();refresh()}
function applyField(el){const k=el.dataset.field;if(!k)return;let v=el.value;
 if(el.type==='number'||['variant','base','thick'].includes(k))v=v===''?0:Number(v);if(el.type==='checkbox')v=el.checked;
 if(k==='variant'){chooseVariant(v);return}
 state[k]=v;if(k==='base'){compare='base';if(v===3)night=true}
 if(k==='thick')state.d=v/10;
 if(k==='h'&&isLetters()&&state.h>0&&state.h<90&&!detail&&[0,1,2,3,6].includes(state.variant)){/* depth is user-controlled */}
 refresh();if(k==='material'||k==='base'||k==='color'||k==='panel')paintFields();
}
document.addEventListener('change',e=>{if(e.target.dataset.field)applyField(e.target)});
document.addEventListener('input',e=>{if(e.target.dataset.field&&['text','number','color'].includes(e.target.type)){let k=e.target.dataset.field;state[k]=e.target.type==='number'?Number(e.target.value):e.target.value;refresh()}});
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.kind)selectKind(b.dataset.kind);if(b.dataset.tip){let t=tips[b.dataset.tip];if(t)openDialog(t[0],'<p class="dialog-text">'+esc(t[1])+'</p><button class="primary" data-close>Понятно</button>')}if(b.dataset.font){state.font=b.dataset.font;paintFields();refresh()}if(b.dataset.panel){state.panel=b.dataset.panel;paintFields();refresh()}if(b.dataset.color){state.color=b.dataset.color;paintFields();refresh()}if(b.dataset.close!==undefined){let d=$('dialog');if(typeof d.close==='function')d.close();else d.removeAttribute('open')}});
let timer;function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function openDialog(title,html){let d=$('dialog');$('dialogContent').innerHTML='<div class="dialog-top"><h2>'+esc(title)+'</h2><button class="dialog-close" data-close aria-label="Закрыть">×</button></div>'+html;if(!d.open){if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','')}}
function showAdvanced(){
 const letters=isLetters();
 openDialog('Материалы и монтаж','<p class="dialog-text">Уточните, как будет изготовлена и установлена вывеска.</p>'+
 (letters?row(select('edge','Материал борта',[['pvc','ПВХ'],['acrylic','Акрил'],['print','Пластиковая нить']],'depth')):'')+
 row(select('finish','Оформление лицевой стороны',[['none','Без покрытия'],['film','Oracal с резкой'],['translucent','Светопропускающая плёнка'],['print','Плёнка с печатью'],['uv','УФ-печать']],'finish'))+
 (letters?row(field('qty','Количество комплектов','шт')):'')+
 '<div class="fields-row"><div class="field"><label for="f-panel">Цвет подложки / корпуса</label><input id="f-panel" data-field="panel" type="color" value="'+state.panel+'"></div><div class="field"><label for="f-side">Цвет борта</label><input id="f-side" data-field="side" type="color" value="'+state.side+'"></div><div class="field"><label for="f-glow">Цвет света</label><input id="f-glow" data-field="glow" type="color" value="'+state.glow+'"></div></div>'+
 (state.kind!=='plaque'?'<label style="display:flex;align-items:center;gap:8px;margin:12px 0"><input type="checkbox" data-field="install" '+(state.install?'checked':'')+'> Нужен монтаж</label>'+row(field('level','От земли','м'),field('time','Начало','ч'),field('km','За городом','км')):'<p class="muted">В демо доставка не учитывается.</p>')+
 '<button class="primary" data-close>Готово</button>');
}
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()});
$('help').onclick=()=>openDialog('Какая вывеска подойдёт вам?','<p class="dialog-text">Выберите задачу — мы откроем подходящий вариант.</p><div class="help-list">'+[['letters','Хочу отдельные светящиеся буквы','Подойдёт для кафе, магазина и салона.'],['box','Хочу большую светящуюся панель','Удобно для надписи на контрастном фоне.'],['plaque','Нужно показать режим работы или название кабинета','Компактная информация рядом с входом.'],['panel','Хочу вывесить меню или постер','Световая рамка для графики.'],['roof','Хочу быть видимым издалека','Вывеска на крыше, нужна проверка опор.'],['stand','Нужен стенд для объявлений','Покажите документы или меню.']].map(([k,b,s])=>'<button data-kind="'+k+'" data-close><b>'+b+'</b><span>'+s+'</span></button>').join('')+'</div>');
$('save').onclick=()=>{save();toast('Проект сохранён в этом браузере')};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Полноэкранный режим недоступен. Можно использовать F11.')}};
$('light').onclick=e=>{let b=e.target.closest('[data-night]');if(!b)return;night=b.dataset.night==='1';refresh()};
$('facade').onclick=()=>{detail=false;zoom=state.kind==='plaque';refresh()};$('detail').onclick=()=>{detail=true;zoom=false;angle=.5;refresh()};
$('zoom').onclick=()=>{zoom=!zoom;refresh()};
$('tabLight').onclick=()=>{compare='variants';refresh()};
$('tabBase').onclick=()=>{compare='base';refresh()};
$('facadeSelect').onchange=e=>{state.facade=e.target.value;refresh()};
function rotate(a){angle=clamp(a,-1.15,1.15);renderMain()}
$('rotateLeft').onclick=()=>rotate(angle-.25);$('rotateRight').onclick=()=>rotate(angle+.25);$('rotateReset').onclick=()=>rotate(0);
let drag=null;
$('canvas').addEventListener('pointerdown',e=>{if(!detail)return;drag={x:e.clientX,a:angle};$('canvas').setPointerCapture(e.pointerId)});
$('canvas').addEventListener('pointermove',e=>{if(drag&&detail)rotate(drag.a+(e.clientX-drag.x)*.008)});
for(let event of ['pointerup','pointercancel','lostpointercapture'])$('canvas').addEventListener(event,()=>drag=null);

const qa=[
 ['В чём разница между буквами и коробом?','Объёмные буквы — это отдельные элементы, поэтому между ними видна стена. Световой короб имеет сплошной корпус и позволяет разместить текст на равномерном светящемся фоне.'],
 ['Что такое лицевое и контражурное свечение?',tips.light[1]],
 ['Зачем нужна подложка или подрамник?',tips.base[1]],
 ['Как выбрать размеры и глубину?',tips.size[1]+' '+tips.depth[1]],
 ['Как считается цена?',tips.calc[1]+' Результат не является коммерческим предложением.'],
 ['Что происходит после расчёта?','Можно отправить учебную заявку в кабинет на этом устройстве или сохранить PDF через окно печати. Реальной отправки нет.']
];
$('questions').innerHTML=qa.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('');
const photos={};
function wantedFacade(){if(state.facade&&state.facade!=='auto')return state.facade;let t=state.text.toLowerCase();if(/кофе|кафе|ресторан|пекар|coffee|cafe|бар|pizza|пицц/.test(t))return 'cafe';if(/офис|клиник|дент|стомат|медиц|банк|office|clinic|аптек/.test(t))return 'office';return 'retail'}
function getPhoto(){let key=wantedFacade();if(!photos[key]){const img=new Image();photos[key]=img;img.onload=()=>{if(wantedFacade()===key&&!detail)renderMain()};img.src=key==='cafe'?'./facade.webp':'./'+key+'.webp'}return photos[key]}

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rgba(hex,a){let v=/^#[0-9a-f]{6}$/i.test(hex)?hex:'#ffffff';return 'rgba('+parseInt(v.slice(1,3),16)+','+parseInt(v.slice(3,5),16)+','+parseInt(v.slice(5,7),16)+','+a+')'}
function shade(hex,k){if(!/^#[0-9a-f]{6}$/i.test(hex))hex='#ffffff';let arr=[1,3,5].map(i=>clamp(Math.round(parseInt(hex.slice(i,i+2),16)*k),0,255));return 'rgb('+arr.join(',')+')'}
function rect(c,x,y,w,h,fill,r=0){c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));else c.rect(x,y,w,h);c.fillStyle=fill;c.fill()}
function gradient(c,color,top,bottom,y,h){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,shade(color,top));g.addColorStop(1,shade(color,bottom));return g}
function fontFor(s){return s.font==='serif'?'bold 100px Georgia, serif':s.font==='complex'?'italic bold 100px Georgia, serif':'800 100px Arial, sans-serif'}
function sign(c,s,opt){
 const {cx,cy,maxw,maxh,px,angle=0,night:n=false,fit=false,thumbnail=false,detailView=false}=opt;
 const letters=s.kind==='letters'||(s.kind==='roof'&&s.variant===0),flat=s.kind==='letters'&&[4,5].includes(s.variant),light=letters&&s.kind!=='roof'?s.variant:0;
 const text=String(s.text||'ВЫВЕСКА').slice(0,90);let h=clamp(s.h||1,1,1000)*px,w=(s.w||1)*px,depth=Math.max(flat?1:2,(s.kind==='plaque'?s.thick/10:s.d)*px);
 c.save();c.translate(cx,cy);if(angle)c.transform(Math.cos(angle),-Math.sin(angle)*.18,0,1,0,0);
 c.font=fontFor(s);let natural=c.measureText(text).width/100;
 if(letters)w=h*natural*1.35;
 const factor=fit?Math.min(maxw/(w+depth+20),maxh/(h+depth+20),thumbnail?50:5):Math.min(1,maxw/(w+depth+20),maxh/(h+depth+20));
 w*=factor;h*=factor;depth=clamp(depth*factor,flat?1:2,thumbnail?20:70);
 if(detailView)depth=Math.max(6,depth);const dx=angle?-depth*Math.sin(angle)/Math.max(.4,Math.cos(angle)):(detailView?0:-depth*.22),dy=depth*.28;
 const face=s.color,side=s.side,back=s.panel;
 const emits=letters?(![3,5].includes(light)):['box','panel','roof'].includes(s.kind);
 const faceLit=letters&&[0,1,2].includes(light),halo=letters&&[2,4,6].includes(light),rails=letters&&(s.base===1||s.kind==='roof'),base=letters&&s.base>=2;
 function board(bw,bh,fill,rad=3,glow=false,d=depth){
  if(n&&glow){c.shadowColor=s.glow;c.shadowBlur=thumbnail?14:35;c.shadowOffsetX=0;c.shadowOffsetY=0;rect(c,-bw/2,-bh/2,bw,bh,fill,rad);c.shadowBlur=0}
  c.shadowColor='rgba(0,0,0,.38)';c.shadowBlur=thumbnail?3:12;c.shadowOffsetY=dy+4;c.shadowOffsetX=dx/2;rect(c,-bw/2+dx,-bh/2+dy,bw,bh,shade(side,.5),rad);c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
  let steps=Math.min(25,Math.ceil(d));for(let i=steps;i>0;i--)rect(c,-bw/2+dx*i/steps,-bh/2+dy*i/steps,bw,bh,shade(side,.65+.18*(1-i/steps)),rad);
  rect(c,-bw/2,-bh/2,bw,bh,fill,rad);
  c.strokeStyle='rgba(255,255,255,.32)';c.lineWidth=1;c.stroke();
 }
 if(rails){let railw=w+Math.min(maxw*.12,38),rh=Math.max(4,h*.075);for(let y of [-h*.31,h*.31]){c.shadowColor='#0009';c.shadowBlur=thumbnail?2:6;c.shadowOffsetY=3;rect(c,-railw/2,y-rh/2,railw,rh,gradient(c,side,1.08,.48,y,rh),1);c.shadowOffsetY=c.shadowBlur=0}if(s.kind==='roof'){for(let x of [-w*.37,w*.37])rect(c,x,h*.4,rh,h*.85,shade(side,.5));rect(c,-w*.46,h*1.15,w*.92,rh,shade(side,.55))}}
 if(base){let bw=w+h*.6,bh=h*1.6;c.save();c.translate(dx*.4,dy*.4);board(bw,bh,gradient(c,back,n?.75:1.04,n?.6:.86,-bh/2,bh),4,s.base===3,depth*.3);c.restore()}
 if(letters){
  c.font=fontFor(s).replace('100px',(h*1.35)+'px');c.textAlign='center';c.textBaseline='middle';
  let write=(fill,x=0,y=0)=>{c.fillStyle=fill;c.fillText(text,x,y+h*.025,w)};
  if(n&&halo){c.shadowColor=s.glow;c.shadowBlur=thumbnail?11:33;write(s.glow,dx,dy);write(s.glow,dx,dy);write(s.glow,dx,dy);c.shadowBlur=0}
  c.shadowColor=n&&halo?rgba(s.glow,.6):'#0009';c.shadowBlur=thumbnail?2:8;c.shadowOffsetY=dy+3;c.shadowOffsetX=dx*.6;write('#2b3b40',dx,dy);c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0;
  let steps=Math.min(42,Math.ceil(depth));for(let i=steps;i>0;i--){let k=i/steps;write(n&&light===1?shade(s.glow,.85):shade(side,.55+.3*(1-k)),dx*k,dy*k)}
  if(n&&faceLit){c.shadowColor=s.glow;c.shadowBlur=thumbnail?9:24;write(face);write(face);c.shadowBlur=0}
  write(gradient(c,face,n?(faceLit?1:.64):1.06,n?(faceLit?.98:.38):.85,-h/2,h));
 }else{
  let isPlaque=s.kind==='plaque',isStand=s.kind==='stand',isPanel=s.kind==='panel',inlay=s.kind==='box'&&s.variant===2,shape=s.kind==='box'&&s.variant===1;
  let bodyColor=isStand&&s.variant===2?'#253c38':back;
  if((s.kind==='stand'&&s.variant===1)||(s.kind==='roof')){let rw=Math.max(5,w*.02);for(let x of [-w*.35,w*.35])rect(c,x-rw/2,h*.2,rw,h*.9,shade(side,.56));}
  let glow=n&&emits;
  let fill=gradient(c,bodyColor,glow?1.8:1.15,glow?1.5:.85,-h/2,h);
  if((s.kind==='box'||s.kind==='panel')&&s.variant===(s.kind==='box'?4:2)){c.save();c.translate(-depth*.95,depth*.3);board(w,h,gradient(c,bodyColor,glow?1.5:1.04,glow?1.1:.7,-h/2,h),3,glow);c.restore()}
  if(glow&&emits&&!inlay){c.shadowColor=bodyColor;c.shadowBlur=thumbnail?8:28;rect(c,-w/2,-h/2,w,h,bodyColor,shape?h*.4:4);c.shadowBlur=0}
  board(w,h,fill,shape?h*.4:Math.max(2,h*.018),false);
  if(s.kind==='box'&&s.variant===3){let inset=Math.max(2,h*.05);rect(c,-w/2+inset,-h/2+inset,w-inset*2,h-inset*2,gradient(c,bodyColor,glow?1.9:1.18,glow?1.65:1.05,-h/2,h));c.strokeStyle=rgba('#ffffff',.45);c.lineWidth=1;c.strokeRect(-w/2+inset,-h/2+inset,w-inset*2,h-inset*2)}
  if(isPlaque&&s.variant===0){c.fillStyle='#b8c5c8';for(let i of [-1,1])for(let j of [-1,1]){c.beginPath();c.arc(i*w*.43,j*h*.36,Math.max(1.3,Math.min(w,h)*.019),0,Math.PI*2);c.fill()}}
  if(isPanel||isPlaque&&s.variant===4){let border=Math.max(3,Math.min(w,h)*.07);rect(c,-w/2+border,-h/2+border,w-border*2,h-border*2,isPanel&&glow?'#e7fffb':gradient(c,back,1.2,.95,-h/2,h),1)}
  if(isStand&&s.variant<2){let ph=h*.44,pw=w*.24;for(let i=-1;i<=1;i++){rect(c,i*w*.29-pw/2,-h*.02,pw,ph,'#e7f0ef',2);rect(c,i*w*.29-pw/2+pw*.13,ph*.12,pw*.74,Math.max(1,ph*.025),'#91a7ac');rect(c,i*w*.29-pw/2+pw*.13,ph*.23,pw*.58,Math.max(1,ph*.025),'#abbcc1')}}
  c.textAlign='center';c.textBaseline='middle';
  let f=Math.max(5,Math.min(h*(isStand&&s.variant<2?.21:.50),w/Math.max(1,natural)*.82));
  c.font=fontFor(s).replace('100px',f+'px');
  let ty=isStand&&s.variant<2?-h*.28:0;
  if(inlay||isPlaque&&s.variant===3){for(let i=5;i>0;i--){c.fillStyle=shade(side,.64);c.fillText(text,-i*.7,ty+i*.5,w*.86)}}
  if(inlay&&n){c.shadowColor=s.glow;c.shadowBlur=19}
  c.fillStyle=isPanel&&glow?'#133e46':isPlaque&&s.variant===2?shade(bodyColor,.45):n&&!glow?shade(face,.65):face;c.fillText(text,0,ty,w*.86);c.shadowBlur=0;
 }
 c.restore();return {w,h,factor,dx,dy,angle,cx,cy,depth}
}
function dimension(c,a,b,label,side=1){
 c.save();c.strokeStyle=night?'#89e9e3':'#087b86';c.fillStyle=c.strokeStyle;c.lineWidth=1.6;
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
 let ang=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let [p,theta] of [[a,ang],[b,ang+Math.PI]]){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+Math.cos(theta+.45)*9,p[1]+Math.sin(theta+.45)*9);c.lineTo(p[0]+Math.cos(theta-.45)*9,p[1]+Math.sin(theta-.45)*9);c.closePath();c.fill()}
 tag(c,(a[0]+b[0])/2+(Math.abs(a[0]-b[0])<30?side*48:0),(a[1]+b[1])/2+(Math.abs(a[0]-b[0])<30?0:side*21),label);c.restore();
}
function tag(c,x,y,label){c.font='600 17px Arial';let w=c.measureText(label).width+18;x=clamp(x,w/2+5,c.canvas.width-w/2-5);y=clamp(y,18,c.canvas.height-18);rect(c,x-w/2,y-14,w,28,'#ffffff',6);c.fillStyle='#17535d';c.textAlign='center';c.textBaseline='middle';c.fillText(label,x,y)}
function leader(c,a,b,label){c.save();c.strokeStyle=night?'#8fe0dc':'#557c86';c.lineWidth=1.5;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.fillStyle=c.strokeStyle;c.beginPath();c.arc(a[0],a[1],3,0,Math.PI*2);c.fill();tag(c,b[0],b[1],label);c.restore()}
function renderMain(){
 let canvas=$('canvas'),scene=$('scene');const W=1200,H=clamp(Math.round(W*scene.clientHeight/Math.max(1,scene.clientWidth)),310,1700);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 let c=canvas.getContext('2d');c.clearRect(0,0,W,H);let s=state;
 if(detail){
  let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,night?'#263b43':'#f8fafb');g.addColorStop(1,night?'#132932':'#d8e5e8');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.translate(W/2,H/2);c.strokeStyle=night?'#7ea2ae33':'#91a5a72c';for(let i=-20;i<21;i++){c.beginPath();c.moveTo(i*90,-H);c.lineTo(i*90,H);c.stroke();c.beginPath();c.moveTo(-W,i*90);c.lineTo(W,i*90);c.stroke()}c.restore();
  let m=sign(c,s,{cx:W*.5,cy:H*.48,maxw:W*(zoom?.78:.61),maxh:H*.43,px:2,angle,night,fit:true,detailView:true});
  const project=(x,y)=>[m.cx+Math.cos(angle)*x,m.cy-Math.sin(angle)*.18*x+y];
  const gap=24, left=-m.w/2-gap+Math.min(0,m.dx)-(isLetters()&&s.base>=2?m.h*.3:0),right=m.w/2;
  dimension(c,project(left,-m.h/2),project(left,m.h/2),'Высота '+s.h+' см',-1);
  if(!isLetters())dimension(c,project(-m.w/2,m.h/2+gap+Math.max(0,m.dy)),project(m.w/2,m.h/2+gap+Math.max(0,m.dy)),'Ширина '+s.w+' см',1);
  leader(c,project(right*.68,-m.h*.3),[W*.76,H*.19],(isLetters()?'Лицо: ':'Материал: ')+(materials.find(v=>v[0]===s.material)?.[1]||s.material));
  leader(c,project((m.dx<0?-right:right)+m.dx*.7,m.h*.2+m.dy*.7),[W*.78,H*.77],s.kind==='plaque'?'Толщина '+s.thick+' мм':(isLetters()?'Борт · ':'Глубина · ')+s.d+' см');
  if(isLetters()){leader(c,project(-right*.4,m.h*.48+m.dy),[W*.24,H*.87],bases[s.base][0]);if(night&&![3,5].includes(s.variant))tag(c,W*.5,H*.94,variants.letters[s.variant][0]);}
  $('previewNote').textContent='Условная 2.5D-модель · толщина усилена для наглядности';
 }else{
  let image=getPhoto(),ready=image.complete&&image.naturalWidth;
  let pos={cx:600,cy:267,maxw:1060,maxh:164,px:1.1};
  if(s.kind==='plaque')pos={cx:815,cy:464,maxw:228,maxh:184,px:1.1};
  if(s.kind==='panel')pos={cx:324,cy:528,maxw:276,maxh:280,px:1.25};
  if(s.kind==='stand')pos={cx:264,cy:576,maxw:264,maxh:256,px:1.2};
  if(s.kind==='roof')pos={cx:600,cy:120,maxw:984,maxh:144,px:.9};
  let sc=Math.max(W/1200,H/800)*(zoom?(s.kind==='plaque'?3.4:1.45):1),tx=clamp(W*.5-pos.cx*sc,W-1200*sc,0),ty=clamp(H*.48-pos.cy*sc,H-800*sc,0);
  c.save();c.translate(tx,ty);c.scale(sc,sc);
  if(ready){c.filter=night?'brightness(.43) saturate(.72)':'none';c.drawImage(image,0,0,1200,800);c.filter='none';if(night){c.fillStyle='rgba(17,52,79,.14)';c.fillRect(0,0,1200,800)}}else{c.fillStyle='#cedbdd';c.fillRect(0,0,1200,800);rect(c,30,176,1140,184,'#354f58');rect(c,95,376,1010,320,'#a9b5b4')}
  let m=sign(c,s,{...pos,night});c.restore();
  $('previewNote').textContent=m.factor<.99?'Крупный размер уменьшен для примерки':'Визуализация ориентировочная';
 }
 $('angleLabel').textContent=Math.round(angle*180/Math.PI)+'°';
 $('modeLabel').textContent=detail?'Деталь · перетащите для поворота':s.kind==='plaque'&&zoom?'Табличка · приближено':night?'Фасад · ночной режим':'Фасад · дневной режим';
 $('sizeNote').textContent=isLetters()?'Высота '+s.h+' см · глубина '+s.d+' см':s.w+' × '+s.h+' см'+(s.kind==='plaque'?' · '+s.thick+' мм':' · глубина '+s.d+' см');
}
function renderSamples(){
 let mount=compare==='base'&&isLetters();
 $('compareTitle').textContent=mount?'Сравните крепления':isLetters()?'Сравните виды свечения':'Сравните исполнения';
 $('compareTabs').hidden=!isLetters();for(let [id,on] of [['tabLight',!mount],['tabBase',mount]]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))}
 let choices=mount?[0,1,2,3]:isLetters()?[0,1,6,3]:variants[state.kind].map((_,i)=>i);
 if(isLetters()&&!mount&&!choices.includes(state.variant))choices[3]=state.variant;
 if(state.kind==='box'||state.kind==='plaque'){choices=choices.slice(0,4);if(state.variant===4)choices[3]=4}
 let data=mount?bases:variants[state.kind],selected=mount?state.base:state.variant;
 $('compareText').textContent=data[selected]?.[1]||'Выберите образец для примерки';
 $('samples').innerHTML=choices.map(v=>'<button class="'+(v===selected?'active':'')+'" data-sample="'+v+'"><canvas width="270" height="100" aria-hidden="true"></canvas><b>'+esc(data[v][0])+'</b><small>'+esc(data[v][1])+'</small></button>').join('');
 $('samples').querySelectorAll('button').forEach(b=>{let v=+b.dataset.sample,ctx=b.querySelector('canvas').getContext('2d'),s={...state,text:state.text.slice(0,16)||'АБВ'},nn=mount?v===3:isLetters()?v!==3&&v!==5:['box','panel','roof'].includes(s.kind);
 if(mount)s.base=v;else {s.variant=v;if(isLetters()&&v===1)s.edge='acrylic'}
 if(mount&&v!==3)nn=false;
 let g=ctx.createLinearGradient(0,0,270,100);g.addColorStop(0,nn?'#29434a':'#d4e0e1');g.addColorStop(1,nn?'#172d33':'#edf2f2');ctx.fillStyle=g;ctx.fillRect(0,0,270,100);
 ctx.strokeStyle=nn?'#8aa8a921':'#869da329';for(let x=45;x<270;x+=90){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,100);ctx.stroke()}
 sign(ctx,s,{cx:135,cy:47,maxw:238,maxh:76,px:1,angle:mount?.4:.18,night:nn,thumbnail:true,fit:true});
 b.onclick=()=>{if(mount){state.base=v;night=v===3;paintFields();refresh()}else chooseVariant(v)}
 });
}
function refresh(){save();result=null;$('status').textContent=window.URAL_SERVER?'Тестовый сервер · расчёт по Excel':'Тестовый интерфейс · условные тарифы (не Excel)';$('visualTitle').textContent=cat().title;$('light').querySelectorAll('button').forEach(b=>b.classList.toggle('active',Number(b.dataset.night)===Number(night)));$('facade').classList.toggle('active',!detail);$('detail').classList.toggle('active',detail);$('zoom').textContent=zoom?'−':'＋';$('rotation').hidden=!detail;$('scene').classList.toggle('detail',detail);$('facadeChoice').hidden=detail;$('facadeSelect').value=state.facade||'auto';renderMain();renderSamples()}
async function serverRequest(url,data){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error('Сервер недоступен');return r.json()}
function money(n){return new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n)+' ₽'}
$('calculate').onclick=async()=>{
 if(!state.text.trim()||state.h<=0||state.w<=0||state.d<=0||!Number.isInteger(state.qty)||state.qty<1){toast('Укажите текст, положительные размеры и целое количество');return}
 let snapshot={...state};let button=$('calculate');button.disabled=true;button.textContent='Считаем…';
 try{let q=window.URAL_SERVER?await serverRequest("/api/quote",snapshot):Demo.quote(snapshot);if(JSON.stringify(snapshot)!==JSON.stringify(state)){toast('Параметры изменились. Рассчитайте стоимость снова.');return}result=q;let summary='<p class="dialog-text">'+esc(snapshot.text)+' · '+esc(categories.find(c=>c.key===snapshot.kind).title)+' · '+esc(variants[snapshot.kind][snapshot.variant][0])+'</p>';
 openDialog(q.ok?'Предварительный расчёт':'Нужен индивидуальный расчёт',summary+(q.ok?'<div class="result"><span>Предварительная стоимость</span><strong>'+money(q.total)+'</strong></div>'+''+'<p class="muted" style="margin-top:12px">Источник: '+esc(q.source)+'. Итоговую цену подтверждает компания.</p>':'<p class="dialog-text">'+esc(q.reason||'Не удалось рассчитать стоимость')+'</p>')+'<div class="dialog-buttons"><button class="primary" id="sendDemo">Отправить тестовую заявку</button><button class="secondary" id="print">Сохранить проект в PDF</button><button class="secondary" data-close>Продолжить редактирование</button></div>');
 $('print').onclick=()=>printProject(snapshot,q);$('sendDemo').onclick=async()=>{try{let o=window.URAL_SERVER?await serverRequest('/api/orders',snapshot):Demo.submit(snapshot);openDialog('Тестовая заявка сохранена','<p class="dialog-text">Номер '+esc(o.id)+(window.URAL_SERVER?'. Проект сохранён в тестовой базе и доступен сотрудникам.':'. Проект доступен в кабинете в этом же браузере.')+'</p><a class="secondary" href="./staff.html">Открыть кабинет</a> <button class="primary" data-close>Готово</button>')}catch{toast('Не удалось сохранить заявку в браузере')}};
 }catch{openDialog('Расчёт недоступен','<p class="dialog-text">Не удалось подключиться к расчётному модулю. Проверьте интернет или попробуйте ещё раз.</p><button class="primary" data-close>Закрыть</button>')}finally{button.disabled=false;button.textContent='Рассчитать стоимость'}
};
function printProject(s,q){let w=window.open('','_blank');if(!w){toast('Разрешите всплывающие окна');return}
 let c=$('canvas'),src=c.toDataURL('image/jpeg',.9);
 w.document.write('<!doctype html><html lang="ru"><meta charset="utf-8"><title>Проект вывески URAL3D</title><style>body{font:16px Arial;color:#153842;margin:36px}h1{color:#008e99}img{width:100%;max-width:740px}dl{display:grid;grid-template-columns:1fr 1fr;gap:7px;max-width:740px}dt{font-weight:bold}dd{margin:0}</style><h1>URAL3D МЕДИА</h1><h2>Проект вывески</h2><p>'+esc(s.text)+' · '+esc(variants[s.kind][s.variant][0])+'</p><img src="'+src+'" alt="Предпросмотр"><dl><dt>Размеры, см</dt><dd>'+s.w+' × '+s.h+' × '+s.d+'</dd><dt>Количество</dt><dd>'+s.qty+'</dd><dt>Лицевая часть</dt><dd>'+esc(materials.find(m=>m[0]===s.material)?.[1]||s.material)+'</dd><dt>Крепление</dt><dd>'+esc(s.kind==='letters'?bases[s.base][0]:'По конструкции')+'</dd><dt>Монтаж</dt><dd>'+(s.install?'Да':'Нет')+'</dd></dl><h2>'+(q.ok?money(q.total):'Индивидуальный расчёт')+'</h2><p>'+esc(q.ok?q.source:q.reason)+'</p><p>Предварительное предложение. Уточняется менеджером.</p></html>');w.document.close();setTimeout(()=>{if(!w.closed)w.print()},700);
}
paintFields();refresh();

if(window.ResizeObserver)new ResizeObserver(()=>renderMain()).observe($('scene'));
