const http=require("http"),fs=require("fs"),path=require("path"),puppeteer=require("puppeteer-core");
const ROOT="/tmp/yl",PORT=8124;
const MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".png":"image/png"};
const s=http.createServer((q,r)=>{let p=q.url.split("?")[0];if(p==="/")p="/index.html";fs.readFile(path.join(ROOT,p),(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{"Content-Type":MIME[path.extname(p)]||"application/octet-stream"});r.end(d)}})}).listen(PORT);
(async()=>{
const b=await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox"]});
const pg=await b.newPage();await pg.setViewport({width:360,height:800});
pg.on("pageerror",e=>console.log("ERR",String(e)));
await pg.goto("http://localhost:"+PORT+"/index.html",{waitUntil:"networkidle2"});
await pg.evaluate(()=>localStorage.clear());
await pg.reload({waitUntil:"networkidle2"});
await new Promise(r=>setTimeout(r,600));
// seed a draft exactly as the app writes it
await pg.evaluate(()=>{
  const d=JSON.parse(localStorage.getItem("wardlog.v1")||"[]");
  localStorage.setItem("wardlog.draft",JSON.stringify({t:Date.now(),draft:{id:"",date:new Date().toISOString().slice(0,10),notes:"hello draft",tag:"B12"}}));
});
await pg.reload({waitUntil:"networkidle2"});
for(const ms of [100,400,900]){
  await new Promise(r=>setTimeout(r,ms));
  const s=await pg.evaluate(()=>({keys:Object.keys(localStorage).sort(),dk:(localStorage.getItem("wardlog.draft")||"").slice(0,80),hist:(localStorage.getItem("wardlog.draftHist")||"").slice(0,80),note:(document.getElementById("draftnote")||{}).innerText||"",draftNotes:(typeof draft!=="undefined"?draft.notes:"?")}));
  console.log(ms,JSON.stringify(s));
}
await b.close();s.close();
})();
