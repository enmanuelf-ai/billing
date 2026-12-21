/* Weekly cases gate — included by header.html and holidays.html (Dashboard greeting).
   If a clinician has not answered this week's case question, send the app back to its first page (the question).
   Fails open: if the check is slow or errors, nothing is blocked. Sunday: no block (question opens Sunday for next week). */
(function(){
 var ENFORCE=["*"];            /* pilot. Use ["*"] for everyone */
 var SKIP=["Shantal Vasquez","Ebony Jackson"]; /* never asked */
 var APPS={"Lydia Coronel":"263166338676165","Emily Besserer":"263166662937165","Ebony Jackson":"263144235824152","Shantal Vasquez":"263143664291155","Amy Mikalov":"263073676543160","Alexandra Saharig":"263055559234157","Abriana Carreno":"263055833582158","Emily Gum":"263055392088159","Jaymes Hernandez":"262884294505870","Garieka Godfrey":"262883208183866","Fiorella Gutti":"262883331476868","Amelia Washington":"262796954913171","Yitao Liu":"262795317431158","Jessica Felixbrod":"262774450169161","Yolanda Gonzalez":"262774133709159","Bria Miller":"262774439809169","Daisy Campoverde":"262564984258169","Sarah Zubair":"262526582717161","Alexa Pedulla":"262395824952872","Rose Daus":"262394974437875","Jennifer Loaiza":"262394526939875","Keyon Murray":"262305689954874","Natalie Arcello":"262305492846866","Rebecca Garcia":"262226373216150","Joseph Bae":"262183364888874","Susany Tran":"262114959199166","Flor Vasquez-Vallejo":"261966446516871","Ryan Thomas":"261863349288875","Stephanie Munoz":"261815323791156","Esther Chucaralao":"261594657416164","Deztiny Menyhart":"261526503908155","Chiemela Nwanosike":"261526763716160","Sakima Gonzalez":"261187075011147","Daine Ocampo Martinez":"263344512803149","Carolina Acevedo":"263343892161156","Daphne Bar-Lev":"263344377287164","Cheryl McCutchen":"263344483701153","Myya Fasolo":"263356560147156","Nashali Pagan":"263486192052863","Yosmar Rodriguez":"263425186505862","Michelle Matics":"263425071571858","Alexis Giglio":"263425586515867","Heydi Palacios":"263404064846155","Angelica Ferreira":"262773464519164","Valentina Gil":"262767175323866","Priscilla Kunz":"263503621418856","Stephanie Pino":"263503957115862","Shaista Sowell":"263516245176863"};
 try{
  var raw=(location.hash||"").replace(/^#/,"")||(location.search||"").replace(/^\?/,"");
  var QP=new URLSearchParams(raw),c=(QP.get("c")||"").trim(),TEST=QP.has("cgtest");
  if(!c||SKIP.indexOf(c)>=0)return;
  if(ENFORCE.indexOf("*")<0&&ENFORCE.indexOf(c)<0)return;
  var nj=new Date(new Date().toLocaleString("en-US",{timeZone:"America/New_York"}));
  if(nj.getDay()===0&&!TEST)return;
  var mon=new Date(nj);mon.setDate(nj.getDate()-((nj.getDay()+6)%7));
  var WEEK=mon.getFullYear()+"-"+String(mon.getMonth()+1).padStart(2,"0")+"-"+String(mon.getDate()).padStart(2,"0");
  var KEY="aliado-cases-"+WEEK+"-"+c;
  if(TEST){setTimeout(block,300);return;}
  try{if(localStorage.getItem(KEY)||sessionStorage.getItem(KEY))return;}catch(e){}
  var done=false;setTimeout(function(){done=true;},8000);
  fetch("herramientas-terapeuticas/cases-mail.txt",{cache:"no-store"}).then(function(r){return r.ok?r.text():"";}).then(function(M){
   M=(M||"").trim();if(M.indexOf("https://")!==0)return null;
   return fetch(M,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"check",week:WEEK,clinician:c})}).then(function(r){return r.json();});
  }).then(function(j){
   if(done||!j||j.error)return;
   if(j.answered){try{localStorage.setItem(KEY,JSON.stringify({week:WEEK,clinician:c,fromGate:1}));}catch(e){}return;}
   if(j.answered===false)block();
  }).catch(function(){});
  function block(){
   var id=APPS[c],url=id?"https://hipaa.jotform.com/app/"+id:"";
   /* fallback for apps not in the list yet: use the app address the widget was opened from */
   if(!url){try{var rm=(document.referrer||"").match(/^https:\/\/hipaa\.jotform\.com\/app\/(\d{10,})/);if(rm)url="https://hipaa.jotform.com/app/"+rm[1];}catch(e){}}
   var d=document.createElement("div");
   d.setAttribute("style","position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;align-items:center;justify-content:center;padding:16px;font-family:Arial,Helvetica,sans-serif;text-align:center");
   d.innerHTML='<div style="max-width:420px"><div style="font-size:34px;line-height:1">&#10071;</div>'+
    '<div style="font-size:19px;font-weight:bold;color:#B42318;margin:8px 0 6px">Answer this week\'s case question first</div>'+
    '<div style="font-size:14px;color:#16224A;line-height:1.45;margin-bottom:14px">Before you start your week, tell us how many new cases you need. It takes less than a minute.</div>'+
    (url?'<a id="cgGo" href="'+url+'" target="_top" style="display:inline-block;background:#1A3A8F;color:#fff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 22px;border-radius:10px">Answer now</a>':'<div style="font-size:14px;font-weight:bold;color:#1A3A8F">Open the first page of your app to answer.</div>')+
    '</div>';
   (document.body||document.documentElement).appendChild(d);
   document.documentElement.style.visibility="";
   var RK="cg-last-"+WEEK,last=0,now=Date.now();try{last=Number(sessionStorage.getItem(RK))||0;}catch(e){}
   /* no attempt cap: send them back to the question every time they open the Dashboard (only guard: not twice within 10s, avoids loops) */
   if(url&&now-last>10000){try{sessionStorage.setItem(RK,String(now));}catch(e){}try{window.top.location.href=url;}catch(e){}}
  }
 }catch(e){}
})();
