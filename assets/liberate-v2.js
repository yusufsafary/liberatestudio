(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function toast(m){var t=$("#libToast");if(!t){t=document.createElement("div");t.id="libToast";t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},2600)}
function copy(txt,msg){function done(){toast(msg||"Copied")}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,function(){fallback()})}else fallback();function fallback(){var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done()}catch(e){toast("Copy failed")}ta.remove()}}
/* mobile menu */
var top=$(".top");
if(top&&!$(".menu-btn")){
  var btn=document.createElement("button");btn.className="menu-btn";btn.type="button";btn.setAttribute("aria-label","Open menu");btn.setAttribute("aria-expanded","false");
  btn.innerHTML="<span></span><span></span><span></span>";top.appendChild(btn);
  var panel=document.createElement("nav");panel.className="menu-panel";panel.setAttribute("aria-label","Site menu");
  var links=[["Home","/","01"],["Gallery","/gallery","02"],["Open Call","/open-call","03"],["Tokenomics","/tokenomics","04"],["Whitepaper","/whitepaper","05"],["Docs","/docs","06"],["About","/about","07"],["X · @StudioLiberated","https://x.com/StudioLiberated","X"]];
  panel.innerHTML='<p class="mp-status">Studio open · Draft applications open<br>Mint not live · Token not launched</p>'+links.map(function(l){return '<a href="'+l[1]+'">'+l[0]+'<i>'+l[2]+'</i></a>'}).join("");
  document.body.appendChild(panel);
  function toggle(force){var open=typeof force==="boolean"?force:!panel.classList.contains("open");panel.classList.toggle("open",open);btn.setAttribute("aria-expanded",open);btn.setAttribute("aria-label",open?"Close menu":"Open menu")}
  btn.addEventListener("click",function(){toggle()});
  panel.addEventListener("click",function(e){if(e.target.closest("a"))toggle(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")toggle(false)});
  document.addEventListener("click",function(e){if(panel.classList.contains("open")&&!panel.contains(e.target)&&!btn.contains(e.target))toggle(false)});
}
/* canvas tools */
$$("canvas#art,canvas#mini").forEach(function(cv){
  var host=cv.closest(".wall")||cv.parentElement;if(!host||$(".canvas-tools",host))return;
  var bar=document.createElement("div");bar.className="canvas-tools";
  bar.innerHTML='<button type="button" data-a="snap">Snapshot PNG</button><button type="button" data-a="palette">Shift palette</button><button type="button" data-a="full">Fullscreen</button><button type="button" data-a="share">Share to X</button>';
  host.appendChild(bar);var hue=0;
  bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a;
    if(a==="snap"){try{var aEl=document.createElement("a");aEl.download="liberate-living-study.png";aEl.href=cv.toDataURL("image/png");aEl.click();toast("Snapshot saved")}catch(err){toast("Snapshot blocked")}}
    if(a==="palette"){hue=(hue+55)%360;cv.style.filter="hue-rotate("+hue+"deg) saturate(1.15)";b.classList.toggle("on",hue!==0);toast(hue?"Palette shifted":"Palette restored")}
    if(a==="full"){var el=host;if(el.requestFullscreen)el.requestFullscreen().catch(function(){toast("Fullscreen unavailable")});else toast("Fullscreen unavailable")}
    if(a==="share"){var txt="Living artwork on @inkonchain. One artwork, two hands. Liberate studio is open.";window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(txt)+"&url="+encodeURIComponent("https://liberatestudio.dev/gallery"),"_blank","noopener")}
  });
});
/* application packet: home + open call */
function packet(role,name,link,wallet,note){
  return "LIBERATE OPEN CALL\nRole: "+role+"\nName: "+name+"\nPortfolio: "+link+(wallet?"\nInk wallet: "+wallet:"")+"\nHand: "+note+"\nSite: https://liberatestudio.dev/open-call";
}
function enhanceApply(cfg){
  var form=$(cfg.form);if(!form||$(".apply-tools",form))return;
  var role=cfg.role;
  var tools=document.createElement("div");tools.className="apply-tools";
  tools.innerHTML='<button type="button" class="tool-btn violet" data-a="send">Send via X</button><button type="button" class="tool-btn" data-a="copy">Copy packet</button><button type="button" class="tool-btn" data-a="dl">Download</button>';
  var pre=document.createElement("pre");pre.className="packet";pre.setAttribute("aria-live","polite");
  form.appendChild(tools);form.appendChild(pre);
  function vals(){return{role:typeof role==="function"?role():( $(role)?$(role).value:"Artist"),name:($(cfg.name)||{}).value||"",link:($(cfg.link)||{}).value||"",wallet:cfg.wallet?($(cfg.wallet)||{}).value||"":"",note:($(cfg.note)||{}).value||""}}
  function valid(v){var ok=true;[[cfg.name,v.name.trim().length>=2],[cfg.link,/^https?:\/\/.+\..+/.test(v.link.trim())],[cfg.note,v.note.trim().length>=8]].forEach(function(p){var el=$(p[0]);if(el)el.classList.toggle("field-err",!p[1]);if(!p[1])ok=false});
    if(cfg.wallet&&v.wallet.trim()&&!/^0x[0-9a-fA-F]{40}$/.test(v.wallet.trim())){$(cfg.wallet).classList.add("field-err");ok=false}else if(cfg.wallet)$(cfg.wallet).classList.remove("field-err");
    if(!ok)toast("Complete name, portfolio link, one line");return ok}
  function build(){var v=vals();if(!valid(v))return null;var p=packet(v.role,v.name.trim(),v.link.trim(),v.wallet.trim(),v.note.trim());pre.textContent=p;pre.classList.add("show");return p}
  tools.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var p=build();if(!p)return;
    if(b.dataset.a==="copy")copy(p,"Application packet copied");
    if(b.dataset.a==="dl"){var blob=new Blob([p],{type:"text/plain"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="liberate-application.txt";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);toast("Packet downloaded")}
    if(b.dataset.a==="send"){window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent("@StudioLiberated "+p),"_blank","noopener");toast("Opening X composer")}
  });
  form.addEventListener("input",function(){pre.classList.remove("show")});
}
var homeRole="Visual artist";
var ba=$("#btnArtist"),be=$("#btnEngineer");
if(ba)ba.addEventListener("click",function(){homeRole="Visual artist"});
if(be)be.addEventListener("click",function(){homeRole="Onchain engineer"});
enhanceApply({form:"#applyForm",role:function(){return homeRole},name:"#fName",link:"#fLink",note:"#fNote"});
enhanceApply({form:"#apply",role:"#a_role",name:"#a_name",link:"#a_link",wallet:"#a_wallet",note:"#a_note"});
/* tokenomics presets + copy */
var spA=$("#spArtist"),spE=$("#spEng"),spAmt=$("#spAmt");
if(spA&&spE){
  var row=document.createElement("div");row.className="preset-row";
  row.innerHTML='<button type="button" class="tool-btn" data-p="45,45">45 / 45</button><button type="button" class="tool-btn" data-p="40,40">40 / 40</button><button type="button" class="tool-btn" data-p="50,35">50 / 35</button><button type="button" class="tool-btn" data-p="35,50">35 / 50</button><button type="button" class="tool-btn" data-p="copy">Copy split</button>';
  var out=$("#splitOut");if(out)out.parentElement.insertBefore(row,out);
  row.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
    if(b.dataset.p==="copy"){copy("Liberate split plan\nArtist "+spA.value+"%\nEngineer "+spE.value+"%\nStudio "+Math.max(0,100-spA.value-spE.value)+"%\nRevenue "+(spAmt?spAmt.value:"1")+" ETH\nhttps://liberatestudio.dev/tokenomics","Split copied");return}
    var p=b.dataset.p.split(",");spA.value=p[0];spE.value=p[1];[spA,spE].forEach(function(el){el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))});toast("Split "+p[0]+" / "+p[1])});
}
/* docs / faq search */
var cards=$$(".card,details");
if(cards.length>=4&&/docs|gallery|whitepaper|about/.test(location.pathname)){
  var main=$("main.page");if(main){var box=document.createElement("div");box.className="search-box";
    box.innerHTML='<label for="libSearch">Search this page</label><input id="libSearch" type="search" placeholder="provenance, split, mint, agent..." autocomplete="off">';
    var lead=$(".lead",main);if(lead)lead.after(box);else main.prepend(box);
    $("#libSearch").addEventListener("input",function(e){var q=e.target.value.trim().toLowerCase();var n=0;
      cards.forEach(function(c){var hit=!q||c.textContent.toLowerCase().indexOf(q)>-1;c.style.display=hit?"":"none";if(hit)n++});
      if(q&&n===0)toast("No match on this page")});
  }
}
/* footer share + cookie settings */
var foot=$(".foot2");
if(foot&&!$(".share-row",foot)){
  var sr=document.createElement("div");sr.className="share-row";
  sr.innerHTML='<button type="button" data-a="x">Share to X</button><button type="button" data-a="copy">Copy site link</button><button type="button" data-a="cookie">Cookie settings</button>';
  (foot.firstElementChild||foot).appendChild(sr);
  sr.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
    if(b.dataset.a==="x")window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent("One artwork. Two hands. Living on @inkonchain. Liberate pairs visual artists with onchain engineers.")+"&url="+encodeURIComponent("https://liberatestudio.dev"),"_blank","noopener");
    if(b.dataset.a==="copy")copy("https://liberatestudio.dev","Site link copied");
    if(b.dataset.a==="cookie"){try{localStorage.removeItem("liberate-cookie")}catch(err){}var c=$("#cookie");if(c){c.classList.add("show");c.scrollIntoView({behavior:"smooth",block:"end"})}}});
}
/* back to top */
var tt=document.createElement("button");tt.className="to-top";tt.type="button";tt.setAttribute("aria-label","Back to top");tt.textContent="↑";document.body.appendChild(tt);
addEventListener("scroll",function(){tt.classList.toggle("show",scrollY>700)},{passive:true});
tt.addEventListener("click",function(){scrollTo({top:0,behavior:"smooth"})});
})();
