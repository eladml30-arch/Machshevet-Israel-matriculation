const fs=require('fs'),path=require('path');const D=path.join(__dirname,'..','data');
const L=f=>JSON.parse(fs.readFileSync(path.join(D,f),'utf8'));
const CH={1:"אדם מחפש את עצמו",2:"אני מאמין",3:"אמונה ומידות",4:"אמונה בשעת משבר",5:"אמונה, תרבות ויצירה",6:"גאולה וימות המשיח",7:"החיים והמוות"};
const HUE={1:212,2:352,3:150,4:24,5:282,6:44,7:188};
const raw=[1,2,3,4,5,6,7].flatMap(i=>require('./units'+i+'.js'));
const units=raw.map((u,i)=>{const segs=[],ann={};
 u.L.forEach(([pg,t,r,e],j)=>{const ref=pg+":"+j;segs.push([ref,t]);ann[ref]={r,t:e}});
 const flow=u.flow||u.L.map(([pg,t,r,e],j)=>({r,who:u.who.split(",")[0],q:t,t:e,ref:pg+":"+j}));
 const sib=raw.filter(x=>x.ch===u.ch),k=sib.indexOf(u);
 return {id:u.id,p:u.ch,title:u.title,who:u.who,daf:/^\d/.test(u.pg)?"עמ' "+u.pg:u.pg,sum:u.sum,foc:u.foc,focn:u.focn,h:(HUE[u.ch]+k*9-12+360)%360,segs,ann,flow}});
