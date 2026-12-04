const $=id=>document.getElementById(id),c=$("ad"),ctx=c.getContext("2d");let photo=null,cutout=null;
const names=["ذهبي فاخر","ليل ملكي","زمردي","ياقوتي","أزرق كهربائي","بنفسجي ملكي","أسود كروم","رملي راقٍ","أحمر ناري","تركواز","فضي","ذهبي أسود","أخضر فاخر","نيلي","برونزي","وردي فاخر","أبيض لؤلؤي","كحلي","نحاسي","مميز"];
names.forEach((n,i)=>{let o=document.createElement("option");o.value=i;o.textContent=(i+1)+" - "+n;$("template").append(o)});
const palettes=[
 ["#090b12","#24202a","#f6c75b"],["#071426","#173b65","#75c9ff"],["#061b16","#155b43","#79e0a8"],["#250b12","#711c31","#ffb0a2"],["#081b32","#164f83","#55d7ff"],["#190c2c","#49216e","#d4a5ff"],["#101114","#33363d","#d6d9df"],["#21170f","#725039","#f1cf9b"],["#2b0808","#841d1d","#ffbd69"],["#062126","#12616b","#7ce6df"],["#1c2028","#596273","#e9edf5"],["#100d09","#49371c","#e9bd64"],["#082016","#245c37","#c1e88b"],["#0c1230","#303d80","#aab8ff"],["#201207","#67401f","#e9a45e"],["#2a1020","#773b60","#ffc0dc"],["#e9e5dc","#fffdf7","#b38a42"],["#091326","#1c3455","#c1a66b"],["#21130d","#74412c","#f2a36d"],["#171027","#3d2b66","#e8bd64"]
];
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function removeWhiteBackground(img){
 const max=900,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
 const tmp=document.createElement("canvas");tmp.width=w;tmp.height=h;const x=tmp.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0,w,h);
 let data;try{data=x.getImageData(0,0,w,h)}catch(e){return tmp}
 const p=data.data,n=w*h,seen=new Uint8Array(n),q=new Int32Array(n),isBg=i=>{let k=i*4,r=p[k],g=p[k+1],b=p[k+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);return p[k+3]>12&&mn>178&&(mx-mn)<68&&((r+g+b)/3)>205};
 let head=0,tail=0;function add(i){if(i>=0&&i<n&&!seen[i]&&isBg(i)){seen[i]=1;q[tail++]=i}}
 for(let xx=0;xx<w;xx++){add(xx);add((h-1)*w+xx)}for(let yy=1;yy<h-1;yy++){add(yy*w);add(yy*w+w-1)}
 while(head<tail){let i=q[head++],xx=i%w;if(xx>0)add(i-1);if(xx<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)}
 for(let i=0;i<n;i++){let k=i*4;if(seen[i])p[k+3]=0;else if(p[k+3]>0){let edge=false,xx=i%w;if(xx>0&&seen[i-1])edge=true;if(xx<w-1&&seen[i+1])edge=true;if(i>=w&&seen[i-w])edge=true;if(i<n-w&&seen[i+w])edge=true;if(edge&&Math.min(p[k],p[k+1],p[k+2])>155)p[k+3]=Math.min(p[k+3],185)}}
 x.putImageData(data,0,0);return tmp;
}
function loadProduct(img){photo=img;cutout=$("removeBg").checked?removeWhiteBackground(img):img;draw()}
function background(t,accent){
 const [a,b,gold]=palettes[t%20],w=1080,h=1350;
 let gr=ctx.createLinearGradient(0,0,w,h);gr.addColorStop(0,a);gr.addColorStop(.55,b);gr.addColorStop(1,a);ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
 let glow=ctx.createRadialGradient(540,560,30,540,560,650);glow.addColorStop(0,gold+"38");glow.addColorStop(.55,gold+"12");glow.addColorStop(1,"#00000000");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.28;ctx.strokeStyle=gold;ctx.lineWidth=3;
 for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(540,600,360+j*52,0,Math.PI*2);ctx.stroke()}
 ctx.globalAlpha=.12;for(let i=0;i<18;i++){let x=(i*173+47)%1080,y=(i*251+90)%1350;ctx.beginPath();ctx.arc(x,y,3+(i%3)*2,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill()}
 ctx.restore();
 ctx.save();ctx.globalAlpha=.22;ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(330,0);ctx.lineTo(0,300);ctx.fill();ctx.beginPath();ctx.moveTo(1080,1350);ctx.lineTo(750,1350);ctx.lineTo(1080,1050);ctx.fill();ctx.restore();
 ctx.fillStyle=gold;ctx.fillRect(90,70,900,3);ctx.fillRect(90,1275,900,3);
}
function draw(){
 const w=1080,h=1350,t=+$("template").value||0,[a,b,gold]=palettes[t%20],light=t===16;
 ctx.clearRect(0,0,w,h);background(t);
 const fg=light?"#29251e":"#fff";
 ctx.textAlign="center";ctx.direction="rtl";
 ctx.fillStyle=gold;ctx.font="bold 30px sans-serif";ctx.fillText(($("store").value||"عرض مميز").trim(),540,125);
 ctx.fillStyle=fg;ctx.font="bold 70px sans-serif";ctx.fillText(($("name").value||"منتجك المميز").trim(),540,220,900);
 ctx.fillStyle=gold;ctx.fillRect(420,250,240,5);
 // Product spotlight and isolated image
 let halo=ctx.createRadialGradient(540,620,50,540,620,430);halo.addColorStop(0,"#ffffff25");halo.addColorStop(.65,"#ffffff0d");halo.addColorStop(1,"#ffffff00");ctx.fillStyle=halo;ctx.fillRect(90,280,900,690);
 if(cutout){
   let iw=cutout.width||cutout.naturalWidth,ih=cutout.height||cutout.naturalHeight;
   let scale=Math.min(790/iw,690/ih),dw=iw*scale,dh=ih*scale,dx=(w-dw)/2,dy=315+(650-dh)/2;
   ctx.save();ctx.shadowColor="#000000a8";ctx.shadowBlur=48;ctx.shadowOffsetY=28;ctx.drawImage(cutout,dx,dy,dw,dh);ctx.restore();
 }else{
   ctx.fillStyle=light?"#777":"#ffffff88";ctx.font="bold 38px sans-serif";ctx.fillText("اختر صورة المنتج لعرضه هنا",540,620);
 }
 const tag=($("tagline").value||"عرض خاص لفترة محدودة").trim();
 ctx.fillStyle=gold;ctx.font="bold 38px sans-serif";ctx.fillText(tag,540,1035,930);
 const old=$("oldPrice").value,now=$("newPrice").value;
 if(old){ctx.fillStyle=light?"#777":"#ffffffa8";ctx.font="bold 38px sans-serif";ctx.fillText("بدلاً من  "+old+"  ر.س",540,1110);ctx.strokeStyle="#ff6565";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(385,1097);ctx.lineTo(695,1097);ctx.stroke()}
 rounded(260,1150,560,112,28,gold);
 ctx.fillStyle="#17120b";ctx.font="bold 66px sans-serif";ctx.fillText((now||"السعر")+(now?" ر.س":""),540,1225);
 ctx.fillStyle=light?"#5b5142":"#ffffffa8";ctx.font="24px sans-serif";ctx.fillText("سارع بالاستفادة من العرض",540,1320);
}
["name","store","oldPrice","newPrice","tagline","template","accent","removeBg"].forEach(id=>$(id).addEventListener("input",draw));
$("photo").addEventListener("change",e=>{let f=e.target.files[0];if(!f)return;let im=new Image();im.onload=()=>loadProduct(im);im.src=URL.createObjectURL(f)});
$("removeBg").addEventListener("change",()=>{if(photo)loadProduct(photo)});
$("download").onclick=()=>{draw();let a=document.createElement("a");a.download="ونسعر-اعلان.png";a.href=c.toDataURL("image/png");a.click();$("status").textContent="تم تجهيز صورة الإعلان بجودة عالية."};
$("share").onclick=async()=>{draw();c.toBlob(async b=>{let f=new File([b],"ad.png",{type:"image/png"});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:"إعلان المنتج"});$("status").textContent="تم فتح نافذة المشاركة."}catch(e){}}else{$("download").click();$("status").textContent="نزّل الصورة ثم أرسلها عبر واتساب."}},"image/png")};
$("save").onclick=()=>{try{localStorage.setItem("ad-catalog-settings",JSON.stringify({name:$("name").value,store:$("store").value,old:$("oldPrice").value,now:$("newPrice").value,tag:$("tagline").value,t:$("template").value,accent:$("accent").value,removeBg:$("removeBg").checked}));$("status").textContent="تم حفظ بيانات التصميم على جهازك."}catch(e){$("status").textContent="تعذر الحفظ في مساحة المتصفح."}};
try{let s=JSON.parse(localStorage.getItem("ad-catalog-settings")||"null");if(s){$("name").value=s.name||"";$("store").value=s.store||"";$("oldPrice").value=s.old||"";$("newPrice").value=s.now||"";$("tagline").value=s.tag||$("tagline").value;$("template").value=s.t||0;$("accent").value=s.accent||"#f5b700";$("removeBg").checked=s.removeBg!==false}}catch(e){}
draw();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));