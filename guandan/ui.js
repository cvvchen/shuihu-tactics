"use strict";
const $=s=>document.querySelector(s), svg={
book:'M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21',
settings:'M10 2h4l.6 2.5 2.3 1.3 2.5-.7 2 3.5-1.9 1.8v3.2l1.9 1.8-2 3.5-2.5-.7-2.3 1.3L14 22h-4l-.6-2.5-2.3-1.3-2.5.7-2-3.5 1.9-1.8v-3.2L2.6 8.6l2-3.5 2.5.7 2.3-1.3z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
bars:'M4 19v-4h2v4zM11 19V10h2v9zM18 19V5h2v14z',down:'m6 9 6 6 6-6',
on:'M11 4 5 9H2v6h3l6 5z M15 9q3 3 0 6M18 5q7 7 0 14',off:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m-6 0 6-6',
cards:'M9 4h11v16H9zM6 6 2 7l4 13M12 12l2.5-3 2.5 3-2.5 3z',
sort:'M8 4h11l3 14-11 2zM6 6 2 8l5 13M13 9h4m-3 4h4',
history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',
hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 4h4M12 17v-5l2-2m-2 2-2-2',
close:'m6 6 12 12M6 18 18 6',play:'M5 12h14m-6-6 6 6-6 6',pause:'M8 5v14m8-14v14'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+svg[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const key='yaJiGDv1',diff=['入门','进阶','高手'],pace=['舒缓','标准','快速'];
let save;try{save=JSON.parse(localStorage.getItem(key))}catch{}
let cfg=save?.cfg||{d:1,speed:1,sound:true,auto:false,sort:0},G=save?.G||deal();
let sel=[],timer,ac,drag,advice=[],idx=0,choices=[],lastKey='',dialogType='',hasStorage=true;
const dialog=$('#modal');
function persist(){try{localStorage.setItem(key,JSON.stringify({G,cfg}))}catch{hasStorage=false}}
function audioStart(){if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()}
function tick(type=0){
 if(!cfg.sound||!ac)return;
 let n=ac.currentTime,s=ac.createOscillator(),gain=ac.createGain(),f=[620,300,155,940][type];
 s.frequency.setValueAtTime(f,n);s.frequency.exponentialRampToValueAtTime(f*(type===3?1.25:.55),n+.07);
 gain.gain.setValueAtTime(.035,n);gain.gain.exponentialRampToValueAtTime(.0001,n+(type===3?.32:.1));
 s.connect(gain).connect(ac.destination);s.start();s.stop(n+.33)
}
const your=()=>G.stage==='play'&&G.turn===0;
const offer=()=>G.stage==='gift'?gifts(G.h[0],G.L):G.stage==='return'?returns(G.h[0],G.L):[];
function face(c,mini=false){
 let r=rank(c),s=suit(c),j=r>14,l=r===G.L,red=j?r===16:s%2;
 return '<div class="card'+(red?' red':'')+(j?' joker':'')+(l?' level':'')+(wild(c,G.L)?' wild':'')+'" '+(mini?'':'role="button" tabindex="0" data-card="'+c+'"')+' aria-label="'+cardName(c)+(wild(c,G.L)?'逢人配':l?'级牌':'')+'"><div class="idx">'+(j?label[r][0]+'<br>王':r===10?'<span class="ten">10</span>':label[r])+'<span class="pip">'+(j?'♛':marks[s])+'</span></div><span class="water">'+(j?'♛':marks[s])+'</span>'+(l?'<span class="tag">'+(wild(c,G.L)?'配':'级')+'</span>':'')+'</div>'
}
const pile=a=>'<div class="stack">'+a.map(c=>face(c,true)).join('')+'</div>';
function handOrder(){
 let h=G.h[0].slice(),L=G.L;
 const count=c=>h.filter(x=>rank(x)===rank(c)).length;
 return h.sort((a,b)=>(cfg.sort?count(b)-count(a):0)||val(b,L)-val(a,L)||Number(wild(b,L))-Number(wild(a,L))||suit(a)-suit(b)||a-b)
}
function hand(){
 let h=handOrder(),el=$('#hand'),w=el.clientWidth,cw=parseFloat(getComputedStyle(el).getPropertyValue('width'));
 el.innerHTML=h.map(c=>face(c)).join('');
 if(!h.length){el.innerHTML='<div class="done">您已出完手牌 · '+titles[G.order.indexOf(0)]+'</div>';return}
 cw=el.firstChild.offsetWidth;
 let two=matchMedia('(max-width:760px) and (orientation:portrait)').matches&&h.length>13;
 let rows=two?[h.slice(0,Math.ceil(h.length/2)),h.slice(Math.ceil(h.length/2))]:[h];
 let k=0;
 for(let [y,row] of rows.entries()){
  let gap=row.filter((c,i)=>i&&rank(c)!==rank(row[i-1])).length;
  let step=Math.min(cw*.62,(w-cw)/Math.max(1,row.length-1+gap*.13));
  let x=(w-cw-step*(row.length-1+gap*.13))/2;
  row.forEach((c,i)=>{
   if(i&&rank(c)!==rank(row[i-1]))x+=step*.13;
   let a=el.children[k++];a.style.left=x+'px';a.style.bottom=two&&!y?'calc(var(--ch)*.78)':'0';
   a.style.fontSize=Math.min(cw*.36,step*.85)+'px';
   a.firstChild.style.width=(step-1)+'px';x+=step
  })
 }
 paint()
}
function paint(){
 let avail=offer();
 for(let el of $('#hand').querySelectorAll('[data-card]')){
  let c=+el.dataset.card,yes=sel.includes(c);
  el.classList.toggle('selected',yes);el.setAttribute('aria-pressed',yes);
  el.classList.toggle('muted',!!avail.length&&!avail.includes(c));el.classList.toggle('offer',avail.includes(c)&&!yes)
 }
}
function seat(i){
 let el=$('#p'+i),n=G.h[i].length,active=G.stage==='play'&&G.turn===i;
 el.classList.toggle('active',active);
 let pass=!!G.last&&G.passes&&G.history.slice(-G.passes).some(x=>x.p===i);
 el.innerHTML='<div class="avatar face'+i+'"></div><div class="info"><div class="who">'+(i?players[i]:'我')+(i===2?'<small>对家</small>':'')+'</div><div class="counter '+(n<=5?'warn':'')+'">'+(n?icon('cards')+n:titles[G.order.indexOf(i)])+'</div></div>'+(pass?'<span class="bubble">过牌</span>':'')
}
function btn(k,t,disabled=false,css=''){
 return '<button data-act="'+k+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
}
function message(t){$('#notice').textContent=t}
function describe(){
 if(offer().length)return message((G.stage==='gift'?'选择最大非配牌进贡':'选择一张亮牌还牌')+(sel.length?' · '+cardName(sel[0]):''));
 if(G.stage==='ready')return message('本副进贡');
 if(!your()){message(G.stage!=='play'?'本副结束':players[G.turn]+(G.wind?'接风':G.last?'正在思考':'领出'));return}
 if(sel.length){
  let a=moves(sel,G.L,G.last,true).sort((a,b)=>b.z-a.z||b.v-a.v);
  message(a.length?(desc(a[0])+(a.length>1?' · 可选牌型':'')):moves(sel,G.L,null,true).length?'未能压过桌面牌':'请调整所选牌型')
 }else message(G.wind?'对家已走，您接风':G.last?'轮到您跟牌':'请您领出')
}
function toolbar(){
 $('#difficulty').innerHTML=icon('bars')+diff[cfg.d]+icon('down');
 $('#sound').innerHTML=icon(cfg.sound?'on':'off');$('#sound').title=cfg.sound?'关闭音效':'打开音效';
 $('#sort').innerHTML=icon('sort')+(cfg.sort?'按点数':'理牌');
 $('#round').textContent='第 '+G.no+' 副';
 $('#score').innerHTML='<span>我方 <b>'+label[G.levels[0]]+'</b></span><strong>打 <em>'+label[G.L]+'</em></strong><span><b>'+label[G.levels[1]]+'</b> 对方</span>'
}
function render(){
 clearTimeout(timer);drag=null;persist();toolbar();range(4).forEach(seat);
 let L=G.last,k=G.no+'-'+(L?G.history.length-G.passes:'free'+G.turn)+G.stage;
 if(k!==lastKey){
  lastKey=k;
  let html=L?pile(L.c)+'<div class="trickLabel">'+players[G.who]+'　·　'+desc(L)+'</div>':'<div class="waiting">'+(G.wind?'接 风':G.turn?players[G.turn]+'领出':'我方领出')+'</div>';
  if(G.stage==='gift'||G.stage==='return'||G.stage==='ready')html='<div class="waiting">'+(G.trade.length===2?'双下进贡':'进贡还牌')+'</div><div class="trickLabel">'+G.trade.map(e=>players[e.p]+' 贡 '+(e.p===0?'':cardName(e.g))+' 给 '+players[e.to]).join('<br>')+'</div>';
  $('#trick').innerHTML=html
 }
 let a=$('#actions');
 if(G.stage==='play'){
  a.innerHTML=!G.h[0].length?btn('fast','快进至结算',false,'gold'):cfg.auto?btn('auto','取消托管',false,'gold'):btn('pass','过牌',!your()||!L)+btn('hint',icon('hint')+'提示',!your())+btn('play','出牌',!your(),'gold')
 }else if(G.stage==='over'||G.stage==='won')a.innerHTML=btn('result','查看结算',false,'gold');
 else a.innerHTML=btn('trade',G.stage==='gift'?'确认进贡':G.stage==='return'?'确认还牌':'查看进还贡',false,'gold');
 hand();describe();run()
}
function resetPick(){sel=[];advice=[];idx=0}
function play(m){
 if(G.stage!=='play')return;
 const mine=your();advance(G,m);tick(m?(m.z?3:1):2);if(mine||G.stage!=='play')resetPick();
 if(G.stage!=='play')cfg.auto=false;
 render();
 if(G.stage==='over'||G.stage==='won')result()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else run()});
function run(){
 clearTimeout(timer);
 if(document.hidden||dialog.open||G.stage!=='play'||your()&&!cfg.auto)return;
 timer=setTimeout(()=>{
  let m=ai(view(G,G.turn),G.turn===2||G.turn===0?2:cfg.d);
  play(m)
 },[1550,960,405][cfg.speed]+(!G.last?210:0))
}
function hint(){
 if(!your())return;
 if(!advice.length){
  let v=view(G,0),best=ai(v,2),a=priority(v,2);
  advice=[best,...a.filter(m=>m&&(!best||!same(best,m)))];idx=0
 }
 let m=advice[idx++%advice.length];sel=m?m.c.slice():[];paint();describe();
 if(!m)message(advice.length===1?'无牌可压，请过牌':G.who===2?'建议让牌给对家':'建议过牌，保留实力')
}
function submit(){
 if(!your())return;
 if(!sel.length){message('请先选牌，或点击提示');return}
 choices=moves(sel,G.L,G.last,true).sort((a,b)=>b.z-a.z||b.v-a.v);
 if(!choices.length)return describe();
 if(choices.length===1)return play(choices[0]);
 modal('声明牌型','<p>这组牌有多种合法打法，请选择本次使用的牌型。</p><div class="options">'+choices.map((m,i)=>btn('choose-'+i,desc(m))).join('')+'</div>','choose')
}
function select(c){
 if(offer().length){if(!offer().includes(c))return;sel=[c]}
 else if(G.stage==='play'&&!cfg.auto){sel=sel.includes(c)?sel.filter(x=>x!==c):sel.concat(c);advice=[]}
 paint();describe();tick()
}
const area=$('#hand');
area.addEventListener('pointerdown',e=>{
 let el=e.target.closest('[data-card]');if(!el||e.button!==0)return;
 audioStart();
 if(G.stage!=='play'||cfg.auto){select(+el.dataset.card);return}
 drag={start:[...area.children].indexOf(el),prev:sel.slice(),id:e.pointerId};
 area.setPointerCapture(e.pointerId);select(+el.dataset.card)
});
area.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let a=[...area.children],n=a.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-card]'));
 if(n<0||n===drag.end)return;
 drag.end=n;let opt=a.slice(Math.min(n,drag.start),Math.max(n,drag.start)+1).map(x=>+x.dataset.card);
 sel=drag.prev.filter(c=>!opt.includes(c)).concat(opt.filter(c=>!drag.prev.includes(c)));paint();describe()
});
for(let type of ['pointercancel','pointerup','lostpointercapture'])area.addEventListener(type,()=>drag=null);
area.oncontextmenu=e=>{e.preventDefault();resetPick();paint();describe()};
window.addEventListener('resize',hand);
function modal(title,html,type){
 clearTimeout(timer);dialogType=type;
 $('#panel').innerHTML='<div class="line"><h2 id="dialogTitle">'+title+'</h2>'+btn('close',icon('close'),false,'close')+'</div><div class="body">'+html+'</div>';
 $('.close').setAttribute('aria-label','关闭');
 if(!dialog.open)dialog.showModal();
 $('.body').scrollTop=0
}
function close(){dialog.close();dialogType='';run()}
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
dialog.onclick=e=>{if(e.target===dialog)close()};
function levels(){
 modal('对手难度','<p>两位对手按所选难度出牌，对家始终采用高手策略。更改后下一手生效。</p><div class="options">'+diff.map((s,i)=>btn('d-'+i,'<b>'+s+'</b><span>'+['优先出小牌，偶尔保留可出的牌。','评估拆牌代价，留炸弹、给队友让牌。','记录已出牌，规划收尾，残局抽样推演。'][i]+'</span>',false,cfg.d===i?'checked':'')).join('')+'</div><p class="sub">所有电脑只使用自己的手牌和公开信息。</p>','difficulty')
}
function settings(){
 modal('牌局暂停','<h3>出牌速度</h3><div class="choices">'+pace.map((n,i)=>btn('s-'+i,n,false,cfg.speed===i?'checked':'')).join('')+'</div><div class="options">'+btn('difficulty','对手难度　'+diff[cfg.d])+btn('auto',cfg.auto?'取消托管':'交给电脑托管',G.stage!=='play'||!G.h[0].length)+btn('rules','玩法规则')+btn('new','重新开局')+'</div><p class="sub">'+(hasStorage?'已自动保存。用同一浏览器打开可继续本局。':'当前浏览器不支持保存，刷新将丢失进度。')+'</p>'+btn('close','继续牌局',false,'action gold'),'settings')
}
function rules(){
 modal('掼蛋规则','<h3>四人对局 · 先过 A 获胜</h3><p>两副牌共 108 张，每人 27 张。您与云山搭档，对抗红袖和松风。首副随机领出，按逆时针轮转。可以过牌，其他人压过后您仍可再跟。无人再压时，最后出牌者领出。若他已走完，由搭档接风。</p><h3>点数与逢人配</h3><p>大王 ＞ 小王 ＞ 级牌 ＞ A 至 2（跳过级牌）。红心级牌标为「配」，可替代任意非王牌，单出按级牌计算。连牌中级牌按原点数，A 可作 1 或 14，不能跨过 A 拼接。</p><h3>普通牌型</h3><p>只可同型压大。单张、对子、三张、三带二（只比三张，另带不同点数的对子）、五张顺子、三连对、钢板（两组相邻三张）。如 A2345、AA2233、AAA222 分别是最小的三种连牌。</p><h3>炸弹从大到小</h3><p>四大天王 ＞ 六张及以上同点炸弹 ＞ 五张同花顺 ＞ 五张炸弹 ＞ 四张炸弹 ＞ 普通牌。炸弹先比张数，同张数比点数。同花顺按顺子点数比较。配牌有多种解释时可选定打法。</p><h3>升级与过 A</h3><p>从 2 开始，头游一方升级。搭档二游升 3 级（双下），三游升 2 级，末游升 1 级。最高停在 A。正在打本方 A 时拿头游且搭档非末游即赢得整局，否则保留 A 等待下次机会。</p><h3>进贡、还牌与抗贡</h3><p>末游进贡最大牌（红心级牌除外），头游还不大于 10 的牌，级牌按级牌大小。若全超出则还最小牌。双下时两人都贡，头游拿大牌，二游拿小牌，同大时顺时针进贡，分别对应还牌。给头游进贡者先出。</p><p>本桌采用双大王抗贡。单下时末游有两张大王，双下时两人合持两张大王，免贡并由头游先出。</p><h3>便捷操作</h3><p>点选或在牌面横向滑选，再点一次取消。反复点提示可切换打法，理牌可在按张数、按点数间切换。回车出牌、空格过牌、Esc 取消选择。点设置可暂停。</p><p class="sub">依据《竞技掼蛋竞赛规则（试行）》的核心打法，采用不限副数、过 A 结束的休闲赛制。等点贡牌可自选花色，电脑自动处理。首副简化为随机先手。</p>','rules')
}
function scoreText(r){return teams[r.a]+(r.win?'过 A 成功':r.old===14?'留在 A':'从 '+label[r.old]+' 升至 '+label[r.now])}
function record(){
 let pool=unseen(view(G,0)),ranks=[16,15,G.L,...range(13).map(i=>14-i).filter(r=>r!==G.L)];
 let data='<h3>外面还剩</h3><div class="counterGrid">'+ranks.map(r=>'<div><b>'+label[r]+'</b><span>'+pool.filter(c=>rank(c)===r).length+'</span></div>').join('')+'</div><p class="sub">已扣除您的手牌和所有已出牌。</p><h3>第 '+G.no+' 副 · 最近在前</h3>';
 data+=G.history.slice().reverse().map(({p,m})=>'<div class="entry"><b>'+players[p]+'</b><span>'+(m?m.c.map(cardName).join(' '):'')+'</span><small>'+desc(m)+'</small></div>').join('')+'<p>'+G.notes.join('<br>')+'</p>';
 if(G.record.length)data+='<h3>历副成绩</h3>'+G.record.slice().reverse().map(r=>'<p>第 '+r.no+' 副　'+scoreText(r)+'</p>').join('');
 modal('牌谱',data,'history')
}
function result(){
 let r=G.record.at(-1),won=G.stage==='won',dbl=r.delta===3;
 modal(won?(r.a?'对方过 A':'我方过 A'):'第 '+G.no+' 副结算','<div class="outcome">'+scoreText(r)+'</div>'+r.order.map((p,i)=>'<div class="entry"><b>'+(dbl&&i>1?'双下':titles[i])+'</b><span>'+players[p]+'</span><small>'+teams[team(p)]+'</small></div>').join('')+'<p>我方 '+label[G.levels[0]]+' 级　·　对方 '+label[G.levels[1]]+' 级</p>'+btn('next',won?'再来一局':'下一副',false,'gold action')+btn('history','查看牌谱',false,'plain'),'result')
}
function next(){
 close();resetPick();cfg.auto=false;G=deal(G.stage==='won'?null:G);lastKey='';render();
 if(G.stage==='play')modal('双大王抗贡','<p>'+G.notes[0]+'</p>'+btn('close','开始出牌',false,'action gold'),'trade');
 else if(G.stage==='ready')trade();
 else{sel=offer().slice(0,1);paint();describe()}
}
function trade(){
 if(G.stage!=='ready'&&!offer().includes(sel[0]))return message('请选择一张亮牌');
 exchange(G,sel[0]);resetPick();render();modal('进还贡完成','<p>'+G.notes.join('<br>')+'</p>'+btn('close','开始出牌',false,'action gold'),'trade')
}
function action(k){
 let [name,num]=k.split('-');
 switch(name){
 case 'choose':close();play(choices[+num]);break;
 case 'trade':trade();break;
 case 'next':next();break;
 case 'close':close();break;
 case 'play':submit();break;
 case 'pass':if(your()&&G.last)play(null);break;
 case 'hint':hint();break;
 case 'sort':cfg.sort=1-cfg.sort;toolbar();hand();persist();break;
 case 'history':record();break;
 case 'rules':rules();break;
 case 'settings':settings();break;
 case 'difficulty':levels();break;
 case 'sound':cfg.sound=!cfg.sound;toolbar();persist();tick();break;
 case 'd':cfg.d=+num;toolbar();persist();close();break;
 case 's':cfg.speed=+num;persist();settings();break;
 case 'new':modal('重新开局','<p>本局进度会清除，双方从 2 重新开始。</p><div class="choices">'+btn('close','继续当前局')+btn('restart','确认开局',false,'checked')+'</div>','reset');break;
 case 'restart':close();resetPick();cfg.auto=false;G=deal();lastKey='';render();break;
 case 'auto':cfg.auto=!cfg.auto;close();resetPick();render();break;
 case 'fast':while(G.stage==='play')advance(G,ai(view(G,G.turn),G.turn===2?2:cfg.d));render();result();break;
 case 'result':result();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;if(e.detail)b.blur();
 audioStart();action(b.dataset.act)
});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.repeat)return;
 if(e.key==='Escape'){resetPick();paint();describe();return}
 if(e.target.dataset.card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+e.target.dataset.card);return}
 if(!your()||cfg.auto||e.target.tagName==='BUTTON')return;
 if(e.key==='Enter'&&sel.length){e.preventDefault();submit()}
 if(e.key===' '){e.preventDefault();if(G.last)play(null)}
});
render();
if(G.stage==='won'||G.stage==='over')result();
else if(offer().length){sel=offer().slice(0,1);paint();describe()}
