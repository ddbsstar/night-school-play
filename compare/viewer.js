'use strict';
const albums=[{"name":"建筑与楼梯","shots":[["104","家属院","after-home","before-home"],["104","校园楼梯","after-schstairs","before-schstairs"],["104","学校上楼落点","after-sch2","before-sch2"],["104","医院双跑梯","after-hosp2","before-hosp2"],["104","阿海家","after-flat","before-flat"],["104","住宅上楼落点","after-flat2","before-flat2"],["104","果园小卖部","after-orchard","before-orchard"],["104","旧船棚","after-shed","before-shed"],["104","福来路","after-town","before-town"],["104","船工面馆","after-eat","before-eat"],["104","南湾弃车","after-pier","before-pier"],["104","市二医院","after-clinic","before-clinic"],["104","学校前院","after-school","before-school"]]},{"name":"双岛景观","shots":[["103","南渔湾","quay-wide","before-jetty"],["103","灌溉水田","farm-wide","before-paddy"],["103","滨江石桥","after-river","before-river"],["103","东坡果园","east-orchard","before-east"],["103","海上养殖","quay-dusk","before-estuary"],["103","村道岔路","crossroad","before-fork"],["103","青屿大桥","after-span","before-span"],["103","北郊水库","after-lake","before-lake"],["103","港湾入口","after-dock","before-dock"],["103","南麓稻田","after-farm","before-farm"],["103","南街西口","after-road","before-road"],["103","守灯岬","after-bay","before-bay"],["103","农田小路","after-field","before-field"],["103","滨江水道","canal","before-canal"]]},{"name":"南街","shots":[["102","店门街景","south-day","before-shop"],["102","渔港路口","south-west","before-west"],["102","停车场","south-reverse","before-reverse"]]},{"name":"实机图集","shots":[["104","临时分诊","hospital-tent"],["104","雨中家属院","rain-town"],["104","废弃路口","check-point"],["104","入夜","night-shed"],["104","栈桥","rain-bay"],["104","二楼试玩","play-stairs"],["104","钢木楼梯","play-ramp"],["104","果园试玩","play-orchard"],["104","城区试玩","play-town"],["104","海岸试玩","play-wreck"],["103","冷雨","quay-squall"],["103","栈桥试玩","quay-live"],["103","菜地试玩","farm-live"],["103","石桥试玩","river-live"],["103","西岬海岸","cape"],["102","黄昏","south-dusk"],["102","雨夜","rain-watch"],["102","手电","rain-live"],["102","东街","east-alert"],["102","渔具铺","fish-market"],["102","卫生室","south-clinic"],["102","旧船棚","south-shed"],["102","米铺","island-mill"],["102","便利店","shop-wide"]]}];
const dims={'104':[1060,572],'103':[1024,562],'102':[1200,650]};
const $=sel=>document.querySelector(sel),node=name=>document.createElement(name),cl=document.body.classList;
const view=$('#view'),frame=$('#frame'),wipe=$('#wipe'),rail=$('#rail'),picker=$('#picker'),statusBox=$('#status');
const modes=[...document.querySelectorAll('[data-key]')];
let cat=-1,idx=0,token=0,cut=40,choice='wipe',mode='wipe',hideTimer,waitTimer,down=null;
const nn=n=>String(n).padStart(2,'0');
const label=v=>'V10.'+String(v).slice(-1);
const current=()=>albums[cat].shots[idx];
const key=([f,,id])=>f+'-'+id;
const thumb=s=>'thumb/'+key(s)+'.webp';
const focus=()=>cl.contains('focus-mode');
const select=(el,ok)=>el.setAttribute('aria-pressed',String(ok));
function size(){
 if(cat===-1)return;
 const [w,h]=dims[current()[0]],ww=view.clientWidth,hh=view.clientHeight;
 const pair=mode==='side', stack=pair&&ww/hh<w/h;
 const v=current()[0];
 modes[0].textContent=(pair?(stack?'上 ':'左 '):'')+label(Number(v)-1);
 modes[2].textContent=(pair?(stack?'下 ':'右 '):'')+label(v);
 const scale=Math.min((ww-(pair&&!stack?4:0))/w/(pair&&!stack?2:1),(hh-(stack?4:0))/h/(stack?2:1));
 frame.style.width=(w*scale*(pair&&!stack?2:1)+(pair&&!stack?4:0))+'px';
 frame.style.height=(h*scale*(stack?2:1)+(stack?4:0))+'px';
 frame.classList.toggle('stack',stack);
}
new ResizeObserver(size).observe(view);
function setCut(p){
 cut=Math.max(0,Math.min(100,p));
 frame.style.setProperty('--cut',cut+'%');
 wipe.setAttribute('aria-valuenow',Math.round(cut));
 wipe.setAttribute('aria-valuetext','旧版 '+Math.round(cut)+'%，新版 '+(100-Math.round(cut))+'%');
}
function applyMode(){
 const [v,,,before]=current();
 mode=before?choice:'new';
 frame.dataset.mode=mode;
 view.classList.toggle('paired',mode==='side');
 $('.mode').hidden=!before;
 $('#version').hidden=!!before;
 $('#version').textContent=label(v);
 for(const b of modes)select(b,b.dataset.key===mode);
 size();
}
function pickMode(m){
 if(m==='wipe'&&(mode==='wipe'||cut<3||cut>97))setCut(40);
 choice=m;applyMode();wake();
}
modes.forEach(btn=>btn.onclick=()=>pickMode(btn.dataset.key));
function thumbActive(){
 const active=rail.children[idx];
 for(const el of rail.children)select(el,el===active);
 if(!active||!rail.clientWidth)return;
 const a=active.getBoundingClientRect(),r=rail.getBoundingClientRect();
 if(a.left<r.left||a.right>r.right)rail.scrollLeft+=a.left-r.left+(a.width-r.width)/2;
 if(a.top<r.top||a.bottom>r.bottom)rail.scrollTop+=a.top-r.top+(a.height-r.height)/2;
}
function fillRail(){
 rail.replaceChildren();
 albums[cat].shots.forEach((s,i)=>{
   const b=node('button'),im=new Image(),text=node('span');
   im.alt='';im.loading='lazy';im.draggable=false;im.src=thumb(s);b.className='thumb';text.textContent=s[1];
   b.append(im,text);b.onclick=()=>go(cat,i);rail.append(b);
 });
 rail.scrollLeft=0;rail.scrollTop=0;
}
function load(v,id,cls,title){
 return new Promise((resolve,reject)=>{
 const im=new Image();im.className=cls;im.alt=title;im.draggable=false;im.decoding='async';
 im.onload=async()=>{try{await im.decode()}catch{}resolve(im)};
 im.onerror=reject;im.fetchPriority='high';im.src='img/'+v+'/'+id+'.png';
 });
}
async function go(c,i){
 const ticket=++token,changed=cat!==c;
 cat=c;idx=i;const shot=current(),[v,title,now,before]=shot;
 if(changed)fillRail();
 const slug=key(shot);
 picker.value=slug;
 if(location.hash!=='#'+slug){try{history.replaceState(null,'','#'+slug)}catch{}}
 [...$('#albums').children].forEach((b,j)=>select(b,j===cat));
 $('#num').textContent=nn(idx+1);
 $('#total').textContent=nn(albums[c].shots.length);
 $('#title').textContent=title;
 $('#detail').textContent=/上楼落点/.test(title)?'同一操作 · 落点不同':'';
 document.title=title+' · 末日便利店实机对比';
 frame.classList.add('loading');
 clearTimeout(waitTimer);
 statusBox.hidden=true;$('#retry').hidden=true;
 statusBox.classList.add('waiting');$('#status span').textContent='加载实机原图';
 waitTimer=setTimeout(()=>statusBox.hidden=false,160);
 if(cut<2||cut>98)setCut(40);
 applyMode();thumbActive();wake();
 try{
   const requests=[load(v,now,'new',title+' '+label(v))];
   if(before)requests.push(load(v,before,'old',title+' '+label(Number(v)-1)));
   const images=await Promise.all(requests);
   if(ticket!==token)return;
   clearTimeout(waitTimer);statusBox.hidden=true;
   frame.replaceChildren(...images,wipe);frame.classList.remove('loading');
 }catch{
   if(ticket!==token)return;
   clearTimeout(waitTimer);statusBox.hidden=false;statusBox.classList.remove('waiting');
   $('#status span').textContent='原图未能加载';$('#retry').hidden=false;
 }
}
function delta(d){
 const n=albums[cat].shots.length;go(cat,(idx+d+n)%n);
}
function jump(slug){
 for(let c=0;c<albums.length;c++){
   const i=albums[c].shots.findIndex(s=>key(s)===slug);
   if(i>=0)return go(c,i);
 }
 return go(0,0);
}
albums.forEach(({name,shots},i)=>{
 const btn=node('button'),num=node('b');btn.textContent=name;num.textContent=nn(shots.length);btn.append(num);
 btn.onclick=()=>go(i,0);$('#albums').append(btn);
 const group=node('optgroup');group.label=name;
 shots.forEach(s=>group.append(new Option(s[1]+' · '+label(s[0]),key(s))));
 picker.append(group);
});
picker.onchange=()=>jump(picker.value);
window.onhashchange=()=>jump(location.hash.slice(1));
$('#prev').onclick=()=>delta(-1);$('#next').onclick=()=>delta(1);
$('#retry').onclick=()=>go(cat,idx);
rail.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&rail.scrollWidth>rail.clientWidth){
 e.preventDefault();rail.scrollLeft+=e.deltaY;
 }
},{passive:false});
function coordinate(e){const rect=wipe.getBoundingClientRect();setCut((e.clientX-rect.left)/rect.width*100)}
wipe.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 wipe.setPointerCapture(e.pointerId);down={x:e.clientX,moved:false};if(!focus())coordinate(e);
};
wipe.onpointermove=e=>{
 if(down&&wipe.hasPointerCapture(e.pointerId)){
   if(Math.abs(e.clientX-down.x)>3)down.moved=true;
   if(down.moved){coordinate(e);if(focus())cl.add('hide')}
 }
};
wipe.onpointerup=e=>{if(!down)return;if(down.moved||!focus())coordinate(e);else wake();down=null};
wipe.onlostpointercapture=()=>down=null;
function wake(){
 clearTimeout(hideTimer);cl.remove('hide');
 if(focus())hideTimer=setTimeout(()=>{if(focus())cl.add('hide')},2450);
}
function setFull(on){
 cl.toggle('focus-mode',on);wake();size();requestAnimationFrame(thumbActive);
}
async function toggleFull(){
 if(focus()){
   if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}}
   setFull(false);
 }else{
   setFull(true);
   try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}
 }
}
document.addEventListener('fullscreenchange',()=>setFull(!!document.fullscreenElement));
$('#full').onclick=$('#zoom').onclick=$('#leave').onclick=toggleFull;
view.addEventListener('pointerdown',e=>{if(focus()&&!wipe.contains(e.target))wake()});
document.addEventListener('pointermove',e=>{if(focus()&&!down&&e.pointerType==='mouse')wake()});
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target===picker)return;
 if(e.key==='Escape'&&focus()){toggleFull();return}
 if(e.key.toLowerCase()==='f'){toggleFull();return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;
    if((e.target===wipe||e.shiftKey)&&mode==='wipe')setCut(cut+5*d);else delta(d);
 }else if(e.target===wipe&&(e.key==='Home'||e.key==='End')){
    e.preventDefault();setCut(e.key==='Home'?0:100);
 }else if(current()[3]&&['1','2','3','4'].includes(e.key))pickMode(modes[Number(e.key)-1].dataset.key);
});
jump(location.hash.slice(1));
