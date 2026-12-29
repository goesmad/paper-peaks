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
    if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text);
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
async function view(width, height, file) {
  await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
  await js('window.onresize()');
  assert.equal(await js('document.documentElement.scrollWidth <= innerWidth'), true);
  if (file) fs.writeFileSync(file, Buffer.from((await send('Page.captureScreenshot',
    {format:'jpeg', quality:93})).data, 'base64'));
}
async function test() {
  const {targetId} = await send('Target.createTarget',{url:'about:blank'});
  sessionId = (await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await send('Runtime.enable');
  await send('Page.enable');
  const {identifier} = await send('Page.addScriptToEvaluateOnNewDocument',
    {source:'localStorage.clear(); requestAnimationFrame = () => 0;'});
  await send('Page.navigate',{url:require('node:url').pathToFileURL(resolve('index.html')).href});
  for (let i=0;i<60 && !(await js('typeof ready === "function"'));i++)
    await new Promise(ok => setTimeout(ok,50));
  console.log(await js('document.title'),errors);
  await view(960,540,'.chrome-test/start.jpg');
  await view(375,812,'.chrome-test/mobile.jpg');
  await view(320,568);
  await view(1440,900);
  assert.equal(await js("selector.click(); $('#goal').querySelectorAll('button:disabled').length"),2);
  await js("go.click(); go.click(); pause.click()");
  assert.equal(await js("mode"),"paused");
  await js("go.click(); for(let n=0;n<2000;n++)step(1/60)");
  assert.equal(await js("mode==='end' && score<slope.need && unlocked===0"),true);
  await js("go.click(); $('#reset').click(); for(let n=0;n<98;n++)step(1/60);keys.add('d');for(let n=0;n<21;n++)step(1/60);draw()");
  await view(1280,720,'.chrome-test/turn.jpg');
  await js("$('#reset').click()");
  const results = await js(`(()=>{
    const results=[];
    for (let i=0;i<3;i++) {
      if(i) {go.click(); go.click();}
      const gates = course.filter(o=>o.type==='gate').reverse();
      for(let f=0;mode==='run' && f<3000;f++) {
        const a=gates.find(g=>g.d>z)?.a ?? 0;
        const delta=a-x-v/11;
        keys.clear();
        if(Math.abs(delta)>0.12) keys.add(delta>0?'d':'a');
        step(1/60);
      }
      results.push([level,mode,score,unlocked]);
    }
    return results;
  })()`);
  console.log(results);
  assert.deepEqual(results,[[0,'end',10,1],[1,'end',14,2],[2,'end',20,2]]);
  assert.equal(await js("replay.click(); level===2 && mode==='run' && z===0"),true);
  await js("selector.click(); $('#goal').children[1].click();go.click();for(let n=0;n<2000;n++)step(1/60)");
  assert.equal(await js("level===1 && mode==='end' && score<slope.need"),true);
  await view(320,568,'.chrome-test/end.jpg');
  await js("go.click();target=1.8;for(let n=0;n<600;n++)step(1/60)");
  assert.equal(await js("$('h2').textContent"), 'You hit a tree');
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  await js("window.beforeReload=true");
  await send('Page.reload');
  for(let i=0;i<60 && !(await js("!window.beforeReload && typeof ready==='function'"));i++)
    await new Promise(ok=>setTimeout(ok,50));
  assert.deepEqual(await js('[unlocked,...best]'),[2,10,14,20]);
  await send('Page.bringToFront');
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
  console.log('Passed collision, reload, drag, pause, resume and restart');
  assert.deepEqual(errors,[]);
}
const timer=setTimeout(()=>{ chrome.kill(); process.exit(1); },20000);
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
  clearTimeout(timer);
  chrome.kill();
});
