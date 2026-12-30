"use strict";
const CFG = window.LIL_CONFIG || {};
const configured = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-PROJECT") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const sb = configured && window.supabase ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
const WA = CFG.WHATSAPP || "213673557402";
document.getElementById("waFloat").href = "https://wa.me/" + WA;
document.getElementById("waFooter").href = "https://wa.me/" + WA;

// Meta Pixel (optional)
if (CFG.META_PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", CFG.META_PIXEL_ID); fbq("track", "PageView");
}
const pixel = (ev, data) => { if (window.fbq) fbq("track", ev, data || {}); };

const WILAYAS = ["أدرار","الشلف","الأغواط","أم البواقي","باتنة","بجاية","بسكرة","بشار","البليدة","البويرة","تمنراست","تبسة","تلمسان","تيارت","تيزي وزو","الجزائر","الجلفة","جيجل","سطيف","سعيدة","سكيكدة","سيدي بلعباس","عنابة","قالمة","قسنطينة","المدية","مستغانم","المسيلة","معسكر","ورقلة","وهران","البيض","إليزي","برج بوعريريج","بومرداس","الطارف","تندوف","تيسمسيلت","الوادي","خنشلة","سوق أهراس","تيبازة","ميلة","عين الدفلى","النعامة","عين تموشنت","غرداية","غليزان","تيميمون","برج باجي مختار","أولاد جلال","بني عباس","عين صالح","عين قزام","تقرت","جانت","المغير","المنيعة"];
// DHD live fees [home, stopdesk]; 0 desk = unavailable; missing = manual
const FEES = {1:[1100,600],2:[700,400],3:[800,500],4:[700,400],5:[600,400],6:[700,400],7:[700,500],8:[1100,600],9:[600,350],10:[600,400],11:[1300,800],12:[800,400],13:[800,400],14:[700,400],15:[700,400],16:[500,350],17:[700,500],18:[700,400],19:[600,400],20:[800,400],21:[700,400],22:[800,400],23:[700,400],24:[800,400],25:[700,400],26:[650,400],27:[700,400],28:[500,350],29:[750,400],30:[900,500],31:[700,400],32:[900,500],33:[1300,600],34:[600,400],35:[700,400],36:[800,400],37:[1300,600],38:[800,400],39:[900,500],40:[700,500],41:[700,500],42:[700,400],43:[700,400],44:[700,400],45:[1000,500],46:[800,400],47:[900,500],48:[700,400],49:[1300,600],51:[600,500],52:[1300,0],53:[1300,600],55:[900,500],57:[800,0],58:[1000,500]};

const SEED = [
  {id:"pack", name:"باك الشتاء: حقيبة يد + شال دافئ", price:3000, active:true,
   description:"حقيبة يد أنيقة مع شال شتوي دافئ. الدفع عند الاستلام، والتأكيد بالهاتف قبل الإرسال.",
   variants:[
     {id:"pack-beige", name:"بيج", stock:1, image_url:"assets/pack-beige.jpg"},
     {id:"pack-cream", name:"كريمي", stock:1, image_url:"assets/pack-cream.jpg"},
     {id:"pack-brown", name:"بني غامق", stock:1, image_url:"assets/pack-brown.jpg"}]},
  {id:"robe", name:"روب قطيفة طويل بالدانتيل", price:2800, active:true,
   description:"روب شتوي طويل من القطيفة مع دانتيل. الدفع عند الاستلام.",
   variants:[{id:"robe-std", name:"قياس موحد", stock:0, image_url:"assets/pack-beige.jpg"}]}
];

let products = SEED, communes = {}, cart = JSON.parse(localStorage.getItem("lil_cart") || "[]");
const app = document.getElementById("app");
const fmt = n => Number(n).toLocaleString("fr-DZ") + " دج";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function saveCart(){ localStorage.setItem("lil_cart", JSON.stringify(cart)); document.getElementById("cartCount").textContent = cart.reduce((a,i)=>a+i.qty,0); }

async function loadData(){
  communes = window.LIL_COMMUNES || {};
  if (!Object.keys(communes).length) { try { communes = await (await fetch("communes.json")).json(); } catch(e){} }
  if (sb) {
    const {data:p} = await sb.from("products").select("*").eq("active", true).order("created_at");
    const {data:v} = await sb.from("variants").select("*");
    if (p && p.length) products = p.map(x => ({...x, variants:(v||[]).filter(y=>y.product_id===x.id)}));
  }
}
function findVariant(vid){ for (const p of products){ const v=(p.variants||[]).find(x=>x.id===vid); if(v) return {p,v}; } return null; }
function addToCart(vid, qty){
  const f = findVariant(vid); if(!f) return;
  const line = cart.find(i=>i.variant_id===vid);
  const want = (line?line.qty:0) + qty;
  if (want > f.v.stock){ alert("بقات " + f.v.stock + " فقط من هذا اللون"); return; }
  if (line) line.qty = want; else cart.push({variant_id:vid, qty});
  saveCart(); location.hash = "#/cart";
}

