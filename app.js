"use strict";
/* Lil Shopping — منصة وحدة: متجر + لوحة تحكم (Supabase)
   ملاحظة: صورة الروب (robe-std) راهي placeholder بصورة الباك مؤقتاً —
   خليل لازم يبعث صورة الروب الحقيقية ونبدلوها في assets + variants.image_url. */
const CFG = window.LIL_CONFIG || {};
const configured = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-PROJECT") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const sb = configured && window.supabase ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
let WA = CFG.WHATSAPP || "213673557402";
let PIXEL_ID = CFG.META_PIXEL_ID || "";
function applyWa(){ const u="https://wa.me/"+WA;
  document.getElementById("waFloat").href=u; document.getElementById("waFooter").href=u; }
applyWa();
document.getElementById("waFloat").addEventListener("click",()=>trackEvent("whatsapp_click"));

function initPixel(){
  if (!PIXEL_ID || window.fbq) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL_ID); fbq("track", "PageView");
}
const pixel = (ev, data) => { if (window.fbq) fbq("track", ev, data || {}); };
const utmParams = () => Object.fromEntries(new URLSearchParams(location.search));
function trackEvent(type, product_id){
  if (!sb) return;
  // fire-and-forget: إذا جدول events ما تدارش بعد (schema v2) ما يكسر والو
  sb.from("events").insert({type, product_id: product_id || null, utm: utmParams()}).then(()=>{},()=>{});
}

const WILAYAS = ["أدرار","الشلف","الأغواط","أم البواقي","باتنة","بجاية","بسكرة","بشار","البليدة","البويرة","تمنراست","تبسة","تلمسان","تيارت","تيزي وزو","الجزائر","الجلفة","جيجل","سطيف","سعيدة","سكيكدة","سيدي بلعباس","عنابة","قالمة","قسنطينة","المدية","مستغانم","المسيلة","معسكر","ورقلة","وهران","البيض","إليزي","برج بوعريريج","بومرداس","الطارف","تندوف","تيسمسيلت","الوادي","خنشلة","سوق أهراس","تيبازة","ميلة","عين الدفلى","النعامة","عين تموشنت","غرداية","غليزان","تيميمون","برج باجي مختار","أولاد جلال","بني عباس","عين صالح","عين قزام","تقرت","جانت","المغير","المنيعة"];
// DHD live fees [home, stopdesk]; 0 desk = unavailable; missing = manual
const FEES = {1:[1100,600],2:[700,400],3:[800,500],4:[700,400],5:[600,400],6:[700,400],7:[700,500],8:[1100,600],9:[600,350],10:[600,400],11:[1300,800],12:[800,400],13:[800,400],14:[700,400],15:[700,400],16:[500,350],17:[700,500],18:[700,400],19:[600,400],20:[800,400],21:[700,400],22:[800,400],23:[700,400],24:[800,400],25:[700,400],26:[650,400],27:[700,400],28:[500,350],29:[750,400],30:[900,500],31:[700,400],32:[900,500],33:[1300,600],34:[600,400],35:[700,400],36:[800,400],37:[1300,600],38:[800,400],39:[900,500],40:[700,500],41:[700,500],42:[700,400],43:[700,400],44:[700,400],45:[1000,500],46:[800,400],47:[900,500],48:[700,400],49:[1300,600],51:[600,500],52:[1300,0],53:[1300,600],55:[900,500],57:[800,0],58:[1000,500]};
const RETURN_FEE = 50; // رسم الإرجاع DHD لكل طرد

const SEED = [
  {id:"pack", name:"باك الشتاء: حقيبة يد + شال دافئ", price:3000, active:true, category:"باكات",
   description:"حقيبة يد أنيقة مع شال شتوي دافئ. الدفع عند الاستلام، والتأكيد بالهاتف قبل الإرسال.",
   variants:[
     {id:"pack-beige", name:"بيج", stock:1, image_url:"assets/pack-beige.jpg"},
     {id:"pack-cream", name:"كريمي", stock:1, image_url:"assets/pack-cream.jpg"},
     {id:"pack-brown", name:"بني غامق", stock:1, image_url:"assets/pack-brown.jpg"}]},
  {id:"robe", name:"روب قطيفة طويل بالدانتيل", price:2800, active:true, category:"ملابس",
   description:"روب شتوي طويل من القطيفة مع دانتيل. الدفع عند الاستلام.",
   // TODO(خليل): صورة placeholder — لازم صورة الروب الحقيقية
   variants:[{id:"robe-std", name:"قياس موحد", stock:0, image_url:"assets/pack-beige.jpg"}]}
];

let products = SEED, communes = {};
let cart = JSON.parse(localStorage.getItem("lil_cart") || "[]");
let favs = JSON.parse(localStorage.getItem("lil_favs") || "[]");
const app = document.getElementById("app");
const fmt = n => Number(n||0).toLocaleString("fr-DZ") + " دج";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normPhone = p => String(p||"").replace(/[\s-]/g,"").replace(/^\+213/,"0");
const phoneOk = p => /^0(5|6|7)\d{8}$/.test(normPhone(p));
function saveCart(){ localStorage.setItem("lil_cart", JSON.stringify(cart));
  document.getElementById("cartCount").textContent = cart.reduce((a,i)=>a+i.qty,0); }
function saveFavs(){ localStorage.setItem("lil_favs", JSON.stringify(favs)); }
const isFav = id => favs.includes(id);
function toggleFav(id){ favs = isFav(id) ? favs.filter(x=>x!==id) : [...favs, id]; saveFavs(); }

async function loadData(){
  communes = window.LIL_COMMUNES || {};
  if (!Object.keys(communes).length) { try { communes = await (await fetch("communes.json")).json(); } catch(e){} }
  if (sb) {
    const {data:p} = await sb.from("products").select("*").eq("active", true).order("created_at");
    const {data:v} = await sb.from("variants").select("*");
    if (p && p.length) products = p.map(x => ({...x,
      category: x.category || (x.id==="pack" ? "باكات" : x.id==="robe" ? "ملابس" : "أخرى"),
      variants:(v||[]).filter(y=>y.product_id===x.id)}));
    // إعدادات عامة من schema v2 (واتساب/Pixel) — إذا الجدول ما كانش، نبقاو على config.js
    try {
      const {data:s} = await sb.from("settings").select("*").in("key",["whatsapp","meta_pixel_id"]);
      (s||[]).forEach(r=>{ if(r.key==="whatsapp" && r.value) WA=r.value.replace(/\D/g,"");
                           if(r.key==="meta_pixel_id" && r.value) PIXEL_ID=r.value.trim(); });
      applyWa();
    } catch(e){}
  }
  initPixel();
}
function findVariant(vid){ for (const p of products){ const v=(p.variants||[]).find(x=>x.id===vid); if(v) return {p,v}; } return null; }
const inStock = p => (p.variants||[]).some(v=>v.stock>0);
function addToCart(vid, qty){
  const f = findVariant(vid); if(!f) return;
  const line = cart.find(i=>i.variant_id===vid);
  const want = (line?line.qty:0) + qty;
  if (want > f.v.stock){ alert("بقات " + f.v.stock + " فقط من هذا اللون"); return; }
  if (line) line.qty = want; else cart.push({variant_id:vid, qty});
  saveCart(); location.hash = "#/cart";
}

