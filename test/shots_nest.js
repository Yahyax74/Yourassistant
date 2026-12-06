const http=require("http"),fs=require("fs"),path=require("path"),puppeteer=require("puppeteer-core");
const ROOT=process.env.YL_ROOT||path.resolve(__dirname,".."),PORT=parseInt(process.env.YL_PORT||"8147",10),SHOTS=process.env.YL_SHOTS||path.resolve(__dirname,"shots");
fs.mkdirSync(SHOTS,{recursive:true});
const MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png"};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function serve(){return new Promise(res=>{const s=http.createServer((rq,rs)=>{let p=decodeURIComponent(rq.url.split("?")[0]);if(p==="/")p="/index.html";fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){rs.writeHead(404);rs.end("no");return}rs.writeHead(200,{"Content-Type":MIME[path.extname(p)]||"application/octet-stream"});rs.end(d)})});s.listen(PORT,()=>res(s))})}
function seed(){
  const lb={id:"lbN",name:"Emergency",place:"Emergency dept",start:"2026-10-01",end:"2026-12-31",archived:false,created:1,updated:1};
  const reqs=[
   {id:"rTr",lb:"lbN",title:"Trauma",target:5,notes:"Motor vehicle, falls, penetrating",type:"count",min:"",order:0,updated:1},
   {id:"rRTA",lb:"lbN",title:"RTA",target:3,notes:"",type:"count",min:"",order:0,updated:1,parent:"rTr"},
   {id:"rDT",lb:"lbN",title:"DT",target:2,notes:"",type:"count",min:"",order:1,updated:1,parent:"rTr"},
   {id:"rBu",lb:"lbN",title:"Burns and inhalation injuries",target:2,notes:"",type:"count",min:"",order:1,updated:1},
   {id:"rCh",lb:"lbN",title:"Chest pain",target:5,notes:"Ischaemic chest pain worked up in the ED",type:"count",min:"",order:2,updated:1},
  ];
  const mk=(i,rq,cc)=>({id:"c"+i,date:"2026-11-0"+((i%9)+1),tag:"E10"+i,age:String(24+i),sex:i%2?"M":"F",setting:"Ward",cc:cc,role:"Clerked",sv:"Observation",status:"Open",outcome:"",dx:"Dx"+i,notes:"",created:i,updated:i,lbk:rq?[{l:"lbN",r:rq,t:1}]:[]});
  return {lb:{logbooks:[lb],reqs},cases:[mk(1,"rDT","Trauma"),mk(2,"rRTA","Trauma"),mk(3,"rCh","Chest pain"),mk(4,"","Chest pain"),mk(5,"rBu","Burns")]};
}
(async()=>{
  const srv=await serve();
  const b=await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox","--disable-dev-shm-usage","--font-render-hinting=none"]});
  const ctx=await b.createBrowserContext();const page=await ctx.newPage();
  await page.setViewport({width:360,height:800,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await page.goto("http://localhost:"+PORT+"/index.html",{waitUntil:"networkidle2"});
  const d=seed();
  await page.evaluate(x=>{localStorage.clear();localStorage.setItem("wardlog.mode","form");localStorage.setItem("wardlog.v1",JSON.stringify(x.cases));localStorage.setItem("wardlog.lb",JSON.stringify(x.lb))},d);
  await page.reload({waitUntil:"networkidle2"});
  await page.waitForSelector("#v-today .card",{timeout:8000});
  await page.evaluate(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}catch(e){}});
  await page.evaluate(()=>{const t=document.querySelector('nav [data-tab="add"]');if(t)t.click()});await sleep(400);
  await page.evaluate(()=>{const c=document.querySelector('[data-lb="ctog"][data-l="lbN"]');if(c)c.click()});await sleep(400);
  await page.evaluate(()=>{const els=[...document.querySelectorAll("summary,button,div")].filter(x=>/MY PART/i.test(x.innerText||"")&&x.offsetHeight>0);const t=els[els.length-1];if(t)t.click()});
  await sleep(500);
  const info=await page.evaluate(()=>{const e=document.getElementById("lbmine");if(!e)return null;e.scrollIntoView({block:"start"});window.scrollBy(0,-150);const r=e.getBoundingClientRect();return {top:r.top,h:r.height,kids:e.children.length,txt:(e.innerText||"").slice(0,80)}});
  await sleep(500);console.log("LBMINE",JSON.stringify(info));
  await page.screenshot({path:path.join(SHOTS,"n4-case-form.png")});
  await page.screenshot({path:path.join(SHOTS,"n4-case-form.png")});
  await page.evaluate(()=>{const t=document.querySelector('nav [data-tab="log"]');if(t)t.click()});await sleep(350);
  await page.screenshot({path:path.join(SHOTS,"n5-log-tab.png")});
  await page.evaluate(()=>{const b2=document.querySelector('[data-lb="open"][data-l="lbN"]');if(b2)b2.click()});await sleep(350);
  await page.screenshot({path:path.join(SHOTS,"n6-home.png")});
  await page.evaluate(()=>{const r=document.querySelector('[data-lb="rqopen"][data-r="rTr"]');if(r)r.click()});await sleep(350);
  await page.screenshot({path:path.join(SHOTS,"n7-parent.png")});
  await b.close();srv.close();
})();
