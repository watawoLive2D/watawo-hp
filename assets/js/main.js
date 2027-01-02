const remote='https://watawo-hp.pages.dev/';
if(location.hostname!=='watawo-hp.pages.dev'){document.querySelectorAll('img[src^="assets/"],video source[src^="videos/"],video[poster^="assets/"]').forEach(el=>{for(const attr of ['src','poster']){const value=el.getAttribute(attr);if(value&&/^(assets|videos)\//.test(value))el.setAttribute(attr,new URL(value,remote).href)}})}
const menu=document.querySelector('.menu'),nav=document.querySelector('.navlinks');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const dialog=document.querySelector('#lightbox'),large=dialog.querySelector('img'),caption=dialog.querySelector('p');let lastWork;
document.querySelectorAll('.work').forEach(work=>work.addEventListener('click',()=>{lastWork=work;const image=work.querySelector('img');large.src=image.currentSrc||image.src;large.alt=image.alt;caption.textContent=work.dataset.title;dialog.showModal()}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===large)dialog.close()});dialog.addEventListener('close',()=>{large.removeAttribute('src');lastWork?.focus()});

// 料金表と同じ掲載金額を使用する。〜は最低料金として表示。
const estimatePlans = {
 full:{label:'全身 Live2Dモデル一括制作',price:230000,options:true,installments:true,min:true},
 half:{label:'上半身 Live2Dモデル一括制作',price:190000,options:true,installments:true,min:true},
 'illust-simple':{label:'全身イラスト（おまかせ・リテイクなし）',price:15000,options:false,illustration:true,installments:false,min:true},
 'illust-revise':{label:'全身イラスト（リテイクあり）',price:20000,options:false,illustration:true,installments:false,min:true}
};
const estimateOptions=[
  {
    "label": "追加表情差分（切り替えのみ）",
    "price": 2000,
    "count": true
  },
  {
    "label": "追加表情差分（アニメーション）",
    "price": 3000,
    "count": true
  },
  {
    "label": "ケモミミ",
    "price": 10000,
    "min": true
  },
  {
    "label": "しっぽ",
    "price": 10000,
    "min": true
  },
  {
    "label": "ヘイローや王冠、アイマスクなど",
    "price": 15000,
    "min": true
  },
  {
    "label": "口のX",
    "price": 2500
  },
  {
    "label": "ほっぺぷく",
    "price": 2500
  },
  {
    "label": "もぐもぐ",
    "price": 2500
  },
  {
    "label": "アヒル口",
    "price": 2500
  },
  {
    "label": "舌出し",
    "price": 8000
  },
  {
    "label": "ガチ恋距離",
    "price": 30000
  },
  {
    "label": "マイクロリップシンク",
    "price": 10000,
    "min": true
  },
  {
    "label": "髪型差分",
    "price": 15000,
    "count": true,
    "min": true
  },
  {
    "label": "腕差分",
    "price": 15000,
    "count": true,
    "min": true
  },
  {
    "label": "上着や衣装の着脱",
    "price": 10000,
    "count": true,
    "min": true
  },
  {
    "label": "眼鏡",
    "price": 10000,
    "min": true
  },
  {
    "label": "フリルや装飾が多い",
    "price": 15000,
    "min": true
  }
];
const estimateIllustrationOptions=[
 {label:'表情差分追加',price:500,count:true,unit:'点'},
 {label:'腕の差分（片腕）',price:2000,count:true,unit:'点'},
 {label:'簡易背景（パターン）',price:5000},
 {label:'グッズ販売のみの利用料金',rate:0.4}
];
const estimateCurrency = value => '¥'+Number(value).toLocaleString('ja-JP');
const estimateDate=()=>new Date().toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'});
function calculateEstimate(planKey, counts, requestedInstallments, illustrationCounts=[]) {
 const plan=estimatePlans[planKey]||estimatePlans.full;
 const lines=[{label:plan.label,price:plan.price,min:plan.min}];
 if(plan.options) estimateOptions.forEach((item,i)=>{
  const count=Math.max(0,Math.min(item.count?99:1,Math.floor(Number(counts[i])||0)));
  if(count) lines.push({label:item.label+(count>1?' × '+count:''),price:item.price*count,min:!!item.min});
 });
 if(plan.illustration) {
  estimateIllustrationOptions.forEach((item,i)=>{
   const count=Math.max(0,Math.min(item.count?99:1,Math.floor(Number(illustrationCounts[i])||0)));
   if(!count)return;
   const subtotal=lines.reduce((sum,line)=>sum+line.price,0);
   const price=item.rate?Math.round(subtotal*item.rate):item.price*count;
   lines.push({label:item.label+(item.rate?'（小計の40%）':count>1?' × '+count:''),price,min:false});
  });
 }
 const total=lines.reduce((sum,line)=>sum+line.price,0);
 const installments=plan.installments?Math.max(1,Math.min(10,Math.floor(Number(requestedInstallments)||1))):1;
 const regular=Math.floor(total/installments), final=total-regular*(installments-1);
 return {lines,total,installments,regular,final,min:lines.some(line=>line.min)};
}
const estimateForm=document.querySelector('#estimate-form'),estimatePlan=document.querySelector('#estimate-plan'),estimateInstallments=document.querySelector('#estimate-installments');
const estimateChoices=document.querySelector('#estimate-choices'),estimateOptionField=document.querySelector('#estimate-option-field'),estimatePaymentField=document.querySelector('#estimate-payment-field');
const estimateIllustrationField=document.querySelector('#estimate-illustration-field'),estimateIllustrationChoices=document.querySelector('#estimate-illustration-choices');
const estimateTotal=document.querySelector('#estimate-total'),estimateBreakdown=document.querySelector('#estimate-breakdown'),estimateSplit=document.querySelector('#estimate-split'),estimateCopyStatus=document.querySelector('#estimate-copy-status');
function renderEstimateOptions(container,items){items.forEach((item,index)=>{
 const label=document.createElement('label');label.className='estimate-option';
 const text=document.createElement('span');text.textContent=item.label;
 const amount=document.createElement('small');amount.textContent=item.rate?'制作料金小計の40%':estimateCurrency(item.price)+(item.min?'〜':'')+(item.count?' / 点':'');text.append(amount);
 const input=document.createElement('input');input.type=item.count?'number':'checkbox';input.dataset.index=String(index);
 input.setAttribute('aria-label',item.label+(item.count?'の点数':'を追加'));
 if(item.count){input.min='0';input.max='99';input.step='1';input.value='0';input.defaultValue='0';input.inputMode='numeric'}
 label.append(text,input);container.append(label);
});}
renderEstimateOptions(estimateChoices,estimateOptions);
renderEstimateOptions(estimateIllustrationChoices,estimateIllustrationOptions);
function estimateState(){
 const readCounts=container=>Array.from(container.querySelectorAll('input'),input=>input.type==='checkbox'?(input.checked?1:0):input.value);
 return calculateEstimate(estimatePlan.value,readCounts(estimateChoices),estimateInstallments.value,readCounts(estimateIllustrationChoices));
}
const mobilePlanMedia=window.matchMedia('(max-width:800px)');
const desktopPlanLabels=Array.from(estimatePlan.options,option=>option.textContent);
const mobilePlanLabels=['全身 Live2D一括制作','上半身 Live2D一括制作','全身イラスト・おまかせ','全身イラスト・修正あり'];
function updatePlanLabels(){
 Array.from(estimatePlan.options).forEach((option,i)=>{option.textContent=mobilePlanMedia.matches?mobilePlanLabels[i]:desktopPlanLabels[i]});
}
updatePlanLabels();
if(mobilePlanMedia.addEventListener)mobilePlanMedia.addEventListener('change',updatePlanLabels);
else mobilePlanMedia.addListener(updatePlanLabels);
function renderEstimate(){
 const plan=estimatePlans[estimatePlan.value],result=estimateState();
 document.querySelector('#estimate-mobile-plan').textContent=estimateCurrency(plan.price)+(plan.min?'〜':'')+(plan.options?'（税込・商用利用込）':estimatePlan.value==='illust-simple'?'（リテイクなし）':'（リテイクあり）');
 estimateOptionField.hidden=!plan.options;estimateOptionField.disabled=!plan.options;
 estimateIllustrationField.hidden=!plan.illustration;estimateIllustrationField.disabled=!plan.illustration;
 estimatePaymentField.hidden=!plan.installments;estimatePaymentField.disabled=!plan.installments;
 document.querySelector('#estimate-other-note').hidden=plan.options;
 document.querySelector('#estimate-price-note').textContent=plan.options?'一括制作料金は税込・商用利用料込みの最低料金です。表示金額は概算のため、正式なお見積もりはご相談後にご案内します。':'掲載料金は税込・最低料金です。内容や用途に応じた正式なお見積もりはご相談後にご案内します。';
 estimateTotal.textContent=estimateCurrency(result.total)+(result.min?'〜':'');
 document.querySelector('#estimate-min-note').hidden=!result.min;
 estimateBreakdown.replaceChildren(...result.lines.map(line=>{
  const li=document.createElement('li'),name=document.createElement('span'),price=document.createElement('strong');
  name.textContent=line.label;price.textContent=estimateCurrency(line.price)+(line.min?'〜':'');li.append(name,price);return li;
 }));
 estimateSplit.hidden=result.installments===1;
 estimateSplit.replaceChildren();
 if(result.installments>1){
  const heading=document.createElement('span'),amount=document.createElement('strong');
  heading.textContent=result.installments+'回払いの目安';
  amount.textContent='月々 '+estimateCurrency(result.regular)+(result.min?'〜':'');
  estimateSplit.append(heading,amount);
  if(result.final!==result.regular){
   const detail=document.createElement('span');detail.textContent='最終回 '+estimateCurrency(result.final)+(result.min?'〜':'')+'（端数調整）';estimateSplit.append(detail);
  }
 }
 estimateCopyStatus.textContent='';
}
estimateForm.addEventListener('input',renderEstimate);
estimateForm.addEventListener('change',event=>{
 const input=event.target;if(input.type==='number'){input.value=String(Math.max(0,Math.min(99,Math.floor(Number(input.value)||0))))};renderEstimate()
});
estimateForm.addEventListener('reset',()=>queueMicrotask(renderEstimate));
estimateForm.addEventListener('submit',event=>event.preventDefault());
document.querySelector('#estimate-copy').addEventListener('click',async()=>{
 const result=estimateState(),suffix=result.min?'〜':'';
 const lines=['【簡易見積もり】',...result.lines.map(line=>'・'+line.label+'：'+estimateCurrency(line.price)+(line.min?'〜':'')),'概算合計：'+estimateCurrency(result.total)+suffix];
 if(result.installments>1){lines.push('希望お支払い回数：'+result.installments+'回','月々の目安：'+estimateCurrency(result.regular)+suffix);if(result.final!==result.regular)lines.push('最終回：'+estimateCurrency(result.final)+suffix)}else lines.push('希望お支払い回数：1回');
 lines.push(estimatePlans[estimatePlan.value].options?'※一括制作料金は税込・商用利用料込みの最低料金です。':'※表示価格は税込・最低料金です。');
 lines.push('※作成日：'+estimateDate()+'（当日のみ有効）','※正式なお見積もりは、制作内容の確認後にご案内します。');
 const contents=lines.join('\n');
 try{await navigator.clipboard.writeText(contents);estimateCopyStatus.textContent='見積もり内容をコピーしました。XのDMに貼り付けてご利用ください。'}
 catch{
  const area=document.createElement('textarea');area.value=contents;area.setAttribute('aria-label','見積もり内容');area.readOnly=true;area.style.cssText='display:block;width:100%;min-height:160px;margin-top:8px;font:inherit;font-size:.85rem';estimateCopyStatus.replaceChildren(document.createTextNode('下の見積もり内容を選択してコピーしてください。'),area);area.focus();area.select();
 }
});

/* 選択した概算見積もり結果を、共有しやすいPNG画像として書き出す */
let estimateImageURL=null;
function buildEstimateImage(){
 const result=estimateState(), plan=estimatePlans[estimatePlan.value];
 const suffix=result.min?'〜':'', W=880, padding=42;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Canvas is unavailable');
 const fontFamily='Arial, "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif';
 const font=(size,weight=400)=>weight+' '+size+'px '+fontFamily;
 function wrapText(value,maxWidth,size,weight=400){
  ctx.font=font(size,weight);
  const lines=[]; let current='';
  for(const char of Array.from(String(value))){
   if(current && ctx.measureText(current+char).width>maxWidth){lines.push(current);current=char}
   else current+=char;
  }
  if(current)lines.push(current);
  return lines.length?lines:[''];
 }
 const rows=result.lines.map(line=>({name:wrapText(line.label,488,25,700),amount:estimateCurrency(line.price)+(line.min?'〜':'')}));
 const rowHeights=rows.map(row=>Math.max(60,row.name.length*34+24));
 const notes=[];
 if(result.min)notes.push('※ 「〜」は最低料金で計算しています。');
 notes.push(plan.options?'※ 一括制作料金は税込・商用利用料込みの最低料金です。':'※ 表示価格は税込・最低料金です。');
 notes.push('※ 作成日：'+estimateDate()+'（当日のみ有効）','※ 正式なお見積もりは、制作内容の確認後にご案内します。');
 const noteLines=notes.flatMap(note=>wrapText(note,W-padding*2,22));
 const paymentHeight=result.installments>1&&result.final!==result.regular?152:116;
 const H=172+rowHeights.reduce((sum,n)=>sum+n,0)+128+paymentHeight+noteLines.length*31+72;
 const scale=2;
 canvas.width=W*scale; canvas.height=H*scale;
 ctx.scale(scale,scale);
 const ink='#26384a',muted='#536776',line='#e7d6de',pink='#ee9fb1',blue='#6999f6';
 function text(str,x,y,size=25,weight=400,color=ink,align='left'){
  ctx.font=font(size,weight);ctx.textBaseline='top';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y);
 }
 function rule(y){ctx.strokeStyle=line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(padding,y);ctx.lineTo(W-padding,y);ctx.stroke()}
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
 ctx.fillStyle=blue;ctx.fillRect(0,0,W,12);
 ctx.fillStyle=pink;ctx.fillRect(0,12,W,9);
 text('WATAWO',padding,48,24,800,muted);
 text('簡易見積もり',padding,84,43,800,ink);
 let y=156;
 rule(y);y+=16;
 rows.forEach((row,i)=>{
  row.name.forEach((part,j)=>text(part,padding,y+11+j*34,25,700));
  text(row.amount,W-padding,y+11,25,800,ink,'right');
  y+=rowHeights[i];rule(y);
 });
 ctx.fillStyle='#fce5eb';ctx.fillRect(padding,y+14,W-padding*2,100);
 text('概算合計',padding+22,y+29,24,800);
 text(estimateCurrency(result.total)+suffix,W-padding-22,y+44,48,800,ink,'right');
 y+=128;
 text('お支払い回数：'+result.installments+'回',padding,y+10,25,800);
 if(result.installments>1){
  text('月々の目安：'+estimateCurrency(result.regular)+suffix,padding,y+48,31,800);
  if(result.final!==result.regular)text('最終回：'+estimateCurrency(result.final)+suffix+'（端数調整）',padding,y+91,23,600,muted);
 }
 y+=paymentHeight;
 noteLines.forEach((note,i)=>text(note,padding,y+i*31,22,400,muted));
 text('watawo-hp.pages.dev',padding,H-37,18,600,muted);
 return canvas;
}
document.querySelector('#estimate-save-png').addEventListener('click',async()=>{
 const button=document.querySelector('#estimate-save-png');
 button.disabled=true;
 try{
  if(document.fonts?.ready)await document.fonts.ready;
  const canvas=buildEstimateImage();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('PNG export failed');
  if(estimateImageURL)URL.revokeObjectURL(estimateImageURL);
  estimateImageURL=URL.createObjectURL(blob);
  const filename='WATAWO_簡易見積もり.png';
  const a=document.createElement('a');
  a.href=estimateImageURL;a.download=filename;a.target='_blank';a.rel='noopener';
  a.style.textDecoration='underline';a.textContent='PNG画像を開く・保存する';
  estimateCopyStatus.replaceChildren(document.createTextNode('PNG画像を作成しました。自動で保存されない場合は、'),a);
  // ダウンロードを開始する。対応しない端末では上記リンクから画像を開ける。
  a.click();
 }catch(error){
  estimateCopyStatus.textContent='PNG画像を作成できませんでした。見積もり内容のコピー機能をご利用ください。';
 }finally{button.disabled=false}
});

renderEstimate();


/* 公開するお知らせは最新10件まで。初期表示は2件。 */
const newsList=document.querySelector('#news-list'),newsToggle=document.querySelector('#news-toggle');
function newsVisibleCount(total,expanded){return Math.min(total,expanded?10:2)}
const allNews=Array.from(newsList.children);
allNews.slice(10).forEach(item=>item.remove());
const recentNews=allNews.slice(0,10);
let newsExpanded=false;
function renderNews(){
 const visible=newsVisibleCount(recentNews.length,newsExpanded);
 recentNews.forEach((item,index)=>{item.hidden=index>=visible});
 newsToggle.hidden=recentNews.length<=2;
 newsToggle.textContent=newsExpanded?'閉じる':'もっと見る';
 newsToggle.setAttribute('aria-expanded',String(newsExpanded));
}
newsToggle.addEventListener('click',()=>{newsExpanded=!newsExpanded;renderNews()});
renderNews();


/* 紫・黄色・オレンジのアイスがマウスの軌跡を追いかける */
(() => {
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const palette=['#a878fc','#ffdb49','#ff9d44'];
 let canvas=null,ctx=null,particles=[],last=null,raf=0,colorIndex=0;
 let width=0,height=0,dpr=1;
 const MAX_PARTICLES=65, STEP=13;
 function resize(){
  if(!canvas)return;
  width=window.innerWidth;height=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function setup(){
  if(canvas)return true;
  canvas=document.createElement('canvas');canvas.className='cursor-star-trail';
  canvas.setAttribute('aria-hidden','true');
  ctx=canvas.getContext('2d');
  if(!ctx){canvas=null;return false}
  document.body.append(canvas);resize();window.addEventListener('resize',resize,{passive:true});
  return true;
 }
 function spawn(x,y,time){
  const size=6+Math.random()*5;
  particles.push({x:x+(Math.random()-.5)*8,y:y+(Math.random()-.5)*8,size,
   birth:time,life:570+Math.random()*290,rotation:Math.random()*Math.PI,
   spin:(Math.random()-.5)*3.5,vx:(Math.random()-.5)*26,vy:15+Math.random()*28,
   color:palette[colorIndex++%palette.length],points:Math.random()<.24?4:5});
  if(particles.length>MAX_PARTICLES)particles.splice(0,particles.length-MAX_PARTICLES);
 }
 function drawIceCream(p,age){
  const t=age/p.life, elapsed=age/1000;
  const flicker=.88+.12*Math.sin(elapsed*25+p.rotation);
  const radius=p.size*(.72+.28*Math.sin(Math.PI*t))*flicker;
  const alpha=Math.max(0,1-t)*Math.min(1,0.45+t*5);
  ctx.save();
  ctx.translate(p.x+p.vx*elapsed,p.y+p.vy*elapsed);
  ctx.rotate(Math.sin(p.rotation+elapsed*2)*.31);
  ctx.globalAlpha=alpha;ctx.lineWidth=.85;ctx.lineJoin='round';ctx.strokeStyle='rgba(255,255,255,.95)';
  // ワッフルコーン
  ctx.beginPath();ctx.moveTo(-radius*.63,-radius*.05);ctx.lineTo(radius*.63,-radius*.05);ctx.lineTo(0,radius*1.25);ctx.closePath();
  ctx.fillStyle='#dca35e';ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-radius*.33,radius*.23);ctx.lineTo(radius*.17,radius*.77);ctx.moveTo(radius*.31,radius*.24);ctx.lineTo(-radius*.16,radius*.76);
  ctx.lineWidth=.65;ctx.strokeStyle='#b4783c';ctx.stroke();
  // 丸いアイスのスクープ
  ctx.beginPath();ctx.arc(0,-radius*.43,radius*.72,Math.PI,Math.PI*2);ctx.bezierCurveTo(radius*.86,radius*.02,radius*.53,radius*.24,radius*.33,radius*.05);ctx.bezierCurveTo(radius*.17,radius*.29,-radius*.17,radius*.29,-radius*.33,radius*.05);ctx.bezierCurveTo(-radius*.53,radius*.24,-radius*.86,radius*.02,-radius*.72,-radius*.43);ctx.closePath();
  ctx.fillStyle=p.color;ctx.fill();ctx.lineWidth=.85;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.stroke();
  ctx.beginPath();ctx.arc(-radius*.25,-radius*.68,radius*.11,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fill();
  ctx.restore();
 }
 function frame(now){
  raf=0;if(!ctx)return;
  ctx.clearRect(0,0,width,height);
  particles=particles.filter(p=>now-p.birth<p.life);
  for(const p of particles)drawIceCream(p,Math.max(0,now-p.birth));
  if(particles.length&&!reduced.matches)raf=requestAnimationFrame(frame);
 }
 function stop(){
  last=null;particles=[];
  if(raf){cancelAnimationFrame(raf);raf=0}
  if(ctx)ctx.clearRect(0,0,width,height);
 }
 window.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse'||document.hidden)return;
  if(!setup())return;
  const now=performance.now(),x=e.clientX,y=e.clientY;
  if(!last){last={x,y};spawn(x,y,now)}
  else{
   const dx=x-last.x,dy=y-last.y,distance=Math.hypot(dx,dy);
   if(distance<STEP)return;
   // 長い移動でも星の数を制限し、軽快に追従させる
   const count=Math.min(5,Math.floor(distance/STEP));
   for(let i=1;i<=count;i++){const f=i/(count+1);spawn(last.x+dx*f,last.y+dy*f,now)}
   last={x,y};
  }
  if(!raf)raf=requestAnimationFrame(frame);
 },{passive:true});
 document.addEventListener('pointerleave',()=>{last=null});
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 if(reduced.addEventListener)reduced.addEventListener('change',stop);
 else if(reduced.addListener)reduced.addListener(stop);
})();
