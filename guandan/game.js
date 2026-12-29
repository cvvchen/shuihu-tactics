"use strict";
const range=n=>Array.from({length:n},(_,i)=>i), deck=range(108);
const rank=c=>c%54>=52?c%54-37:2+Math.floor(c%54/4), suit=c=>(c%54)%4;
const marks=['♠','♥','♣','♦'], label=['','A','2','3','4','5','6','7','8','9','10','J','Q','K','A','小王','大王'];
const cardName=c=>(rank(c)<15?marks[suit(c)]:'')+label[rank(c)];
const wild=(c,L)=>rank(c)===L&&suit(c)===1, power=(r,L)=>r===L?15:r>=15?r+1:r;
const val=(c,L)=>power(rank(c),L),team=p=>p%2, mate=p=>(p+2)%4;
const players=['您','红袖','云山','松风'], titles=['头游','二游','三游','末游'], teams=['我方','对方'];
const kinds=['单张','对子','三张','三带二','顺子','三连对','钢板','炸弹','同花顺','四大天王'];
function desc(m){
 if(!m)return '过牌';
 let {t,r,c,b}=m;
 return t===9?kinds[t]:t===7?c.length+'炸 · '+label[r]:t===3?label[r]+' 带 '+label[b]:t>=4?kinds[t]+' · '+label[r-(t===5?2:t===6?1:4)]+'–'+label[r]:kinds[t]+' · '+label[r];
}
function beats(m,last){
 if(!last)return true;
 return m.z!==last.z?m.z>last.z:m.t===last.t&&m.v>last.v;
}
// A move carries both physical card ids and its declared interpretation.
function moves(h,L,last=null,exact=false){
 const g=range(17).map(()=>[]),w=[],out=[],seen=new Set();
 for(let c of h)(wild(c,L)?w:g[rank(c)]).push(c);
 function add(t,r,c,b=0){
  if(exact&&c.length!==h.length)return;
  let z=t===9?20:t===8?5.5:t===7?c.length:0;
  let m={c,t,r,b,z,v:t>=4&&t!==7?r:power(r,L)};
  if(!beats(m,last))return;
  const k=t+'/'+r+'/'+b+'/'+c.slice().sort((a,b)=>a-b).join('.');
  if(!seen.has(k)){seen.add(k);out.push(m)}
 }
 const want=(t,n)=>(!exact||h.length===n)&&(!last||last.t===t);
 for(let r=2;r<=16;r++){
  let a=g[r],max=a.length+(r>14?0:w.length);
  if(want(0,1))for(let c of a)add(0,r,[c]);
  for(let n=2;n<=max;n++){
   if(n<4&&!want(n-1,n))continue;
   if(exact&&n!==h.length)continue;
   for(let u=Math.max(0,n-a.length);u<=Math.min(n-1,r>14?0:w.length);u++)
    add(n>=4?7:n-1,r,a.slice(0,n-u).concat(w.slice(0,u)));
  }
 }
 if(want(0,1))for(let c of w)add(0,L,[c]);
 if(w.length===2&&want(1,2))add(1,L,w.slice());
 if(g[15].length+g[16].length===4)add(9,16,g[16].concat(g[15]));
 // Match a sequence of rank requirements to the natural cards and up to two wild cards.
 function build(t,r,req,color=-1,b=0){
  let cost=0;
  for(let [p,n] of req){
   let count=color<0?g[p].length:+g[p].some(c=>suit(c)===color);
   if(p>=15&&count<n)return;
   if((cost+=Math.max(0,n-count))>w.length)return;
  }
  function step(i,cards,u){
   if(i===req.length){
    if(t===4&&!u&&cards.every(x=>suit(x)===suit(cards[0]))){
     for(let j=0;j<req.length;j++){
      let d=g[req[j][0]].find(x=>suit(x)!==suit(cards[0]));
      if(d!=null){let alt=cards.slice();alt[j]=d;add(t,r,alt,b);break}
     }
    }else add(t,r,cards,b);
    return
   }
   let [p,n]=req[i],a=color<0?g[p]:g[p].filter(c=>suit(c)===color);
   for(let k=Math.max(0,n-a.length);k<=Math.min(n,p>=15?0:w.length-u);k++)
    step(i+1,cards.concat(a.slice(0,n-k),w.slice(u,u+k)),u+k)
  }
  step(0,[],0)
 }
 if(h.length>=5&&want(3,5))for(let r=2;r<=14;r++)if(g[r].length+w.length>=3)
  for(let b=2;b<=16;b++)if(b!==r&&(g[b].length+(b<15?w.length:0)>=2))
   build(3,r,[[r,3],[b,2]],-1,b);
 if(h.length>=5)for(let [t,n,len] of [[4,1,5],[5,2,3],[6,3,2]]){
  if(h.length<n*len||(!want(t,n*len)&&t!==4))continue;
  for(let start=1;start+len-1<=14;start++){
   let req=range(len).map(i=>[i+start===1?14:i+start,n]),hi=start+len-1;
   if(want(t,n*len))build(t,hi,req);
   if(t===4&&(!exact||h.length===5))for(let s=0;s<4;s++)build(8,hi,req,s);
  }
 }
 return out
}
const same=(a,b)=>a.t===b.t&&a.r===b.r&&a.b===b.b&&a.c.length===b.c.length&&a.c.every(c=>b.c.includes(c));
function legal(h,L,last,m){
 return m===null?!!last:!!m.c.length&&new Set(m.c).size===m.c.length&&m.c.every(c=>h.includes(c))&&moves(m.c,L,last,true).some(x=>same(x,m)&&m.v===x.v&&m.z===x.z)
}
function shuffle(a,rand=Math.random){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function deal(prev,rand=Math.random){
 const a=shuffle(deck.slice(),rand), levels=prev?prev.levels.slice():[2,2],owner=prev?team(prev.order[0]):0,L=levels[owner];
 const G={levels,owner,L,no:prev?prev.no+1:1,h:range(4).map(i=>a.slice(i*27,i*27+27)),order:[],turn:Math.floor(rand()*4),last:null,who:-1,passes:0,history:[],notes:[],stage:'play',record:prev?prev.record:[],wind:false};
 if(prev)tribute(G,prev.order);
 else G.notes.push(players[G.turn]+'首副领出');
 return G
}
function gifts(h,L){
 let a=h.filter(c=>!wild(c,L)),v=Math.max(...a.map(c=>val(c,L)));
 return a.filter(c=>val(c,L)===v)
}
function returns(h,L){
 let a=h.filter(c=>val(c,L)<=10);
 if(a.length)return a;
 const min=Math.min(...h.map(c=>val(c,L)));
 return h.filter(c=>val(c,L)===min)
}
function tribute(G,order){
 let [first,second,third,last]=order,dbl=team(first)===team(second),from=dbl?[third,last]:[last];
 if(from.flatMap(i=>G.h[i]).filter(c=>rank(c)===16).length===2){
  G.notes.push((dbl?'双下合持':'末游持')+'两张大王，抗贡。'+players[first]+'领出');G.turn=first;return
 }
 G.trade=from.map(p=>({p,g:gifts(G.h[p],G.L)[0]})).sort((a,b)=>val(b.g,G.L)-val(a.g,G.L));
 if(dbl&&val(G.trade[0].g,G.L)===val(G.trade[1].g,G.L)&&G.trade[0].p!==(first+1)%4)G.trade.reverse();
 G.trade.forEach((e,i)=>e.to=i?second:first);
 G.turn=G.trade[0].p;
 G.stage=from.includes(0)?'gift':G.trade.some(e=>!e.to)?'return':'ready';
}
function exchange(G,chosen){
 let L=G.L;
 for(let e of G.trade){
  if(e.p===0&&chosen!=null){if(!gifts(G.h[0],L).includes(chosen))throw Error('进贡牌有误');e.g=chosen}
  let a=returns(G.h[e.to],L);
  let score=c=>G.h[e.to].filter(d=>rank(c)===rank(d)).length*12+val(c,L);
  e.back=e.to===0&&chosen!=null?chosen:a.sort((c,d)=>score(c)-score(d))[0];
  if(!a.includes(e.back))throw Error('还牌有误');
  for(let [i,c,d] of [[e.p,e.g,e.back],[e.to,e.back,e.g]])G.h[i][G.h[i].indexOf(c)]=d;
  G.notes.push(players[e.p]+' 进贡 '+cardName(e.g)+'，'+players[e.to]+' 还 '+cardName(e.back))
 }
 G.notes.push(players[G.turn]+'领出');G.stage='play'
}
function finish(G){
 let a=team(G.order[0]),idx=G.order.indexOf(mate(G.order[0])),delta=4-idx,old=G.levels[a];
 let win=old===14&&G.L===14&&G.owner===a&&idx!==3;
 G.levels[a]=Math.min(14,old+delta);
 G.stage=win?'won':'over';
 G.record.push({no:G.no,a,old,now:G.levels[a],order:G.order.slice(),win,delta});
}
// Each new high play resets the pass count, even when a passer re-enters.
function advance(G,m,verify=true){
 let p=G.turn;
 if(G.stage!=='play'||!G.h[p].length||verify&&!legal(G.h[p],G.L,G.last,m))throw Error('无效出牌');
 G.history.push({p,m});G.wind=false;
 if(m){
  G.h[p]=G.h[p].filter(c=>!m.c.includes(c));G.who=p;G.last=m;G.passes=0;
  if(!G.h[p].length){
   G.order.push(p);
   if(G.order.length===3||G.order.length===2&&team(G.order[0])===team(G.order[1])){
    G.order.push(...range(4).filter(i=>G.h[i].length));finish(G);return
   }
  }
 }else G.passes++;
 let q=p;
 do{q=(q+1)%4}while(!G.h[q].length);
 if(G.passes>=4-G.order.length-Number(G.h[G.who].length>0)){
  G.wind=!G.h[G.who].length;
  q=G.wind?mate(G.who):G.who;
  if(!G.h[q].length)q=range(4).find(i=>G.h[i].length);
  G.last=null;G.passes=0;G.who=-1
 }
 G.turn=q
}
// This is the only information passed to an AI. No opponent hand is included.
function view(G,p){
 return {h:G.h[p].slice(),sizes:G.h.map(a=>a.length),p,L:G.L,last:G.last,who:G.who,passes:G.passes,order:G.order.slice(),history:G.history,trade:G.trade||[]}
}
function unseen(V){
 const known=new Set(V.h);
 for(let a of V.history)if(a.m)for(let c of a.m.c)known.add(c);
 return deck.filter(c=>!known.has(c))
}
function planCost(h,all){
 const full=(1<<h.length)-1,by=h.map(()=>[]),memo=new Map([[0,0]]);
 const mask=m=>m.c.reduce((v,c)=>v|(1<<h.indexOf(c)),0);
 let seen=new Set();
 for(let m of all){
  const x=mask(m);
  if(seen.has(x))continue;
  seen.add(x);for(let i=0;i<h.length;i++)if((x>>i)&1)by[i].push(x)
 }
 by.forEach(a=>a.sort((x,y)=>bits(y)-bits(x)));
 function bits(x){let n=0;while(x){x&=x-1;n++}return n}
 function solve(x){
  if(memo.has(x))return memo.get(x);
  let best=bits(x),i=31-Math.clz32(x&-x);
  for(let y of by[i])if((x&y)===y){
   if(y===x){best=1;break}
   best=Math.min(best,1+solve(x^y))
  }
  memo.set(x,best);return best
 }
 return m=>solve(full^(m?mask(m):0))
}
function priority(V,d,rand=Math.random){
 let {h,L,last,who,p,sizes}=V,friend=mate(p),ally=who===friend;
 let all=moves(h,L),can=all.filter(m=>beats(m,last));
 let end=can.find(m=>m.c.length===h.length);
 if(end)return [end,...can.filter(m=>m!==end)];
 if(!can.length)return [null];
 let foes=[(p+1)%4,(p+3)%4],danger=Math.min(...foes.map(i=>sizes[i]||99)),urgent=danger<=2;
 if(!d){
  let x=can.map(m=>[m,m.z*8+m.v-0.55*m.c.length+rand()*5]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
  if(last&&(ally||x[0].z&&danger>4||rand()<.13))x.unshift(null);return x
 }
 let cnt=range(17).map(()=>0);
 for(let c of h)if(!wild(c,L))cnt[rank(c)]++;
 let solve=d===2&&h.length<=14?planCost(h,all):null;
 let pool=d===2?unseen(V):[],high=range(18).map(v=>pool.filter(c=>val(c,L)>v).length);
 let protectedCards=new Set(all.filter(m=>m.z&&!m.c.some(c=>wild(c,L))).flatMap(m=>m.c));
 const points=m=>{
  let rest=h.length-m.c.length,n=m.c.length;
  let cost=m.v*(last?.z ? 0.1 : last ? 0.65 : 0.51)-(last?0:n*1.8);
  let used={},w=0;
  for(let c of m.c)if(wild(c,L))w++;else used[rank(c)]=(used[rank(c)]||0)+1;
  if(!m.z){
   for(let r in used)if(used[r]<cnt[r])cost+=cnt[r]>=4?14:cnt[r]===3?5:3;
   if(m.c.some(c=>protectedCards.has(c)))cost+=9;
   cost+=w*(rest<4?1.3:6);
   if(m.t===3)cost+=power(m.b,L)*.38;
  }else cost+=(last?15:21)+m.z*1.25+w*2;
  if(d===2){
   if(m.t<3&&high[m.v]<n)cost-=rest<=6?9:1.5;
   if(m.t===0&&m.v>=15&&rest>6)cost+=4;
   if(solve){
    const left=solve(m);
    cost+=left*7;
    if(left===1)cost-=m.z?52:m.v>=14?18:9;
    if(left===1&&!m.z&&!last&&all.some(o=>o.z&&o.c.length===rest&&o.c.every(c=>!m.c.includes(c))))cost+=20
   }
  }
  if(!last){
   if(foes.some(i=>sizes[i]===n)&&m.v<14&&!m.z)cost+=urgent?26:8;
   if(sizes[friend]===n&&!m.z&&m.v<=10)cost-=n<=3?16:6;
   if(urgent&&n===1)cost+=16-m.v*1.55;
  }else if(!ally&&urgent){
   if(!m.z&&n<=2)cost-=m.v*1.6;
   if(m.z)cost-=17
  }
  return cost
 };
 let scored=can.map(m=>[m,points(m)]);
 if(last){
  let skip=(solve?7*solve(null):0)+(ally?(urgent&&last.t===0&&last.v<11&&sizes[friend]>3?2:-28):urgent||!sizes[who]?60:danger<=5?22:12);
  if(ally&&sizes[friend]===0)skip-=45;
  scored.push([null,skip])
 }
 scored.sort((a,b)=>a[1]-b[1]);return scored.map(a=>a[0])
}
// Sample only cards still unseen. A known tribute or return fixes its recipient until it appears.
function sampleHands(V,rand){
 let h=V.sizes.map(()=>[]),pool=unseen(V);
 h[V.p]=V.h.slice();
 for(let e of V.trade)for(let [c,i] of [[e.g,e.to],[e.back,e.p]]){
  let j=pool.indexOf(c);
  if(j>=0&&h[i].length<V.sizes[i]){h[i].push(c);pool.splice(j,1)}
 }
 shuffle(pool,rand);
 for(let i=0;i<4;i++)while(h[i].length<V.sizes[i])h[i].push(pool.pop());
 return h
}
function rollout(V,h,m){
 let state={h:h.slice(),L:V.L,order:V.order.slice(),last:V.last,who:V.who,passes:V.passes,turn:V.p,history:[],record:[],levels:[2,2],stage:'play'};
 for(let step=0;step<20;step++){
  advance(state,m,false);
  if(state.stage!=='play'){
   let lead=state.order[0];
   return (team(lead)===team(V.p)?1:-1)*(5-state.order.indexOf(mate(lead)))
  }
  let q=state.turn;
  m=priority(view(state,q),1)[0]
 }
 return state.h.reduce((s,a,i)=>s+(team(i)===team(V.p)?-1:1)*a.length*.1,0)
}
function ai(V,d,rand=Math.random){
 let a=priority(V,d,rand);
 if(d!==2||a.length<2||a[0]?.c.length===V.h.length||V.sizes.reduce((x,y)=>x+y)>17)return a[0];
 let options=a.slice(0,4);
 if(V.last&&!options.includes(null))options.push(null);
 let scores=options.map((_,i)=>-i*.6);
 for(let k=0;k<9;k++){
  const h=sampleHands(V,rand);
  options.forEach((m,i)=>scores[i]+=rollout(V,h,m))
 }
 return options[scores.indexOf(Math.max(...scores))]
}