function viewHome(){
  app.innerHTML = `<section class="hero"><img src="assets/logo.png" alt="">
    <h1>Lil Shopping</h1><p>ملابس نسائية — الدفع عند الاستلام في كل الولايات</p>
    <span class="badge">الدفع عند الاستلام</span><span class="badge">تأكيد بالهاتف قبل الإرسال</span><span class="badge">السعر الكلي يبان قبل الطلب</span></section>
    <div class="grid">${products.map(p=>`
      <article class="card"><a href="#/product/${p.id}"><img src="${esc((p.variants[0]||{}).image_url||"assets/logo.png")}" alt="${esc(p.name)}"></a>
      <div class="pad"><h3>${esc(p.name)}</h3><div class="price">${fmt(p.price)}</div>
      <p>${(p.variants||[]).some(v=>v.stock>0) ? "متوفر" : '<span class="soldout">نفد المخزون</span>'}</p>
      <a class="btn" href="#/product/${p.id}">اطلبي الآن</a></div></article>`).join("")}</div>`;
}
function viewProduct(id){
  const p = products.find(x=>x.id===id); if(!p){ app.innerHTML="<p>المنتج غير موجود</p>"; return; }
  pixel("ViewContent", {content_name:p.name, value:p.price, currency:"DZD"});
  let sel = (p.variants.find(v=>v.stock>0) || p.variants[0] || {}).id;
  const render = () => {
    const v = p.variants.find(x=>x.id===sel) || {};
    app.innerHTML = `<div class="gallery"><div>
      <img class="main" src="${esc(v.image_url||"assets/logo.png")}" alt="${esc(p.name)}">
      <div class="thumbs">${p.variants.map(x=>`<img src="${esc(x.image_url||"")}" class="${x.id===sel?"on":""}" data-v="${x.id}" alt="${esc(x.name)}">`).join("")}</div></div>
      <div><h1>${esc(p.name)}</h1><div class="price">${fmt(p.price)}</div><p>${esc(p.description||"")}</p>
      <label>اللون</label><div>${p.variants.map(x=>`<button class="variantBtn ${x.id===sel?"on":""}" data-v="${x.id}" ${x.stock<=0?"disabled":""}>${esc(x.name)}${x.stock<=0?" — نفد":""}</button>`).join("")}</div>
      <p><span class="badge">الدفع عند الاستلام</span><span class="badge">توصيل للمكتب أو للدار</span></p>
      <button class="btn" id="buy" ${v.stock<=0?"disabled":""}>اطلبي الآن — الدفع عند الاستلام</button>
      <p>التوصيل حسب الولاية ويتحسب في استمارة الطلب قبل التأكيد.</p></div></div>`;
    app.querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>{sel=el.dataset.v;render();});
    const b=document.getElementById("buy"); if(b) b.onclick=()=>addToCart(sel,1);
  };
  render();
}
function cartLines(){ return cart.map(i=>{const f=findVariant(i.variant_id); return f?{...i,...f}:null;}).filter(Boolean); }
function viewCart(){
  const lines = cartLines();
  if(!lines.length){ app.innerHTML = `<h1>السلة فارغة</h1><p><a class="btn" href="#/">ارجعي للمتجر</a></p>`; return; }
  const sub = lines.reduce((a,l)=>a+l.p.price*l.qty,0);
  app.innerHTML = `<h1>السلة</h1>${lines.map(l=>`<div class="summary"><div><span>${esc(l.p.name)} — ${esc(l.v.name)} × ${l.qty}</span><b>${fmt(l.p.price*l.qty)}</b></div>
    <button class="btn small danger" data-del="${l.variant_id}">حذف</button></div>`).join("")}
    <div class="summary"><div><span>المجموع بلا توصيل</span><b>${fmt(sub)}</b></div></div>
    <a class="btn" href="#/checkout">أكّدي الطلب</a>`;
  app.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{cart=cart.filter(i=>i.variant_id!==b.dataset.del);saveCart();viewCart();});
}

function viewCheckout(){
  const lines = cartLines();
  if(!lines.length){ location.hash="#/cart"; return; }
  pixel("InitiateCheckout");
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
      subtotal:sub, delivery_fee:fee||0, total, status:"new",
      utm:Object.fromEntries(new URLSearchParams(location.search)) };
    let saved = false;
    if (sb){ const {error} = await sb.from("orders").insert(order); saved = !error;
      if (error) console.error(error); }
    pixel("Purchase", {value:total, currency:"DZD"});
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

