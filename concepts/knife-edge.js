// Eight in-game studies of Knife Edge. The course and the skier's motion come from the game.
(() => {
  'use strict';
  const designs = [
    // Paper, ink, first flag, second flag, jacket, scarf, tracks.
    ['Summit Survey','#fff7db','#172f2b','#df3218','#0a6179','#ed3d17','#ffd83c','#184844bf'],
    ['Moon Patrol','#111f4c','#d4f8ff','#ffc94c','#5ffcd8','#ff651e','#ffdb47','#a2e8ff'],
    ['Afterglow','#ffdfb5','#331758','#eb2452','#3734a3','#fe3052','#fff397','#ac3769'],
    ['Icefall','#e3ffff','#07385c','#ff491a','#105188','#ff4b1b','#ffea52','#017baec9'],
    ['Cut Here','#fae9c7','#34282b','#c52f20','#1c646a','#dc4523','#ffd355','#9a6143'],
    ['Black Run','#fffef5','#101010','#e41c17','#121212','#ffdb00','#ee1617','#111111'],
    ['Wireframe','#0d0525','#d6ffff','#ff4baa','#2cfdff','#ff3b9c','#35feff','#33fdff'],
    ['Porcelain','#fffbed','#102b68','#ce1e1a','#123caa','#da191d','#ffd055','#143c8b'],
  ];
  const [title,paper,ink,fire,second,suit,scarf,tracksColor] = designs[study-1];
  pen=ink; sheet=paper; accent=fire; blue=second;
  Object.assign(look,{pen,sheet,accent,blue,suit,scarf,tracks:tracksColor});
  const main=$('main');
  main.dataset.study=study;
  for(const key of ['pen','sheet','accent']) main.style.setProperty('--'+key,look[key]);
  const night=study===2 || study===7;
  const style = document.createElement('style');
  style.textContent = `
    main::before {background:var(--wash),linear-gradient(var(--sheet),transparent 14%)}
    [data-state="ready"]::before {background:var(--wash),linear-gradient(var(--sheet),transparent 17%,transparent 80%,var(--sheet))}
    #course::after {transform: rotate(-45deg); width:10px;height:10px}
    #course {font-size:clamp(18px,7cqw,30px)}
    #bank {text-shadow:0 2px var(--sheet)}
    #score {font-size:clamp(13px,4cqw,18px)}
    #result {color:var(--sheet)}
    #result.miss {color:white}
    #dial {filter:none}
    #go {width:auto}
    [data-study="2"] #result.air strong,[data-study="7"] #result.air strong {color:#b31d35}
    :is([data-study="3"],[data-study="4"],[data-study="6"],[data-study="7"]) :is(#points,#score,#course,#go) {
      font-family:'Arial Black',Arial,sans-serif;font-weight:1000;letter-spacing:-.05em
    }
    [data-study="6"] #points {transform:rotate(-8deg)}
    [data-study="7"] :is(#points,#course,#score) {font-family:monospace;font-style:normal;text-shadow:0 0 9px #35d7fb}
    [data-study="8"] #pause {background:var(--accent);border-radius:8% 17% 5% 13%}
    [data-study="7"] #pause {background:none;color:var(--pen)}
    @media(max-height:550px){#course{font-size:12px}#course::before{display:none}#score{font-size:12px}#course::after{width:5px;height:5px}}
  `;
  document.head.append(style);
  const next=()=>location.replace('?knife='+(study%8+1));
  selector.onclick=next;
  selector.removeAttribute('aria-expanded');
  selector.title='Next drawing';
  const toMap = ready;
  ready = () => {
    toMap(2);
    $('#name').textContent=title;
    selector.dataset.number='0'+study;
    selector.setAttribute('aria-label',title+', next drawing');
  };
  const makePaper=prepareSheet;
  let dots;
  prepareSheet=()=>{
    makePaper();
    const g=bg.getContext('2d');
    g.fillStyle=paper;
    g.fillRect(0,0,bg.width,bg.height);
    let s=9123;
    const random=()=> (s=s*16807%2147483647)/2147483647;
    const tile=document.createElement('canvas');
    tile.width=tile.height=256;
    const brush=tile.getContext('2d');
    for(let i=0;i<13000;i++){
      brush.fillStyle=random()>.36?pen:'#ffffff';
      brush.globalAlpha=random()*(study===6 ? .21 : night ? .035 : .092);
      brush.fillRect(random()*256,random()*256,random()*3,1.45);
    }
    g.fillStyle=g.createPattern(tile,'repeat');
    g.fillRect(0,0,bg.width,bg.height);
    tile.width=tile.height=6;
    brush.fillStyle=pen;
    brush.beginPath();brush.arc(2,2,1.22,0,Math.PI*2);brush.fill();
    dots=c.createPattern(tile,'repeat');
  };
  // Sample the rock at fixed distances. The hatch marks must move with their ridge.
  const at=(a,d)=>project(a,d).slice(0,2);
  const rnd=(n)=>{const a=Math.sin(n*59.17)*11557;return a-Math.floor(a)};
  const wave=(d,s)=>Math.sin(d*.18+s)+.6*Math.cos(d*.35-s)+.23*Math.sin(d*.9);
  function wall(s,d,n=0){
    return 7.25+.83*wave(d,s)+n*(1+.16*Math.cos(.32*d+.7*n))+.09*Math.sin(d*3+s);
  }
  let near,far;
  function edge(s,fn,step=.5) {
    const out=[];
    for(let d=far;d>=near;d-=step) out.push(...at(s*fn(d),d));
    return out;
  }
  function ridge(s,n,fill,border,w=1){
    const path=edge(s,d=>wall(s,d,n));
    if(fill)band(s,path,fill);
    if(border)line(border,w,...path);
    return path;
  }
  function marks(s,colour) {
    for(let d=Math.floor(far/24)*24;d>near;d-=24) {
      if ((d/24%2===0)!==(s===1)) continue;
      const [a,b,q]=project(5.75*s,d);
      c.save();c.translate(a,b);c.rotate(-s*1.03);
      c.font='italic bold '+clamp(q*.78,10,15)+'px Georgia';
      c.lineWidth=4;c.textAlign='center';c.strokeStyle=sheet;
      const label=String(2690-d/2)+' m';
      c.strokeText(label,0,0);c.fillStyle=colour;c.fillText(label,0,0);
      c.restore();
    }
  }
  function summit(s,d,scale,body) {
    const offset=rnd(d*5.66+s);
    d+=s*1.6+offset*2;
    const jag=rnd(d*3+s);
    const [a,b,q]=project(s*(wall(s,d)+jag*1.85-.4),d);
    if(a>W+q*7 || a< -q*7)return;
    c.save();
    c.translate(a,b); c.scale(q*scale*s*(.68+jag*.64),q*scale*(.48+offset*.78));
    c.rotate((rnd(d)-.5)*(study===5 ? .22 : .65));
    body(d);
    c.restore();
  }
  function survey(s){
    ridge(s,.4,'#d7c58c');
    ridge(s,1.4,'#91b5aa');
    ridge(s,3,'#46756c');
    for(let i=-4;i<13;i++) {
      const curve=edge(s,d=>wall(s,d)+i*.8+Math.sin(d*.36+i*.4)*.43);
      line(i<0?'#ab5c2c95':'#163534b3',i%3 ? .72 : 1.55,...curve);
    }
    for(let d=far;d>near;d-=.41) {
      const a=wall(s,d);
      line('#1a372eb8',.8,...at(s*a,d),...at(s*(a+.5+1.5*rnd(d)),d-.3));
    }
    for(let d=Math.floor(far/10)*10;d>near;d-=10) {
      summit(s,d,1+rnd(d)*.7,()=>{
        sketch(sheet,.065,-.5,.9,.55,-.89,1.03,-1.05,1.88,-3.15,2.4,-2.14,3,-2,4.95,.85,3.54,.1,2.9,.36,1.27,-.11);
        poly('#284e48',-.33,.72,.72,-.83,1.85,-3,1.58,-1.3,1.89,-1.67,1.22,-.19);
        for(let i=0;i<10;i++)line(pen,.04,1.58+i*.12,-.8+i*.067,1.93+i*.11,-1.66+i*.1);
        line(pen,.06,2.16,-2.48,2.84,-1.48,3.01,-1.66,4.22,.13);
        if (d%30!==0) return;
        line(pen,.08,1.85,-3.07,1.74,-4.07);
        poly(fire,1.76,-4.07,1.83,-3.46,.84,-3.71);
      });
    }
    marks(s,'#83451d');
  }
  function moon(s){
    ridge(s,-2,null,'#458edd8c');
    ridge(s,-1,null,'#569ae680');
    ridge(s,0,'#06102e','#78e4ff',1.65);
    for(let i=1;i<6;i++) ridge(s,i,null,'#5797ff68');
    for(let i=0;i<18;i++) {
      const curve=edge(s,d=>6.65+.08*i+Math.sin(d*.15+s+.046*i)*1.62+Math.sin(d*.23-s)*.4,1);
      line(i<9?'#44ffcb36':'#6289ff40',1.45,...curve);
    }
    for(let d=far;d>near;d--) {
      const [a,b,q]=project(s*(wall(s,d)+rnd(d)*9),d);
      dot(rnd(d*5)>.5?'#b4c5ff':'#6185da',a,b,rnd(d)*1.6);
      if (d%6) continue;
      summit(s,d,1.17+rnd(d)*.45,()=>{
        poly('#4670bc',-.8,1,.69,-1.86,1,-1.39,2.22,-3.86,3.38,-1.75,4.2,-1.43,5.1,1);
        poly('#06163c',-.8,1,1.13,-.69,2.25,-3.57,2.1,-.53,3.25,.13,4.53,.1,5.1,1);
        poly('#93efff',-.8,1,.69,-1.86,1,-1.39,2.22,-3.86,1.36,-.9,.79,-.67,.66,-1.06);
        for(let j=0;j<4;j++)line('#8caefd',.05,2.34+j*.17,-3+j*.25,2.61+j*.24,-1.88+j*.3);
        for(let i=0;i<4;i++) dot('#ffdc5e',.01+i*.45,.36+Math.sin(i)*.08,.12);
      });
    }
    const [u,v,q]=project(x,z);
    if(s===1){
      const lamp=c.createRadialGradient(u,v,0,u,v,q*9);
      lamp.addColorStop(0,'#58a1f888');lamp.addColorStop(1,'#58a1f800');
      c.fillStyle=lamp;c.fillRect(0,0,W,H);
      for(let d=far;d>near;d-=2){
        const [a,b]=at((rnd(d)-.5)*15,d);
        const size=.6+rnd(d*3)*1.8;
        dot('#b9e8ff89',a,b,size);
        if(d%10===0){line(pen,.8,a-4,b,a+4,b);line(pen,.8,a,b-5,a,b+5)}
      }
    }
  }
  function sunset(s) {
    const cut=edge(s,d=>6.7+Math.sin(d*.25+s)*1.25+Math.cos(d*.56)*.6,1);
    band(s,cut,'#ff746f');
    band(s,edge(s,d=>7.9+Math.sin(d*.26+2*s)*1.1,1),'#d91a61');
    ridge(s,2.6,'#442379');
    ridge(s,4.1,dots);
    for(let d=far;d>near;d--){
      if (d%9!==0)continue;
      summit(s,d,1.05+(.55*rnd(d)),()=>{
        if(s<0)poly('#fa2e562c',0,0,-6.8,5.6,-1.1,-1,1,-2);
        poly('#422482',-1.6,1.1,1.15,-3.59,2,-2.21,3.6,-4.01,6,.29,4.5,.5,2,-.33);
        poly('#ffb381',-1.6,1.1,1.15,-3.59,.66,-1.18,1.21,-1.75,-.4,.15);
        poly('#ff4660',1.06,-.17,3.6,-4.01,2.76,-.38);
        poly(dots,.13,.31,1.15,-3.59,1.56,-.27);
        for(let j=0;j<4;j++)line('#fff2ba',.06,-.9+j*.21,.98-j*.24,.44+j*.23,.66-j*.24);
      });
    }
    for(let i=0;i<3;i++)line('#fd766166',1.4,...edge(s,d=>3.7+i*.8+.6*Math.sin(d*.27+i*.47+s),1));
    for(let d=far;d>near;d--) {
      if(d%29!==0 || s<0)continue;
      const [x0,y0,q]=project(-3,d);
      for(let j=0;j<3;j++){
        const a=x0+j*q, b=y0+Math.sin(j*3.9)*q;
        line(pen,1.6,a-q*.46,b-q*.17,a,b,a+q*.35,b-q*.34);
      }
    }
  }
  function glacial(s) {
    for(let i=0;i<6;i++) {
      const col=['#c1f4f3','#79ddea','#2eb9ce','#188ea9','#085987','#062e54'][i];
      const edgeLine=edge(s,d=>wall(s,d)-2.5+i*1.1+Math.sin(d*i*.37)*.5,2);
      band(s,edgeLine,col);
      line('#faffffda',1.25,...edgeLine);
    }
    for(let d=Math.floor(far/4)*4;d>near;d-=4){
      const size=rnd(d)*.7+.73;
      summit(s,d,size,()=>{
        const a=-1.24+rnd(d)*1.5;
        poly('#096284b0',a,1.22,a+.24,-1.03,1,-2.36,3.8,-1.92,2.4,.32);
        poly('#e2ffff',a,1.22,a+.24,-1.03,1,-2.36,1.1,-.28);
        poly('#5dd9ec',1,-2.36,1.1,-.28,3.83,-1.92);
        poly('#1c96b8',1.1,-.28,2.27,.39,3.83,-1.92);
        line('#faffff',.105,a,1.22,1.1,-.28,3.83,-1.92);
        const j=a-1.42*rnd(d);
        line('#0f8ab4',.055,a,.43,j,-.21,j-.11,-1.09,j-.85,-1.56);
        line('#ffffff',.11,a,.53,j-.1,-.13,j-.19,-1.02);
        for(let i=0;i<6;i++)dot('#fff',rnd(d+i)*2+1.6,rnd(d-i)-1,.035+i*.011);
      });
    }
  }
  function folded(s) {
    const colours=s<0 ? ['#a3d8c6','#5baf9c','#397c73','#2e6969','#1a474f','#0f333f'] :
      ['#efc477','#db8247','#b35733','#893b34','#612d37','#3a2231'];
    for(let i=0;i<6;i++){
      const path=edge(s,d=>6.3+1.14*i+Math.sin(d*.18+s+i*.3)*1.3+.64*Math.cos(d*.4+i*.52)+rnd(d)*.055);
      c.save();
      c.shadowColor='#432315b5'; c.shadowOffsetX=-5; c.shadowOffsetY=6; c.shadowBlur=9;
      band(s,path,colours[i]);
      c.restore();
      line('#fff3cd99',1.4,...path);
    }
    for(let d=Math.floor(far/10)*10;d>near;d-=10) {
      summit(s,d,.9+rnd(d)*.68,()=>{
        poly('#4d132c59',-1,1.2,.44,-2,3.44,.46,1.48,1.29);
        poly('#fff4d6',-.98,.41,1.13,-3.01,3.67,-.19,1.52,.62);
        poly(colours[3],1.13,-3.01,3.67,-.19,1.52,.62);
        poly(colours[0],1.13,-3.01,.31,-.62,1.52,.62);
        poly('#ffe1a3',-.98,.41,.31,-.62,1.52,.62);
        poly('#ffedc5',1.13,-3.01,2.38,-1.65,1.81,-1.68,1.35,-1.3);
      });
    }
    line('#ae7849a6',1,...edge(s,d=>4.8+.6*Math.sin(d*.31+s),4));
    for(let d=Math.floor(far/26)*26;d>near;d-=26) {
      line('#7745203f',1,...at(0,d),...at(s*7,d+2));
      line('#ffffffa6',2,...at(0,d-.1),...at(s*7,d+1.9));
    }
  }
  function black(s) {
    const side=edge(s,d=>6.9+Math.sin(d*.22)*1.15+.6*Math.sin(d*.53+s)+rnd(d)*.7);
    band(s,side,pen);
    for(let d=far;d>near;d-=.5) {
      const a=wall(s,d);
      line(pen,1+rnd(d)*4,...at(s*(a+1),d+2),...at(s*(a-2.7*rnd(d)),d-3.1));
      line(sheet,1.1,...at(s*(a+1.94),d+2),...at(s*(a+.2),d-2));
      if(d%6!==0) continue;
      summit(s,d,1+rnd(d)*.65,()=>{
        poly(pen,-1.9,1.8,-1.08,.06,1.57,-3.48,1.48,-1.42,3.11,-2.65,5,1.26);
        for(let i=0;i<16;i++){
          const a=rnd(i+d)*2;
          line(pen,.024+.08*rnd(i),a,-1,a-1.6-rnd(i+d),1.85+rnd(i*d));
        }
        for(let j=0;j<15;j++){
          const a=rnd(j*5+d)*2.58;
          const h=-3.45+Math.abs(a-1.57)*1.73;
          line(sheet,.018+.054*rnd(d+j),a,h,a-rnd(j),h+1.66*rnd(j*44));
        }
        for(let j=0;j<6;j++)dot(pen,-2+rnd(j+d),rnd(j*d)*2,.1*rnd(j));
        poly(fire,.28,.66,3.51,-1.4,1.22,.38);
      });
    }
    if(s===1) {
      for(let d=Math.floor(far/25)*25;d>near;d-=25) {
        const [u,v,q]=project(-3.9,d+10);
        c.save();c.translate(u,v);c.rotate(-.27);
        c.fillStyle=dots;c.fillRect(-q,-q*.6,q*1.3,q*2.7);c.restore();
      }
    }
  }
  function wire(s){
    const raster=(a,d)=>{
      const [u,v,q]=project(s*a,d);
      const h=Math.max(0,a-5.7);
      return [u,v-Math.min(h,7)*q*(.36+.44*Math.sin(d*.32+a*.68+s)+.33*Math.sin(.53*d-a*.14))];
    };
    for(let i=0;i<23;i++){
      const path=[];
      for(let d=far;d>=near;d--) path.push(...raster(i,d));
      if(i===7)band(s,path,'#170b3c');
      line(i<6?'#4b3b8366':i===6?'#ff3eae':'#9e43f0',i===6?2.45:.93,...path);
    }
    for(let d=far;d>near;d-=2) {
      const path=[];
      for(let a=0;a<27;a++)path.push(...raster(a,d));
      line('#58439d75',1,...path.slice(0,14));
      line('#459bffbd',.94,...path.slice(12));
      const [a,b]=raster(6,d);
      if(d%8===0)dot('#fff',a,b,2);
    }
    if(s===1) {
      for(let y=0;y<H;y+=4)line('#0f003788',.75,0,y,W,y);
    }
  }
  function porcelain(s){
    ridge(s,-.7,'#a8c9ec','#163a83',1.2);
    ridge(s,.54,'#164798');
    ridge(s,1.6,'#0e2864');
    for(let i=0;i<3;i++)line('#294e9455',.94,...edge(s,d=>4.2+i*.49+.45*wave(d,s)));
    for(let d=Math.floor(far/9)*9;d>near;d-=9) {
      summit(s,d,1.37+.66*rnd(d+s),()=>{
        c.rotate(.2*Math.cos(d));
        c.beginPath();c.moveTo(6,1);
        c.bezierCurveTo(2.4,1.38,1.77,-4,-1.32,-3.3);
        c.bezierCurveTo(-3.1,-2.84,-2.34,-1.12,-1.9,-1.21);
        c.bezierCurveTo(-1.26,-2.98,.4,-1.84,.07,-.2);
        c.bezierCurveTo(-.37,1.66,2.16,2.06,5.61,2.04);
        c.fillStyle='#153579';c.fill();
        for(let i=0;i<9;i++){
          const n=i*.16;
          c.beginPath();c.moveTo(5,1.75-n*.53);
          c.bezierCurveTo(1.81,1.86-n,.67+n,-3.68+n*.69,-1.64+n,-2.27-n*.6);
          c.strokeStyle=i%2?'#699cd7':'#f6fcf9';c.lineWidth=.035+i*.004;c.stroke();
        }
        for(let j=0;j<4;j++) {
          const y=.28*j;
          c.beginPath();c.moveTo(.83+y,-2.01+y);
          c.bezierCurveTo(-.93,-4.96+y,-3.3,-4.63+y,-2.84,-2.04+y);
          c.strokeStyle='#3968b0';c.lineWidth=.043;c.stroke();
        }
        for(let j=0;j<23;j++){
          const t=j*.131;
          const u=-.98+Math.cos(t)*1.33, v=-1.72-Math.sin(t)*1.4;
          dot(sheet,u,v,.24*rnd(j+1)+.09);
          if(j%2)dot('#f9fffd',u-.33,v-.43,.085);
        }
        for(let j=0;j<8;j++){
          const u=-1.61-j*.21, v=-2.68+rnd(j+d)*1.75;
          dot('#164290',u,v,.04+rnd(j)*.04);
        }
      });
    }
    marks(s,'#416fa8');
  }
  const paint=[survey,moon,sunset,glacial,folded,black,wire,porcelain][study-1];
  terrain=()=>{
    far=Math.ceil((z+104)/2)*2;
    near=Math.floor(z-camera*.28);
    paint(-1);paint(1);
  };
  const courseBuilder=buildCourse;
  buildCourse=()=>{
    courseBuilder();
    scenery.length=0;
  };
  if(study!==1) {
    route=()=>{
      if(study===6 || study===8)return;
      c.save();
      c.setLineDash(study===7?[7,12]:study===5?[4,4]:[1,8]);
      for(let i=nextGate;i<Math.min(gates.length,nextGate+3);i++){
        const a=gates[i-1]||{lanes:[0],d:-2},b=gates[i];
        const pts=[];
        for(let j=0;j<=32;j++){
          const t=j/32, d=a.d+(b.d-a.d)*t;
          if(d<z)continue;
          pts.push(...at(a.lanes[0]+(b.lanes[0]-a.lanes[0])*t*t*(3-2*t),d));
        }
        if(pts.length>2)line((study===7?blue:accent)+'89',study===7?2.35:1.75,...pts);
      }
      c.restore();
    };
  }
  const baseMark=landmark;
  landmark=(o,q)=>{
    if(o.type!=='tree' || study===1)return baseMark(o,q);
    c.scale(q*o.size*1.24,q*o.size*1.24);
    const pine=study===2?'#68a8f4':study===3?'#3f246e':study===4?'#096383':study===5?'#16504e':study===7?blue:pen;
    line(pine,.14,0,.24,0,-1.69);
    for(let i=0;i<3;i++) {
      const w=.85-.17*i, h=-.19-.61*i;
      if(study===7) {
        line(pine,.09,-w,h,0,h-1.31,w,h,-w,h);
      } else {
        poly(pine,-w,h,0,h-1.31,w,h);
        poly(study===5?'#9de2c6':sheet,0,h-1.22,.11,h-.22,w*.8,h-.1);
        line(pine,.055,-w,h,0,h-1.31,w,h);
      }
    }
    line(fire,.22,-.79,-.26,.79,-.44);
  };
  const boulder=obstacle;
  obstacle=(o,q)=>{
    if(o.type!=='rock'||study===1)return boulder(o,q);
    c.scale(q,q);
    sketch(study===7?'#200f54':study===3?'#df637d':study===4?'#61e4f6':sheet,.09,
      -1.26,-.04,-.88,-1.03,-.21,-1.51,.85,-1.06,1.19,-.12,.66,.23,-.76,.18);
    const colour=study===7?blue:pen;
    line(colour,.082,-1.15,.01,-.26,-.66,.35,-.84,.85,-1.06);
    line(colour,.08,-.21,-1.51,-.26,-.66,-.48,.19);
    poly(colour,.38,-.88,.07,-.04,.69,.17,1.12,-.12);
    if(study!==5)for(let j=0;j<4;j++)line(colour,.04,-.34+j*.12,.07,-.14+j*.13,-.39);
  };
  const originalGate=gate;
  gate=(o,q)=>{
    if(study===1)return originalGate(o,q);
    const col=o.i%2?blue:fire;
    const active=o.i===nextGate, label=String(o.i+1);
    c.scale(q,q);
    if(active) {
      c.setLineDash([.22,.25]);
      line(col,.065,-slope.half,0,slope.half,0);
      c.setLineDash([]);
    }
    for(const s of [-1,1]){
      c.save();c.translate(s*slope.half,0);
      if(study===3)poly('#9c225666',-.1,0,-1.23,1.43,-2.62,1.23,-1.63,1.17);
      if(study===7||study===2) {
        c.shadowBlur=10;c.shadowColor=col;
        line(col,.19,0,0,0,-2.18);
        if(study===7) {
          line(col,.12,s*.9,-.45,s*.47,-.96,s*.9,-1.46);
          line(ink,.07,-s*.4,0,0,0,0,-2.18,s*.46,-2.18);
        } else {
          dot(col,0,-2.16,.41);dot('#fffbe5',0,-2.16,.21);
          line('#fff',.063,0,0,0,-1.94);
        }
      } else {
        line(pen,.105,0,0,0,-2.2);
        if(study===4||study===5) {
          poly(study===4?'#104f72':'#803221',0,-2.25,s*1.49,-1.42,0,-.55);
          poly(col,0,-2.45,s*1.64,-1.76,0,-.83);
          line(sheet,.075,s*.27,-1.29,s*.27,-2.07);
        } else if(study===8 || study===3) {
          dot(col,s*.25,-1.88,.75);
          dot(sheet,s*.25,-1.88,.55);
          dot(col,s*.25,-1.88,.4);
        } else {
          poly(col,-s*.12,-2.54,s*1.82,-2.78,s*1.48,-1.09,-s*.16,-.87);
          line(col,.14,s*.19,-.7,s*1.07,-.82);
          if(active)plotText(label,sheet,1.21,s*.69,-1.66,-.16*s);
        }
      }
      c.restore();
    }
    if(active && [3,7,8].includes(study)) {
      c.save();
      const side=o.a>0?-1:1;
      c.translate(side*4.06,-.6);
      c.rotate(-.16);
      if(study===8) {
        c.fillStyle=fire;c.fillRect(-.7,-.85,1.4,1.7);
        plotText(label,sheet,1.14,0,.06);
      } else {
        c.fillStyle=col;
        c.font=study===7?'bold 1.15px monospace':'italic 1000 2.05px Arial Black,Arial';
        c.textAlign='center';c.strokeStyle=sheet;c.lineWidth=.25;
        c.strokeText(label.padStart(2,'0'),0,0);c.fillText(label.padStart(2,'0'),0,0);
      }
      c.restore();
    }
  };
  const timber=kicker;
  kicker=r=>{
    if(study===1)return timber(r);
    const gap=r.d-z;
    if(gap< -camera*.23 || gap>84)return;
    const p=(a,t)=>{
      const [u,v,q]=project(r.a+a,r.d-5*(1-t));
      return [u,v-.92*t*t*upright*q];
    };
    c.save();
    const [,,q]=project(r.a,r.d);
    c.globalAlpha=clamp((84-gap)/17,0,1);
    const fill=[null,'#273b75','#501967','#1c82b6','#c9472f',ink,'#1c0855','#184497'][study-1];
    const trim=[null,fire,'#ffb551','#eaffff',sheet,suit,blue,sheet][study-1];
    if(study===5) {
      c.shadowBlur=9;c.shadowOffsetX=-4;c.shadowOffsetY=6;c.shadowColor='#432315b5';
    }
    poly(fill,...p(-1.72,0),...p(1.72,0),...p(1.67,1),...p(-1.67,1));
    c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0;
    for(const s of [-1,1]){
      line(study===4?pen:trim,q*.082,...p(s*1.71,0),...p(s*1.67,1));
      if(study===2||study===8)for(let j=1;j<=6;j++)dot(trim,...p(s*1.46,j/7),q*.066);
      if(study===6)for(let j=1;j<12;j++)line(ink,.055*q,...p(s*1.46,j/12),...p(s*(1.73+.3*rnd(j*s)),j/12+.065));
    }
    if(study===7||study===4){
      for(let i=0;i<8;i++)line(trim+'63',1,...p(-1.66,i/8),...p(1.66,i/8));
      for(let i=-1;i<=1;i++)line(trim+'72',1,...p(i,0),...p(i,1));
    }
    if(study===5)poly('#9b241a',...p(-1.72,0),...p(0,1),...p(0,0));
    for(const t of [.18,.47]) {
      poly(trim,...p(-.97,t),...p(0,t+.21),...p(.97,t),...p(.97,t+.1),...p(0,t+.34),...p(-.97,t+.11));
    }
    line(trim,q*.07,...p(-1.66,1),...p(1.66,1));
    c.restore();
  };
  if([3,5,6,7,8].includes(study)) speedometer=()=>{
    const g=gauge;
    g.setTransform(3,0,0,3,150,150);g.clearRect(-50,-50,100,100);
    const val=rampFlight?(flightTime-time+takeoff).toFixed(1):Math.round(speed*3.6);
    const pct=rampFlight?val/flightTime:val/100;
    const face=study===8?fire:study===7?paper:ink;
    const text=study===7?blue:sheet;
    if(study===8) {
      g.fillStyle=face;g.beginPath();g.arc(0,0,44,0,Math.PI*2);g.fill();
      g.strokeStyle=face;g.lineWidth=1.5;g.beginPath();g.arc(-1,1,47,0,Math.PI*1.91);g.stroke();
    } else {
      polygon(g,face,-48,-23,48,-31,44,28,-42,33);
      for(let j=0;j<12;j++) {
        g.fillStyle=j<pct*12?fire:text+'50';
        g.fillRect(-41+j*7,-37-j*.46,5,6);
      }
    }
    g.fillStyle=text;g.textAlign='center';
    g.font=study===7?'bold 32px monospace':study===8?'bold italic 33px Georgia':'italic 1000 32px Arial Black, Arial';
    g.fillText(val,0,7);
    g.font='bold 11px monospace';
    g.fillText(rampFlight?'AIR':'km/h',0,22);
  };
  ready();
})();
