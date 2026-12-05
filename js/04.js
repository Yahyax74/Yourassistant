(function(){var b=document.getElementById("boot");if(b)b.parentNode.removeChild(b)})();var APPV="2.16.129";(function(){
if(!("serviceWorker"in navigator)||location.protocol.indexOf("http")!=0)return;
var had=!!navigator.serviceWorker.controller;var rl=false;
navigator.serviceWorker.addEventListener("controllerchange",function(){if(!had){had=true;return}if(rl)return;rl=true;location.reload()});
window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(r){
r.update().catch(function(){});
document.addEventListener("visibilitychange",function(){if(!document.hidden)r.update().catch(function(){})});
setInterval(function(){r.update().catch(function(){})},600000);
}).catch(function(){})});
window.wlUpdateNow=function(){var b=document.getElementById("updnow");if(b)b.textContent="Updating...";
var done=function(){location.replace(location.pathname+"?u="+Date.now())};
Promise.all([(navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(a){return Promise.all(a.map(function(r){return r.unregister()}))}):Promise.resolve()),(window.caches?caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}):Promise.resolve())]).then(done,done)};
})();if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().catch(function(){})}