const $=id=>document.getElementById(id),canvas=$("ad"),ctx=canvas.getContext("2d");
let photo=null,cutout=null,photoFile=null,cutoutBlob=null,cutoutUrl=null;
let removeBackgroundFn=null;
const palettes=[
["#101014","#292333","#f6c75b"],["#071426","#173b65","#75c9ff"],["#061b16","#155b43","#79e0a8"],["#250b12","#711c31","#ffb0a2"],["#081b32","#164f83","#55d7ff"],["#190c2c","#49216e","#d4a5ff"],["#101114","#33363d","#d6d9df"],["#21170f","#725039","#f1cf9b"],["#2b0808","#841d1d","#ffbd69"],["#062126","#12616b","#7ce6df"],["#1c2028","#596273","#e9edf5"],["#100d09","#49371c","#e9bd64"],["#082016","#245c37","#c1e88b"],["#0c1230","#303d80","#aab8ff"],["#201207","#67401f","#e9a45e"],["#2a1020","#773b60","#ffc0dc"],["#e9e5dc","#fffdf7","#b38a42"],["#091326","#1c3455","#c1a66b"],["#21130d","#74412c","#f2a36d"],["#171027","#3d2b66","#e8bd64"]];
const baseTemplates=[
{name:"فخامة ذهبية",layout:"luxury",p:0},{name:"تقنية سينمائية",layout:"tech",p:1},{name:"طبيعي عضوي",layout:"organic",p:2},{name:"عرض ناري",layout:"sale",p:3},{name:"مستقبلي",layout:"orbit",p:4},{name:"جمال ناعم",layout:"soft",p:5},{name:"كروم داكن",layout:"minimal",p:6},{name:"تحريري راقٍ",layout:"editorial",p:7},{name:"طاقة حمراء",layout:"burst",p:8},{name:"انتعاش بحري",layout:"wave",p:9},{name:"فضي فاخر",layout:"frame",p:10},{name:"أسود ملكي",layout:"classic",p:11},{name:"طبيعة خضراء",layout:"organic",p:12},{name:"هندسي جريء",layout:"geo",p:13},{name:"دفء برونزي",layout:"stack",p:14},{name:"وردي عصري",layout:"soft",p:15},{name:"لؤلؤي نظيف",layout:"white",p:16},{name:"كحلي أنيق",layout:"right",p:17},{name:"نحاسي متوهج",layout:"diagonal",p:18},{name:"مهرجان التخفيضات",layout:"badge",p:19}
];
const templates=Array.from({length:200},(_,i)=>{const base=baseTemplates[Math.floor(i/10)],variant=i%10;return {...base,name:base.name+" · "+String(variant+1).padStart(2,"0"),variant,index:i}});
templates.forEach((t,i)=>{const o=document.createElement("option");o.value=i;o.textContent=(i+1)+" — "+t.name; $("template").append(o)});
function selected(){return Number($("template").value||0)}
function roundRect(x,y,w,h,r,color){
  ctx.fillStyle=color;
  ctx.beginPath();
  const radius=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));
  if(typeof ctx.roundRect==="function"){
    ctx.roundRect(x,y,w,h,radius);
  }else{
    ctx.moveTo(x+radius,y);
    ctx.lineTo(x+w-radius,y);
    ctx.arcTo(x+w,y,x+w,y+radius,radius);
    ctx.lineTo(x+w,y+h-radius);
    ctx.arcTo(x+w,y+h,x+w-radius,y+h,radius);
    ctx.lineTo(x+radius,y+h);
    ctx.arcTo(x,y+h,x,y+h-radius,radius);
    ctx.lineTo(x,y+radius);
    ctx.arcTo(x,y,x+radius,y,radius);
    ctx.closePath();
  }
  ctx.fill();
}
function removeWhiteBackground(img){const max=1000,s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*s)),h=Math.max(1,Math.round(img.naturalHeight*s));const tmp=document.createElement("canvas");tmp.width=w;tmp.height=h;const x=tmp.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0,w,h);let d;try{d=x.getImageData(0,0,w,h)}catch(e){return tmp}const p=d.data,n=w*h,seen=new Uint8Array(n),q=new Int32Array(n),bg=i=>{let k=i*4,r=p[k],g=p[k+1],b=p[k+2];return p[k+3]>10&&Math.min(r,g,b)>180&&Math.max(r,g,b)-Math.min(r,g,b)<65&&(r+g+b)/3>208};let head=0,tail=0;function add(i){if(i>=0&&i<n&&!seen[i]&&bg(i)){seen[i]=1;q[tail++]=i}}for(let xx=0;xx<w;xx++){add(xx);add((h-1)*w+xx)}for(let yy=1;yy<h-1;yy++){add(yy*w);add(yy*w+w-1)}while(head<tail){let i=q[head++],xx=i%w;if(xx)add(i-1);if(xx<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)}for(let i=0;i<n;i++)if(seen[i])p[i*4+3]=0;x.putImageData(d,0,0);return tmp}
function loadProduct(file){
  photoFile=file;
  if(cutoutUrl){URL.revokeObjectURL(cutoutUrl);cutoutUrl=null}
  cutoutBlob=null;
  cutout=photo;
  const url=URL.createObjectURL(file);
  const im=new Image();
  im.onload=()=>{photo=im;cutout=im;$("removeBgBtn").disabled=false;$("downloadCutout").disabled=true;$("status").textContent="تم تحميل صورة المنتج. اضغط «شيل الخلفية» لإزالة الخلفية." ;draw();URL.revokeObjectURL(url)};
  im.onerror=()=>{$("status").textContent="تعذر فتح الصورة. جرّب صورة أخرى.";URL.revokeObjectURL(url)};
  im.src=url;
}
async function removeBgNow(){
  if(!photoFile){$("status").textContent="ارفع صورة المنتج أولاً.";return}
  const button=$("removeBgBtn");
  button.disabled=true;
  $("downloadCutout").disabled=true;
  $("status").textContent="جاري شيل الخلفية... انتظر. قد يستغرق أول استخدام وقتًا لتنزيل النموذج.";
  try{
    if(!removeBackgroundFn){
      const mod=await import("https://esm.sh/@imgly/background-removal@1.5.5?bundle");
      removeBackgroundFn=mod.removeBackground||mod.default;
      if(typeof removeBackgroundFn!=="function")throw new Error("لم يتم العثور على دالة إزالة الخلفية في المكتبة.");
    }
    const blob=await removeBackgroundFn(photoFile,{
      publicPath:"https://staticimgly.com/@imgly/background-removal-data/1.5.5/dist/",
      model:"isnet_quint8",
      output:{format:"image/png"},
      progress:(key,current,total)=>{
        if(total>0){
          const pct=Math.min(100,Math.round(current/total*100));
          $("status").textContent="جاري شيل الخلفية... تنزيل مكونات الذكاء الاصطناعي: "+pct+"%";
        }else{
          $("status").textContent="جاري شيل الخلفية... انتظر، تتم المعالجة على جهازك.";
        }
      }
    });
    if(!(blob instanceof Blob)||blob.size===0)throw new Error("لم تُنتج المكتبة صورة صالحة.");
    cutoutBlob=blob;
    if(cutoutUrl)URL.revokeObjectURL(cutoutUrl);
    cutoutUrl=URL.createObjectURL(blob);
    const resultImage=new Image();
    await new Promise((resolve,reject)=>{resultImage.onload=resolve;resultImage.onerror=reject;resultImage.src=cutoutUrl});
    cutout=resultImage;
    $("downloadCutout").disabled=false;
    $("status").textContent="تمت إزالة الخلفية بنجاح. المنتج الآن شفاف وجاهز للإعلان.";
    draw();
  }catch(error){
    console.error("IMG.LY background removal failed:",error);
    cutout=photo;
    cutoutBlob=null;
    $("status").textContent="تعذر إزالة الخلفية. لم نغيّر الصورة الأصلية. تحقق من الاتصال أو ذاكرة الجوال ثم أعد المحاولة. "+(error?.message||"");
    draw();
  }finally{
    button.disabled=!photoFile;
  }
}
function drawBackground(t){const [a,b,g]=palettes[t.p],v=t.variant||0,grad=ctx.createLinearGradient(v%2?1080:0,v%3?0:1350,v%2?0:1080,v%3?1350:0);grad.addColorStop(0,a);grad.addColorStop(.52,b);grad.addColorStop(1,a);ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1350);let glow=ctx.createRadialGradient(220+(v*83)%650,260+(v*97)%760,10,540,650,780);glow.addColorStop(0,g+"66");glow.addColorStop(1,"#00000000");ctx.fillStyle=glow;ctx.fillRect(0,0,1080,1350);ctx.save();ctx.strokeStyle=g;ctx.fillStyle=g;ctx.globalAlpha=.22+(v%4)*.045;ctx.lineWidth=5+(v%3)*3;
const mode=v%10;
if(t.layout==="tech"||t.layout==="geo"||mode===1){for(let x=-300+(v*23)%90;x<1300;x+=95){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+((v%3)-1)*240,1350);ctx.stroke()}for(let y=80;y<1350;y+=150){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1080,y);ctx.stroke()}}
else if(t.layout==="orbit"||t.layout==="luxury"||mode===2){for(let r=170+(v%4)*20;r<760;r+=75+(v%3)*9){ctx.beginPath();ctx.arc(540+(v%3-1)*90,590,r,0,Math.PI*2);ctx.stroke()}}
else if(t.layout==="frame"||t.layout==="classic"||mode===3){ctx.strokeRect(35+v*3,35+v*2,1010-v*6,1280-v*4);ctx.strokeRect(75+v*2,75+v,940-v*4,1200-v*2);if(mode===3){ctx.beginPath();ctx.moveTo(0,280+v*22);ctx.lineTo(1080,90+v*18);ctx.stroke()}}
else if(t.layout==="diagonal"||t.layout==="sale"||mode===4){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1080,0);ctx.lineTo(0,1080);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(1080,500);ctx.lineTo(1080,1350);ctx.lineTo(500,1350);ctx.closePath();ctx.fill()}
else if(mode===5||mode===6){for(let i=0;i<8;i++){ctx.beginPath();ctx.ellipse(540,670,170+i*48,270+i*28,(v%5)*.12,0,Math.PI*2);ctx.stroke()}}
else{for(let i=0;i<24;i++){const x=(i*197+v*73)%1080,y=(i*271+v*41)%1350;ctx.beginPath();ctx.arc(x,y,5+(i%4)*8,0,Math.PI*2);ctx.fill();if(i%3===0){ctx.beginPath();ctx.moveTo(x-35,y+45);ctx.lineTo(x+35,y-45);ctx.stroke()}}}
ctx.restore();return g}
function drawProduct(t){if(!cutout){ctx.textAlign="center";ctx.fillStyle="#ffffff99";ctx.font="bold 34px sans-serif";ctx.fillText("أضف صورة المنتج",540,620);return}const iw=cutout.width||cutout.naturalWidth,ih=cutout.height||cutout.naturalHeight;const v=t.variant||0;let box=t.layout==="right"?{x:55+(v%3)*35,y:300+(v%4)*18,w:590+(v%3)*35,h:630-(v%3)*22}:t.layout==="split"?{x:420+(v%3)*35,y:315,w:540-(v%3)*25,h:620}:t.layout==="editorial"?{x:75,y:285+(v%3)*24,w:900,h:640-(v%2)*35}:t.layout==="minimal"?{x:100+(v%3)*25,y:315,w:850-(v%3)*25,h:650}:{x:75+(v%3)*22,y:285+(v%4)*18,w:900-(v%3)*28,h:690-(v%3)*22};let s=Math.min(box.w/iw,box.h/ih),dw=iw*s,dh=ih*s,dx=box.x+(box.w-dw)/2,dy=box.y+(box.h-dh)/2;ctx.save();ctx.shadowColor="#000a";ctx.shadowBlur=42;ctx.shadowOffsetY=25;ctx.drawImage(cutout,dx,dy,dw,dh);ctx.restore()}
function draw(){const t=templates[selected()],idx=selected(),[a,b,g]=palettes[t.p],light=t.p===16;ctx.clearRect(0,0,1080,1350);drawBackground(t);const fg=light?"#29251e":"#fff",name=($("name").value||"منتجك المميز").trim(),store=($("store").value||"عرض مميز").trim(),tag=($("tagline").value||"عرض خاص لفترة محدودة").trim(),old=$("oldPrice").value,now=$("newPrice").value;ctx.direction="rtl";ctx.textAlign="center";
if(t.layout==="sale"||t.layout==="burst"){ctx.fillStyle="#ef3038";ctx.beginPath();ctx.arc(880,260,130,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.font="bold 42px sans-serif";ctx.fillText("عرض",880,245);ctx.font="bold 55px sans-serif";ctx.fillText("خاص",880,305)}
if(t.layout==="diagonal"){ctx.save();ctx.translate(540,120);ctx.rotate(-.12);roundRect(-500,-45,1000,95,12,g);ctx.fillStyle="#17120b";ctx.font="bold 38px sans-serif";ctx.fillText(store,0,15);ctx.restore()}
else{ctx.fillStyle=g;ctx.font="bold 28px sans-serif";ctx.fillText(store,540,115)}
ctx.fillStyle=fg;ctx.font="bold 68px sans-serif";ctx.fillText(name,540,t.layout==="right"?250:220,920);
if(t.layout==="minimal"){ctx.fillStyle=g;ctx.fillRect(430,265,220,4)}else if(t.layout==="editorial"){ctx.textAlign="right";ctx.font="bold 23px sans-serif";ctx.fillText("اختيار مميز لك",960,280);ctx.textAlign="center"}
drawProduct(t);
if(t.layout==="split"){roundRect(65,1000,950,250,28,g+"ee");ctx.fillStyle="#17120b"}else if(t.layout==="soft"){roundRect(100,1000,880,245,55,"#ffffffd9");ctx.fillStyle="#39283b"}else if(t.layout==="white"){roundRect(110,1000,860,240,26,"#f2eadb");ctx.fillStyle="#29251e"}else if(t.layout==="sale"||t.layout==="burst"){roundRect(100,1000,880,250,24,"#fff");ctx.fillStyle="#9e111b"}else{roundRect(120,1000,840,245,24,g);ctx.fillStyle=light?"#29251e":"#17120b"}
ctx.font="bold "+(36+(t.variant%4)*4)+"px sans-serif";ctx.textAlign="center";ctx.fillText(tag,540,1060,800);if(old){ctx.fillStyle=t.layout==="sale"?"#777":(light?"#655":"#ffffffc9");ctx.font="bold 31px sans-serif";ctx.fillText("بدلاً من "+old+" ر.س",540,1115);ctx.strokeStyle="#e34b4b";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(390,1105);ctx.lineTo(690,1105);ctx.stroke()}
ctx.font="bold "+(66+(t.variant%3)*5)+"px sans-serif";ctx.fillStyle=t.layout==="sale"?"#bd1723":(light?"#29251e":"#17120b");ctx.fillText(now?now+" ر.س":"سعر العرض",540,1200);ctx.fillStyle=light?"#655":"#ffffffbb";ctx.font="24px sans-serif";ctx.fillText("سارع بالاستفادة من العرض",540,1310)}
["name","store","oldPrice","newPrice","tagline","template"].forEach(id=>$(id).addEventListener("input",draw));
$("photo").addEventListener("change",e=>{const f=e.target.files[0];if(f)loadProduct(f)});
$("removeBgBtn").addEventListener("click",removeBgNow);
$("downloadCutout").addEventListener("click",()=>{if(!cutoutBlob)return;const url=URL.createObjectURL(cutoutBlob);const link=document.createElement("a");link.href=url;link.download="product-transparent.png";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$("status").textContent="تم تنزيل صورة المنتج بصيغة PNG شفافة."});
$("download").onclick=()=>{draw();const a=document.createElement("a");a.download="ونسعر-اعلان.png";a.href=canvas.toDataURL("image/png");a.click();$("status").textContent="تم تجهيز الإعلان بجودة عالية."};
$("share").onclick=()=>{draw();canvas.toBlob(async blob=>{const file=new File([blob],"wensaer-ad.png",{type:"image/png"});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:"إعلان المنتج"});$("status").textContent="تم فتح نافذة المشاركة."}catch(e){}}else{$("download").click();$("status").textContent="نزّل الصورة ثم شاركها عبر واتساب."}},"image/png")};
$("save").onclick=()=>{try{localStorage.setItem("ad-catalog-settings",JSON.stringify({name:$("name").value,store:$("store").value,old:$("oldPrice").value,now:$("newPrice").value,tag:$("tagline").value,t:$("template").value,}));$("status").textContent="تم حفظ بيانات التصميم على جهازك."}catch(e){$("status").textContent="تعذر الحفظ في مساحة المتصفح."}};
try{const s=JSON.parse(localStorage.getItem("ad-catalog-settings")||"null");if(s){$("name").value=s.name||"";$("store").value=s.store||"";$("oldPrice").value=s.old||"";$("newPrice").value=s.now||"";$("tagline").value=s.tag||$("tagline").value;$("template").value=s.t||0;}}catch(e){}
draw();
function buildTemplateGallery(){const gallery=$("templateGallery");if(!gallery)return;gallery.innerHTML="";templates.forEach((t,i)=>{const card=document.createElement("button");card.type="button";card.className="template-card";card.setAttribute("aria-label","اختيار "+t.name);const mini=document.createElement("canvas");mini.width=180;mini.height=225;mini.className="template-thumb";const m=mini.getContext("2d");const [ca,cb,cg]=palettes[t.p];const gr=m.createLinearGradient(0,0,180,225);gr.addColorStop(0,ca);gr.addColorStop(1,cb);m.fillStyle=gr;m.fillRect(0,0,180,225);m.globalAlpha=.32;m.fillStyle=cg;for(let n=0;n<5+(t.variant%5);n++){m.beginPath();m.arc((n*47+t.variant*19)%180,(n*61+25)%225,12+(n%3)*9,0,Math.PI*2);m.fill()}m.globalAlpha=1;m.fillStyle="#ffffff";m.textAlign="center";m.font="bold 12px sans-serif";m.fillText("إعلان مميز",90,28);m.fillStyle=cg;m.fillRect(25,165,130,38);m.fillStyle="#171717";m.font="bold 15px sans-serif";m.fillText("السعر الآن",90,190);const label=document.createElement("span");label.textContent=(i+1)+" · "+t.name;card.append(mini,label);card.addEventListener("click",()=>{$("template").value=String(i);document.querySelectorAll(".template-card").forEach(x=>x.classList.remove("selected"));card.classList.add("selected");draw();$("stepTemplate").hidden=true;$("stepData").hidden=false;$("stepPhoto").hidden=true;$("stepMark1").className="step done";$("stepMark2").className="step active";$("stepMark3").className="step";$("stepData").scrollIntoView({behavior:"smooth",block:"start"})});gallery.append(card)});}
buildTemplateGallery();
$("nextToPhoto").addEventListener("click",()=>{$("stepTemplate").hidden=true;$("stepData").hidden=true;$("stepPhoto").hidden=false;$("stepMark1").className="step done";$("stepMark2").className="step done";$("stepMark3").className="step active";$("stepPhoto").scrollIntoView({behavior:"smooth",block:"start"});});
$("backToTemplates").addEventListener("click",()=>{$("stepTemplate").hidden=false;$("stepData").hidden=true;$("stepPhoto").hidden=true;$("stepMark1").className="step active";$("stepMark2").className="step";});
$("backToData").addEventListener("click",()=>{$("stepTemplate").hidden=true;$("stepData").hidden=false;$("stepPhoto").hidden=true;$("stepMark1").className="step done";$("stepMark2").className="step active";$("stepMark3").className="step";});
$("photo").addEventListener("change",()=>{if($("photo").files.length){$("finalActions").hidden=false;$("finalActions").scrollIntoView({behavior:"smooth",block:"nearest"});}});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));