const $=id=>document.getElementById(id),c=$("ad"),ctx=c.getContext("2d");let photo=null;
const names=["الأنيق","الذهبي","الداكن","الحديث","البسيط","الطازج","الفاخر","المرح","الإطار","الشريط","الدائري","المائل","المتجر","الخصم","الأسود","الأبيض","الملون","الحد الأدنى","العريض","المميز"];
names.forEach((n,i)=>{let o=document.createElement("option");o.value=i;o.textContent=(i+1)+" - "+n;$("template").append(o)});
function draw(){let w=1080,h=1350,t=+$("template").value||0,a=$("accent").value;ctx.clearRect(0,0,w,h);let bg=["#fffaf0","#fff","#111827","#f3f7ff","#fff","#effaf3","#171717","#fff4e8","#fff","#f7f7f7"][t%10];ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
ctx.fillStyle=a;if(t%4===0)ctx.fillRect(0,0,w,34);else if(t%4===1)ctx.fillRect(0,0,w,250);else if(t%4===2)ctx.fillRect(0,0,34,h);else ctx.fillRect(0,1050,w,300);
const dark=(t%10===2||t%10===6);const fg=dark?"#fff":"#172033";ctx.textAlign="center";ctx.fillStyle=fg;ctx.font="bold 58px sans-serif";ctx.fillText($("store").value||"عرض اليوم",540,125);
ctx.fillStyle="#e8edf3";ctx.fillRect(95,190,890,700);
if(photo){let r=Math.min(890/photo.width,700/photo.height),iw=photo.width*r,ih=photo.height*r;ctx.drawImage(photo,(1080-iw)/2,(190+700-ih)/2,iw,ih)}else{ctx.fillStyle="#8290a3";ctx.font="bold 45px sans-serif";ctx.fillText("أضف صورة المنتج",540,560)}
ctx.fillStyle=fg;ctx.font="bold 66px sans-serif";ctx.fillText($("name").value||"اسم المنتج",540,985);
ctx.font="bold 38px sans-serif";ctx.fillText($("tagline").value||"عرض خاص",540,1050);
const old=$("oldPrice").value,now=$("newPrice").value;if(old){ctx.fillStyle="#8b929d";ctx.font="bold 42px sans-serif";ctx.fillText("قبل: "+old+" ر.س",540,1140);ctx.strokeStyle="#d44";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(400,1125);ctx.lineTo(680,1125);ctx.stroke()}
ctx.fillStyle=a;ctx.beginPath();ctx.roundRect(280,1170,520,125,28);ctx.fill();ctx.fillStyle="#151515";ctx.font="bold 72px sans-serif";ctx.fillText((now||"السعر")+" ر.س",540,1255);
}
["name","store","oldPrice","newPrice","tagline","template","accent"].forEach(id=>$(id).addEventListener("input",draw));
$("photo").addEventListener("change",e=>{let f=e.target.files[0];if(!f)return;let im=new Image();im.onload=()=>{photo=im;draw()};im.src=URL.createObjectURL(f)});
$("download").onclick=()=>{draw();let a=document.createElement("a");a.download="ونسعر-اعلان.png";a.href=c.toDataURL("image/png");a.click();$("status").textContent="تم تجهيز صورة الإعلان."};
$("share").onclick=async()=>{draw();c.toBlob(async b=>{let f=new File([b],"ad.png",{type:"image/png"});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:"إعلان المنتج"});$("status").textContent="تم فتح نافذة المشاركة."}catch(e){}}else{$("download").click();$("status").textContent="نزّل الصورة ثم أرسلها عبر واتساب."}},"image/png")};
$("save").onclick=()=>{try{localStorage.setItem("ad-catalog-settings",JSON.stringify({name:$("name").value,store:$("store").value,old:$("oldPrice").value,now:$("newPrice").value,tag:$("tagline").value,t:$("template").value,accent:$("accent").value}));$("status").textContent="تم حفظ بيانات التصميم على جهازك."}catch(e){$("status").textContent="تعذر الحفظ في مساحة المتصفح."}};
try{let s=JSON.parse(localStorage.getItem("ad-catalog-settings")||"null");if(s){$("name").value=s.name||"";$("store").value=s.store||"";$("oldPrice").value=s.old||"";$("newPrice").value=s.now||"";$("tagline").value=s.tag||$("tagline").value;$("template").value=s.t||0;$("accent").value=s.accent||"#f5b700"}}catch(e){}draw();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));