/* ===== المتجر ===== */
let shopState = {q:"", cat:"الكل", sort:"new", favOnly:false};
function productCard(p){
  const img = (p.variants[0]||{}).image_url || "assets/logo.png";
  return `<article class="card">
    <button class="favBtn ${isFav(p.id)?"on":""}" data-fav="${p.id}" aria-label="المفضلة">${isFav(p.id)?"♥":"♡"}</button>
    <a href="#/product/${p.id}"><img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="pad"><span class="badge">${esc(p.category||"أخرى")}</span>
    <h3>${esc(p.name)}</h3><div class="price">${fmt(p.price)}</div>
    <p>${inStock(p) ? '<span class="ok">متوفر</span>' : '<span class="soldout">نفد المخزون</span>'}</p>
    <a class="btn" href="#/product/${p.id}">${inStock(p)?"اطلبي الآن":"شوفي التفاصيل"}</a></div></article>`;
}
function bindFavs(scope, rerender){
  scope.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav);rerender();});
}
const FAQ_HTML = `<section class="infoBox"><h2>أسئلة شائعة</h2>
  <details><summary>كيفاش نطلب؟</summary><p>اختاري المنتج واللون، عمّري الاسم والهاتف والولاية والبلدية، وأكّدي. نتصلو بيك للتأكيد قبل الإرسال.</p></details>
  <details><summary>كيفاش نخلّص؟</summary><p>الدفع عند الاستلام نقداً، كي توصلك السلعة. ما كاش دفع مسبق.</p></details>
  <details><summary>شحال التوصيل؟</summary><p>حسب الولاية وطريقة التوصيل (مكتب ولا دار)، والسعر الكلي يبان في استمارة الطلب قبل التأكيد. المكتب أرخص في الغالب.</p></details>
  <details><summary>وينتا توصلني؟</summary><p>مدة التوصيل حسب الولاية وشركة التوصيل، ونأكدو معاك بالهاتف قبل ما نبعثو.</p></details>
  <details><summary>إذا وصلني لون غلط ولا عيب؟</summary><p>تواصلي معانا في واتساب في 24 ساعة مع صورة، ونبدلولك ولا نلقاو حل.</p></details></section>
  <section class="infoBox"><h2>سياسة التوصيل والتبديل</h2>
  <p>الدفع عند الاستلام. كل طلبية تتأكد بالهاتف قبل الإرسال. التبديل للون غلط ولا عيب في الصنع خلال 24 ساعة من الاستلام مع صورة في واتساب. ما كاش استرجاع عام بعد الاستعمال.</p></section>`;