/* ===== Admin ===== */
const STATUS = {new:"جديد",confirmed:"مؤكد",shipped:"تم الشحن",delivered:"تم التوصيل",returned:"مرتجع",cancelled:"ملغي"};
async function viewAdmin(){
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
      if (error) document.getElementById("lerr").textContent = "بيانات الدخول غير صحيحة"; else viewAdmin(); };
    return;
  }
  const [{data:orders},{data:prods},{data:vars}] = await Promise.all([
    sb.from("orders").select("*").order("created_at",{ascending:false}),
    sb.from("products").select("*").order("created_at"),
    sb.from("variants").select("*")]);
  const today = new Date().toDateString();
  const o = orders||[];
  const stats = {
    today:o.filter(x=>new Date(x.created_at).toDateString()===today).length,
    revenue:o.filter(x=>x.status==="delivered").reduce((a,x)=>a+x.total,0),
    returns:o.filter(x=>x.status==="returned").length,
    pending:o.filter(x=>x.status==="new").length };
  app.innerHTML = `<h1>لوحة التحكم</h1>
    <p><button class="btn small ghost" id="logout">خروج</button> <button class="btn small" id="reload">تحديث</button></p>
    <div class="stats">
      <div class="stat"><b>${stats.today}</b>طلبية اليوم</div>
      <div class="stat"><b>${stats.pending}</b>جديدة تستنى التأكيد</div>
      <div class="stat"><b>${fmt(stats.revenue)}</b>مداخيل المسلّمة</div>
      <div class="stat"><b>${stats.returns}</b>مرتجعة</div></div>
    <h2>الطلبيات</h2>
    <div style="overflow-x:auto"><table><tr><th>التاريخ</th><th>الزبونة</th><th>الهاتف</th><th>العنوان</th><th>المنتجات</th><th>المجموع</th><th>الحالة</th><th></th></tr>
    ${o.map(x=>`<tr><td>${new Date(x.created_at).toLocaleString("fr-DZ")}</td>
      <td>${esc(x.customer_name)}</td><td><a href="https://wa.me/${esc(x.phone.replace(/^0/,"213"))}" target="_blank">${esc(x.phone)}</a></td>
      <td>${x.wilaya_id} ${esc(x.wilaya_name||"")} — ${esc(x.commune)} (${x.delivery_type==="desk"?"مكتب":"دار"})${x.address?"<br>"+esc(x.address):""}</td>
      <td>${(x.items||[]).map(i=>esc(i.product)+" ("+esc(i.variant)+") × "+i.qty).join("<br>")}</td>
      <td>${fmt(x.total)}</td>
      <td><select data-status="${x.id}">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${x.status===k?"selected":""}>${v}</option>`).join("")}</select></td>
      <td><button class="btn small danger" data-delorder="${x.id}">حذف</button></td></tr>`).join("") || '<tr><td colspan="8">ما كاش طلبيات بعد</td></tr>'}
    </table></div>
    <h2>المنتجات والمخزون</h2>
    ${(prods||[]).map(p=>`<div class="summary"><div><span><b>${esc(p.name)}</b></span><span>${fmt(p.price)}</span></div>
      ${(vars||[]).filter(v=>v.product_id===p.id).map(v=>`<div><span>${esc(v.name)}</span>
        <span>المخزون <input type="number" min="0" value="${v.stock}" data-stock="${v.id}" style="width:80px;display:inline-block">
        <button class="btn small" data-savestock="${v.id}">حفظ</button></span></div>`).join("")}</div>`).join("")}`;
  document.getElementById("logout").onclick = async ()=>{ await sb.auth.signOut(); viewAdmin(); };
  document.getElementById("reload").onclick = viewAdmin;
  app.querySelectorAll("[data-status]").forEach(s=>s.onchange=async()=>{
    await sb.from("orders").update({status:s.value}).eq("id",s.dataset.status); viewAdmin(); });
  app.querySelectorAll("[data-delorder]").forEach(b=>b.onclick=async()=>{
    if(confirm("تحذف هذه الطلبية نهائياً؟")){ await sb.from("orders").delete().eq("id",b.dataset.delorder); viewAdmin(); } });
  app.querySelectorAll("[data-savestock]").forEach(b=>b.onclick=async()=>{
    const input = app.querySelector(`[data-stock="${b.dataset.savestock}"]`);
    await sb.from("variants").update({stock:Number(input.value)}).eq("id",b.dataset.savestock);
    await loadData(); alert("تحفظ المخزون"); });
}

async function route(){
  const h = location.hash || "#/";
  if (h.startsWith("#/product/")) viewProduct(h.split("/")[2]);
  else if (h === "#/cart") viewCart();
  else if (h === "#/checkout") viewCheckout();
  else if (h === "#/admin") viewAdmin();
  else viewHome();
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);
loadData().then(()=>{ saveCart(); route(); });
