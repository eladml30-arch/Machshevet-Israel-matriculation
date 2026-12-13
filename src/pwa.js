// Builds the GitHub Pages site from the sources:
//   1. runs src/build/build.js  -> src/build/out/data.json  -> copied to ./data.json
//   2. wraps src/app.html (the page as published on claude.ai) -> ./index.html, with manifest, install button, service worker, local three.js
//   3. bumps the cache name in ./sw.js so installed copies pick up the update
// Usage: node src/pwa.js
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),P=f=>path.join(ROOT,f);
execFileSync(process.execPath,[path.join(__dirname,'build','build.js')],{stdio:'inherit'});
fs.copyFileSync(path.join(__dirname,'build','out','data.json'),P('data.json'));
let h=fs.readFileSync(path.join(__dirname,'app.html'),'utf8');
const rep=(a,b)=>{if(h.split(a).length!==2)throw new Error('expected once in app.html: '+a.slice(0,60));h=h.replace(a,b)};
rep('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js');
rep('<meta name="viewport" content="width=device-width,initial-scale=1">',`<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#141210">
<meta name="description" content="חזרה לבגרות במחשבת ישראל על הספר אמונה וגאולה: יחידות לימוד לכל הוגה, מקור מלא וביאור, מושגים, השוואת הוגים ושאלות בגרות עם המחוון הרשמי.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="מחשבת לבגרות">`);
rep('<span class="streak" id="streak"></span>','<span class="streak" id="streak"></span><button class="btn sm" id="inst" hidden>התקנה</button>');
rep('</style>',`.iosm{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px}
.iosm>div{background:var(--paper);color:var(--ink);border-radius:14px;padding:18px;max-width:360px}
.iosm p{margin:.5em 0 1em}
html{padding-top:env(safe-area-inset-top,0px)}
</style>`);
const i=h.lastIndexOf('</script>');
h=h.slice(0,i)+`
/* PWA */
{const ib=document.getElementById("inst");
 const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__dp=e;if(!standalone)ib.hidden=false;if(location.hash==="#install")dispatchEvent(new HashChangeEvent("hashchange"))});
 if(ios&&!standalone){ib.hidden=false}
 ib.onclick=async()=>{const dp=window.__dp;if(dp){window.__dp=null;dp.prompt();try{await dp.userChoice}catch(e){}ib.hidden=true}
  else{const m=document.createElement("div");m.className="iosm";m.innerHTML='<div><b>התקנה באייפון</b><p>לחצו על כפתור השיתוף <span aria-hidden="true">⬆️</span> בדפדפן Safari, ואז על "הוסף למסך הבית".</p><button class="btn sm primary">הבנתי</button></div>';document.body.appendChild(m);m.querySelector("button").onclick=()=>m.remove()}};
 addEventListener("appinstalled",()=>{ib.hidden=true});
 if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))}
`+h.slice(i);
fs.writeFileSync(P('index.html'),h);
const hsh=crypto.createHash('sha1').update(h+fs.readFileSync(P('data.json'),'utf8')).digest('hex').slice(0,10);
let sw=fs.readFileSync(P('sw.js'),'utf8').replace(/const CACHE = "[^"]*";/,`const CACHE = "machshava-${hsh}";`);
fs.writeFileSync(P('sw.js'),sw);
console.log('pwa ok  index.html',Math.round(fs.statSync(P('index.html')).size/1024),'KB  cache machshava-'+hsh);