function viewHome(){
  const cats = ["الكل", ...new Set(products.map(p=>p.category||"أخرى"))];
  let list = products.filter(p =>
    (shopState.cat==="الكل" || (p.category||"أخرى")===shopState.cat) &&
    (!shopState.favOnly || isFav(p.id)) &&
    (!shopState.q || (p.name+" "+(p.description||"")).includes(shopState.q)));
  if (shopState.sort==="priceAsc") list=[...list].sort((a,b)=>a.price-b.price);
  if (shopState.sort==="priceDesc") list=[...list].sort((a,b)=>b.price-a.price);
  const offers = products.filter(inStock);
  app.innerHTML = `<section class="hero"><img src="assets/logo.png" alt="">
    <h1>Lil Shopping</h1><p>ملابس نسائية — الدفع عند الاستلام في كل الولايات</p>
    <span class="badge">الدفع عند الاستلام</span><span class="badge">تأكيد بالهاتف قبل الإرسال</span><span class="badge">السعر الكلي يبان قبل الطلب</span><span class="badge">توصيل للمكتب أو للدار</span></section>
    ${offers.length?`<section><h2>متوفر الآن</h2><div class="grid">${offers.map(productCard).join("")}</div></section>`:""}
    <section><h2>كل المنتجات</h2>
    <div class="toolbar">
      <input id="q" type="search" placeholder="ابحثي على منتج…" value="${esc(shopState.q)}">
      <select id="sort"><option value="new">الأحدث</option>
        <option value="priceAsc" ${shopState.sort==="priceAsc"?"selected":""}>السعر: من الأقل</option>
        <option value="priceDesc" ${shopState.sort==="priceDesc"?"selected":""}>السعر: من الأعلى</option></select>
      <button class="btn small ${shopState.favOnly?"":"ghost"}" id="favOnly">♥ المفضلة</button>
    </div>
    <div class="chips">${cats.map(c=>`<button class="chip ${shopState.cat===c?"on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    ${list.length?`<div class="grid">${list.map(productCard).join("")}</div>`
      :`<p>ما لقينا حتى منتج بهذا البحث.</p>`}
    </section>${FAQ_HTML}`;
  document.getElementById("q").oninput = e=>{ shopState.q=e.target.value.trim();
    const pos=e.target.selectionStart; viewHome();
    const q=document.getElementById("q"); q.focus(); q.setSelectionRange(pos,pos); };
  document.getElementById("sort").onchange = e=>{ shopState.sort=e.target.value; viewHome(); };
  document.getElementById("favOnly").onclick = ()=>{ shopState.favOnly=!shopState.favOnly; viewHome(); };
  app.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{ shopState.cat=b.dataset.cat; viewHome(); });
  bindFavs(app, viewHome);
}

function viewProduct(id){
  const p = products.find(x=>x.id===id); if(!p){ app.innerHTML="<p>المنتج غير موجود</p>"; return; }
  pixel("ViewContent", {content_name:p.name, value:p.price, currency:"DZD"});
  trackEvent("product_view", p.id);
  let sel = (p.variants.find(v=>v.stock>0) || p.variants[0] || {}).id, qty = 1;
  const related = products.filter(x=>x.id!==p.id);
  const render = () => {
    const v = p.variants.find(x=>x.id===sel) || {};
    qty = Math.max(1, Math.min(qty, Math.max(1, v.stock||1)));
    app.innerHTML = `<div class="gallery"><div>
      <img class="main" src="${esc(v.image_url||"assets/logo.png")}" alt="${esc(p.name)}">
      <div class="thumbs">${p.variants.map(x=>`<img src="${esc(x.image_url||"")}" class="${x.id===sel?"on":""}" data-v="${x.id}" alt="${esc(x.name)}">`).join("")}</div></div>
      <div><span class="badge">${esc(p.category||"أخرى")}</span>
      <h1>${esc(p.name)}</h1><div class="price">${fmt(p.price)}</div><p>${esc(p.description||"")}</p>
      <label>اللون</label><div>${p.variants.map(x=>`<button class="variantBtn ${x.id===sel?"on":""}" data-v="${x.id}" ${x.stock<=0?"disabled":""}>${esc(x.name)}${x.stock<=0?" — نفد":x.stock<=2?" — بقات "+x.stock:""}</button>`).join("")}</div>
      <label>الكمية</label><div class="qtyRow">
        <button class="btn small ghost" id="qMinus">−</button><b id="qVal">${qty}</b>
        <button class="btn small ghost" id="qPlus">+</button></div>
      <p><span class="badge">الدفع عند الاستلام</span><span class="badge">توصيل للمكتب أو للدار</span><span class="badge">تأكيد بالهاتف</span></p>
      <button class="btn" id="buy" ${v.stock<=0?"disabled":""}>اطلبي الآن — الدفع عند الاستلام</button>
      <button class="btn ghost" id="favBtn">${isFav(p.id)?"♥ في المفضلة":"♡ زيدي للمفضلة"}</button>
      <p>التوصيل حسب الولاية ويتحسب في استمارة الطلب قبل التأكيد.</p></div></div>
      ${related.length?`<section><h2>يعجبك أيضاً</h2><div class="grid">${related.map(productCard).join("")}</div></section>`:""}
      ${FAQ_HTML}`;
    app.querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>{sel=el.dataset.v;qty=1;render();});
    document.getElementById("qMinus").onclick=()=>{qty=Math.max(1,qty-1);render();};
    document.getElementById("qPlus").onclick=()=>{qty=Math.min(v.stock||1,qty+1);render();};
    document.getElementById("favBtn").onclick=()=>{toggleFav(p.id);render();};
    bindFavs(app, render);
    const b=document.getElementById("buy"); if(b) b.onclick=()=>addToCart(sel,qty);
  };
  render();
}
function cartLines(){ return cart.map(i=>{const f=findVariant(i.variant_id); return f?{...i,...f}:null;}).filter(Boolean); }
function viewCart(){
  const lines = cartLines();
  if(!lines.length){ app.innerHTML = `<h1>السلة فارغة</h1><p><a class="btn" href="#/">ارجعي للمتجر</a></p>`; return; }
  const sub = lines.reduce((a,l)=>a+l.p.price*l.qty,0);
  app.innerHTML = `<h1>السلة</h1>${lines.map(l=>`<div class="summary"><div>
    <span>${esc(l.p.name)} — ${esc(l.v.name)}</span><b>${fmt(l.p.price*l.qty)}</b></div>
    <div><span class="qtyRow"><button class="btn small ghost" data-dec="${l.variant_id}">−</button>
      <b>${l.qty}</b><button class="btn small ghost" data-inc="${l.variant_id}">+</button></span>
    <button class="btn small danger" data-del="${l.variant_id}">حذف</button></div></div>`).join("")}
    <div class="summary"><div><span>المجموع بلا توصيل</span><b>${fmt(sub)}</b></div></div>
    <a class="btn" href="#/checkout">أكّدي الطلب</a> <a class="btn ghost" href="#/">كمّلي التسوق</a>`;
  const setQty=(vid,q)=>{ const f=findVariant(vid);
    if(q<=0) cart=cart.filter(i=>i.variant_id!==vid);
    else if(f && q>f.v.stock){ alert("بقات "+f.v.stock+" فقط من هذا اللون"); return; }
    else cart.find(i=>i.variant_id===vid).qty=q;
    saveCart(); viewCart(); };
  app.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>setQty(b.dataset.del,0));
  app.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>setQty(b.dataset.inc,(cart.find(i=>i.variant_id===b.dataset.inc)||{}).qty+1));
  app.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>setQty(b.dataset.dec,(cart.find(i=>i.variant_id===b.dataset.dec)||{}).qty-1));
}

function viewCheckout(){
  const lines = cartLines();
  if(!lines.length){ location.hash="#/cart"; return; }
  pixel("InitiateCheckout"); trackEvent("checkout_start");
  const sub = lines.reduce((a,l)=>a+l.p.price*l.qty,0);
  app.innerHTML = `<h1>إتمام الطلب — الدفع عند الاستلام</h1>
  <form id="co">
    <div class="row"><label>الاسم الكامل</label><input name="name" required></div>
    <div class="row"><label>رقم الهاتف</label><input name="phone" required inputmode="tel" placeholder="05 / 06 / 07 ........"></div>
    <div class="row"><label>الولاية</label><select name="wilaya" required>
      <option value="">— اختاري الولاية —</option>
      ${WILAYAS.map((w,i)=>`<option value="${i+1}">${i+1} — ${w}</option>`).join("")}</select></div>
    <div class="row"><label>طريقة التوصيل</label><div class="radioRow">
      <label id="lblDesk"><input type="radio" name="dtype" value="desk">للمكتب <span id="feeDesk"></span></label>
      <label id="lblHome"><input type="radio" name="dtype" value="home">للدار <span id="feeHome"></span></label></div></div>
    <div class="row"><label>البلدية</label>
      <input name="communeSearch" list="communeList" placeholder="اختاري الولاية وطريقة التوصيل أولاً" disabled>
      <datalist id="communeList"></datalist>
      <small id="communeHint"></small></div>
    <div class="row"><label>العنوان (اختياري، مهم للتوصيل للدار)</label><input name="address"></div>
    <div class="summary" id="sum"></div>
    <p class="err" id="coErr"></p>
    <button class="btn" type="submit" style="width:100%">أكّدي الطلب — الدفع عند الاستلام</button>
  </form>`;
  const f = document.getElementById("co"), err = document.getElementById("coErr");
  const el = n => f.querySelector(`[name="${n}"]`);
  let communeNames = [];
  function refresh(){
    const wid = Number(el("wilaya").value) || 0;
    const fees = FEES[wid];
    const deskOk = !!(fees && fees[1] > 0);
    document.getElementById("feeDesk").textContent = fees ? (deskOk ? "("+fmt(fees[1])+")" : "(غير متوفر)") : "(يتأكد في واتساب)";
    document.getElementById("feeHome").textContent = fees ? "("+fmt(fees[0])+")" : "(يتأكد في واتساب)";
    document.getElementById("lblDesk").className = deskOk ? ((f.querySelector('input[name="dtype"]:checked')||{}).value==="desk"?"on":"") : "off";
    document.getElementById("lblHome").className = (f.querySelector('input[name="dtype"]:checked')||{}).value==="home" ? "on" : "";
    f.querySelector('input[value="desk"]').disabled = !deskOk;
    if (!deskOk && (f.querySelector('input[name="dtype"]:checked')||{}).value==="desk") f.querySelector('input[value="home"]').checked = true;
    const dtype = (f.querySelector('input[name="dtype"]:checked')||{}).value;
    const all = communes[String(wid)] || [];
    communeNames = dtype==="desk" ? all.filter(c=>c[1]===1).map(c=>c[0]) : all.map(c=>c[0]);
    const input = el("communeSearch");
    input.disabled = !wid || !dtype;
    input.placeholder = !wid ? "اختاري الولاية أولاً" : (!dtype ? "اختاري طريقة التوصيل" :
      (all.length ? "اكتبي واختاري بلديتك" : "اكتبي اسم البلدية"));
    document.getElementById("communeList").innerHTML = communeNames.map(n=>`<option value="${esc(n)}">`).join("");
    document.getElementById("communeHint").textContent = wid && dtype && all.length ?
      (dtype==="desk" ? communeNames.length + " بلدية فيها مكتب توصيل في هذه الولاية" : communeNames.length + " بلدية في هذه الولاية") :
      (wid && !fees ? "هذه الولاية توصيلها يدوي، السعر يتأكد معاك في واتساب" : "");
    const fee = fees && dtype ? (dtype==="desk" ? fees[1] : fees[0]) : null;
    document.getElementById("sum").innerHTML =
      lines.map(l=>`<div><span>${esc(l.p.name)} — ${esc(l.v.name)} × ${l.qty}</span><b>${fmt(l.p.price*l.qty)}</b></div>`).join("") +
      `<div><span>التوصيل</span><b>${fee===null?"يتأكد في واتساب":fmt(fee)}</b></div>` +
      `<div class="total"><span>المجموع عند الاستلام</span><b>${fee===null?fmt(sub)+" + التوصيل":fmt(sub+fee)}</b></div>`;
    return {wid, fees, dtype, fee};
  }
  el("wilaya").onchange = () => { el("communeSearch").value=""; refresh(); };
  f.querySelectorAll('input[name="dtype"]').forEach(r=>r.onchange=()=>{ el("communeSearch").value=""; refresh(); });
  refresh();
  f.onsubmit = async e => {
    e.preventDefault(); err.textContent = "";
    const {wid, fees, dtype, fee} = refresh();
    const name = el("name").value.trim(), phone = el("phone").value.replace(/[\s-]/g,""), commune = el("communeSearch").value.trim();
    if (!/^(\+213|0)(5|6|7)\d{8}$/.test(phone)){ err.textContent="رقم الهاتف غير صحيح"; return; }
    if (!wid || !dtype){ err.textContent="اختاري الولاية وطريقة التوصيل"; return; }
    if (!commune){ err.textContent="اختاري البلدية"; return; }
    if (communeNames.length && !communeNames.includes(commune)){ err.textContent="اختاري بلدية من القائمة"; return; }
    const total = sub + (fee || 0);
    const order = { customer_name:name, phone, wilaya_id:wid, wilaya_name:WILAYAS[wid-1], commune,
      delivery_type:dtype, address:el("address").value.trim()||null,
      items:lines.map(l=>({product:l.p.name, variant:l.v.name, variant_id:l.variant_id, qty:l.qty, price:l.p.price})),
      subtotal:sub, delivery_fee:fee||0, total, status:"new", utm:utmParams() };
    let saved = false;
    if (sb){ const {error} = await sb.from("orders").insert(order); saved = !error;
      if (error) console.error(error); }
    pixel("Purchase", {value:total, currency:"DZD"});
    trackEvent("order");
    const msg = ["طلب جديد — Lil Shopping",
      ...order.items.map(i=>`• ${i.product} (${i.variant}) × ${i.qty} — ${fmt(i.price*i.qty)}`),
      `الاسم: ${name}`, `الهاتف: ${phone}`,
      `الولاية: ${wid} ${order.wilaya_name}`, `البلدية: ${commune}`,
      `التوصيل: ${dtype==="desk"?"للمكتب":"للدار"}${fee===null?" (السعر يتأكد)":" — "+fmt(fee)}`,
      order.address?`العنوان: ${order.address}`:"",
      `المجموع عند الاستلام: ${fee===null?fmt(sub)+" + التوصيل":fmt(total)}`].filter(Boolean).join("\n");
    cart = []; saveCart();
    app.innerHTML = `<h1>وصلنا طلبك، شكراً ${esc(name)} 🌸</h1>
      <p>${saved?"تسجل طلبك في منصتنا.":""} نتصلو بيك للتأكيد قبل الإرسال، والدفع عند الاستلام.</p>
      <p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">أكّدي أيضاً في واتساب</a></p>
      <p><a href="#/">ارجعي للمتجر</a></p>`;
  };
}

/* ===== لوحة التحكم (صاحب المتجر برك) ===== */
const STATUS = {new:"جديد",confirmed:"مؤكد",shipped:"تم الشحن",delivered:"تم التوصيل",returned:"مرتجع",cancelled:"ملغي"};
const CALL_OUTCOMES = {"":"— نتيجة المكالمة —",answered:"ردّت",confirmed:"أكّدت الطلب",
  no_answer:"ما ردّتش",busy:"مشغول",wrong_number:"رقم غلط",callback:"عاود الاتصال لاحقاً",refused:"رفضت"};
const ADMIN_TABS = [["","لوحة اليوم"],["orders","الطلبيات"],["customers","الزبائن"],
  ["products","المنتجات والمخزون"],["finance","المال"],["stats","الإحصائيات"],["settings","الإعدادات"]];
let A = null; // بيانات اللوحة المحملة
let orderFilter = {q:"", status:"", wilaya:""};

async function sbAll(table, orderCol){
  try { let q = sb.from(table).select("*");
    if (orderCol) q = q.order(orderCol, {ascending:false});
    const {data, error} = await q; return error ? [] : (data||[]);
  } catch(e){ return []; }
}
async function loadAdmin(){
  const [orders, prods, vars, costs, expenses, blacklist, notes, events, settings] = await Promise.all([
    sbAll("orders","created_at"), sbAll("products","created_at"), sbAll("variants"),
    sbAll("product_costs"), sbAll("expenses","spent_at"), sbAll("blacklist","created_at"),
    sbAll("customer_notes"), sbAll("events","created_at"), sbAll("settings")]);
  A = {orders, prods, vars, expenses, blacklist, notes, events,
    costs:Object.fromEntries(costs.map(c=>[c.product_id,c.cost])),
    settings:Object.fromEntries(settings.map(s=>[s.key,s.value||""])),
    v2: settings.length>0 || costs.length>0};
  return A;
}
/* درجة خطر الطلبية الوهمية */
function riskOf(o){
  const reasons = []; let score = 0;
  const phone = normPhone(o.phone);
  if (!phoneOk(phone)){ score+=40; reasons.push("رقم هاتف غير صالح"); }
  if (A.blacklist.some(b=>normPhone(b.phone)===phone)){ score+=100; reasons.push("الرقم في القائمة السوداء"); }
  const same = A.orders.filter(x=>normPhone(x.phone)===phone);
  if (same.length>1){ score+=Math.min(30,(same.length-1)*15); reasons.push(same.length+" طلبيات بنفس الرقم"); }
  const bad = same.filter(x=>x.id!==o.id && ["cancelled","returned"].includes(x.status)).length;
  if (bad){ score+=Math.min(50,bad*25); reasons.push(bad+" إلغاء/إرجاع سابق بنفس الرقم"); }
  if ((o.customer_name||"").trim().length<3){ score+=10; reasons.push("اسم قصير بزاف"); }
  return {score:Math.min(100,score), reasons};
}
const riskBadge = o => { const r=riskOf(o);
  const cls = r.score>=60?"riskHigh":r.score>=30?"riskMed":"riskLow";
  const lbl = r.score>=60?"خطر عالي":r.score>=30?"خطر متوسط":"عادي";
  return `<span class="badge ${cls}" title="${esc(r.reasons.join("، "))}">${lbl} ${r.score}</span>`; };

/* تنقيص/إرجاع المخزون عند التأكيد/الإلغاء — بلا ما يولي سالب */
async function adjustStock(order, dir){ // dir: -1 تنقيص، +1 إرجاع
  const warnings = [];
  for (const i of (order.items||[])){
    if (!i.variant_id) continue;
    const v = A.vars.find(x=>x.id===i.variant_id); if(!v) continue;
    let next = v.stock + dir*(i.qty||1);
    if (next<0){ warnings.push(v.name+": المخزون "+v.stock+" والطلبية "+i.qty); next=0; }
    const {error} = await sb.from("variants").update({stock:next}).eq("id",v.id);
    if (!error) v.stock = next;
  }
  return warnings;
}
async function setOrderStatus(order, status){
  const patch = {status};
  const wasDeducted = !!order.stock_deducted;
  let warnings = [];
  if (status==="confirmed" && !wasDeducted){
    warnings = await adjustStock(order,-1); patch.stock_deducted = true;
  } else if (["cancelled","returned"].includes(status) && wasDeducted){
    warnings = await adjustStock(order,+1); patch.stock_deducted = false;
  }
  let {error} = await sb.from("orders").update(patch).eq("id",order.id);
  if (error && "stock_deducted" in patch){ // schema v2 ما تدارتش بعد
    delete patch.stock_deducted;
    ({error} = await sb.from("orders").update(patch).eq("id",order.id));
  }
  if (!error){ order.status=status;
    if ("stock_deducted" in patch) order.stock_deducted=patch.stock_deducted; }
  if (warnings.length) alert("تنبيه مخزون:\n"+warnings.join("\n"));
  return !error;
}

function adminShell(tab, body){
  app.innerHTML = `<h1>لوحة التحكم</h1>
    <div class="chips">${ADMIN_TABS.map(([k,v])=>
      `<a class="chip ${tab===k?"on":""}" href="#/admin${k?"/"+k:""}">${v}</a>`).join("")}
      <button class="chip" id="reload">↻ تحديث</button>
      <button class="chip" id="logout">خروج</button></div>
    ${A.v2?"":`<p class="err">تنبيه: جداول schema v2 ما تبانش — شغّل supabase-schema-v2.sql في Supabase باش تخدم المصاريف/القائمة السوداء/الإحصائيات/الإعدادات.</p>`}
    ${body}`;
  document.getElementById("logout").onclick = async ()=>{ await sb.auth.signOut(); A=null; viewAdmin(""); };
  document.getElementById("reload").onclick = async ()=>{ await loadAdmin(); viewAdmin(tab); };
}

function tabToday(){
  const today = new Date().toDateString();
  const o=A.orders, news=o.filter(x=>x.status==="new");
  const low=A.vars.filter(v=>v.stock<=1);
  const callbacks=o.filter(x=>x.callback_at && !["delivered","cancelled","returned"].includes(x.status));
  const dupPhones=[...new Set(news.map(x=>normPhone(x.phone))
    .filter(ph=>o.filter(x=>normPhone(x.phone)===ph).length>1))];
  adminShell("", `
    <div class="stats">
      <div class="stat"><b>${o.filter(x=>new Date(x.created_at).toDateString()===today).length}</b>طلبية اليوم</div>
      <div class="stat"><b>${news.length}</b>جديدة تستنى التأكيد</div>
      <div class="stat"><b>${fmt(o.filter(x=>x.status==="delivered").reduce((a,x)=>a+x.total,0))}</b>مداخيل المسلّمة</div>
      <div class="stat"><b>${o.filter(x=>x.status==="returned").length}</b>مرتجعة</div></div>
    <h2>يحتاجك اليوم</h2>
    ${news.length?`<div class="summary"><div><span>طلبيات جديدة بلا تأكيد</span><b>${news.length}</b></div>
      <a class="btn small" href="#/admin/orders">روح للطلبيات</a></div>`:`<p class="ok">ما كاش طلبيات جديدة تستنى ✓</p>`}
    ${callbacks.length?`<div class="summary"><div><span>مكالمات معاودة مبرمجة</span><b>${callbacks.length}</b></div>
      ${callbacks.map(x=>`<div><span>${esc(x.customer_name)} — ${esc(x.phone)}</span><b>${new Date(x.callback_at).toLocaleString("fr-DZ")}</b></div>`).join("")}</div>`:""}
    ${dupPhones.length?`<div class="summary"><div><span>أرقام مكررة في الطلبيات الجديدة (تحقق قبل التأكيد)</span><b>${dupPhones.length}</b></div>
      ${dupPhones.map(ph=>`<div><span>${esc(ph)}</span><b>${o.filter(x=>normPhone(x.phone)===ph).length} طلبيات</b></div>`).join("")}</div>`:""}
    ${low.length?`<div class="summary"><div><span>مخزون قليل / نفد</span><b>${low.length}</b></div>
      ${low.map(v=>{const p=A.prods.find(x=>x.id===v.product_id);
        return `<div><span>${esc(p?p.name:"")} — ${esc(v.name)}</span><b>${v.stock}</b></div>`;}).join("")}
      <a class="btn small" href="#/admin/products">عدّل المخزون</a></div>`:""}`);
}

function orderRow(x){
  const sameCount = A.orders.filter(y=>normPhone(y.phone)===normPhone(x.phone)).length;
  return `<tr><td><input type="checkbox" data-check="${x.id}"></td>
    <td>${new Date(x.created_at).toLocaleString("fr-DZ")}</td>
    <td><button class="linkBtn" data-history="${esc(normPhone(x.phone))}">${esc(x.customer_name)}</button>
      ${sameCount>1?`<br><span class="badge riskMed">${sameCount} طلبيات بنفس الرقم</span>`:""}<br>${riskBadge(x)}</td>
    <td><a href="https://wa.me/${esc(normPhone(x.phone).replace(/^0/,"213"))}" target="_blank">${esc(x.phone)}</a>
      <br><button class="btn small ghost" data-blacklist="${esc(normPhone(x.phone))}">قائمة سوداء</button></td>
    <td>${x.wilaya_id} ${esc(x.wilaya_name||"")} — ${esc(x.commune)} (${x.delivery_type==="desk"?"مكتب":"دار"})${x.address?"<br>"+esc(x.address):""}</td>
    <td>${(x.items||[]).map(i=>esc(i.product)+" ("+esc(i.variant)+") × "+i.qty).join("<br>")}</td>
    <td>${fmt(x.total)}</td>
    <td><select data-status="${x.id}">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${x.status===k?"selected":""}>${v}</option>`).join("")}</select>
      <select data-call="${x.id}">${Object.entries(CALL_OUTCOMES).map(([k,v])=>`<option value="${k}" ${x.call_outcome===k?"selected":""}>${v}</option>`).join("")}</select>
      <input type="datetime-local" data-callback="${x.id}" value="${x.callback_at?new Date(x.callback_at).toISOString().slice(0,16):""}">
      <input data-note="${x.id}" placeholder="ملاحظة…" value="${esc(x.notes||"")}">
      <button class="btn small" data-savecall="${x.id}">حفظ المكالمة</button></td>
    <td><button class="btn small danger" data-delorder="${x.id}">حذف</button></td></tr>`;
}
function tabOrders(){
  const wilayas=[...new Set(A.orders.map(x=>x.wilaya_id))].sort((a,b)=>a-b);
  let list=A.orders.filter(x=>
    (!orderFilter.status||x.status===orderFilter.status)&&
    (!orderFilter.wilaya||String(x.wilaya_id)===orderFilter.wilaya)&&
    (!orderFilter.q||(x.customer_name+" "+x.phone+" "+x.commune).includes(orderFilter.q)));
  adminShell("orders", `<h2>الطلبيات (${list.length})</h2>
    <div class="toolbar">
      <input id="oq" type="search" placeholder="ابحث بالاسم/الهاتف/البلدية…" value="${esc(orderFilter.q)}">
      <select id="ostatus"><option value="">كل الحالات</option>
        ${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${orderFilter.status===k?"selected":""}>${v}</option>`).join("")}</select>
      <select id="owilaya"><option value="">كل الولايات</option>
        ${wilayas.map(w=>`<option value="${w}" ${orderFilter.wilaya===String(w)?"selected":""}>${w} ${WILAYAS[w-1]||""}</option>`).join("")}</select></div>
    <div class="toolbar"><span>إجراء جماعي على المحددة:</span>
      <select id="bulkStatus">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select>
      <button class="btn small" id="bulkApply">طبّق</button></div>
    <div id="historyBox"></div>
    <div style="overflow-x:auto"><table><tr><th></th><th>التاريخ</th><th>الزبونة</th><th>الهاتف</th><th>العنوان</th><th>المنتجات</th><th>المجموع</th><th>الحالة والمكالمة</th><th></th></tr>
    ${list.map(orderRow).join("")||'<tr><td colspan="9">ما كاش طلبيات بهذا الفلتر</td></tr>'}</table></div>`);
  const rerender=()=>tabOrders();
  document.getElementById("oq").oninput=e=>{orderFilter.q=e.target.value.trim();
    const pos=e.target.selectionStart; rerender();
    const q=document.getElementById("oq"); q.focus(); q.setSelectionRange(pos,pos);};
  document.getElementById("ostatus").onchange=e=>{orderFilter.status=e.target.value;rerender();};
  document.getElementById("owilaya").onchange=e=>{orderFilter.wilaya=e.target.value;rerender();};
  document.getElementById("bulkApply").onclick=async()=>{
    const ids=[...app.querySelectorAll("[data-check]:checked")].map(c=>c.dataset.check);
    if(!ids.length){alert("حدد طلبية على الأقل");return;}
    const st=document.getElementById("bulkStatus").value;
    for(const id of ids){ const o=A.orders.find(x=>x.id===id); if(o) await setOrderStatus(o,st); }
    await loadData(); rerender(); };
  app.querySelectorAll("[data-status]").forEach(s=>s.onchange=async()=>{
    const o=A.orders.find(x=>x.id===s.dataset.status);
    await setOrderStatus(o,s.value); await loadData(); rerender(); });
  app.querySelectorAll("[data-delorder]").forEach(b=>b.onclick=async()=>{
    if(confirm("تحذف هذه الطلبية نهائياً؟")){
      await sb.from("orders").delete().eq("id",b.dataset.delorder);
      A.orders=A.orders.filter(x=>x.id!==b.dataset.delorder); rerender(); } });
  app.querySelectorAll("[data-blacklist]").forEach(b=>b.onclick=async()=>{
    const phone=b.dataset.blacklist;
    if(!confirm("تحط الرقم "+phone+" في القائمة السوداء؟"))return;
    const {error}=await sb.from("blacklist").upsert({phone,reason:"طلبية وهمية/مشبوهة"});
    if(error) alert("ما تدارتش — شغّل schema v2 أولاً");
    else { A.blacklist.push({phone}); rerender(); } });
  app.querySelectorAll("[data-savecall]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.savecall, o=A.orders.find(x=>x.id===id);
    const outcome=app.querySelector(`[data-call="${id}"]`).value;
    const cb=app.querySelector(`[data-callback="${id}"]`).value;
    const note=app.querySelector(`[data-note="${id}"]`).value.trim();
    const patch={call_outcome:outcome||null, callback_at:cb?new Date(cb).toISOString():null, notes:note||null};
    const {error}=await sb.from("orders").update(patch).eq("id",id);
    if(error){ alert("ما تحفظتش — شغّل schema v2 أولاً"); return; }
    Object.assign(o,patch);
    await sb.from("call_log").insert({order_id:id,outcome:outcome||"note",note:note||null,callback_at:patch.callback_at});
    alert("تحفظت المكالمة"); rerender(); });
  app.querySelectorAll("[data-history]").forEach(b=>b.onclick=()=>{
    const ph=b.dataset.history;
    const hist=A.orders.filter(x=>normPhone(x.phone)===ph);
    document.getElementById("historyBox").innerHTML=`<div class="summary">
      <div><span><b>تاريخ الزبونة ${esc(ph)}</b></span><b>${hist.length} طلبية</b></div>
      ${hist.map(x=>`<div><span>${new Date(x.created_at).toLocaleDateString("fr-DZ")} — ${(x.items||[]).map(i=>esc(i.product)).join("، ")}</span>
        <b>${STATUS[x.status]||x.status} · ${fmt(x.total)}</b></div>`).join("")}</div>`;
    document.getElementById("historyBox").scrollIntoView({behavior:"smooth"}); });
}

function tabCustomers(){
  const byPhone={};
  A.orders.forEach(o=>{ const ph=normPhone(o.phone);
    (byPhone[ph]=byPhone[ph]||{phone:ph,name:o.customer_name,orders:0,delivered:0,spent:0,last:o.created_at});
    const c=byPhone[ph]; c.orders++; c.name=o.customer_name;
    if(o.status==="delivered"){c.delivered++;c.spent+=o.total;}
    if(o.created_at>c.last)c.last=o.created_at; });
  const list=Object.values(byPhone).sort((a,b)=>b.spent-a.spent);
  adminShell("customers", `<h2>الزبائن (${list.length})</h2>
    <div style="overflow-x:auto"><table><tr><th>الاسم</th><th>الهاتف</th><th>طلبيات</th><th>مسلّمة</th><th>مجموع المشتريات</th><th>آخر طلبية</th><th>ملاحظة</th></tr>
    ${list.map(c=>{const n=A.notes.find(x=>normPhone(x.phone)===c.phone);
      const bl=A.blacklist.some(x=>normPhone(x.phone)===c.phone);
      return `<tr><td>${esc(c.name)}${bl?' <span class="badge riskHigh">قائمة سوداء</span>':""}</td>
      <td><a href="https://wa.me/${esc(c.phone.replace(/^0/,"213"))}" target="_blank">${esc(c.phone)}</a></td>
      <td>${c.orders}</td><td>${c.delivered}</td><td>${fmt(c.spent)}</td>
      <td>${new Date(c.last).toLocaleDateString("fr-DZ")}</td>
      <td><input data-cnote="${esc(c.phone)}" value="${esc(n?n.note||"":"")}" placeholder="ملاحظة…">
      <button class="btn small" data-savecnote="${esc(c.phone)}">حفظ</button></td></tr>`;}).join("")
      ||'<tr><td colspan="7">ما كاش زبائن بعد</td></tr>'}</table></div>
    <h2>القائمة السوداء (${A.blacklist.length})</h2>
    ${A.blacklist.map(b=>`<div class="summary"><div><span>${esc(b.phone)} ${b.reason?"— "+esc(b.reason):""}</span>
      <button class="btn small danger" data-unblack="${esc(b.phone)}">نحّي</button></div></div>`).join("")||"<p>فارغة</p>"}`);
  app.querySelectorAll("[data-savecnote]").forEach(b=>b.onclick=async()=>{
    const phone=b.dataset.savecnote;
    const note=app.querySelector(`[data-cnote="${phone}"]`).value.trim();
    const {error}=await sb.from("customer_notes").upsert({phone,note,updated_at:new Date().toISOString()});
    if(error) alert("ما تحفظتش — شغّل schema v2 أولاً"); else alert("تحفظت"); });
  app.querySelectorAll("[data-unblack]").forEach(b=>b.onclick=async()=>{
    await sb.from("blacklist").delete().eq("phone",b.dataset.unblack);
    A.blacklist=A.blacklist.filter(x=>x.phone!==b.dataset.unblack); tabCustomers(); });
}

function tabProducts(){
  adminShell("products", `<h2>المنتجات والمخزون</h2>
    ${A.prods.map(p=>`<div class="summary">
      <div><span><b>${esc(p.name)}</b> <span class="badge">${esc(p.category||"أخرى")}</span>
        ${p.active?"":'<span class="badge riskMed">مخفي</span>'}</span></div>
      <div class="toolbar">
        <input data-pname="${p.id}" value="${esc(p.name)}" placeholder="الاسم">
        <input data-pprice="${p.id}" type="number" min="0" value="${p.price}" placeholder="السعر" style="max-width:130px">
        <input data-pcat="${p.id}" value="${esc(p.category||"")}" placeholder="التصنيف" style="max-width:150px">
        <input data-pcost="${p.id}" type="number" min="0" value="${A.costs[p.id]??""}" placeholder="التكلفة (خاصة)" style="max-width:150px">
        <label style="display:inline"><input type="checkbox" data-pactive="${p.id}" ${p.active?"checked":""} style="width:auto"> يبان في المتجر</label>
        <button class="btn small" data-savep="${p.id}">حفظ المنتج</button>
        <button class="btn small danger" data-delp="${p.id}">حذف</button></div>
      ${A.vars.filter(v=>v.product_id===p.id).map(v=>`<div class="toolbar">
        <input data-vname="${v.id}" value="${esc(v.name)}" placeholder="اللون/القياس" style="max-width:160px">
        <span>المخزون <input type="number" min="0" value="${v.stock}" data-stock="${v.id}" style="width:80px;display:inline-block"></span>
        <input data-vimg="${v.id}" value="${esc(v.image_url||"")}" placeholder="رابط الصورة" style="max-width:220px">
        <button class="btn small" data-savev="${v.id}">حفظ</button>
        <button class="btn small danger" data-delv="${v.id}">حذف اللون</button></div>`).join("")}
      <div class="toolbar"><input data-newv="${p.id}" placeholder="لون/قياس جديد">
        <input data-newvstock="${p.id}" type="number" min="0" value="0" style="max-width:110px" placeholder="المخزون">
        <button class="btn small ghost" data-addv="${p.id}">+ زيد لون</button></div>
    </div>`).join("")}
    <h2>منتج جديد</h2><div class="summary"><div class="toolbar">
      <input id="npName" placeholder="اسم المنتج">
      <input id="npPrice" type="number" min="0" placeholder="السعر" style="max-width:130px">
      <input id="npCat" placeholder="التصنيف" style="max-width:150px">
      <input id="npVariant" placeholder="أول لون/قياس" style="max-width:160px">
      <input id="npStock" type="number" min="0" value="0" style="max-width:110px" placeholder="المخزون">
      <button class="btn small" id="addProduct">+ زيد منتج</button></div>
      <p>الصورة: حط ملفها في مجلد assets في GitHub، ومن بعد اكتب مسارها (assets/…) في خانة صورة اللون.</p></div>`);
  const refresh=async()=>{ await loadAdmin(); await loadData(); tabProducts(); };
  app.querySelectorAll("[data-savep]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.savep;
    const patch={name:app.querySelector(`[data-pname="${id}"]`).value.trim(),
      price:Number(app.querySelector(`[data-pprice="${id}"]`).value)||0,
      active:app.querySelector(`[data-pactive="${id}"]`).checked};
    const cat=app.querySelector(`[data-pcat="${id}"]`).value.trim();
    let {error}=await sb.from("products").update({...patch,category:cat||null}).eq("id",id);
    if(error) ({error}=await sb.from("products").update(patch).eq("id",id)); // قبل v2
    const cost=app.querySelector(`[data-pcost="${id}"]`).value;
    if(cost!=="") await sb.from("product_costs").upsert({product_id:id,cost:Number(cost)||0});
    if(error) alert("ما تحفظش المنتج"); else { alert("تحفظ"); refresh(); } });
  app.querySelectorAll("[data-delp]").forEach(b=>b.onclick=async()=>{
    if(confirm("تحذف هذا المنتج وألوانه نهائياً؟")){
      await sb.from("products").delete().eq("id",b.dataset.delp); refresh(); } });
  app.querySelectorAll("[data-savev]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.savev;
    const {error}=await sb.from("variants").update({
      name:app.querySelector(`[data-vname="${id}"]`).value.trim(),
      stock:Math.max(0,Number(app.querySelector(`[data-stock="${id}"]`).value)||0),
      image_url:app.querySelector(`[data-vimg="${id}"]`).value.trim()||null}).eq("id",id);
    if(error) alert("ما تحفظش"); else { alert("تحفظ"); refresh(); } });
  app.querySelectorAll("[data-delv]").forEach(b=>b.onclick=async()=>{
    if(confirm("تحذف هذا اللون؟")){
      await sb.from("variants").delete().eq("id",b.dataset.delv); refresh(); } });
  app.querySelectorAll("[data-addv]").forEach(b=>b.onclick=async()=>{
    const pid=b.dataset.addv;
    const name=app.querySelector(`[data-newv="${pid}"]`).value.trim();
    if(!name){alert("اكتب اسم اللون");return;}
    const id=pid+"-"+Date.now().toString(36);
    const {error}=await sb.from("variants").insert({id,product_id:pid,name,
      stock:Math.max(0,Number(app.querySelector(`[data-newvstock="${pid}"]`).value)||0),
      image_url:"assets/logo.png"});
    if(error) alert("ما تزادش"); else refresh(); });
  document.getElementById("addProduct").onclick=async()=>{
    const name=document.getElementById("npName").value.trim();
    const price=Number(document.getElementById("npPrice").value)||0;
    if(!name||!price){alert("الاسم والسعر لازمين");return;}
    const id="p-"+Date.now().toString(36);
    const row={id,name,price,active:true,description:""};
    const cat=document.getElementById("npCat").value.trim();
    let {error}=await sb.from("products").insert(cat?{...row,category:cat}:row);
    if(error && cat) ({error}=await sb.from("products").insert(row));
    if(error){alert("ما تزادش المنتج");return;}
    const vname=document.getElementById("npVariant").value.trim()||"قياس موحد";
    await sb.from("variants").insert({id:id+"-v1",product_id:id,name:vname,
      stock:Math.max(0,Number(document.getElementById("npStock").value)||0),
      image_url:"assets/logo.png"});
    refresh(); };
}

function tabFinance(){
  const delivered=A.orders.filter(x=>x.status==="delivered");
  const returned=A.orders.filter(x=>x.status==="returned");
  const revenueGoods=delivered.reduce((a,x)=>a+(x.subtotal||0),0);
  const deliveryCollected=delivered.reduce((a,x)=>a+(x.delivery_fee||0),0);
  let cogs=0, missingCost=0;
  delivered.forEach(o=>(o.items||[]).forEach(i=>{
    const v=A.vars.find(x=>x.id===i.variant_id);
    const cost=v?A.costs[v.product_id]:undefined;
    if(cost===undefined) missingCost++; else cogs+=cost*(i.qty||1); }));
  const returnFees=returned.length*RETURN_FEE;
  const expensesTotal=A.expenses.reduce((a,x)=>a+x.amount,0);
  const profit=revenueGoods-cogs-returnFees-expensesTotal;
  adminShell("finance", `<h2>المال</h2>
    <div class="stats">
      <div class="stat"><b>${fmt(revenueGoods)}</b>مبيعات مسلّمة (بلا توصيل)</div>
      <div class="stat"><b>${fmt(deliveryCollected)}</b>توصيل محصّل (يروح لشركة التوصيل)</div>
      <div class="stat"><b>${fmt(cogs)}</b>تكلفة السلعة المسلّمة</div>
      <div class="stat"><b>${fmt(returnFees)}</b>رسوم إرجاع (${returned.length} × ${RETURN_FEE})</div>
      <div class="stat"><b>${fmt(expensesTotal)}</b>مصاريف</div>
      <div class="stat"><b>${fmt(profit)}</b>ربح تقديري</div></div>
    ${missingCost?`<p class="err">تنبيه: ${missingCost} صنف مسلّم بلا تكلفة مدخلة — الربح التقديري ناقص. دخّل التكاليف في «المنتجات والمخزون».</p>`:""}
    <p>الربح التقديري = المبيعات المسلّمة − تكلفة السلعة − رسوم الإرجاع − المصاريف. سعر التوصيل ما يدخلش لأنه يروح لشركة التوصيل.</p>
    <h2>المصاريف</h2>
    <div class="summary"><div class="toolbar">
      <input id="expLabel" placeholder="وش صرفت؟ (إعلان، تغليف…)">
      <input id="expAmount" type="number" min="0" placeholder="المبلغ" style="max-width:140px">
      <input id="expCat" placeholder="التصنيف" style="max-width:150px">
      <input id="expDate" type="date" style="max-width:170px">
      <button class="btn small" id="addExp">+ زيد مصروف</button></div></div>
    ${A.expenses.map(x=>`<div class="summary"><div>
      <span>${esc(x.spent_at)} — ${esc(x.label)}${x.category?" ("+esc(x.category)+")":""}</span>
      <span><b>${fmt(x.amount)}</b>
      <button class="btn small danger" data-delexp="${x.id}">حذف</button></span></div></div>`).join("")
      ||"<p>ما كاش مصاريف مدخلة بعد</p>"}`);
  document.getElementById("addExp").onclick=async()=>{
    const label=document.getElementById("expLabel").value.trim();
    const amount=Number(document.getElementById("expAmount").value)||0;
    if(!label||!amount){alert("الوصف والمبلغ لازمين");return;}
    const row={label,amount,category:document.getElementById("expCat").value.trim()||null};
    const d=document.getElementById("expDate").value; if(d) row.spent_at=d;
    const {error}=await sb.from("expenses").insert(row);
    if(error) alert("ما تزادش — شغّل schema v2 أولاً");
    else { await loadAdmin(); tabFinance(); } };
  app.querySelectorAll("[data-delexp]").forEach(b=>b.onclick=async()=>{
    await sb.from("expenses").delete().eq("id",b.dataset.delexp);
    A.expenses=A.expenses.filter(x=>x.id!==b.dataset.delexp); tabFinance(); });
}

function barRows(pairs){
  const max=Math.max(1,...pairs.map(p=>p[1]));
  return pairs.map(([k,v])=>`<div class="barRow"><span>${esc(k)}</span>
    <div class="bar"><i style="width:${Math.round(v/max*100)}%"></i></div><b>${v}</b></div>`).join("");
}
function tabStats(){
  const byStatus=Object.entries(STATUS).map(([k,v])=>[v,A.orders.filter(x=>x.status===k).length]);
  const days=[]; for(let i=13;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i);
    days.push([d.toLocaleDateString("fr-DZ",{day:"2-digit",month:"2-digit"}),
      A.orders.filter(x=>new Date(x.created_at).toDateString()===d.toDateString()).length]); }
  const wil={}; A.orders.forEach(x=>{const k=x.wilaya_id+" "+(x.wilaya_name||""); wil[k]=(wil[k]||0)+1;});
  const topWil=Object.entries(wil).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const ev=t=>A.events.filter(x=>x.type===t).length;
  const funnel=[["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],
    ["بدء الطلب",ev("checkout_start")],["طلبية مكتملة",ev("order")],["ضغط واتساب",ev("whatsapp_click")]];
  const delivered=A.orders.filter(x=>x.status==="delivered").length;
  const decided=A.orders.filter(x=>["delivered","returned","cancelled"].includes(x.status)).length;
  adminShell("stats", `<h2>الإحصائيات</h2>
    <div class="stats">
      <div class="stat"><b>${A.orders.length}</b>مجموع الطلبيات</div>
      <div class="stat"><b>${decided?Math.round(delivered/decided*100):0}%</b>نسبة التوصيل الناجح</div>
      <div class="stat"><b>${fmt(A.orders.length?A.orders.reduce((a,x)=>a+x.total,0)/A.orders.length:0)}</b>متوسط قيمة الطلبية</div></div>
    <h3>الطلبيات حسب الحالة</h3>${barRows(byStatus)}
    <h3>آخر 14 يوم</h3>${barRows(days)}
    <h3>أكثر الولايات طلباً</h3>${topWil.length?barRows(topWil):"<p>ما كاش طلبيات بعد</p>"}
    <h3>قمع التحويل (من أحداث المتجر)</h3>
    ${A.events.length?barRows(funnel):"<p>ما كاش أحداث بعد — تبدا تتسجل بعد تشغيل schema v2 وزيارة الزبائن للمتجر.</p>"}`);
}

function tabSettings(){
  adminShell("settings", `<h2>الإعدادات</h2>
    <div class="summary">
      <div class="row"><label>رقم واتساب المتجر (بصيغة دولية بلا +)</label>
        <input id="setWa" value="${esc(A.settings.whatsapp||WA)}"></div>
      <div class="row"><label>Facebook Pixel ID (خليه فارغ إذا ما عندكش)</label>
        <input id="setPixel" value="${esc(A.settings.meta_pixel_id||PIXEL_ID)}"></div>
      <button class="btn" id="saveSettings">حفظ الإعدادات</button>
      <p>الـPixel يبدا يخدم من الزيارة الجاية للمتجر بعد الحفظ.</p></div>
    <div class="summary"><h3>التوصيل DHD</h3>
      <p>أسعار وبلديات DHD مزامنة في المتجر. الإرسال الفعلي لشركة التوصيل يديرو Muse
      كي تأكد الطلبية وتقولو «ابعتها» — المنصة وحدها ما تبعثش لDHD.</p></div>
    <div class="summary"><h3>صورة الروب</h3>
      <p class="err">صورة الروب الحالية placeholder (صورة الباك). ابعث صورة الروب الحقيقية لـClaude
      باش تتحط في assets وتتبدل في المنتج.</p></div>`);
  document.getElementById("saveSettings").onclick=async()=>{
    const rows=[{key:"whatsapp",value:document.getElementById("setWa").value.replace(/\D/g,"")},
                {key:"meta_pixel_id",value:document.getElementById("setPixel").value.trim()}];
    const {error}=await sb.from("settings").upsert(rows);
    if(error){ alert("ما تحفظتش — شغّل schema v2 أولاً"); return; }
    WA=rows[0].value||WA; applyWa(); A.settings.whatsapp=WA; A.settings.meta_pixel_id=rows[1].value;
    alert("تحفظت الإعدادات"); };
}

async function viewAdmin(tab){
  if (!sb){ app.innerHTML = `<h1>لوحة التحكم</h1><p class="err">Supabase ماشي مربوط بعد: عمّر SUPABASE_URL و SUPABASE_ANON_KEY في config.js (شوف README).</p>`; return; }
  const {data:{session}} = await sb.auth.getSession();
  if (!session){
    app.innerHTML = `<h1>دخول صاحب المتجر</h1><form id="login">
      <div class="row"><label>الإيميل</label><input name="email" type="email" required></div>
      <div class="row"><label>كلمة السر</label><input name="password" type="password" required></div>
      <p class="err" id="lerr"></p><button class="btn">دخول</button></form>`;
    document.getElementById("login").onsubmit = async e => { e.preventDefault();
      const fd = new FormData(e.target);
      const {error} = await sb.auth.signInWithPassword({email:fd.get("email"), password:fd.get("password")});
      if (error) document.getElementById("lerr").textContent = "بيانات الدخول غير صحيحة";
      else { A=null; viewAdmin(tab); } };
    return;
  }
  if (!A) await loadAdmin();
  ({"" :tabToday, orders:tabOrders, customers:tabCustomers, products:tabProducts,
    finance:tabFinance, stats:tabStats, settings:tabSettings}[tab] || tabToday)();
}

async function route(){
  const h = location.hash || "#/";
  if (h.startsWith("#/product/")) viewProduct(h.split("/")[2]);
  else if (h === "#/cart") viewCart();
  else if (h === "#/checkout") viewCheckout();
  else if (h === "#/favorites"){ shopState.favOnly=true; viewHome(); }
  else if (h.startsWith("#/admin")) viewAdmin(h.split("/")[2] || "");
  else { if(h==="#/") shopState.favOnly=false; viewHome(); }
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);
loadData().then(()=>{ saveCart(); route();
  if(!sessionStorage.getItem("lil_visited")){ sessionStorage.setItem("lil_visited","1"); trackEvent("visit"); } });