const UID=new Set(units.map(u=>u.id));
const terms=raw.flatMap(u=>(u.T||[]).map(([w,d])=>({w,d,s:u.id,k:"מושג"})));
const RULES={1:[[/הקדמה למשנה; הרב קוק/,"kook-darkecha"],[/בר שאול/,"barshaul"],[/פרנקל/,"frankl"],[/צייטלין/,"zeitlin"],[/מהר"ל/,"maharal"],[/הירש/,"hirsch"],[/אשכנזי/,"ashkenazi"],[/^הרב דסלר/,"dessler"],[/^רמח"ל/,"ramchal-1"],[/^רמב"ם/,"rambam-intro"],[/קוק/,"kook-darkecha"]],
 2:[[/אלבו/,"albo"],[/נחמן/,"study-emuna"],[/מאמר שלישי/,"kuzari-tzibur"],[/מאמר ראשון/,"kuzari-sinai"],[/בן איש חי/,"kuzari-sinai"],[/ריה"ל/,"study-emuna"],[/רס"ג/,"saadia-2"],[/רבנו בחיי/,"chovot"],[/מסילת ישרים/,"ramchal-intro"],[/מאמר הדור/,"kook-dor"],[/אלבו/,"albo"],[/הרש"ב/,"rashab"],[/חזון איש/,"chazon-ish"],[/עיקרי|פרק חלק/,"rambam-13"],[/נידה|מדרש הגדול/,"nida"],[/אורות/,"kook-orot-self"],[/דסלר/,"dessler-faith"],[/שקופ/,"shkop"],[/תקנ"ה|האידאות/,"kook-segula"]],
 3:[[/שמונה פרקים/,"rambam-8"],[/פינקל|הורביץ/,"finkel-horowitz"],[/פיאסצנה/,"piaseczno"],[/עין איה/,"ein-aya"],[/מוסר אביך|מאמר הדור/,"kook-midot"],[/נצי"ב/,"natziv"],[/מסילת ישרים/,"ramchal-23"],[/אורחות/,"orchot"],[/חלק ב'/,"dessler-humility"],[/דסלר/,"dessler-love"],[/אמוזג/,"benamozeg"],[/גבורות/,"maharal-gvurot"],[/פרום/,"fromm"],[/בר שאול/,"barshaul-love"],[/תניא/,"tanya"]],
 4:[[/אברבנאל/,"abarbanel"],[/ברקוביץ/,"berkovits"],[/איש האמונה/,"ish-emuna"],[/קול דודי/,"kdd-fate"],[/ישראלי/,"israeli"],[/רס"ג/,"saadia"],[/זווין/,"zevin"],[/על התשובה/,"soloveitchik-teshuva"],[/נחמן/,"nachman-good"],[/עוזיאל/,"uziel"],[/נידה|תנחומא|מורה נבוכים|כוזרי/,"coping"]],
 5:[[/שרידי אש/,"weinberg"],[/אגרות|בובה/,"kook-bezalel"],[/^הרב קוק, הקדמה לשיר השירים$/,"akiva"],[/קוק/,"kook-creation"]],
 6:[[/פרק חלק/,"rambam-mashiach"],[/עוזיאל/,"uziel-nation"],[/רמב"ן/,"ramban"],[/נצח ישראל/,"maharal-netzach"],[/חרל"פ/,"charlap"],[/ריה"ל/,"kuzari-zion"],[/סלונים/,"slonim"],[/חפץ חיים/,"chafetz"],[/כתובות|טייטלבוים/,"oaths"],[/הרצי"ה/,"tzvi-yehuda"],[/כלפון/,"khalfon"],[/קול דודי/,"kdd-knocks"],[/קוק/,"kook-state"]],
 7:[[/ריה"ל/,"kuzari-reward"],[/דרך ה'/,"derech-hashem"],[/הלכות תשובה/,"rambam-olam-haba"],[/קוק/,"kook-death"]]};
const SESS=[["w86","חורף תשפ\"ו"],["s79","קיץ תשע\"ט"],["s78","קיץ תשע\"ח"],["s77","קיץ תשע\"ז"],["w77","חורף תשע\"ז"]];
const RULE="חלק ראשון: נושא אחד מתוך ארבעה, שתי שאלות (18 נק' כל אחת). חלק שני – אני מאמין: שלוש מתוך ארבע (16 נק'). חלק שלישי: שאלה אחת מאמונה, תרבות ויצירה או מהחיים והמוות (16 נק'). משך: שעה וחצי.";
const questions=[],sessions={};let id=1;const miss=[];
const strip=s=>s.replace(/^\(\d\)\s*/,"");
for(const [k,label] of SESS){const q=L('q_'+k+'.json');const A={};for(const f of fs.readdirSync(D))if(f.startsWith('a_'+k+'.')||f.startsWith('a_'+k+'b.'))Object.assign(A,L(f));
 const ids=[];
 for(const x of q.qs)for(const p of x.parts){
  const rule=(RULES[x.ch]||[]).find(([re])=>re.test(p.src));const s=rule?rule[1]:null;
  if(!s||!UID.has(s)){miss.push(k+" "+x.n+p.l+" "+p.src);continue}
  const key=x.n+p.l,ans=A[key];if(!ans)miss.push("noans "+k+" "+key);
  const parts=p.q.split(/(?=\(\d\)\s)/);let intro="",subs=parts;
  if(!/^\(\d\)/.test(parts[0])){intro=parts[0].trim();subs=parts.slice(1)}
  const blocks=[];const lab=x.n+(p.l||"");
  if(!subs.length){blocks.push({t:"task",l:lab,x:intro});intro=""}
  else{if(intro)blocks.push({t:"ctx",x:intro});subs.forEach((t,i)=>blocks.push({t:"task",l:lab+"("+(i+1)+")",x:strip(t.trim())}))}
  const tasks=blocks.filter(b=>b.t==="task"),bins=tasks.map(()=>[]);
  if(ans){let cur=0;for(const line of ans.a){const m=/^\((\d)\)/.exec(line);if(m&&tasks.length>1)cur=Math.min(tasks.length-1,+m[1]-1);bins[cur].push(strip(line))}}
  tasks.forEach((t,i)=>{const ls=bins[i];let k2=ls.length>1?ls:(ls[0]||"").split(/(?<=[.])\s+(?=\S)/).filter(z=>z.length>3).slice(0,5);
   t.ans=ls.length?{a:ls.join(" "),k:k2.length?k2:ls,p:ans.p}:null});
  questions.push({id,s,ses:[k],n:x.n,l:p.l,ch:x.ch,pts:p.pts,title:p.src,blocks});ids.push(id);id++}
 sessions[k]={label,code:String(q.ses.code).padStart(6,"0"),y:q.ses.year*10+(k[0]==="s"?1:0),ids,rule:RULE,note:q.ses.note||""}}
const compare=require('./compare.js');
const fx=x=>x.replace(/-/g,"_");units.forEach(u=>u.id=fx(u.id));terms.forEach(t=>t.s=fx(t.s));questions.forEach(q=>{q.s=fx(q.s);const b=q.blocks.find(b=>b.t==="ctx")||q.blocks[0];q.src=q.title;q.title=b.x.length>110?b.x.slice(0,105).replace(/sS*$/,"")+"…":b.x});compare.forEach(c=>c.rows.forEach(r=>r[2]=fx(r[2])));
const TH=require("./thinkers.js");units.forEach(u=>{u.th=TH.U[u.id];if(!u.th)console.log("NO THINKER",u.id)});
const FOC=new Set(units.filter(u=>u.foc==="all").map(u=>u.id));questions.forEach(q=>{if(FOC.has(q.s))q.foc=1});terms.forEach(t=>{if(FOC.has(t.s))t.foc=1});
const db={thinkers:TH.T,units,terms,questions,sessions,compare,chapters:CH};
db.units.forEach(u=>{const f=path.join(__dirname,'..','texts',u.id.replace(/-/g,'_')+'.txt');if(fs.existsSync(f))u.full=fs.readFileSync(f,'utf8').replace(/\r/g,'')});
// notes: src/notes/<id>.js = {sum:"markdown summary", N:[[end-of-segment anchor (unique substring of the full text), explanation], ...]}
const NERR=[];let NC=0;
db.units.forEach(u=>{const f=path.join(__dirname,'..','notes',u.id+'.js');if(!fs.existsSync(f))return;const n=require(f);
 if(n.sum)u.summ=n.sum.trim();
 if(n.N&&u.full){let last=-1;u.nt=[];for(const [a,t] of n.N){const i=u.full.indexOf(a);
  if(i<0){NERR.push(u.id+": not found: "+a);continue}
  if(u.full.indexOf(a,i+1)>=0){NERR.push(u.id+": not unique: "+a);continue}
  const e=i+a.length;if(e<=last){NERR.push(u.id+": out of order: "+a);continue}
  if(u.full.slice(i,e).includes("\n")){NERR.push(u.id+": spans lines: "+a);continue}
  last=e;u.nt.push([e,t]);NC++}}});
console.log("notes",NC,"units with summary",db.units.filter(u=>u.summ).length,"note errors",NERR);
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});fs.writeFileSync(path.join(__dirname,'out','data.json'),JSON.stringify(db));
console.log("units",units.length,"terms",terms.length,"questions",questions.length,"miss",miss);
const used=new Set(questions.map(q=>q.s));console.log("units without questions:",units.filter(u=>!used.has(u.id)).map(u=>u.id).join(" "));
