/* Fictional rates only; production replaces this adapter with authenticated API. */
(function(root){
const K='ural3d-demo-v1-',rates0={acrylic:1800,pvc:900,mirror:2500,edge:450,led:650,work:1200,mount:1800,frame:950,back:1250,markup:35,serif:1.2,complex:1.45};
const rateMeta=[['acrylic','Акрил','₽/м²','Материалы'],['pvc','ПВХ','₽/м²','Материалы'],['mirror','Зеркало','₽/м²','Материалы'],['edge','Борт и профиль','₽/м²','Материалы'],['led','Светодиоды и питание','₽/м²','Материалы'],['frame','Подрамник','₽/м','Материалы'],['back','Подложка','₽/м²','Материалы'],['work','Работы','₽/м²','Производство'],['mount','Монтаж','₽/м','Монтаж'],['markup','Наценка','%','Наценки'],['serif','С засечками','коэф.','Производство'],['complex','Сложный шрифт','коэф.','Производство']];
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(K+k))??f}catch{return f}},set=(k,v)=>localStorage.setItem(K+k,JSON.stringify(v)),money=n=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(n);
function rates(){return {...rates0,...get('rates',{})}}
function quote(s,r=rates()){
 if(!s||!String(s.text||'').trim()||!['letters','box','plaque','panel','roof','stand'].includes(s.kind)||!Number.isFinite(s.h)||s.h<=0||!Number.isFinite(s.w)||s.w<=0||!Number.isFinite(s.d)||s.d<0||!Number.isInteger(s.qty)||s.qty<1)return {ok:false,reason:'Проверьте параметры проекта.'};
 const n=Math.max(1,[...s.text.replace(/\s/g,'')].length),letters=s.kind==='letters'||(s.kind==='roof'&&s.variant===0),w=letters?n*s.h*.8:s.w,area=w*s.h/10000,perim=letters?n*3.6*s.h/100:2*(s.w+s.h)/100,lit=letters?![3,5].includes(s.variant):['box','roof','panel'].includes(s.kind),font=letters?(s.font==='complex'?r.complex:s.font==='serif'?r.serif:1):1;
 const items=[['Лицевой материал',area*(r[s.material]||r.pvc)],['Борта и профиль',perim*s.d/100*r.edge],['Подсветка',lit?area*r.led:0],['Основание',letters?(s.base===1?w/100*r.frame:s.base>=2?area*1.6*r.back+(s.base===3?area*r.led:0):0):area*r.pvc],['Производство',Math.max(.15,area)*r.work*font],['Монтаж',s.install?w/100*r.mount:0]];
 const round=n=>Math.round(n*100)/100,breakdown=items.map(([label,value])=>({label,value:round(value*s.qty)}));const cost=round(breakdown.reduce((a,b)=>a+b.value,0)),total=round(cost*(1+r.markup/100));return {ok:true,total,cost,markup:round(total-cost),source:'Демонстрационные тарифы — не расчёт Excel',breakdown};
}
function submit(s){let q=quote(s),all=get('orders',[]);const o={id:'D-'+Date.now().toString(36).toUpperCase(),created:new Date().toISOString(),status:'Новая',config:{...s},quote:q};all.unshift(o);set('orders',all);return o}
function updateOrder(id,patch){let all=get('orders',[]);set('orders',all.map(o=>o.id===id?{...o,...patch}:o))}
function saveRates(next){let old=rates(),changes=rateMeta.filter(([k])=>old[k]!==next[k]).map(([k,label,unit])=>({label,unit,before:old[k],after:next[k]}));set('rates',next);if(changes.length)set('history',[{date:new Date().toISOString(),changes},...get('history',[])]);return changes.length}
root.Demo={get,set,rates,rates0,rateMeta,quote,submit,updateOrder,saveRates,money};
})(typeof window==='undefined'?globalThis:window);
