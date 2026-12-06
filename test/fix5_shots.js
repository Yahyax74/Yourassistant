const http=require("http"),fs=require("fs"),path=require("path"),puppeteer=require("puppeteer-core");
const ROOT=process.env.YL_ROOT||path.resolve(__dirname,".."),PORT=parseInt(process.env.YL_PORT||"8174",10),SHOTS=process.env.YL_SHOTS||path.resolve(__dirname,"shots"),DL=process.env.YL_DL||"/tmp/yl-dl5";
fs.mkdirSync(SHOTS,{recursive:true});fs.mkdirSync(DL,{recursive:true});
const MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png"};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function serve(){return new Promise(res=>{const s=http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split("?")[0]);if(p==="/")p="/index.html";fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){rs.writeHead(404);rs.end("no");return}rs.writeHead(200,{"Content-Type":MIME[path.extname(p)]||"application/octet-stream"});rs.end(d)})});s.listen(PORT,()=>res(s))})}
function seed(){
  const lb={id:"lbN",name:"Emergency",place:"Emergency dept",start:"2026-10-01",end:"2026-12-31",archived:false,created:1,updated:1};
  const reqs=[
   {id:"rTr",lb:"lbN",title:"Trauma",target:10,notes:"",type:"count",min:"",order:0,updated:1},
   {id:"rRTA",lb:"lbN",title:"RTA",target:5,notes:"",type:"count",min:"",order:0,updated:1,parent:"rTr"},
   {id:"rDT",lb:"lbN",title:"DT",target:5,notes:"",type:"count",min:"",order:1,updated:1,parent:"rTr"},
   {id:"rCh",lb:"lbN",title:"Chest pain",target:5,notes:"",type:"count",min:"",order:1,updated:1},
  ];
  const mk=(i,rq)=>({id:"c"+i,date:"2026-11-0"+((i%9)+1),tag:"E10"+i,age:"30",sex:"M",setting:"Ward",cc:"Trauma",role:"Clerked",sv:"Observation",status:"Open",outcome:"",dx:"Dx"+i,notes:"",created:i,updated:i,lbk:rq===null?[{l:"lbN",r:"",t:1}]:rq?[{l:"lbN",r:rq,t:1}]:[]});
  return {lb:{logbooks:[lb],reqs},cases:[mk(1,"rRTA"),mk(2,"rDT"),mk(3,null),mk(4,"rCh")]};
}
async function boot(browser,standalone){
  const ctx=await browser.createBrowserContext();const page=await ctx.newPage();
  await page.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  if(standalone)await page.evaluateOnNewDocument(()=>{const m=window.matchMedia.bind(window);window.matchMedia=function(q){if(/display-mode:\s*standalone/.test(q))return{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){},onchange:null};return m(q)}});
  const cdp=await page.target().createCDPSession();await cdp.send("Page.setDownloadBehavior",{behavior:"allow",downloadPath:DL});
  await page.goto("http://localhost:"+PORT+"/index.html",{waitUntil:"networkidle2"});
  const d=seed();
  await page.evaluate(x=>{localStorage.clear();localStorage.setItem("wardlog.mode","form");localStorage.setItem("wardlog.v1",JSON.stringify(x.cases));localStorage.setItem("wardlog.lb",JSON.stringify(x.lb))},d);
  await page.reload({waitUntil:"networkidle2"});
  await page.waitForSelector("#v-today .card",{timeout:8000});
  await page.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
  await page.evaluate(()=>{const b=document.querySelector('nav [data-tab="log"]');if(b)b.click()});await sleep(350);
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="open"][data-l="lbN"]');if(b)b.click()});await sleep(350);
  return {page,ctx};
}
(async()=>{
  const srv=await serve();
  const browser=await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox","--disable-dev-shm-usage","--font-render-hinting=none"]});
  // 1 + 4: heading sums and the untied line
  const {page}=await boot(browser,false);
  await page.screenshot({path:path.join(SHOTS,"f4-untied.png")});
  const before=await page.evaluate(()=>document.getElementById("lbsheet").innerText.replace(/\n/g," | ").slice(0,200));
  // delete DT, the heading must re-sum
  await page.evaluate(()=>{const r=document.querySelector('[data-lb="rqopen"][data-r="rDT"]');if(r)r.click()});await sleep(300);
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="delrq"]');if(b)b.click()});await sleep(300);
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/^Delete$/.test(x.innerText.trim()));if(b)b.click()});await sleep(400);
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="back"]');if(b)b.click()});await sleep(300);
  await page.screenshot({path:path.join(SHOTS,"f1-resum.png")});
  const after=await page.evaluate(()=>document.getElementById("lbsheet").innerText.replace(/\n/g," | ").slice(0,200));
  console.log("HEADING BEFORE:",before);console.log("HEADING AFTER:",after);
  const tgt=await page.evaluate(()=>{const x=JSON.parse(localStorage.getItem("wardlog.lb"));const t=x.reqs.find(r=>r.id==="rTr");return t?t.target:"gone"});
  console.log("STORED TARGET AFTER DELETE:",tgt);
  // 2: handover payload counts leaves
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="more"]');if(b)b.click()});await sleep(250);
  await page.evaluate(()=>{const b=document.querySelector('[data-lb="hand"]');if(b)b.click()});await sleep(350);
  await page.evaluate(()=>{const b=document.querySelector('[data-xact="lbhcreate"]');if(b)b.click()});await sleep(500);
  const ho=await page.evaluate(()=>{const o=document.getElementById("ho-out");if(!o)return "";const i=o.querySelector("input,textarea");return i?i.value:(o.innerText||"")});
  console.log("HANDOVER OUT:",String(ho).slice(0,120));
  await page.screenshot({path:path.join(SHOTS,"f2-handover.png")});
  if(/^https?:/.test(String(ho))){
    const p2=await (await browser.createBrowserContext()).newPage();
    await p2.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
    await p2.goto(ho,{waitUntil:"networkidle2"});await sleep(600);
    const rt=await p2.evaluate(()=>document.body.innerText.replace(/\n/g," | ").slice(0,220));
    console.log("RECEIVER:",rt);
    await p2.screenshot({path:path.join(SHOTS,"f2b-receiver.png")});
    await p2.evaluate(()=>{const b=[...document.querySelectorAll("[data-xact],button")].find(x=>/print/i.test(x.innerText||x.dataset.xact||""));if(b)b.click()});await sleep(400);
    await p2.emulateMediaType("print");await sleep(200);
    const ph=await p2.evaluate(()=>{const e=document.getElementById("printview");return e?e.innerHTML.slice(0,400):""});
    console.log("RECEIVER PRINT HAS INDENT:",/padding-left:18px/.test(ph));
    await p2.screenshot({path:path.join(SHOTS,"f2c-receiver-print.png")});
    await p2.close();
  }
  await page.evaluate(()=>{const b=document.querySelector('[data-xact="hoclose"]');if(b)b.click()});await sleep(250);
  // 3: import confirm, then cancel
  const bk={cases:[{id:"c9",date:"2026-11-09",tag:"E999",dx:"Imported",age:"40",sex:"M",updated:9999999}]};
  fs.writeFileSync(path.join(DL,"bk.json"),JSON.stringify(bk));
  await page.evaluate(()=>{const sh=document.getElementById("lbsheet");if(sh)sh.classList.add("hide")});
  await page.evaluate(()=>{const t=document.querySelector('nav [data-tab="settings"]');if(t)t.click()});await sleep(400);
  await page.evaluate(()=>{const d=[...document.querySelectorAll("details,summary,button")].find(x=>/Data|Backup/i.test(x.innerText||""));if(d)d.click()});await sleep(300);
  const input=await page.$("#impfile");
  if(input){await input.uploadFile(path.join(DL,"bk.json"));await sleep(800);}
  await page.screenshot({path:path.join(SHOTS,"f3-import.png")});
  const cntBefore=await page.evaluate(()=>JSON.parse(localStorage.getItem("wardlog.v1")).length);
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>/^Cancel$/.test(x.innerText.trim()));if(b)b.click()});await sleep(400);
  const cntAfter=await page.evaluate(()=>JSON.parse(localStorage.getItem("wardlog.v1")).length);
  console.log("IMPORT CANCEL CASES:",cntBefore,"->",cntAfter);
  await page.close();
  // 5: installed app, hint beside the print row
  const s2=await boot(browser,true);
  await s2.page.evaluate(()=>{const b=document.querySelector('[data-lb="more"]');if(b)b.click()});await sleep(350);
  await s2.page.screenshot({path:path.join(SHOTS,"f5-print-hint.png")});
  const hint=await s2.page.evaluate(()=>document.getElementById("lbsheet").innerText.replace(/\n/g," | ").slice(0,300));
  console.log("INSTALLED MANAGE:",hint);
  await s2.page.close();
  await browser.close();srv.close();
})();
