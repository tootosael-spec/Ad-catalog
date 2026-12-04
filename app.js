"use strict";
const $=id=>document.getElementById(id);
const canvas=$("ad"),ctx=canvas.getContext("2d");
let chosen=0,productImage=null,productFile=null,cutoutBlob=null,removeFn=null;
const palettes=[
["#101827","#263b59","#e7bd69"],["#160e1c","#4b244b","#f5b9d2"],["#071c19","#17634b","#a5e7b9"],["#250d12","#8f202b","#ffc16d"],["#07182d","#155b83","#76ddff"],["#211335","#573c85","#e0b5ff"],["#eee9df","#fffdf7","#ad823d"],["#191b21","#444b56","#e8edf4"],["#2a160b","#89502a","#f4bd78"],["#09242b","#14717a","#9cf0e3"],["#311b13","#9a5636","#ffd0a1"],["#171d3c","#364b9a","#b8c7ff"],["#202414","#596b2d","#d8e99a"],["#310f29","#883b70","#ffb9df"],["#171717","#55504a","#e8c987"],["#f1e8d7","#fffaf0","#c16d42"],["#071a27","#28536b","#b7dce9"],["#2c1010","#a23b2c","#ffcf7b"],["#1b1530","#54429a","#e6c8ff"],["#09241b","#276346","#e2c66e"]
];
const styles=[
["ليلي فاخر","lux"],["وردي راقٍ","pink"],["طبيعة منعشة","green"],["عرض ناري","fire"],["تقني أزرق","tech"],["ملكي بنفسجي","royal"],["لؤلؤي أنيق","pearl"],["كروم داكن","chrome"],["ذهبي دافئ","amber"],["موجة بحرية","wave"],["جلد ونحاس","copper"],["أزرق ملكي","blue"],["عضوي طبيعي","leaf"],["موضة وردية","fashion"],["أسود وذهبي","black"],["مجلة راقية","editorial"],["جليدي","ice"],["تخفيض قوي","discount"],["ليزر بنفسجي","laser"],["حديقة خضراء","garden"]
];
const templates=Array.from({length:200},(_,i)=>({id:i,style:styles[Math.floor(i/10)],variant:i%10,palette:Math.floor(i/10)}));
function rr(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
function text(c,str,x,y,size,color,weight="800",max=900){c.fillStyle=color;c.font=weight+" "+size+"px system-ui, sans-serif";c.textAlign="center";c.textBaseline="middle";c.direction="rtl";c.fillText(str,x,y,max)}
function drawPoster(c,t,thumb=false){
 const [dark,mid,accent]=palettes[t.palette],v=t.variant,W=c.canvas.width,H=c.canvas.height,scale=W/1080;
 c.save();c.scale(scale,scale);
 const grad=c.createLinearGradient(v%2?1080:0,0,v%2?0:1080,1350);grad.addColorStop(0,dark);grad.addColorStop(.55,mid);grad.addColorStop(1,dark);c.fillStyle=grad;c.fillRect(0,0,1080,1350);
 const type=t.style[1];c.save();c.globalAlpha=.19;c.strokeStyle=accent;c.fillStyle=accent;c.lineWidth=5;
 if(["tech","laser","ice"].includes(type)){for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*145-100,0);c.lineTo(i*145+150,1350);c.stroke()}for(let y=100;y<1350;y+=190){c.beginPath();c.moveTo(0,y);c.lineTo(1080,y);c.stroke()}}
 else if(["lux","royal","black","copper"].includes(type)){for(let r=180;r<900;r+=95){c.beginPath();c.arc(540,650,r+v*3,0,Math.PI*2);c.stroke()}}
 else if(["pink","fashion","garden","leaf","wave"].includes(type)){for(let i=0;i<9;i++){c.beginPath();c.ellipse((i%3)*540+270,180+i*135,180+(i%3)*20,75,(i%2)*.6,0,Math.PI*2);c.stroke()}}
 else{for(let i=0;i<22;i++){c.beginPath();c.arc((i*173+v*29)%1080,(i*227+v*43)%1350,12+(i%4)*12,0,Math.PI*2);c.fill()}}
 c.restore();
 // Top store/title zone
 rr(c,90,70,900,5,3,accent);
 text(c,$("store").value.trim()||"اسم المحل",540,125,30,accent,"800",850);
 const name=$("name").value.trim()||"اسم المنتج";
 text(c,name,540,225,66,type==="pearl"?"#29251f":"#fff","900",930);
 text(c,$("tagline").value.trim()||"عرض خاص لفترة محدودة",540,295,29,type==="pearl"?"#5b4b37":"#ffffffd9","700",900);
 // Main product focal area, deliberately dominant and centered
 const cx=540,cy=685,rx=390+(v%3)*18,ry=350+(v%4)*13;
 c.save();
 if(type==="fire"||type==="discount"){c.fillStyle="#ffcf6a";c.globalAlpha=.16;c.beginPath();c.arc(cx,cy,rx+35,0,Math.PI*2);c.fill()}
 else{c.strokeStyle=accent;c.globalAlpha=.5;c.lineWidth=4;c.beginPath();c.ellipse(cx,cy,rx,ry,v*.035,0,Math.PI*2);c.stroke()}
 c.restore();
 if(productImage){
   const iw=productImage.naturalWidth||productImage.width,ih=productImage.naturalHeight||productImage.height;
   const maxW=770,maxH=660,s=Math.min(maxW/iw,maxH/ih),dw=iw*s,dh=ih*s;
   c.save();c.shadowColor="#0009";c.shadowBlur=38;c.shadowOffsetY=22;c.drawImage(productImage,cx-dw/2,cy-dh/2,dw,dh);c.restore();
 }else{
   // Elegant placeholder product silhouette in template previews
   c.save();c.globalAlpha=.16;rr(c,390,455,300,440,46,accent);c.globalAlpha=.8;text(c,"صورة المنتج",540,680,40,"#fff","800",300);c.restore();
 }
 // Price panel and footer
 const pale=type==="pearl"||type==="editorial";
 rr(c,105,1080,870,190,32,pale?"#fffaf0":"#fff");
 text(c,"السعر قبل",785,1120,22,"#7d8490","700",200);
 const old=$("oldPrice").value.trim();
 text(c,old?old+" ر.س":"—",785,1180,35,"#8a8f98","800",250);
 c.strokeStyle="#d74d4d";c.lineWidth=5;c.beginPath();c.moveTo(680,1180);c.lineTo(890,1180);c.stroke();
 text(c,"سعر العرض",330,1120,22,"#7b6542","800",250);
 const price=$("newPrice").value.trim();
 text(c,price?price+" ر.س":"أضف السعر",330,1190,57,type==="fire"||type==="discount"?"#c52d2d":"#171b24","950",400);
 text(c,"لفترة محدودة",540,1310,20,pale?"#66533b":"#ffffffc9","700",600);
 c.restore();
}
function draw(){drawPoster(ctx,templates[chosen])}
function setStep(n){
 for(let i=1;i<=3;i++){$("step"+i).hidden=i!==n;$("progress"+i).className=i<n?"done":i===n?"current":""}
 if(n===3&&productImage) $("download").focus({preventScroll:true});
}
function buildGallery(){
 const g=$("templateGallery");g.innerHTML="";
 templates.forEach((t,i)=>{
  const card=document.createElement("button");card.type="button";card.className="template-card"+(i===chosen?" selected":"");
  const mini=document.createElement("canvas");mini.width=180;mini.height=225;
  drawPoster(mini.getContext("2d"),t,true);
  const title=document.createElement("b");title.textContent=(i+1)+". "+t.style[0];
  const sub=document.createElement("small");sub.textContent="تصميم رقم "+String(t.variant+1).padStart(2,"0");
  card.append(mini,title,sub);card.addEventListener("click",()=>{chosen=i;document.querySelectorAll(".template-card").forEach(x=>x.classList.remove("selected"));card.classList.add("selected");draw();setStep(2);$("step2").scrollIntoView({behavior:"smooth",block:"start"})});g.append(card);
 });
}
["name","oldPrice","newPrice","store","tagline"].forEach(id=>$(id).addEventListener("input",draw));
$("toStep3").addEventListener("click",()=>{setStep(3);$("step3").scrollIntoView({behavior:"smooth",block:"start"})});
$("back1").addEventListener("click",()=>setStep(1));
$("back2").addEventListener("click",()=>{setStep(2);$("step2").scrollIntoView({behavior:"smooth",block:"start"})});
$("photo").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 if(!file.type.startsWith("image/")){$("status").textContent="اختر ملف صورة صالحاً.";return}
 productFile=file;cutoutBlob=null;
 const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{productImage=im;draw();$("removeBg").disabled=false;$("status").textContent="تمت إضافة الصورة. تظهر الآن في منتصف الإعلان.";URL.revokeObjectURL(url)};
 im.onerror=()=>{$("status").textContent="تعذر فتح الصورة، جرّب صورة أخرى.";URL.revokeObjectURL(url)};
 im.src=url;
});
$("removeBg").addEventListener("click",async()=>{
 if(!productFile)return;
 const btn=$("removeBg");btn.disabled=true;$("status").textContent="جاري تجهيز أداة إزالة الخلفية...";
 try{
  if(!removeFn){const m=await import("https://esm.sh/@imgly/background-removal@1.5.5?bundle");removeFn=m.removeBackground||m.default;if(typeof removeFn!=="function")throw Error("تعذر تحميل أداة إزالة الخلفية")}
  const blob=await removeFn(productFile,{publicPath:"https://staticimgly.com/@imgly/background-removal-data/1.5.5/dist/",model:"isnet_quint8",output:{format:"image/png"},progress:(key,current,total)=>{if(total>0)$("status").textContent="تنزيل مكونات الذكاء الاصطناعي: "+Math.round(current/total*100)+"%";else $("status").textContent="جاري عزل المنتج داخل جوالك..."}});
  const url=URL.createObjectURL(blob),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url});productImage=im;cutoutBlob=blob;draw();$("status").textContent="تم عزل المنتج بنجاح.";URL.revokeObjectURL(url);
 }catch(e){$("status").textContent="تعذر عزل الخلفية على هذا الجهاز. يمكنك استخدام الصورة الأصلية. "+(e.message||"")}
 finally{btn.disabled=!productFile}
});
function exportBlob(){return new Promise(resolve=>canvas.toBlob(resolve,"image/png"))}
$("download").addEventListener("click",async()=>{draw();const blob=await exportBlob();if(!blob){$("status").textContent="تعذر إنشاء الصورة.";return}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ونسعّر-اعلان.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);$("status").textContent="تم تنزيل الإعلان بجودة عالية."});
$("share").addEventListener("click",async()=>{draw();const blob=await exportBlob();if(!blob)return;const file=new File([blob],"wensaer-ad.png",{type:"image/png"});try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"إعلان المنتج"});$("status").textContent="تم فتح المشاركة."}else{$("download").click();$("status").textContent="تم تنزيل الإعلان. يمكنك إرساله عبر واتساب."}}catch(e){if(e.name!=="AbortError")$("status").textContent="تعذرت المشاركة من المتصفح؛ نزّل الإعلان وأرسله يدوياً."}});
buildGallery();draw();setStep(1);
