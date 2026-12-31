const {spawn} = require('node:child_process');
const fs = require('node:fs');
const {resolve} = require('node:path');
const assert = require('node:assert/strict');
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless', '--remote-debugging-pipe', '--disable-background-networking', '--no-first-run',
  '--user-data-dir=' + resolve('.chrome-test'), 'about:blank'
], {stdio:['ignore','ignore','pipe','pipe','pipe'], windowsHide:true});
let id = 0, sessionId, buffer = '';
const pending = new Map(), errors = [];
chrome.stderr.on('data', data => { if (process.env.DEBUG) console.error(String(data)); });
chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
  const messages = (buffer + chunk).split('\0');
  buffer = messages.pop();
  for (const msg of messages) {
    const data = JSON.parse(msg);
    if (data.method === 'Runtime.exceptionThrown') {
      const {exception,text}=data.params.exceptionDetails;
      errors.push(exception?.description || text);
    }
    if (pending.has(data.id)) {
      pending.get(data.id)(data);
      pending.delete(data.id);
    }
  }
});
function send(method, params = {}) {
  return new Promise((ok, fail) => {
    pending.set(++id, d => d.error ? fail(Error(d.error.message)) : ok(d.result));
    chrome.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
  });
}
async function js(expression) {
  const result = await send('Runtime.evaluate', {expression, returnByValue:true});
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception.description);
  return result.result.value;
}
async function view(width, height, mobile = true, density = 1) {
  await send('Emulation.setTouchEmulationEnabled', {enabled:mobile,maxTouchPoints:3});
  await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:density,mobile});
  await js("window.dispatchEvent(new Event('resize'))");
}
async function inspect(file) {
  const issues = await js(`(() => {
    const problems=[];
    if (mode==='end') {
      const bounds=panel.getBoundingClientRect();
      if (Math.abs(bounds.x+bounds.width/2-innerWidth/2)>1 || Math.abs(bounds.y+bounds.height/2-innerHeight/2)>1)
        problems.push('off-center results');
    }
    if (document.documentElement.scrollWidth > innerWidth) problems.push('overflow');
    if (mode==='paused' && $('#break').getBoundingClientRect().top < $('#resume').getBoundingClientRect().bottom)
      problems.push('pause controls overlap');
    const side = Math.max(0, (innerWidth - innerHeight * 9/16)/2);
    for (const el of document.querySelectorAll('button, #score, #bank, #dial, #result, h2, #hint, #stars, #final-points')) {
      const r=el.getBoundingClientRect();
      if (!r.width) continue;
      const scrollable = el.closest('section') && panel.scrollHeight>panel.clientHeight;
      if (r.x<side-1 || r.right>innerWidth-side+1 || (!scrollable && (r.top<0 || r.bottom>innerHeight)) || el.scrollWidth>el.clientWidth+1)
        problems.push(el.id+' clipped');
      if (el.tagName==='BUTTON' && (r.width<44 || r.height<44))
        problems.push(el.textContent+' small '+r.width+'x'+r.height);
    }
    return problems;
  })()`);
  assert.deepEqual(issues,[], file);
  if (file) fs.writeFileSync(resolve('.chrome-test',file+'.jpg'), Buffer.from(
    (await send('Page.captureScreenshot',{format:'jpeg',quality:94})).data,'base64'));
}
async function touch(type,...points) {
  const touchPoints=points.map(([x,y],id)=>({x,y,id}));
  await send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
}
async function tap(selector) {
  const point=await js(`(()=>{
    const r=document.querySelector('${selector}').getBoundingClientRect();
    return [r.x+r.width/2,r.y+r.height/2];
  })()`);
  await touch('Start',point);
  await new Promise(ok=>setTimeout(ok,85));
  await touch('End');
  await new Promise(ok=>setTimeout(ok,130));
}
async function loadPage(reload=false) {
  if (reload) {
    await js('window.beforeReload=true');
    await send('Page.reload');
  } else {
    await send('Page.navigate',{url:require('node:url').pathToFileURL(resolve('index.html')).href});
  }
  for (let i=0;i<60;i++) {
    if (await js("!window.beforeReload && typeof ready==='function' && typeof slope==='object'")) return;
    await new Promise(ok=>setTimeout(ok,50));
  }
  throw Error('Game did not load: '+JSON.stringify(errors));
}
async function mobileLayout() {
  for (const [w,h] of [[320,568],[360,740],[768,1024],[568,320],[844,390],[390,844]]) {
    await view(w,h);
    await inspect('start-'+w);
    await tap('#course');
    assert.equal(await js("goal.querySelectorAll('button:disabled').length"),4);
    await inspect('slopes-'+w);
    await js('go.click()');
  }
}
async function mobileControls() {
  await view(390,844,true,2);
  const y=await js("go.getBoundingClientRect().top+20");
  await touch('Start',[190,y]);
  await touch('Move',[250,y]);
  await touch('End');
  assert.equal(await js("mode==='run' && !drag && target>4 && target<5"),true,'short flick');
  await js('advance(0.7)');
  assert.equal(await js('x>4 && x<5'),true,'destination after finger lifts');
  await tap('#pause');
  assert.equal(await js("mode"),'paused');
  await inspect('pause');
  const saved=await js('[time,z,x]');
  await tap('#sound');
  assert.equal(await js("soundOn && audio.state==='running'"),true);
  await tap('#sound');
  await tap('#maps');
  assert.equal(await js("mode"),'choose');
  await tap('#go');
  assert.deepEqual(await js('[mode,time,z,x]'),['paused',...saved]);
  await tap('#pause');
  await touch('Start',[180,670]);
  await touch('Move',[140,670]);
  const before=await js('target');
  await touch('Start',[140,670],[290,600]);
  await touch('Move',[140,670],[360,600]);
  assert.equal(await js('target'),before,'second finger');
  await touch('Cancel');
  assert.equal(await js('mode'),'paused');
  await tap('#pause');
  await view(844,390);
  assert.equal(await js('mode'),'paused');
  await inspect('rotated');
  await tap('#restart');
  assert.equal(await js("mode==='run' && z===0"),true);
  await js("advance(1.65);draw()");
  await inspect('ramp-flight');
  await js('start()');
  await js('target=7.4');
  await js("advance(35);draw()");
  assert.equal(await js("mode==='end' && score<slope.need && unlocked===0"),true);
  assert.equal(await js("document.querySelectorAll('#stars .won').length"),0);
  await inspect('failed');
  await view(390,844,true,2);
  await tap('#go');
}
async function skiCourses() {
  const totals=[10,14,20,15,22];
  for (const [i,total] of totals.entries()) {
    if (i) {
      await tap('#go');
      await inspect('ready-'+i);
      await tap('#go');
    }
    assert.equal(await js('level'),i);
    await touch('Start',[195,680]);
    for (let n=0;n<total;n++) {
      const lanes=await js('gates[nextGate].lanes');
      const lane=lanes.length===1 ? lanes[0] : lanes[n%2];
      // One thumb move per gate, with a reaction delay and a small aiming error.
      const finger = 195+Math.round(lane*13.5)+Math.sin(n)*6;
      await touch('Move',[finger,680]);
      // Chrome delivers coalesced moves on the next display frame.
      for (let k=0;k<40 && Math.abs(await js("drag?.last ?? -1")-finger)>1;k++)
        await new Promise(ok=>setTimeout(ok,10));
      if ((i===0 && n===1) || (i===3 && n===1)) {
        await js("advance(0.25);draw()");
        await inspect(i===0 ? 'mobile-run' : 'fork');
      }
      if (await js('approachObstacle()')) {
        await touch('Move',[finger,600]);
        for (let k=0;k<40 && !(await js('drag?.anchor<610'));k++)
          await new Promise(ok=>setTimeout(ok,10));
        if (i===0 && n===2) {
          await js('advance(0.36);draw()');
          await inspect('jump');
        }
        await touch('Move',[finger,680]);
        for (let k=0;k<40 && !(await js('drag?.anchor>670'));k++)
          await new Promise(ok=>setTimeout(ok,10));
      }
      await js("advancePastGate()");
      assert.equal(await js("score"),n+1,'slope '+i+', gate '+n+' '+await js("[mode,x,z,altitude,time-takeoff,crashes,result.textContent]"));
    }
    await touch('End');
    await js("advance(3);draw()");
    assert.deepEqual(await js('[mode,score,unlocked,records[level]>0]'),
      ['end',total,Math.min(i+1,4),true],'Perfect run on slope '+i);
    assert.equal(await js("document.querySelectorAll('#stars .won').length"),2);
    await inspect('finish-'+i);
    console.log(await js("[slope.name,score,finish,records[level].toFixed(2)]"));
  }
  await tap('#replay');
  assert.equal(await js("level===4 && mode==='run' && z===0"),true);
}
async function retry() {
  await js('ready(0)');
  await tap('#course');
  await inspect('unlocked');
  await tap('#goal button:nth-child(2)');
  await tap('#go');
  await js("target=1.8;advance(2.9);draw()");
  assert.equal(await js("mode==='run' && crashes===1 && panel.hidden"), true);
  await inspect('crash');
  await js("advance(35)");
  assert.equal(await js("mode==='end'"),true);
}
async function keyboardCourses() {
  await view(1280,720,false);
  const results=await js(`slopes.map((s,i)=>{
    ready(i);
    go.click();
    for (let f=0;mode==='run' && f<3000;f++) {
      const lane=gates[nextGate]?.lanes[0] ?? 0;
      const delta=lane-x-v/13;
      keys.clear();
      if (Math.abs(delta)>0.12) keys.add(delta>0?'d':'a');
      if (!rampFlight && hazards.some(o=>o.radius && o.d>z && o.d-z<speed*0.43)) jump();
      step(1/60);
    }
    return [mode,score];
  })`);
  assert.deepEqual(results,[10,14,20,15,22].map(score=>['end',score]));
  await js("go.click()");
  assert.equal(await js("mode==='ready' && level===0"),true);
}
async function obstacleTests() {
  const outcomes=await js(`[30,60,120].map(fps=>{
    ready(0);
    const impacts=[];
    for (const kind of ['rock','log','ball']) {
      start();
      const obstacle=hazards.find(o=>o.type===kind);
      x=obstacle.a;
      z=obstacle.d-5;
      nextGate=gates.findIndex(g=>g.d>z);
      speed=slope.speed+2;
      if (kind==='ball') x=obstacle.base;
      for(let f=0;f<fps;f++) step(1/fps);
      impacts.push(crashes===1 && mode==='run' && panel.hidden);
    }
    start();
    target=3;
    advance(2.4);
    const dodged=mode==='run' && z>29 && altitude===0 && crashes===0;
    start();
    jump();
    advance(0.75);
    jump();
    advance(0.35);
    return [...impacts,dodged,altitude>1];
  })`);
  assert.deepEqual(outcomes,Array(3).fill([true,true,true,true,true]));
}
async function freestyle() {
  await view(390,844,true,2);
  const ramp = "start();while (z<21 && !rampFlight) step(1/120);advance(0.10)";
  await js("ready(0);" + ramp);
  assert.equal(await js("rampFlight && points===100"),true);
  await touch('Start',[170,685]);
  for (const [kind,y,half] of [['flip',605,0.31],['cross',685,0.2]]) {
    await touch('Move',[220,y]);
    for (let k=0;k<40 && !(await js("trick"));k++)
      await new Promise(ok=>setTimeout(ok,10));
    assert.equal(await js('trick?.kind'),kind);
    await js('advance('+half+');draw()');
    assert.equal(await js('airPoints'),kind==='flip'?400:850);
    assert.equal(await js("result.querySelector('strong').textContent"),kind==='flip'?'+400':'+850');
    await new Promise(ok=>setTimeout(ok,200));
    await inspect(kind);
    assert.equal(await js('points'),100,'No bonus before touchdown');
    if (kind==='flip') await js("advance(0.36)");
  }
  await touch('End');
  await js('advance(0.49);draw()');
  assert.deepEqual(await js('[points,crashes,rampFlight,mode,x>3]'),[950,0,false,'run',true]);
  await inspect('combo');
  await js(ramp);
  await touch('Start',[185,680]);
  await touch('Move',[185,635]);
  await touch('Move',[185,590]);
  await touch('Move',[185,675]);
  await touch('End');
  await js('advance(1.34)');
  assert.equal(await js('points'),1050,'Quick up and down swipe chains two tricks and clears a rock');
  await js(ramp);
  await touch('Start',[180,560]);
  await touch('Move',[180,640]);
  await touch('End');
  await js("advance(0.93)");
  await touch('Start',[180,640]);
  await touch('Move',[180,560]);
  await touch('End');
  await js("advance(.4);draw()");
  assert.deepEqual(await js('[points,crashes,landedTricks,rampFlight,mode,panel.hidden]'),[450,0,1,false,'run',true]);
  await inspect('late');
  await js("start();advance(0.2);jump();advance(0.2);jump('cross')");
  assert.equal(await js('altitude>0 && !trick'),true,'No tricks on short jumps');
  await js("start();crashes=2;score=gates.length;finishRun()");
  assert.equal(await js("go.textContent"),'Try again','Two falls prevent progression');
}
async function comboTiming() {
  const times = await js(`[30,60,120].flatMap(fps=>['flip','cross'].flatMap(a=>
    ['flip','cross'].flatMap(b=>[.15,.72,.75,.95,.97,1.3].map(at=>{
      start();
      while (z<21 && !rampFlight) step(1/120);
      let first=false,second=false;
      for (let frame=0;frame<fps*1.6;frame++) {
        const t=frame/fps;
        if(!first && t>=.04) { jump(a);first=true; }
        if(!second && t>=at) { jump(b);jump(b);second=true; }
        step(1/fps);
      }
      const secondStart = Math.max(Math.ceil(.04*fps)/fps + tricks[a].length, Math.ceil(at*fps)/fps);
      const expected = secondStart + tricks[b].length <= 1.38 ? 2 : 1;
      return {fps,a,b,at,expected,landedTricks,crashes,mode};
    }))))`);
  assert.deepEqual(times.filter(r=>r.landedTricks!==r.expected || r.crashes || r.mode!=='run'),[]);
}
async function interruptCombo() {
  await view(1280,720,false);
  await js("ready(0);start();while(z<21 && !rampFlight)step(1/120);advance(.12);jump();jump('cross');advance(.68);draw()");
  assert.equal(await js("trick.kind"),'cross');
  const before=await js("[time,z,airPoints]");
  const other=await send('Target.createTarget',{url:'about:blank'});
  try {
    for (let i=0;i<50 && (await js('mode'))!=='paused';i++)
      await new Promise(ok=>setTimeout(ok,10));
    assert.equal(await js("mode==='paused' && !$('#resume').hidden"),true);
    await js('advance(2)');
    assert.deepEqual(await js('[time,z,airPoints]'),before);
  } finally {
    await send('Page.bringToFront');
    await send('Target.closeTarget',{targetId:other.targetId});
  }
  await inspect('focus-pause');
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:340,y:413,button:'left',clickCount:1,buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:340,y:413,button:'left',clickCount:1});
  await js('advance(.8);draw()');
  assert.deepEqual(await js('[mode,landedTricks,points,crashes,z>45]'),['run',2,1050,0,true]);
}
async function rampRoutes() {
  const runs=await js(`slopes.map((s,i)=>{
    ready(i);
    return ramps.map(r=>{
      start();
      x=r.a;
      z=r.d-0.1;
      speed=s.speed+6.32;
      streak=6;
      nextGate=gates.findIndex(g=>g.d>z);
      step(1/120);
      if (!rampFlight) return false;
      advance(0.17);
      jump('flip');
      advance(0.12);
      jump('cross');
      const lanes=gates[nextGate].lanes;
      target=lanes.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b);
      advancePastGate();
      return !crashes && (points===950 || points===1050) && score===1 && landedTricks===2;
    });
  })`);
  assert.deepEqual(runs,[3,4,5,5,6].map(n=>Array(n).fill(true)),'Land a combo and clear the next gate from every ramp');
  await view(568,320);
  await js("start();points=6850;score=21;fall(lowObjects.ball.crash);draw()");
  await inspect();
  await new Promise(ok=>setTimeout(ok,220));
  await inspect('short-hud');
  await js("announce('Cross + Cross  +500',1,'landed')");
  await inspect('short-combo');
  await js("togglePause()");
  await inspect('short-pause');
}
async function airControl() {
  const [left,right]=await js(`[-1,1].map(side=>{
    ready(0);
    start();
    jump();
    step(1/120);
    target=side*7;
    advance(0.4);
    const air=x;
    start();
    target=side*7;
    advance(0.4);
    return [air,x,clamp(9*side,-7.4,7.4)];
  })`);
  assert.ok(right[0]>0 && right[0]<right[1]*.45,'A jump allows small corrections');
  assert.deepEqual(right,left.map(v=>-v),'Equal steering in both directions');
  assert.equal(right[2],7.4);
  const bonuses=await js(`['rock','log','ball'].map(kind=>{
    ready(0);
    start();
    const hazard=hazards.find(o=>o.type===kind);
    z=hazard.d-6;
    x=hazard.base;
    speed=slope.speed+2;
    nextGate=gates.findIndex(g=>g.d>z);
    jump();
    advance(0.4);
    const snapshot=[points,airPoints,result.textContent.includes('+100')];
    advance(0.41);
    return [...snapshot,points,airPoints];
  })`);
  assert.deepEqual(bonuses,Array(3).fill([0,100,true,100,0]));
}
async function mapsAndStars() {
  await view(390,844,true,2);
  for (const [level,landmark] of ['crag','fir','crag','bridge','church'].entries()) {
    await js('ready('+level+')');
    assert.equal(await js("scenery.some(o=>o.type==='"+landmark+"' && o.d<50)"),true);
    assert.equal(await js("hazards.every(o=>!scenery.includes(o))"),true);
    assert.equal(await js("scenery.some(o=>o.type==='crag')"),true);
    if(level===0) assert.equal(await js("scenery.some(o=>o.type==='jetty' && o.d>70)"),true);
    await inspect('map-'+level+'-ready');
    await js('start();advance(0.35);target=3;advance(.15);draw()');
    await inspect('map-'+level+'-run');
    assert.equal(await js("project(0,z+40)[1]<H*.3 && project(0,z)[1]>H*.68"),true,'High camera shows the approach');
    await js('for(z=0;z<finish;z+=12) {x=5*Math.sin(z);draw()}');
  }
  await js("ready(0);start();while(z<21 && !rampFlight) step(1/120);jump('flip');jump('cross');for(let i=0;i<48;i++){step(1/30);draw()}");
  assert.equal(await js("landedTricks===2 && !crashes && z>40"),true);
  const ratings=await js(`[[1,8,1],[0,9,1],[0,10,0],[0,10,1],[2,10,2]].map(([falls,g,tricks])=>{
    start();
    crashes=falls;score=g;landedTricks=tricks;points=2600;time=18.41;
    z=finish;
    finishRun();
    return document.querySelectorAll('#stars .won').length;
  })`);
  assert.deepEqual(ratings,[1,2,2,3,0]);
  assert.equal(await js('stars[0]'),3,'Keep the best rating on replay');
  await js("start();score=10;landedTricks=2;time=18.41;points=2600;z=finish;finishRun();draw()");
  await new Promise(ok=>setTimeout(ok,680));
  await inspect('stars');
  await tap('#course');
  await inspect('ratings');
  await tap('#go');
  assert.equal(await js("mode==='end' && document.querySelectorAll('#stars .won').length===3"),true);
  await view(568,320);
  await inspect('short-stars');
  await tap('#course');
  await inspect('short-ratings');
}
async function threeStarRuns() {
  const runs=await js(`slopes.map((s,i)=>{
    ready(i);
    start();
    for(let n=0;n<s.line.length;n++) {
      const first=ramps[0];
      if(gates[n-1]?.d+lipOffset===first.d) {
        target=first.a;
        while(mode==='run' && z<=first.d) step(1/120);
        advance(0.1);
        jump('flip');
        jump('cross');
      }
      const lanes=gates[n].lanes;
      target=lanes.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b);
      if(approachObstacle()) jump();
      advancePastGate();
    }
    advance(3);
    return [mode,score,crashes,landedTricks,document.querySelectorAll('#stars .won').length];
  })`);
  assert.deepEqual(runs,[10,14,20,15,22].map(n=>['end',n,0,2,3]));
  assert.equal(await js("starTotal()===15 && $('h2').textContent==='All 15 stars!'"),true);
}
async function realTime() {
  await view(320,568,true,2);
  await loadPage(true);
  assert.equal(await js("stars.every(n=>n===3)"),true,'Remember the best ratings');
  await tap('#course');
  await tap('#goal button:nth-child(5)');
  await inspect('narrow');
  await touch('Start',[150,456]);
  await new Promise(ok=>setTimeout(ok,180));
  await touch('Move',[190,452]);
  await touch('End');
  await new Promise(ok=>setTimeout(ok,380));
  assert.equal(await js("mode==='run' && z>1 && x>1"),true);
  await inspect('live');
  await tap('#pause');
  assert.equal(await js("mode"),'paused');
  await tap('#pause');
  assert.equal(await js("mode"),'run');
  await js('window.dispatchEvent(new Event("blur"))');
  assert.equal(await js("mode"),'paused');
}
async function desktop() {
  await view(1280,720,false);
  await loadPage(true);
  assert.deepEqual(await js('[unlocked,...best]'),[4,10,14,20,15,22]);
  assert.equal(await js('records.every(t=>t>0)'),true);
  await inspect('desktop');
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:120,y:250,button:'left',clickCount:1,buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:210,y:250,buttons:1,button:'left'});
  await new Promise(ok=>setTimeout(ok,350));
  assert.equal(await js("mode==='run' && x>0 && z>0"),true);
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:210,y:250,button:'left',clickCount:1});
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'p'});
  assert.equal(await js('mode'),'paused');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape'});
  assert.equal(await js('mode'),'run');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'r'});
  assert.equal(await js('x===0 && z<2'),true);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft'});
  await new Promise(ok=>setTimeout(ok,250));
  assert.equal(await js('x<0'),true);
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft'});
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:' '});
  await new Promise(ok=>setTimeout(ok,160));
  assert.equal(await js('altitude>0'),true);
  await js(`ready(0);start();
    while(z<21 && !rampFlight) step(1/120);
    jump('cross');jump('flip');
    for(let i=0;i<76;i++) step(1/120);
    window.dispatchEvent(new Event('blur'))`);
  assert.deepEqual(await js('[mode,trick.kind]'),['paused','flip']);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:628,y:355,button:'left',clickCount:1,buttons:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:628,y:355,button:'left',clickCount:1});
  for(let i=0;i<80 && !(await js('landedTricks===2 && z>44'));i++)
    await new Promise(ok=>setTimeout(ok,35));
  assert.deepEqual(await js('[mode,landedTricks,crashes,z>44]'),['run',2,0,true]);
}
async function knifeEdgeGallery() {
  const gallery = require('node:url').pathToFileURL(resolve('concepts/knife-edge.html')).href;
  const scores = await js('JSON.stringify(localStorage)');
  await view(390,844,true);
  await send('Page.navigate',{url:gallery});
  for(let i=0;i<80 && !(await js("document.links.length===8 && document.readyState==='complete'"));i++)
    await new Promise(ok=>setTimeout(ok,35));
  assert.equal(await js("document.links.length"),8);
  await tap('a');
  for(let n=1;n<=8;n++){
    for(let i=0;i<80;i++){
      if(await js("typeof study!=='undefined' && study==="+n+" && typeof level!=='undefined' && level===2 && typeof mode!=='undefined' && mode==='ready'")) break;
      await new Promise(ok=>setTimeout(ok,35));
    }
    assert.deepEqual(await js('[study,level,mode]'),[n,2,'ready']);
    await inspect();
    await js(`start();while(z<21 && !rampFlight) step(1/120);
      jump('flip');jump('cross');
      for(let i=0;i<47;i++){step(1/30);if(i%6===0)draw()}`);
    assert.deepEqual(await js('[mode,landedTricks]'),['run',2]);
    await js("z=finish;finishRun();draw()");
    assert.equal(await js('JSON.stringify(localStorage)'),scores);
    if(n<8) await tap(n%2 ? '#course' : '#go');
  }
}
async function test() {
  const {targetId} = await send('Target.createTarget',{url:'about:blank'});
  sessionId = (await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.bringToFront');
  const {identifier} = await send('Page.addScriptToEvaluateOnNewDocument',
    {source:`
      localStorage.clear();
      requestAnimationFrame = () => 0;
      function advance(seconds) { for(let n=0;n<seconds*120;n++) step(1/120); }
      function approachObstacle() {
        const o=hazards.find(h=>h.radius && h.d>z && h.d<gates[nextGate].d);
        if (!o) return false;
        while (mode==='run' && o.d-z>speed*0.41) step(1/120);
        return !rampFlight;
      }
      function advancePastGate() {
        const previous=nextGate;
        for(let n=0;n<480 && mode==='run' && nextGate===previous;n++) step(1/120);
        advance(0.13);
      }
    `});
  await view(390,844);
  await loadPage();
  await mobileLayout();
  await mobileControls();
  await skiCourses();
  await retry();
  await keyboardCourses();
  await obstacleTests();
  await freestyle();
  await comboTiming();
  await interruptCombo();
  await rampRoutes();
  await airControl();
  await mapsAndStars();
  await threeStarRuns();
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  await realTime();
  await desktop();
  await knifeEdgeGallery();
  assert.deepEqual(errors,[]);
  console.log('Passed five maps, overhead camera, stars, touch, HUD, air steering, jump scoring, collisions, progression, 72 combo timings, focus loss, reload, desktop controls and eight Knife Edge previews');
}
const timer=setTimeout(()=>{ chrome.kill(); process.exit(1); },60000);
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
  clearTimeout(timer);
  chrome.kill();
});
