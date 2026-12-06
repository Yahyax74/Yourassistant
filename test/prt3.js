const http=require("http"),fs=require("fs"),path=require("path"),puppeteer=require("puppeteer-core");
const ROOT=process.env.YL_ROOT||path.resolve(__dirname,".."),PORT=parseInt(process.env.YL_PORT||"8155",10),SHOTS=process.env.YL_SHOTS||path.resolve(__dirname,"shots"),DL=process.env.YL_DL||"/tmp/yl-downloads";
fs.rmSync(DL,{recursive:true,force:true});fs.mkdirSync(DL,{recursive:true});fs.mkdirSync(SHOTS,{recursive:true});
const MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".css":"text/css"};
function serve(){return new Promise(res=>{const s=http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split("?")[0]);if(p==="/")p="/index.html";const f=path.join(ROOT,p);fs.readFile(f,(e,d)=>{if(e){rs.writeHead(404);rs.end("no");return}rs.writeHead(200,{"Content-Type":MIME[path.extname(f)]||"application/octet-stream"});rs.end(d)})});s.listen(PORT,()=>res(s))})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// Print path checks for the logbook: the dialog opens inside the tap, the page prints,
// the app comes back, and a printable copy is saved when printing is blocked.
// Run: YL_ROOT=/path/to/tree node test/prt3.js
const results=[];function check(n,ok,d){results.push({n,ok:!!ok,d:d||""});console.log((ok?"PASS ":"FAIL ")+n+(d?"  ["+String(d).slice(0,160)+"]":""))}
function seed(){
  const lbE={id:"lbE",name:"Emergency",place:"Emergency dept",start:"2026-10-01",end:"2026-12-31",archived:false,created:1,updated:1};
  const R=[["Trauma",2],["Chest pain",5],["Sepsis",2],["Stroke",2]].map((x,i)=>({id:"rE"+i,lb:"lbE",title:x[0],target:x[1],notes:"",type:"count",min:"",order:i,updated:1}));
  const cases=[];
  for(let i=0;i<6;i++){cases.push({id:"c"+i,date:"2026-11-0"+(i+1),tag:"E10"+i,age:String(30+i),sex:i%2?"M":"F",setting:"Ward",cc:"Chest pain",role:"Clerked",sv:"Observation",status:"Open",outcome:"",dx:"Diagnosis "+i,notes:"",created:i,updated:i,lbk:i<3?[{l:"lbE",r:"rE1",t:1}]:[]})}
  return {lb:{logbooks:[lbE],reqs:R},cases};
}
async function boot(browser,standalone){
  const ctx=await browser.createBrowserContext();const page=await ctx.newPage();
  await page.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errs=[];page.on("pageerror",e=>errs.push(String(e)));
  if(standalone)await page.evaluateOnNewDocument(()=>{const m=window.matchMedia.bind(window);window.matchMedia=function(q){if(/display-mode:\s*standalone/.test(q))return{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){},onchange:null};return m(q)}});
  const cdp=await page.target().createCDPSession();
  await cdp.send("Page.setDownloadBehavior",{behavior:"allow",downloadPath:DL});
  await page.goto("http://localhost:"+PORT+"/index.html",{waitUntil:"networkidle2"});
  const d=seed();
  await page.evaluate(x=>{localStorage.clear();localStorage.setItem("wardlog.mode","form");localStorage.setItem("wardlog.v1",JSON.stringify(x.cases));localStorage.setItem("wardlog.lb",JSON.stringify(x.lb))},d);
  await page.reload({waitUntil:"networkidle2"});
  await page.waitForSelector("#v-today .card",{timeout:8000});
  await page.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
  await page.evaluate(()=>{const b=document.querySelector('nav [data-tab="log"]');if(b)b.click()});await sleep(350);
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="open"][data-l="lbE"]');if(b)b.click()});await sleep(300);
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="more"]');if(b)b.click()});await sleep(300);
  return {page,errs};
}
(async()=>{
  const srv=await serve();
  const browser=await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox","--disable-dev-shm-usage","--font-render-hinting=none"]});

  // ---------- browser tab ----------
  {
    const {page,errs}=await boot(browser,false);
    await page.evaluate(()=>{window.__pc=0;window.__cls=[];window.print=function(){window.__pc++;window.__cls.push(document.body.className);window.__disp=getComputedStyle(document.getElementById("printview")).display}});
    await page.evaluate(()=>{const b=document.querySelector('[data-lb="print"]');b.click()});
    const sync=await page.evaluate(()=>{const pv=document.getElementById("printview");return {calls:window.__pc,cls:window.__cls.slice(),bodyNow:document.body.className,pvLen:pv.innerHTML.length}});
    await page.emulateMediaType("print");await sleep(150);
    sync.disp=await page.evaluate(()=>getComputedStyle(document.getElementById("printview")).display);
    check("P1 print opens inside the tap (no timer)",sync.calls===1,"calls="+sync.calls);
    check("P2 print view is displayed while printing",sync.disp==="block","display="+sync.disp);
    check("P3 body carries the printing class at call time",sync.cls[0]==="printing",sync.cls[0]);
    check("P4 print view has the table",sync.pvLen>500,"len="+sync.pvLen);
    await page.emulateMediaType("print");
    await page.screenshot({path:path.join(SHOTS,"pr-fix-printmedia.png")});
    const pdf=await page.pdf({format:"A4",printBackground:true,landscape:true});
    fs.writeFileSync(SHOTS+"/pr-fix.pdf",pdf);
    await page.emulateMediaType("screen");
    const after=await page.evaluate(()=>{window.dispatchEvent(new Event("afterprint"));return {body:document.body.className,pv:document.getElementById("printview").className}});
    check("P5 afterprint puts the app back",after.body===""&&after.pv==="","body="+after.body);
    check("P6 no page errors",errs.length===0,errs.join(" | "));
    // saved copy
    await page.evaluate(()=>{const b=document.querySelector('[data-lb="printcopy"]');if(b)b.click()});await sleep(900);
    const files=fs.readdirSync(DL).filter(f=>/\.html$/.test(f));
    check("P7 save a printable copy downloads a file",files.length===1,files.join(","));
    if(files.length){const html=fs.readFileSync(path.join(DL,files[0]),"utf8");
      check("P8 saved file carries the logbook table",/Chest pain/.test(html)&&/<table/.test(html)&&/Saved from YourLog/.test(html),"len="+html.length);
      check("P9 saved file name is readable",/^YourLog-Emergency-logbook\.html$/.test(files[0]),files[0]);}
    await page.screenshot({path:path.join(SHOTS,"pr-fix-more.png")});
    await page.close();
  }

  // ---------- installed app ----------
  {
    const {page,errs}=await boot(browser,true);
    const txt=await page.evaluate(()=>document.getElementById("lbsheet").innerText);
    check("S1 installed app explains where printing works",/Printing needs a browser tab/.test(txt),txt.slice(0,120));
    check("S2 save a printable copy row is there",await page.evaluate(()=>!!document.querySelector('[data-lb="printcopy"]')),null);
    await page.screenshot({path:path.join(SHOTS,"pr-fix-standalone.png")});
    await page.evaluate(()=>{window.__pc=0;window.print=function(){window.__pc++}});
    const r=await page.evaluate(()=>{const b=document.querySelector('[data-lb="print"]');b.click();return {calls:window.__pc,body:document.body.className}});
    check("S3 print still tries first in the installed app",r.calls===1,"calls="+r.calls);
    await page.evaluate(()=>{window.dispatchEvent(new Event("afterprint"))});await sleep(200);
    check("S4 app comes back after the attempt",await page.evaluate(()=>document.body.className===""),null);
    await page.evaluate(()=>{const b=document.querySelector('[data-lb="printcopy"]');if(b)b.click()});await sleep(900);
    const files=fs.readdirSync(DL).filter(f=>/\.html$/.test(f));
    check("S5 installed app can save the copy",files.length>=1,files.join(","));
    check("S6 no page errors",errs.length===0,errs.join(" | "));
    await page.close();
  }

  // ---------- print missing entirely ----------
  {
    const {page}=await boot(browser,false);
    await page.evaluate(()=>{delete window.print;Object.defineProperty(window,"print",{value:undefined,configurable:true})});
    await page.evaluate(()=>{const b=document.querySelector('[data-lb="print"]');b.click()});await sleep(900);
    const files=fs.readdirSync(DL).filter(f=>/\.html$/.test(f));
    check("X1 without window.print the copy is saved instead",files.length>=1,files.join(","));
    await page.close();
  }

  const bad=results.filter(r=>!r.ok);
  console.log("\n"+(results.length-bad.length)+"/"+results.length+" checks green");
  await browser.close();srv.close();
  process.exit(bad.length?1:0);
})();
