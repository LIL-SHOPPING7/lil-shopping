"use strict";
/* Lil Shopping — منصة وحدة: متجر + لوحة تحكم (Supabase)
   ملاحظة: صورة الروب (robe-std) راهي placeholder بصورة الباك مؤقتاً —
   خليل لازم يبعث صورة الروب الحقيقية ونبدلوها في assets + variants.image_url. */
const CFG = window.LIL_CONFIG || {};
const configured = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-PROJECT") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const sb = configured && window.supabase ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
let WA = CFG.WHATSAPP || "213673557402";
let PIXEL_ID = CFG.META_PIXEL_ID || "";
/* بكسلات التتبع: الـIDs تتحط من لوحة التحكم (settings) — لا يوجد أي ID مكتوب في الكود.
   كل منصة تتحمّل غير إذا الـID تاعها محطوط. */
const TRACK = {meta:PIXEL_ID, tiktok:"", google:"", snap:""};
const PUBLIC_SETTING_KEYS = ["whatsapp","store_name","meta_pixel_id","tiktok_pixel_id",
  "google_measurement_id","snapchat_pixel_id","turnstile_site_key",
  "store_theme","theme_primary","theme_accent","theme_bg"];
let TURNSTILE_SITE_KEY = ""; // عام بطبيعتو — الـsecret يبقى في Edge Function فقط
/* ===== قوالب المتجر (سمات أصلية لملابس نسائية — COD الجزائر) =====
   القالب يتحفظ في settings.store_theme ويقراوه الزبونات (مفتاح عام، schema v9).
   ألوان مخصصة اختيارية: theme_primary/theme_accent/theme_bg فوق القالب. */
const THEMES = [
 {id:"rose", name:"وردي أنيق", desc:"الهوية الحالية: وردي وذهبي وكريمي — دافئ وأنثوي.",
  vars:{"--pink":"#c94f7c","--pink-d":"#a83a63","--gold":"#c9a227","--brown":"#4a3226","--cream":"#fdf6ee","--blush":"#fbeef2","--surface":"#fff","--radius":"16px","--btn-radius":"12px","--tp-font":"system-ui,Tahoma,sans-serif"}},
 {id:"gold", name:"ذهبي فاخر", desc:"ذهبي وبني بخط كلاسيكي — للمناسبات والقطع الفاخرة.",
  vars:{"--pink":"#b8860b","--pink-d":"#8a6508","--gold":"#d4af37","--brown":"#3d2c14","--cream":"#faf3e3","--blush":"#f5ead0","--surface":"#fffdf6","--radius":"10px","--btn-radius":"6px","--tp-font":"Georgia,serif"}},
 {id:"clean", name:"أبيض نظيف", desc:"أبيض وأزرق هادئ — بسيط وواضح، يركز على المنتج والسعر.",
  vars:{"--pink":"#2563eb","--pink-d":"#1d4ed8","--gold":"#94a3b8","--brown":"#1e293b","--cream":"#f8fafc","--blush":"#eff6ff","--surface":"#fff","--radius":"8px","--btn-radius":"8px","--tp-font":"system-ui,Tahoma,sans-serif"}},
 {id:"black", name:"أسود فاخر", desc:"أسود وذهبي — فخامة ليلية للسهرات والعبايات.",
  vars:{"--pink":"#d4af37","--pink-d":"#f0d060","--gold":"#d4af37","--brown":"#f3ead8","--cream":"#121212","--blush":"#1e1e24","--surface":"#1e1e24","--radius":"12px","--btn-radius":"999px","--tp-font":"Georgia,serif"}},
 {id:"green", name:"أخضر طبيعي", desc:"أخضر طبيعي بأزرار دائرية — هادئ وموثوق.",
  vars:{"--pink":"#2e7d52","--pink-d":"#1f5c3a","--gold":"#a3b86b","--brown":"#24382a","--cream":"#f2f7ee","--blush":"#e4f0dd","--surface":"#fff","--radius":"20px","--btn-radius":"999px","--tp-font":"'Segoe UI',Tahoma,sans-serif"}},
 {id:"purple", name:"بنفسجي عصري", desc:"بنفسجي ووردي عصري — شبابي ويشد العين في الإعلانات.",
  vars:{"--pink":"#7c3aed","--pink-d":"#5b21b6","--gold":"#ec4899","--brown":"#2e1065","--cream":"#f5f0ff","--blush":"#ede9fe","--surface":"#fff","--radius":"18px","--btn-radius":"14px","--tp-font":"'Segoe UI',Tahoma,sans-serif"}},
];
const THEME_IDS = THEMES.map(t=>t.id);
let STORE_THEME = "rose";
const hexOk = v => /^#[0-9a-fA-F]{6}$/.test(String(v||"").trim());
function applyTheme(themeId, custom){
  const id = THEME_IDS.includes(themeId) ? themeId : "rose";
  STORE_THEME = id;
  const rootEl = document.documentElement;
  rootEl.dataset.theme = id;
  const c = custom || {};
  const set = (k,v)=>{ if(hexOk(v)) rootEl.style.setProperty(k,v.trim());
                       else rootEl.style.removeProperty(k); };
  set("--pink", c.primary); set("--gold", c.accent); set("--cream", c.bg);
  const meta = document.querySelector('meta[name="theme-color"]');
  const t = THEMES.find(x=>x.id===id);
  if (meta && t) meta.setAttribute("content", hexOk(c.primary)?c.primary.trim():t.vars["--pink"]);
  try{ localStorage.setItem("lil_theme", JSON.stringify(
    {theme:id, primary:c.primary||"", accent:c.accent||"", bg:c.bg||""})); }catch(e){}
  return id;
}
try{ const cached = JSON.parse(localStorage.getItem("lil_theme")||"null");
  if (cached) applyTheme(cached.theme, cached); }catch(e){}

function applyWa(){ const u="https://wa.me/"+WA;
  document.getElementById("waFloat").href=u; document.getElementById("waFooter").href=u; }
applyWa();
document.getElementById("waFloat").addEventListener("click",()=>trackEvent("whatsapp_click"));

function loadScript(src){ const t=document.createElement("script"); t.async=true; t.src=src;
  const s0=document.getElementsByTagName("script")[0];
  if(s0&&s0.parentNode) s0.parentNode.insertBefore(t,s0); else document.head.appendChild(t); }
function initMetaPixel(){
  if (!TRACK.meta || window.fbq) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];if(s&&s.parentNode)s.parentNode.insertBefore(t,s);else b.head.appendChild(t)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", TRACK.meta); fbq("track", "PageView");
}
function initTikTokPixel(){
  if (!TRACK.tiktok || window.ttq) return;
  const ttq=window.ttq=window.ttq||[];
  ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
  ttq.setAndDefer=function(t,e){ t[e]=function(){ t.push([e].concat(Array.prototype.slice.call(arguments,0))); }; };
  ttq.methods.forEach(m=>ttq.setAndDefer(ttq,m));
  ttq.load=function(id){ ttq._i=ttq._i||{}; ttq._i[id]=[]; ttq._i[id]._u="https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._t=ttq._t||{}; ttq._t[id]=+new Date(); ttq._o=ttq._o||{}; ttq._o[id]={};
    loadScript("https://analytics.tiktok.com/i18n/pixel/events.js?sdkid="+encodeURIComponent(id)+"&lib=ttq"); };
  ttq.load(TRACK.tiktok); ttq.page();
}
function googleIds(){ return String(TRACK.google||"").split(/[\s,;]+/).map(x=>x.trim()).filter(Boolean); }
function initGooglePixel(){
  const ids=googleIds(); if(!ids.length || window.gtag) return;
  loadScript("https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(ids[0]));
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){ window.dataLayer.push(arguments); };
  gtag("js", new Date());
  ids.forEach(id=>gtag("config", id));
}
function initSnapPixel(){
  if (!TRACK.snap || window.snaptr) return;
  const q=window.snaptr=function(){ q.handleRequest?q.handleRequest.apply(q,arguments):q.queue.push(arguments); };
  q.queue=[];
  loadScript("https://sc-static.net/scevent.min.js");
  snaptr("init", TRACK.snap, {});
  snaptr("track", "PAGE_VIEW");
}
function initPixels(){ initMetaPixel(); initTikTokPixel(); initGooglePixel(); initSnapPixel(); }
function initPixel(){ initPixels(); } // توافق مع النداءات القديمة
/* حدث واحد يروح لكل المنصات المحطوطة، بأسماء كل منصة:
   Meta: PageView/ViewContent/AddToCart/InitiateCheckout/Purchase
   TikTok: page/ViewContent/AddToCart/InitiateCheckout/CompletePayment
   Google GA4/Ads: page_view/view_item/add_to_cart/begin_checkout/purchase
   Snapchat: PAGE_VIEW/VIEW_CONTENT/ADD_CART/START_CHECKOUT/PURCHASE */
const pixel = (ev, data) => {
  const d=data||{}, value=(d.value!=null?Number(d.value):undefined), currency=d.currency||"DZD";
  const name=d.content_name||undefined;
  try{ if(window.fbq) fbq("track", ev, d); }catch(e){}
  try{ if(window.ttq){ if(ev==="PageView") ttq.page();
    else ttq.track(ev==="Purchase"?"CompletePayment":ev,
      {content_name:name, content_type:"product", value, currency}); } }catch(e){}
  try{ if(window.gtag){ const g={PageView:"page_view",ViewContent:"view_item",AddToCart:"add_to_cart",
      InitiateCheckout:"begin_checkout",Purchase:"purchase"}[ev];
    if(g) gtag("event", g, {currency, value,
      items:name?[{item_name:name, price:value, quantity:d.quantity||1}]:undefined}); } }catch(e){}
  try{ if(window.snaptr){ const sn={PageView:"PAGE_VIEW",ViewContent:"VIEW_CONTENT",
      AddToCart:"ADD_CART",InitiateCheckout:"START_CHECKOUT",Purchase:"PURCHASE"}[ev];
    if(sn) snaptr("track", sn, {price:value, currency, item_category:name}); } }catch(e){}
};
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
  {id:"pack", name:"مجموعة الشتاء: حقيبة يد + شال دافئ", price:3000, active:true, category:"مجموعات",
   description:"حقيبة يد أنيقة مع شال شتوي دافئ. الدفع عند الاستلام، والتأكيد بالهاتف قبل الإرسال.",
   variants:[
     {id:"pack-beige", name:"بيج", stock:1, image_url:"assets/pack-beige.jpg"},
     {id:"pack-cream", name:"كريمي", stock:1, image_url:"assets/pack-cream.jpg"},
     {id:"pack-brown", name:"بني غامق", stock:1, image_url:"assets/pack-brown.jpg"}]},
  {id:"robe", name:"عباءة قطيفة طويلة بالدانتيل", price:2800, active:true, category:"ملابس",
   description:"عباءة شتوية طويلة من القطيفة مع الدانتيل. الدفع عند الاستلام.",
   // TODO(خليل): صورة placeholder — لازم صورة الروب الحقيقية
   variants:[{id:"robe-std", name:"قياس موحد", stock:0, image_url:"assets/pack-beige.jpg"}]}
];

let products = SEED, communes = {}, REVIEWS = []; // آراء موافق عليها فقط (schema v8)
let cart = JSON.parse(localStorage.getItem("lil_cart") || "[]");
let favs = JSON.parse(localStorage.getItem("lil_favs") || "[]");
const app = document.getElementById("app");
const fmt = n => Number(n||0).toLocaleString("fr-DZ") + " دج";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normPhone = p => String(p||"").replace(/[\s-]/g,"").replace(/^\+213/,"0");
const phoneOk = p => /^0(5|6|7)\d{8}$/.test(normPhone(p));
/* ===== حماية ضد البوتات في استمارات الطلب (متجر + صفحات هبوط) =====
   افتراضياً مجاني: حقل مخفي (honeypot) + وقت أدنى للتعمير + سؤال حسابي
   بسيط + حد محاولات محلي + منع الإرسال المكرر/روابط السبام.
   اختياري: Cloudflare Turnstile إذا حط صاحب المتجر site key في
   الحماية من السبام — الـsecret يتحط في Edge Function verify-captcha
   (متغير TURNSTILE_SECRET_KEY) ولا يظهر للزبونات أبداً. */
const AB_MIN_FILL_MS = 3000;          // أقل وقت تعمير لإنسان
const AB_MAX_ATTEMPTS = 5;            // أقصى محاولات إرسال
const AB_WINDOW_MS = 10*60*1000;      // في 10 دقائق (محلياً في المتصفح)
const AB_DUP_MS = 60*1000;            // منع نفس الطلبية مرتين في دقيقة
const abDigits = v => String(v||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
  .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).trim();
function abAttempts(){ try{ const now=Date.now();
  return (JSON.parse(localStorage.getItem("lil_order_attempts")||"[]"))
    .filter(t=>now-t<AB_WINDOW_MS); }catch(e){ return []; } }
function abRecordAttempt(){ try{ const list=abAttempts(); list.push(Date.now());
  localStorage.setItem("lil_order_attempts",JSON.stringify(list)); }catch(e){} }
function antiBotHTML(){
  return `<div class="hpField" aria-hidden="true"><label>اتركي هذا الحقل فارغاً
      <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="humanBox"><label class="humanCheck">
      <input type="checkbox" name="humanCheck">
      <span class="humanIcon" aria-hidden="true">✓</span>
      <span><b>أنا إنسان، ولست روبوتاً</b>
      <small>ضعي علامة هنا وأجيبي عن السؤال التالي لتفعيل زر الطلب</small></span>
    </label></div>
    <div class="row captchaRow"><label>تحقق بسيط ضد الروبوتات: كم يساوي
      <b class="captchaQ" dir="ltr">…</b> ؟</label>
      <input name="captchaAnswer" inputmode="numeric" autocomplete="off"
        placeholder="اكتبي الإجابة بالأرقام">
      <small>لنتأكد من أنك إنسانة ولست روبوتاً يرسل طلبات وهمية.</small></div>
    <div class="turnstileBox"></div>`;
}
function abNewChallenge(ab){ ab.a=2+Math.floor(Math.random()*8);
  ab.b=2+Math.floor(Math.random()*8); ab.answer=ab.a+ab.b; return ab; }
function abVerified(form){
  const ab=form._ab||{};
  const box=form.querySelector('[name="humanCheck"]');
  const ans=parseInt(abDigits((form.querySelector('[name="captchaAnswer"]')||{}).value),10);
  return !!(box&&box.checked&&ans===ab.answer&&(!TURNSTILE_SITE_KEY||ab.token));
}
function abSyncButton(form){
  const btn=form.querySelector('button[type="submit"]');
  if(!btn||btn.dataset.submitting) return;
  const ok=abVerified(form);
  btn.disabled=!ok;
  btn.classList.toggle("btnLocked",!ok);
  btn.title=ok?"":"علّمي «أنا إنسان، ولست روبوتاً» وجاوبي على السؤال أولاً";
}
function initAntiBot(form, prev){
  const ab = prev && prev.a ? prev : abNewChallenge({startedAt:Date.now(), token:""});
  if(!ab.startedAt) ab.startedAt=Date.now();
  form._ab = ab;
  const humanBox=form.querySelector('[name="humanCheck"]');
  if(humanBox){ humanBox.checked=!!ab.human;
    humanBox.addEventListener("change",()=>{ ab.human=humanBox.checked; abSyncButton(form); }); }
  const ansEl=form.querySelector('[name="captchaAnswer"]');
  if(ansEl) ansEl.addEventListener("input",()=>abSyncButton(form));
  const q=form.querySelector(".captchaQ");
  if(q) q.textContent = ab.a+" + "+ab.b;
  // منع اللصق في حقل التحقق والحقل المخفي (البوتات تلصق، الإنسان يكتب)
  ["website","captchaAnswer"].forEach(n=>{ const el=form.querySelector(`[name="${n}"]`);
    if(el) el.addEventListener("paste",e=>e.preventDefault()); });
  if(TURNSTILE_SITE_KEY) renderTurnstile(form);
  abSyncButton(form);
  return ab;
}
function renderTurnstile(form){
  const box=form.querySelector(".turnstileBox"); if(!box||box.dataset.done) return;
  box.dataset.done="1";
  const draw=()=>{ try{ window.turnstile.render(box,{sitekey:TURNSTILE_SITE_KEY,
    callback:t=>{ form._ab.token=t; abSyncButton(form); },
    "expired-callback":()=>{ form._ab.token=""; abSyncButton(form); },
    "error-callback":()=>{ form._ab.token=""; abSyncButton(form); }}); }catch(e){} };
  if(window.turnstile) draw();
  else { window.__lilTurnstileReady=window.__lilTurnstileReady||[];
    window.__lilTurnstileReady.push(draw);
    if(!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')){
      const sc=document.createElement("script"); sc.async=true; sc.defer=true;
      sc.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      sc.onload=()=>{ (window.__lilTurnstileReady||[]).forEach(f=>f());
        window.__lilTurnstileReady=[]; };
      document.head.appendChild(sc); } }
}
/* يرجع true إذا الزبونة عدّات التحقق؛ وإلا يكتب السبب في err ويرجع false.
   fingerprint: بصمة الطلبية لمنع التكرار (هاتف+مجموع مثلاً). */
async function verifyAntiBot(form, err, fingerprint){
  const ab=form._ab||initAntiBot(form);
  const fail=msg=>{ err.textContent=msg; return false; };
  if(form.querySelector('[name="website"]').value.trim())
    return fail("تعذر إرسال الطلب — حاولي مرة أخرى");
  const humanBox=form.querySelector('[name="humanCheck"]');
  if(!humanBox||!humanBox.checked)
    return fail("علّمي على «أنا إنسان، ولست روبوتاً» أولاً");
  if(Date.now()-ab.startedAt<AB_MIN_FILL_MS)
    return fail("انتظري قليلاً وأكملي ملء الاستمارة، ثم أكدي الطلب");
  if(abAttempts().length>=AB_MAX_ATTEMPTS)
    return fail("محاولات كثيرة في وقت قصير — انتظري 10 دقائق أو تواصلي معنا عبر واتساب");
  const given=parseInt(abDigits(form.querySelector('[name="captchaAnswer"]').value),10);
  if(given!==ab.answer){ abNewChallenge(ab); initAntiBot(form,ab);
    form.querySelector('[name="captchaAnswer"]').value=""; abSyncButton(form);
    return fail("إجابة التحقق غير صحيحة — أجيبي عن السؤال الجديد وحاولي مرة أخرى"); }
  // روابط/سبام في الاسم ولا العنوان
  const spammy=["name","address"].some(n=>{ const el=form.querySelector(`[name="${n}"]`);
    return el && /(https?:\/\/|www\.|\.com|\.net|\.org)/i.test(el.value); });
  if(spammy) return fail("احذفي الروابط من الاسم والعنوان وحاولي مرة أخرى");
  if(fingerprint){ try{ const last=JSON.parse(localStorage.getItem("lil_last_order")||"null");
    if(last && last.fp===fingerprint && Date.now()-last.at<AB_DUP_MS)
      return fail("تم تسجيل طلبك قبل قليل — سنتصل بك للتأكيد، فلا ترسليه مرة أخرى");
  }catch(e){} }
  if(TURNSTILE_SITE_KEY){
    if(!ab.token) return fail("أكملي تحقق Cloudflare في الأسفل ثم أكدي مرة أخرى");
    if(sb){ try{ const {data}=await sb.functions.invoke("verify-captcha",{body:{token:ab.token}});
      // configured=false: الـsecret ما يزال ما تحطش في الدالة — التوكن وحدو يكفي مؤقتاً
      if(data && data.configured && !data.ok)
        return fail("لم ينجح تحقق Cloudflare — حاولي مرة أخرى");
    }catch(e){ /* الدالة غير منشورة بعد: التوكن مطلوب في الواجهة، والتحقق الخادمي يزيد كي تنشر */ } }
  }
  abRecordAttempt();
  return true;
}
function abMarkOrdered(fingerprint){ try{
  localStorage.setItem("lil_last_order",JSON.stringify({fp:fingerprint,at:Date.now()}));
}catch(e){} }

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
      category: x.category || (x.id==="pack" ? "مجموعات" : x.id==="robe" ? "ملابس" : "أخرى"),
      variants:(v||[]).filter(y=>y.product_id===x.id)}));
    // إعدادات عامة من schema v2 (واتساب/Pixel) — إذا الجدول ما كانش، نبقاو على config.js
    try {
      const {data:s} = await sb.from("settings").select("*").in("key",PUBLIC_SETTING_KEYS);
      const themeSettings = {};
      (s||[]).forEach(r=>{ if(r.key==="whatsapp" && r.value) WA=r.value.replace(/\D/g,"");
                           if(r.key==="meta_pixel_id" && r.value){ PIXEL_ID=r.value.trim(); TRACK.meta=PIXEL_ID; }
                           if(r.key==="tiktok_pixel_id" && r.value) TRACK.tiktok=r.value.trim();
                           if(r.key==="google_measurement_id" && r.value) TRACK.google=r.value.trim();
                           if(r.key==="snapchat_pixel_id" && r.value) TRACK.snap=r.value.trim();
                           if(r.key==="turnstile_site_key" && r.value) TURNSTILE_SITE_KEY=r.value.trim();
                           if(["store_theme","theme_primary","theme_accent","theme_bg"].includes(r.key))
                             themeSettings[r.key]=(r.value||"").trim();
                           if(r.key==="store_name" && r.value){ const b=document.querySelector(".brand span");
                             if(b) b.textContent=r.value; document.title=r.value+" — الدفع عند الاستلام"; } });
      applyWa();
      if (themeSettings.store_theme || themeSettings.theme_primary)
        applyTheme(themeSettings.store_theme||STORE_THEME,
          {primary:themeSettings.theme_primary, accent:themeSettings.theme_accent,
           bg:themeSettings.theme_bg});
    } catch(e){}
  }
  if (sb) { try { const {data:rv} = await sb.from("reviews").select("*")
      .eq("approved", true).order("created_at", {ascending:false});
    REVIEWS = rv || []; } catch(e){ REVIEWS = []; } }
  initPixels();
}
function findVariant(vid){ for (const p of products){ const v=(p.variants||[]).find(x=>x.id===vid); if(v) return {p,v}; } return null; }
const inStock = p => (p.variants||[]).some(v=>v.stock>0);
function addToCart(vid, qty){
  const f = findVariant(vid); if(!f) return;
  const line = cart.find(i=>i.variant_id===vid);
  const want = (line?line.qty:0) + qty;
  if (want > f.v.stock){ alert("تبقّى " + f.v.stock + " فقط من هذا اللون والمقاس"); return; }
  if (line) line.qty = want; else cart.push({variant_id:vid, qty});
  pixel("AddToCart", {content_name:f.p.name, value:variantPrice(f.p,f.v)*qty, currency:"DZD", quantity:qty});
  saveCart(); location.hash = "#/cart";
}

/* ===== المتجر ===== */
let shopState = {q:"", cat:"الكل", sort:"new", favOnly:false};

/* ===== ألوان/مقاسات/أسعار القطع (variants) ===== */
const SIZES = ["XS","S","M","L","XL","XXL","قياس موحد"];
const variantPrice = (p,v) => (v && Number(v.price)>0) ? Number(v.price) : (p?p.price:0);
function parseVariant(v){
  let color=(v&&v.color)||"", size=(v&&v.size)||"";
  if(!color && !size && v && v.name){
    const parts=String(v.name).split(/\s*[-–—/]\s*/).map(x=>x.trim()).filter(Boolean);
    if(parts.length>=2){ color=parts[0]; size=parts.slice(1).join(" - "); }
    else if(SIZES.includes(parts[0])) size=parts[0];
    else color=parts[0]||"";
  }
  return {color:color||"لون موحد", size:size||"قياس موحد"};
}
/* نص اللون والمقاس لعنصر طلب محفوظ (جديد: color/size، قديم: variant) */
const itemVariantText = i => (i && (i.color||i.size))
  ? "اللون: "+(i.color||"لون موحد")+"، المقاس: "+(i.size||"قياس موحد")
  : ((i&&i.variant)||"");
const variantLabel = v => { const x=parseVariant(v);
  return "اللون: "+x.color+"، المقاس: "+x.size; };
const variantName = (color,size) =>
  [String(color||"").trim(), String(size||"").trim()].filter(Boolean).join(" - ") || "قياس موحد";
/* ===== v11: حقول المنتج الإضافية (سعر قديم/معرض/مميزات/SEO) ===== */
const asArray = x => Array.isArray(x) ? x : (typeof x==="string" && x.trim().startsWith("[")
  ? (()=>{try{return JSON.parse(x)||[]}catch(e){return[]}})() : []);
const productGallery = p => [...new Set(asArray(p&&p.gallery).filter(Boolean))];
const productFeatures = p => asArray(p&&p.features).map(x=>String(x||"").trim()).filter(Boolean);
const productCustomFields = p => asArray(p&&p.custom_fields)
  .map(x=>({label:String((x&&x.label)||"").trim(), value:String((x&&x.value)||"").trim()}))
  .filter(x=>x.label&&x.value);
/* السعر القديم يظهر غير إذا كان حقيقي وأكبر من السعر الحالي — بلا تخفيض وهمي */
const oldPriceHTML = (p,price) => (Number(p&&p.old_price)>Number(price||p.price))
  ? `<span class="oldPrice">${fmt(p.old_price)}</span>
     <span class="badge riskLow">وفّري ${fmt(p.old_price-(price||p.price))}</span>` : "";
/* وصف غني خفيف: **عريض** *مائل* ## عنوان - قائمة (بعد esc، بلا HTML خام) */
function richText(t){
  const lines=String(t||"").split(/\n/); let html="", inList=false;
  const inline=x=>esc(x).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>")
    .replace(/(^|[^*])\*([^*]+)\*/g,"$1<i>$2</i>");
  for(const ln of lines){
    const line=ln.trim();
    if(line.startsWith("- ")||line.startsWith("• ")){
      if(!inList){html+="<ul class=\"richList\">";inList=true;}
      html+=`<li>${inline(line.slice(2))}</li>`; continue; }
    if(inList){html+="</ul>";inList=false;}
    if(!line) continue;
    if(line.startsWith("## ")) html+=`<h3>${inline(line.slice(3))}</h3>`;
    else html+=`<p>${inline(line)}</p>`;
  }
  if(inList) html+="</ul>";
  return html;
}
/* رفع صورة/فيديو لـSupabase Storage (bucket product-media — schema v10).
   إذا الـbucket ما يزال ما تدارش: الصورة تتخزن مصغّرة data-URL،
   والفيديو يطلب تشغيل schema v10 ولا رابط مباشر. */
async function uploadMedia(file, kind){
  if(!file) return "";
  const ext=(String(file.name||"").split(".").pop()||(kind==="video"?"mp4":"jpg"))
    .toLowerCase().replace(/[^a-z0-9]/g,"")||"bin";
  const path=(kind==="video"?"videos/":"images/")+Date.now().toString(36)+"-"+
    Math.random().toString(36).slice(2,8)+"."+ext;
  if(sb && sb.storage){
    try{
      const {error}=await sb.storage.from("product-media")
        .upload(path,file,{upsert:false,contentType:file.type||undefined});
      if(!error){
        const {data}=sb.storage.from("product-media").getPublicUrl(path);
        if(data && data.publicUrl) return data.publicUrl;
      }
    }catch(e){/* نكملو للبديل */}
  }
  if(kind==="image") return await readImageFile(file);
  throw new Error("لم يُرفع الفيديو — شغّل supabase-schema-v10.sql أولاً (bucket product-media)، أو ضع رابط فيديو مباشراً.");
}
function productCard(p){
  const img = (p.variants[0]||{}).image_url || "assets/logo.png";
  return `<article class="card">
    <button class="favBtn ${isFav(p.id)?"on":""}" data-fav="${p.id}" aria-label="المفضلة">${isFav(p.id)?"♥":"♡"}</button>
    <a href="#/product/${p.id}"><img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="pad"><span class="badge">${esc(p.category||"أخرى")}</span>
    <h3>${esc(p.name)}</h3>${p.brand?`<p class="brandLine">${esc(p.brand)}</p>`:""}
    <div class="price">${fmt(p.price)}${oldPriceHTML(p)}</div>
    <p>${inStock(p) ? '<span class="ok">متوفر</span>' : '<span class="soldout">نفد المخزون</span>'}</p>
    <a class="btn" href="#/product/${p.id}">${inStock(p)?"اطلبي الآن":"عرض التفاصيل"}</a></div></article>`;
}
function bindFavs(scope, rerender){
  scope.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav);rerender();});
}
const FAQ_HTML = `<section class="infoBox"><h2>أسئلة شائعة</h2>
  <details><summary>كيف أطلب؟</summary><p>اختاري المنتج واللون والمقاس، ثم املئي الاسم ورقم الهاتف والولاية والبلدية وأكدي الطلب. سنتصل بك للتأكيد قبل الإرسال.</p></details>
  <details><summary>كيف أدفع؟</summary><p>الدفع عند الاستلام نقداً عند وصول السلعة إليك. لا يوجد دفع مسبق.</p></details>
  <details><summary>كم تبلغ رسوم التوصيل؟</summary><p>تختلف رسوم التوصيل بحسب الولاية وطريقة التوصيل (إلى المكتب أو إلى المنزل)، ويظهر السعر الإجمالي في استمارة الطلب قبل التأكيد. التوصيل إلى المكتب أقل تكلفة في الغالب.</p></details>
  <details><summary>متى يصلني الطلب؟</summary><p>تختلف مدة التوصيل بحسب الولاية وشركة التوصيل، وسنؤكد معك عبر الهاتف قبل الإرسال.</p></details>
  <details><summary>ماذا أفعل إذا وصلني لون خاطئ أو منتج به عيب؟</summary><p>تواصلي معنا عبر واتساب خلال 24 ساعة مع إرفاق صورة، وسنستبدل المنتج أو نجد حلاً مناسباً.</p></details></section>
  <section class="infoBox"><h2>سياسة التوصيل والتبديل</h2>
  <p>الدفع عند الاستلام، ويتم تأكيد كل طلب عبر الهاتف قبل الإرسال. يُستبدل المنتج إذا وصل بلون خاطئ أو به عيب في الصنع، وذلك خلال 24 ساعة من الاستلام مع إرفاق صورة عبر واتساب. لا يوجد استرجاع عام بعد الاستعمال.</p></section>`;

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
    <h1>Lil Shopping</h1><p>ملابس نسائية — الدفع عند الاستلام في جميع الولايات</p>
    <span class="badge">الدفع عند الاستلام</span><span class="badge">تأكيد بالهاتف قبل الإرسال</span><span class="badge">السعر الإجمالي يظهر قبل الطلب</span><span class="badge">التوصيل إلى المكتب أو إلى المنزل</span></section>
    ${offers.length?`<section><h2>متوفر الآن</h2><div class="grid">${offers.map(productCard).join("")}</div></section>`:""}
    <section><h2>كل المنتجات</h2>
    <div class="toolbar">
      <input id="q" type="search" placeholder="ابحثي عن منتج…" value="${esc(shopState.q)}">
      <select id="sort"><option value="new">الأحدث</option>
        <option value="priceAsc" ${shopState.sort==="priceAsc"?"selected":""}>السعر: من الأقل</option>
        <option value="priceDesc" ${shopState.sort==="priceDesc"?"selected":""}>السعر: من الأعلى</option></select>
      <button class="btn small ${shopState.favOnly?"":"ghost"}" id="favOnly">♥ المفضلة</button>
    </div>
    <div class="chips">${cats.map(c=>`<button class="chip ${shopState.cat===c?"on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    ${list.length?`<div class="grid">${list.map(productCard).join("")}</div>`
      :`<p>لم نجد أي منتج مطابق لبحثك.</p>`}
    </section>${FAQ_HTML}`;
  document.getElementById("q").oninput = e=>{ shopState.q=e.target.value.trim();
    const pos=e.target.selectionStart; viewHome();
    const q=document.getElementById("q"); q.focus(); q.setSelectionRange(pos,pos); };
  document.getElementById("sort").onchange = e=>{ shopState.sort=e.target.value; viewHome(); };
  document.getElementById("favOnly").onclick = ()=>{ shopState.favOnly=!shopState.favOnly; viewHome(); };
  app.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{ shopState.cat=b.dataset.cat; viewHome(); });
  bindFavs(app, viewHome);
}

/* فيديو المنتج: MP4/WebM مباشر ولا YouTube (embed بلا تتبع) */
function videoEmbed(url){
  const u=String(url||"").trim(); if(!u) return "";
  const yt=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `<div class="videoBox"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}"
    title="فيديو المنتج" loading="lazy" allowfullscreen
    allow="accelerometer; autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
  if (/\.(mp4|webm)(\?|$)/i.test(u))
    return `<div class="videoBox"><video src="${esc(u)}" controls playsinline preload="metadata"></video></div>`;
  return "";
}
const stars = n => "★".repeat(Math.max(0,Math.min(5,n))) + "☆".repeat(5-Math.max(0,Math.min(5,n)));
function reviewsHTML(p){
  const list = REVIEWS.filter(r=>r.product_id===p.id);
  const avg = list.length ? (list.reduce((a,r)=>a+r.rating,0)/list.length).toFixed(1) : null;
  return `<section class="infoBox" id="reviewsBox"><h2>آراء الزبائن ${avg?`— ${avg} ${stars(Math.round(avg))} (${list.length})`:""}</h2>
  ${list.length ? list.map(r=>`<div class="reviewRow"><b>${esc(r.name)}</b>
    <span class="stars">${stars(r.rating)}</span>
    <small>${new Date(r.created_at).toLocaleDateString("fr-DZ")}</small>
    ${r.text?`<p>${esc(r.text)}</p>`:""}</div>`).join("")
    : `<p>لا توجد آراء منشورة بعد عن هذا المنتج — كوني أول من تجربه ويشارك رأيه بصراحة.</p>`}
  <form id="reviewForm"><h3>شاركي رأيك (سيظهر بعد موافقة المتجر)</h3>
    <div class="row"><label>اسمك</label><input name="rname" required maxlength="60"></div>
    <div class="row"><label>التقييم</label><select name="rrating">
      <option value="5">★★★★★ ممتاز</option><option value="4">★★★★ جيد</option>
      <option value="3">★★★ متوسط</option><option value="2">★★ ضعيف</option>
      <option value="1">★ لم يعجبني</option></select></div>
    <div class="row"><label>رأيك</label><textarea name="rtext" rows="3" maxlength="500"
      placeholder="كيف كانت الجودة والتوصيل؟"></textarea></div>
    <p class="err" id="reviewErr"></p>
    <button class="btn small">أرسلي رأيك</button></form></section>`;
}
function bindReviewForm(p){
  const f=document.getElementById("reviewForm"); if(!f) return;
  f.onsubmit=async e=>{ e.preventDefault();
    const fd=new FormData(f), err=document.getElementById("reviewErr");
    const name=String(fd.get("rname")||"").trim();
    if (name.length<2){ err.textContent="اكتبي اسمك"; return; }
    if (!sb){ err.textContent="المتجر غير مرتبط بعد"; return; }
    const {error}=await sb.from("reviews").insert({product_id:p.id, name,
      rating:Number(fd.get("rrating"))||5,
      text:String(fd.get("rtext")||"").trim()||null, approved:false});
    if (error){ err.textContent="لم يُرسل الرأي — حاولي مرة أخرى لاحقاً"; return; }
    f.innerHTML="<p class=\"ok\">وصلنا رأيك، شكراً لك 🌸 سيظهر في الصفحة بعد موافقة المتجر عليه.</p>"; };
}
function viewProduct(id){
  const p = products.find(x=>x.id===id); if(!p){ app.innerHTML="<p>المنتج غير موجود</p>"; return; }
  pixel("ViewContent", {content_name:p.name, value:p.price, currency:"DZD"});
  trackEvent("product_view", p.id);
  const vars=(p.variants||[]).map(v=>({...v,...parseVariant(v)}));
  const colors=[...new Set(vars.map(v=>v.color))];
  /* اختيار صريح: لا لون ولا مقاس محددان مسبقاً — يجب أن تختار الزبونة بنفسها */
  let selColor="", selSize="", qty=1;
  const sizesFor=c=>[...new Set(vars.filter(v=>v.color===c).map(v=>v.size))];
  const pick=()=>(selColor&&selSize)
    ? (vars.find(v=>v.color===selColor&&v.size===selSize)||{}) : {};
  const related = products.filter(x=>x.id!==p.id);
  let gallerySel = ""; // صورة إضافية مختارة من المعرض (فارغة = صورة القطعة)
  const render = () => {
    const v = pick();
    const chosen = !!(selColor&&selSize&&v.id);
    qty = Math.max(1, Math.min(qty, Math.max(1, v.stock||1)));
    const price=chosen?variantPrice(p,v):p.price;
    const galleryImgs=[...new Set([...vars.map(x=>x.image_url),...productGallery(p)].filter(Boolean))];
    app.innerHTML = `<div class="gallery"><div>
      <img class="main" src="${esc(gallerySel||v.image_url||galleryImgs[0]||"assets/logo.png")}" alt="${esc(p.name)}">
      <div class="thumbs">${galleryImgs.map(u=>`<img src="${esc(u)}" class="${u===(gallerySel||v.image_url)?"on":""}" data-gal="${esc(u)}" alt="${esc(p.name)}">`).join("")}</div></div>
      <div><span class="badge">${esc(p.category||"أخرى")}</span>
      ${p.brand?`<span class="badge">${esc(p.brand)}</span>`:""}
      <h1>${esc(p.name)}</h1><div class="price">${fmt(price)}${oldPriceHTML(p,price)}</div>
      <div class="richDesc">${richText(p.description||"")}</div>
      ${productFeatures(p).length?`<ul class="lpBenefits">${productFeatures(p).map(f=>`<li>${esc(f)}</li>`).join("")}</ul>`:""}
      ${productCustomFields(p).length?`<div class="summary">${productCustomFields(p).map(f=>
        `<div><span>${esc(f.label)}</span><b>${esc(f.value)}</b></div>`).join("")}</div>`:""}
      <label>اختاري اللون</label><div>${colors.map(c=>{
        const cv=vars.filter(x=>x.color===c), st=cv.reduce((a,x)=>a+(x.stock||0),0);
        return `<button class="variantBtn ${c===selColor?"on":""}" data-color="${esc(c)}" ${st<=0?"disabled":""}>${esc(c)}${st<=0?" — نفد المخزون":" — متوفر: "+st}</button>`;}).join("")}</div>
      <label>اختاري المقاس</label>${selColor?`<div>${sizesFor(selColor).map(z=>{
        const zv=vars.find(x=>x.color===selColor&&x.size===z)||{};
        return `<button class="variantBtn ${z===selSize?"on":""}" data-size="${esc(z)}" ${zv.stock<=0?"disabled":""}>${esc(z)}${zv.stock<=0?" — نفد المخزون":" — متوفر: "+zv.stock}${Number(zv.price)>0&&Number(zv.price)!==p.price?" — "+fmt(zv.price):""}</button>`;}).join("")}</div>`
      :`<p class="err" id="variantHint">اختاري اللون أولاً، ثم اختاري المقاس.</p>`}
      ${selColor&&!selSize?`<p class="err" id="variantHint">اختاري المقاس لإتمام الطلب.</p>`:""}
      <p>${!chosen?'<span>لم يتم اختيار اللون والمقاس بعد.</span>'
        :v.stock>0?`<span class="ok">اخترتِ: اللون ${esc(v.color)}، المقاس ${esc(v.size)} — متوفر: ${v.stock} قطعة</span>`
        :'<span class="soldout">نفد مخزون هذا اللون والمقاس</span>'}</p>
      <label>الكمية</label><div class="qtyRow">
        <button class="btn small ghost" id="qMinus">−</button><b id="qVal">${qty}</b>
        <button class="btn small ghost" id="qPlus">+</button></div>
      <p><span class="badge">الدفع عند الاستلام</span><span class="badge">التوصيل إلى المكتب أو إلى المنزل</span><span class="badge">تأكيد بالهاتف</span></p>
      <button class="btn" id="buy" ${(!chosen||v.stock<=0)?"disabled":""}>${chosen?"اطلبي الآن — الدفع عند الاستلام":"اختاري اللون والمقاس أولاً"}</button>
      <button class="btn ghost" id="favBtn">${isFav(p.id)?"♥ في المفضلة":"♡ أضيفي إلى المفضلة"}</button>
      <p>تُحسب رسوم التوصيل بحسب الولاية وتظهر في استمارة الطلب قبل التأكيد.</p></div></div>
      ${videoEmbed(p.video_url)}
      ${reviewsHTML(p)}
      ${related.length?`<section><h2>قد يعجبك أيضاً</h2><div class="grid">${related.map(productCard).join("")}</div></section>`:""}
      ${FAQ_HTML}`;
    app.querySelectorAll("[data-v]").forEach(el=>el.onclick=()=>{
      const x=vars.find(y=>y.id===el.dataset.v); if(x){selColor=x.color;selSize=x.size;qty=1;render();} });
    app.querySelectorAll("[data-gal]").forEach(el=>el.onclick=()=>{gallerySel=el.dataset.gal;render();});
    app.querySelectorAll("[data-color]").forEach(el=>el.onclick=()=>{selColor=el.dataset.color;selSize="";qty=1;gallerySel="";render();});
    app.querySelectorAll("[data-size]").forEach(el=>el.onclick=()=>{selSize=el.dataset.size;qty=1;render();});
    document.getElementById("qMinus").onclick=()=>{qty=Math.max(1,qty-1);render();};
    document.getElementById("qPlus").onclick=()=>{qty=Math.min(v.stock||1,qty+1);render();};
    document.getElementById("favBtn").onclick=()=>{toggleFav(p.id);render();};
    bindFavs(app, render);
    const b=document.getElementById("buy"); if(b) b.onclick=()=>{
      if(!chosen){ alert("اختاري اللون والمقاس أولاً"); return; }
      addToCart(v.id,qty); };
    bindReviewForm(p);
  };
  render();
}
function cartLines(){ return cart.map(i=>{const f=findVariant(i.variant_id); return f?{...i,...f}:null;}).filter(Boolean); }
function viewCart(){
  const lines = cartLines();
  if(!lines.length){ app.innerHTML = `<h1>السلة فارغة</h1><p><a class="btn" href="#/">عودي إلى المتجر</a></p>`; return; }
  const sub = lines.reduce((a,l)=>a+variantPrice(l.p,l.v)*l.qty,0);
  app.innerHTML = `<h1>السلة</h1><p>تأكدي من اللون والمقاس لكل منتج قبل إتمام الطلب، ويمكنك تغييرهما هنا.</p>${lines.map(l=>{
    const vars=(l.p.variants||[]).map(v=>({...v,...parseVariant(v)}));
    const cur=parseVariant(l.v);
    const colors=[...new Set(vars.map(v=>v.color))];
    const sizes=[...new Set(vars.filter(v=>v.color===cur.color).map(v=>v.size))];
    return `<div class="summary"><div>
    <span>${esc(l.p.name)}<br><small>${esc(variantLabel(l.v))} — متوفر: ${l.v.stock}</small></span><b>${fmt(variantPrice(l.p,l.v)*l.qty)}</b></div>
    <div><label>اللون <select data-cartcolor="${l.variant_id}">${colors.map(c=>{
      const st=vars.filter(v=>v.color===c).reduce((a,v)=>a+(v.stock||0),0);
      return `<option value="${esc(c)}" ${c===cur.color?"selected":""} ${st<=0?"disabled":""}>${esc(c)}${st<=0?" — نفد المخزون":" — متوفر: "+st}</option>`;}).join("")}</select></label>
    <label>المقاس <select data-cartsize="${l.variant_id}">${sizes.map(z=>{
      const zv=vars.find(v=>v.color===cur.color&&v.size===z)||{};
      return `<option value="${esc(z)}" ${z===cur.size?"selected":""} ${zv.stock<=0?"disabled":""}>${esc(z)}${zv.stock<=0?" — نفد المخزون":" — متوفر: "+zv.stock}</option>`;}).join("")}</select></label></div>
    <div><span class="qtyRow"><button class="btn small ghost" data-dec="${l.variant_id}">−</button>
      <b>${l.qty}</b><button class="btn small ghost" data-inc="${l.variant_id}">+</button></span>
    <button class="btn small danger" data-del="${l.variant_id}">حذف</button></div></div>`;}).join("")}
    <div class="summary"><div><span>المجموع دون التوصيل</span><b>${fmt(sub)}</b></div></div>
    <a class="btn" href="#/checkout">إتمام الطلب</a> <a class="btn ghost" href="#/">متابعة التسوق</a>`;
  const setQty=(vid,q)=>{ const f=findVariant(vid);
    if(q<=0) cart=cart.filter(i=>i.variant_id!==vid);
    else if(f && q>f.v.stock){ alert("تبقّى "+f.v.stock+" فقط من هذا اللون والمقاس"); return; }
    else cart.find(i=>i.variant_id===vid).qty=q;
    saveCart(); viewCart(); };
  const changeVariant=(vid,color,size)=>{ const f=findVariant(vid); if(!f) return;
    const vars=(f.p.variants||[]).map(v=>({...v,...parseVariant(v)}));
    const nv=vars.find(v=>v.color===color&&v.size===size)
      || vars.find(v=>v.color===color&&v.stock>0);
    if(!nv||nv.stock<=0){ alert("هذا اللون والمقاس غير متوفرين"); viewCart(); return; }
    const line=cart.find(i=>i.variant_id===vid);
    const other=cart.find(i=>i.variant_id===nv.id&&i!==line);
    const want=(other?other.qty:0)+line.qty;
    if(want>nv.stock){ alert("تبقّى "+nv.stock+" فقط من هذا اللون والمقاس"); viewCart(); return; }
    if(other){ other.qty=want; cart=cart.filter(i=>i!==line); }
    else line.variant_id=nv.id;
    saveCart(); viewCart(); };
  app.querySelectorAll("[data-cartcolor]").forEach(sel=>sel.onchange=()=>{
    const f=findVariant(sel.dataset.cartcolor);
    changeVariant(sel.dataset.cartcolor, sel.value, parseVariant(f.v).size); });
  app.querySelectorAll("[data-cartsize]").forEach(sel=>sel.onchange=()=>{
    const f=findVariant(sel.dataset.cartsize);
    changeVariant(sel.dataset.cartsize, parseVariant(f.v).color, sel.value); });
  app.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>setQty(b.dataset.del,0));
  app.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>setQty(b.dataset.inc,(cart.find(i=>i.variant_id===b.dataset.inc)||{}).qty+1));
  app.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>setQty(b.dataset.dec,(cart.find(i=>i.variant_id===b.dataset.dec)||{}).qty-1));
}

function viewCheckout(){
  const lines = cartLines();
  if(!lines.length){ location.hash="#/cart"; return; }
  const sub0 = lines.reduce((a,l)=>a+variantPrice(l.p,l.v)*l.qty,0);
  pixel("InitiateCheckout", {value:sub0, currency:"DZD"}); trackEvent("checkout_start");
  const sub = lines.reduce((a,l)=>a+variantPrice(l.p,l.v)*l.qty,0);
  app.innerHTML = `<h1>إتمام الطلب — الدفع عند الاستلام</h1>
  <form id="co">
    <div class="row"><label>الاسم الكامل</label><input name="name" required></div>
    <div class="row"><label>رقم الهاتف</label><input name="phone" required inputmode="tel" placeholder="05 / 06 / 07 ........"></div>
    <div class="row"><label>الولاية</label><select name="wilaya" required>
      <option value="">— اختاري الولاية —</option>
      ${WILAYAS.map((w,i)=>`<option value="${i+1}">${i+1} — ${w}</option>`).join("")}</select></div>
    <div class="row"><label>طريقة التوصيل</label><div class="radioRow">
      <label id="lblDesk"><input type="radio" name="dtype" value="desk">إلى المكتب <span id="feeDesk"></span></label>
      <label id="lblHome"><input type="radio" name="dtype" value="home">إلى المنزل <span id="feeHome"></span></label></div></div>
    <div class="row"><label>البلدية</label>
      <select name="communeSearch" disabled>
        <option value="">اختاري الولاية وطريقة التوصيل أولاً</option></select>
      <small id="communeHint"></small></div>
    <div class="row"><label>العنوان (اختياري، وهو مهم للتوصيل إلى المنزل)</label><input name="address"></div>
    <div class="row"><label>كود التخفيض (اختياري)</label>
      <div class="toolbar"><input id="discCode" placeholder="مثال: LIL10" style="text-transform:uppercase">
      <button class="btn small ghost" type="button" id="applyDisc">تطبيق الكود</button></div>
      <small id="discMsg"></small></div>
    <div class="summary" id="sum"></div>
    ${antiBotHTML()}
    <p class="err" id="coErr"></p>
    <button class="btn" type="submit" style="width:100%">أكدي الطلب — الدفع عند الاستلام</button>
  </form>`;
  const f = document.getElementById("co"), err = document.getElementById("coErr");
  initAntiBot(f);
  let appliedDiscount=null;
  document.getElementById("applyDisc").onclick=async()=>{
    const code=document.getElementById("discCode").value.trim().toUpperCase();
    const msg=document.getElementById("discMsg");
    if(!code||!sb){msg.textContent="اكتبي الكود أولاً";return;}
    const {data,error}=await sb.from("discounts").select("*").eq("code",code).eq("active",true).maybeSingle();
    if(error||!data){appliedDiscount=null;msg.textContent="الكود غير صالح أو منتهي الصلاحية";refresh();return;}
    if(data.min_subtotal&&sub<data.min_subtotal){msg.textContent="الكود صالح للطلبات ابتداءً من "+fmt(data.min_subtotal);return;}
    appliedDiscount=data;msg.textContent="تم تطبيق التخفيض ✓";refresh();};
  const el = n => f.querySelector(`[name="${n}"]`);
  let communeNames = [];
  const discountAmount=s=>!appliedDiscount?0:Math.min(s,appliedDiscount.kind==="percent"?Math.round(s*appliedDiscount.value/100):appliedDiscount.value);
  function refresh(){
    const wid = Number(el("wilaya").value) || 0;
    const fees = FEES[wid];
    const deskOk = !!(fees && fees[1] > 0);
    document.getElementById("feeDesk").textContent = fees ? (deskOk ? "("+fmt(fees[1])+")" : "(غير متوفر)") : "(يُؤكد عبر واتساب)";
    document.getElementById("feeHome").textContent = fees ? "("+fmt(fees[0])+")" : "(يُؤكد عبر واتساب)";
    document.getElementById("lblDesk").className = deskOk ? ((f.querySelector('input[name="dtype"]:checked')||{}).value==="desk"?"on":"") : "off";
    document.getElementById("lblHome").className = (f.querySelector('input[name="dtype"]:checked')||{}).value==="home" ? "on" : "";
    f.querySelector('input[value="desk"]').disabled = !deskOk;
    if (!deskOk && (f.querySelector('input[name="dtype"]:checked')||{}).value==="desk") f.querySelector('input[value="home"]').checked = true;
    const dtype = (f.querySelector('input[name="dtype"]:checked')||{}).value;
    const all = communes[String(wid)] || [];
    communeNames = dtype==="desk" ? all.filter(c=>c[1]===1).map(c=>c[0]) : all.map(c=>c[0]);
    const input = el("communeSearch");
    const prevCommune = input.value;
    input.disabled = !wid || !dtype;
    input.innerHTML = `<option value="">${!wid ? "اختاري الولاية أولاً" :
      !dtype ? "اختاري طريقة التوصيل" : "— اختاري البلدية —"}</option>` +
      communeNames.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("");
    if (communeNames.includes(prevCommune)) input.value = prevCommune;
    document.getElementById("communeHint").textContent = wid && dtype && all.length ?
      (dtype==="desk" ? communeNames.length + " بلدية يتوفر فيها مكتب توصيل في هذه الولاية" : communeNames.length + " بلدية في هذه الولاية") :
      (wid && !fees ? "التوصيل إلى هذه الولاية يتم يدوياً، وسيُؤكد السعر معك عبر واتساب" : "");
    const fee = fees && dtype ? (dtype==="desk" ? fees[1] : fees[0]) : null;
    document.getElementById("sum").innerHTML =
      lines.map(l=>`<div><span>${esc(l.p.name)} — ${esc(variantLabel(l.v))} × ${l.qty}</span><b>${fmt(variantPrice(l.p,l.v)*l.qty)}</b></div>`).join("") +
      (appliedDiscount?`<div><span>تخفيض ${esc(appliedDiscount.code)}</span><b>−${fmt(discountAmount(sub))}</b></div>`:"") +
      `<div><span>التوصيل</span><b>${fee===null?"يُؤكد عبر واتساب":fmt(fee)}</b></div>` +
      `<div class="total"><span>المجموع عند الاستلام</span><b>${fee===null?fmt(sub-discountAmount(sub))+" + التوصيل":fmt(sub-discountAmount(sub)+fee)}</b></div>`;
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
    const badLine=lines.find(l=>{ const x=parseVariant(l.v);
      return !x.color||!x.size||l.v.stock<l.qty; });
    if (badLine){ err.innerHTML='اختاري اللون والمقاس لكل منتج من <a href="#/cart">السلة</a> قبل إتمام الطلب.'; return; }
    if (communeNames.length && !communeNames.includes(commune)){ err.textContent="اختاري بلدية من القائمة"; return; }
    const discAmt0 = discountAmount(sub);
    if (!await verifyAntiBot(f, err, phone+"|"+(sub-discAmt0+(fee||0)))) return;
    const submitBtn=f.querySelector('button[type="submit"]');
    if(submitBtn){ if(submitBtn.dataset.submitting) return;
      submitBtn.dataset.submitting="1"; submitBtn.disabled=true;
      submitBtn.textContent="جاري إرسال الطلب…"; }
    const discAmt = discAmt0;
    const total = sub - discAmt + (fee || 0);
    const order = { customer_name:name, phone, wilaya_id:wid, wilaya_name:WILAYAS[wid-1], commune,
      delivery_type:dtype, address:el("address").value.trim()||null,
      items:lines.map(l=>{ const x=parseVariant(l.v); return {product:l.p.name, variant:variantName(x.color,x.size), color:x.color, size:x.size, variant_id:l.variant_id, qty:l.qty, price:variantPrice(l.p,l.v)}; }),
      subtotal:sub, delivery_fee:fee||0, total, status:"new", utm:utmParams(),
      ...(appliedDiscount?{discount_code:appliedDiscount.code,discount_amount:discAmt}:{}) };
    let saved = false;
    if (sb){ let {error} = await sb.from("orders").insert(order);
      if (error && order.discount_code){ const o2={...order}; delete o2.discount_code; delete o2.discount_amount;
        ({error} = await sb.from("orders").insert(o2)); }
      saved = !error; if (error) console.error(error); }
    abMarkOrdered(phone+"|"+total);
    pixel("Purchase", {value:total, currency:"DZD"});
    trackEvent("order");
    const msg = ["طلب جديد — Lil Shopping",
      ...order.items.map(i=>`• ${i.product} (${itemVariantText(i)}) × ${i.qty} — ${fmt(i.price*i.qty)}`),
      `الاسم: ${name}`, `الهاتف: ${phone}`,
      `الولاية: ${wid} ${order.wilaya_name}`, `البلدية: ${commune}`,
      `التوصيل: ${dtype==="desk"?"إلى المكتب":"إلى المنزل"}${fee===null?" (سيُؤكد السعر)":" — "+fmt(fee)}`,
      order.address?`العنوان: ${order.address}`:"",
      `المجموع عند الاستلام: ${fee===null?fmt(sub)+" + التوصيل":fmt(total)}`].filter(Boolean).join("\n");
    cart = []; saveCart();
    app.innerHTML = `<h1>وصلنا طلبك، شكراً لك ${esc(name)} 🌸</h1>
      <div class="summary">${order.items.map(i=>`<div><span>${esc(i.product)} — ${esc(itemVariantText(i))} × ${i.qty}</span><b>${fmt(i.price*i.qty)}</b></div>`).join("")}</div>
      <p>${saved?"تم تسجيل طلبك في منصتنا.":""} سنتصل بك للتأكيد قبل الإرسال، والدفع عند الاستلام.</p>
      <p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">أكدي أيضاً عبر واتساب</a></p>
      <p><a href="#/track">تتبعي طلبك من هنا</a> · <a href="#/">عودي إلى المتجر</a></p>`;
  };
}

/* ===== تتبع الزبونة لطلبيتها (#/track) ===== */
function viewTrack(){
  app.innerHTML = `<h1>تتبعي طلبك</h1>
  <p>اكتبي رقم الهاتف الذي طلبتِ به ورقم التتبع الذي أرسلناه إليك، لتعرفي أين وصل طلبك دون الحاجة إلى الاتصال بنا.</p>
  <form id="trackForm">
    <div class="row"><label>رقم الهاتف</label>
      <input name="phone" required inputmode="tel" placeholder="05 / 06 / 07 ........"></div>
    <div class="row"><label>رقم التتبع (أو رقم الطلب)</label>
      <input name="code" required placeholder="مثال: DHD........"></div>
    <p class="err" id="trackErr"></p>
    <button class="btn" type="submit" style="width:100%">عرض حالة طلبي</button>
  </form>
  <div id="trackResult"></div>
  <p><a href="#/track">تتبعي طلبك من هنا</a> · <a href="#/">عودي إلى المتجر</a></p>`;
  const form=document.getElementById("trackForm");
  form.onsubmit=async e=>{
    e.preventDefault();
    const err=document.getElementById("trackErr"), box=document.getElementById("trackResult");
    err.textContent=""; box.innerHTML="<p>جاري البحث…</p>";
    const phone=form.querySelector('[name="phone"]').value.trim(), code=form.querySelector('[name="code"]').value.trim();
    if(!sb){ err.textContent="التتبع غير متوفر الآن، تواصلي معنا عبر واتساب"; box.innerHTML=""; return; }
    let data,error;
    try{ ({data,error}=await sb.functions.invoke("track-order",{body:{phone,tracking:code}})); }
    catch(ex){ error=ex; }
    if(error||!data||data.ok===false){
      box.innerHTML="";
      err.textContent=(data&&data.error)||"لم نجد أي طلب بهذا الهاتف ورقم التتبع — تحققي منهما وحاولي مرة أخرى";
      return;
    }
    const o=data.order;
    box.innerHTML=`<section class="infoBox"><h2>طلبك: ${esc(o.stage||"في التحضير")}</h2>
      ${stageProgress(o.stage)}
      <div class="summary">
        <div><span>المنتجات</span><b>${o.products.map(esc).join("<br>")}</b></div>
        <div><span>الوجهة</span><b>${o.wilaya_id} ${esc(o.wilaya_name||"")} — ${esc(o.commune||"")}</b></div>
        <div><span>طريقة التوصيل</span><b>${esc(o.delivery_label||"")}</b></div>
        <div><span>المجموع عند الاستلام</span><b>${fmt(o.total)}</b></div>
        ${o.tracking?`<div><span>رقم التتبع</span><b>${esc(o.tracking)}</b></div>`:""}
        <div><span>آخر تحديث</span><b>${o.updated_at?new Date(o.updated_at).toLocaleString("fr-DZ"):"—"}</b></div>
      </div>
      <p>${o.delivery_type==="desk"
        ? "عند وصول الطلب إلى المكتب سنرسل إليك رسالة عبر واتساب، لتستلميه من مكتب التوصيل وتدفعي عند الاستلام."
        : "عند وصول الطلب إلى ولايتك سنرسل إليك رسالة عبر واتساب، فأبقي هاتفك قريباً — سيتصل بك عامل التوصيل وتدفعين عند الاستلام."}</p>
    </section>`;
  };
}

/* ===== لوحة التحكم (صاحب المتجر فقط) ===== */
const STATUS = {new:"جديد",confirmed:"مؤكد",shipped:"تم الشحن",delivered:"تم التوصيل",returned:"مرتجع",cancelled:"ملغي"};
/* مراحل DHD بنفس ترتيب منصة التوصيل (+ ملغية) — schema v6 */
const DHD_STAGES = ["جاهزة للإرسال","في انتظار الالتقاط","إلى المركز","في مركز الطرود",
  "إلى الولاية","قيد التحضير","التوصيلات الجارية","المعلقة","التوصيلات التامة",
  "الطرود المرجعة","ملغية من DHD"];
const ARRIVAL_STAGES = ["إلى الولاية","قيد التحضير","التوصيلات الجارية"];
const stageOf = x => x.dhd_stage ||
  ({confirmed:"جاهزة للإرسال",shipped:"إلى المركز",delivered:"التوصيلات التامة",
    returned:"الطرود المرجعة",cancelled:"ملغية من DHD"}[x.status] || null);
const arrivalPending = x => !!x.tracking && ARRIVAL_STAGES.includes(stageOf(x)) && !x.notified_at;
function stageProgress(stage){
  const main=DHD_STAGES.slice(0,7).concat(["التوصيلات التامة"]);
  if(stage==="المعلقة") return `<p><span class="badge riskMed">المعلقة عند DHD — تستنى</span></p>`;
  if(stage==="الطرود المرجعة"||stage==="ملغية من DHD")
    return `<p><span class="badge riskHigh">${esc(stage)}</span></p>`;
  const idx=main.indexOf(stage);
  return `<ol class="stageSteps">${main.map((st,i)=>
    `<li class="${i<idx?"done":i===idx?"now":""}"><span>${i<idx?"✓":i+1}</span>${esc(st)}</li>`).join("")}</ol>`;
}
const CALL_OUTCOMES = {"":"— نتيجة المكالمة —",answered:"ردّت",confirmed:"أكّدت الطلب",
  no_answer:"ما ردّتش",busy:"مشغول",wrong_number:"رقم غلط",callback:"عاود الاتصال لاحقاً",refused:"رفضت"};
const NAV_ICONS = {
  "":'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/>',
  orders:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  tracking:'<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/>',
  products:'<path d="M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"/>',
  customers:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 8M21 21c0-3-1-5-4-6"/>',
  appearance:'<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.4"/><circle cx="12" cy="7.5" r="1.4"/><circle cx="15.5" cy="10" r="1.4"/><path d="M12 21c-1 0-1-3 1-3h3a5 5 0 0 0 5-5"/>',
  stats:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  inventory:'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8h18M12 3v18"/>',
  finance:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
  team:'<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="10" r="2.8"/><path d="M2 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M15.5 15c3 0 5.5 1.8 5.5 5"/>',
  shipping:'<path d="M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7z"/><path d="M8 12l3 3 5-6"/>',
  landings:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M8 15h8M8 18h5"/>',
  apps:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>',
  spam:'<path d="M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7z"/><path d="M9 9l6 6M15 9l-6 6"/>',
  categories:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  offers:'<path d="M3 12V4h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.6"/>',
  abtest:'<path d="M8 3v18M8 8h8M16 3v18"/><circle cx="8" cy="8" r="2.4"/><circle cx="16" cy="16" r="2.4"/><path d="M8 16h8"/>',
  marketing:'<path d="M3 11v3l4 1 11 5V5L7 10zM7 15v5a2 2 0 0 0 4 0v-4"/>',
  import:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  pixels:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  domains:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  plan:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h5"/>',
  statuses:'<path d="M5 5h14M5 12h14M5 19h14"/><circle cx="3" cy="5" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="19" r="1"/>',
  "spam-protection":'<path d="M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  "team-performance":'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  discounts:'<path d="M3 12V4h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.6"/>',
  reviews:'<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 16.9 6.6 19.8l1-6.1L3.2 9.4l6.1-.8z"/>',
  content:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  "marketing-hub":'<path d="M3 11v3l4 1 11 5V5L7 10zM7 15v5a2 2 0 0 0 4 0v-4"/>',
  "settings-inventory":'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8h18M12 3v18"/>'};
const navIcon = k => `<svg class="navIco" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[k]||""}</svg>`;
/* شجرة الشريط الجانبي: أقسام رئيسية + قوائم فرعية قابلة للطي (تصميم أصلي) */
const NAV_TREE = [
  {key:"", label:"الرئيسية"},
  {key:"orders", label:"الطلبات", children:[["drafts","مسودات الطلبات"],["abandoned","طلبات غير مكتملة"],["customers","الزبائن"],["segments","شرائح الزبائن"],["spam","سبام"]]},
  {key:"tracking", label:"التتبع"},
  {key:"products", label:"المنتجات", children:[["collections","المجموعات"],["categories","التصنيفات"],["offers","العروض"],["inventory","المخزون"],["reviews","آراء الزبائن"],["transfers","تحويلات المخزون"],["gift-cards","بطاقات الهدايا"]]},
  {key:"landings", label:"صفحات الهبوط"},
  {key:"content", label:"المحتوى", children:[["pages","الصفحات والأسئلة"],["menus","القوائم"]]},
  {key:"appearance", label:"السمات", children:[["abtest","اختيار A/B"]]},
  {key:"stats", label:"التحليلات", children:[["reports","التقارير"],["team-performance","أداء الفريق"],["marketing","التسويق"]]},
  {key:"marketing-hub", label:"التسويق والحملات", children:[["campaigns","روابط الحملات UTM"],["automations","الأتمتة"]]},
  {key:"discounts", label:"التخفيضات"},
  {key:"finance", label:"المالية"},
  {key:"team", label:"الفريق"},
  {key:"shipping", label:"التوصيل والشحن"},
  {key:"apps", label:"التطبيقات"},
  {key:"import", label:"الاستيراد"},
  {key:"settings", label:"الإعدادات", children:[["store-details","تفاصيل المتجر"],["locations","المواقع"],["shipping-zones","مناطق وأسعار الشحن"],["taxes","الضرائب"],["checkout-settings","إعدادات الطلب"],["notifications","الإشعارات"],["users","المستخدمون والصلاحيات"],["policies","السياسات"],["pixels","البكسلات والتتبع"],["domains","النطاقات"],
    ["plan","الخطة والفوترة"],["statuses","تخصيص الحالات"],["settings-inventory","المخزون"],
    ["spam-protection","الحماية من السبام"]]}];
const navHref = k => "#/admin" + (k ? "/"+k : "");
let navOpen = null; // مجموعات مفتوحة في الشريط (null = الكل مفتوح افتراضياً)
let A = null; // بيانات اللوحة المحملة
let orderFilter = {q:"", status:"", wilaya:""};

async function sbAll(table, orderCol){
  try { let q = sb.from(table).select("*");
    if (orderCol) q = q.order(orderCol, {ascending:false});
    const {data, error} = await q; return error ? [] : (data||[]);
  } catch(e){ return []; }
}
async function loadAdmin(){
  const [orders, prods, vars, costs, expenses, blacklist, notes, events, settings, landings, discounts, pages, reviews] = await Promise.all([
    sbAll("orders","created_at"), sbAll("products","created_at"), sbAll("variants"),
    sbAll("product_costs"), sbAll("expenses","spent_at"), sbAll("blacklist","created_at"),
    sbAll("customer_notes"), sbAll("events","created_at"), sbAll("settings"),
    sbAll("landings","created_at"), sbAll("discounts","created_at"), sbAll("pages","created_at"),
    sbAll("reviews","created_at")]);
  const settingsMap = Object.fromEntries(settings.map(s=>[s.key,s.value||""]));
  // مفتاح DHD: نخليو غير علم «محفوظ/لا» في الذاكرة، القيمة ما تبقاش ولا تظهر في الصفحة
  const dhdTokenSaved = !!(settingsMap.dhd_api_token||"").trim();
  delete settingsMap.dhd_api_token;
  const autoValidateDhd = ["true","1","on","yes"].includes((settingsMap.auto_validate_dhd||"").trim().toLowerCase());
  const aiKeySaved = !!(settingsMap.ai_api_key||"").trim();
  delete settingsMap.ai_api_key;
  const waApiTokenSaved = !!(settingsMap.wa_api_token||"").trim();
  delete settingsMap.wa_api_token;
  A = {orders, prods, vars, expenses, blacklist, notes, events, landings, reviews:reviews||[], discounts:discounts||[], pages:pages||[], dhdTokenSaved, aiKeySaved, waApiTokenSaved, autoValidateDhd,
    costs:Object.fromEntries(costs.map(c=>[c.product_id,c.cost])),
    settings:settingsMap,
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
  if ((o.customer_name||"").trim().length<3){ score+=10; reasons.push("اسم قصير كثير"); }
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

/* حذف طلبية من المنصة (بعد إلغائها في DHD إذا تبعثت): يرجع المخزون،
   يحذف سجل المكالمات، ومن بعد يحذف الطلبية. الحذف هنا ما يلغي والو عند DHD. */
async function deleteOrder(order){
  const warn = "تحذف هذه الطلبية نهائياً من منصتك؟\n" +
    "إذا بعثتها لـDHD، الغيها أولاً في منصة DHD من بعد احذفها هنا؛ الحذف هنا ما يلغيها عند DHD." +
    (order.tracking ? "\nرقم التتبع: " + order.tracking : "");
  if (!confirm(warn)) return false;
  if (order.stock_deducted) await adjustStock(order,+1);
  await sb.from("call_log").delete().eq("order_id",order.id);
  const {error} = await sb.from("orders").delete().eq("id",order.id);
  if (error){ alert("ما تحذفتش الطلبية: " + (error.message||"خطأ")); return false; }
  A.orders = A.orders.filter(x=>String(x.id)!==String(order.id));
  return true;
}
function bindOrderDeleteCancel(rerender){
  app.querySelectorAll("[data-delorder]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.delorder); if(!o) return;
    if (await deleteOrder(o)){ await loadAdmin(); await loadData(); }
    rerender(); });
  app.querySelectorAll("[data-cancelorder]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.cancelorder); if(!o) return;
    if (!confirm("تلغي هذه الطلبية؟ المخزون يرجع إذا كان تنقّص." +
      (o.tracking ? "\nإذا بعثتها لـDHD، الغيها ثاني في منصة DHD." : ""))) return;
    await setOrderStatus(o,"cancelled"); await loadAdmin(); await loadData(); rerender(); });
}

/* إرسال لـDHD للموافقة عبر Edge Function: تتخلق بلا تأكيد شحن،
   وصاحب المتجر يوافق عليها بنفسو في منصة DHD (إلا إذا فعّل التأكيد التلقائي) */
async function shipOrderDhd(order, btn){
  if (order.tracking){ alert("هذه الطلبية مبعوثة أصلاً — رقم التتبع: "+order.tracking); return false; }
  if (!confirm("تبعث هذه الطلبية لـDHD؟\n"+order.customer_name+" — "+fmt(order.total)+" عند الاستلام\nالطلبية تتخلق في DHD بلا تأكيد، توافق عليها بنفسك في منصة DHD قبل الشحن.")) return false;
  if (btn){ btn.disabled = true; btn.textContent = "جاري الإرسال لـDHD…"; }
  let data, error;
  try {
    ({data, error} = await sb.functions.invoke("dhd-ship", {body:{order_id:order.id}}));
  } catch(e){ error = e; }
  if (error || !data || data.ok === false){
    const msg = String((data && data.error) || (error && error.message) || error || "");
    const notDeployed = /404|not found|failed to fetch|functionsfetcherror|relay/i.test(msg) ||
      (error && error.name === "FunctionsFetchError");
    alert(notDeployed
      ? "دالة الإرسال لـDHD (dhd-ship) ما يزال ما تنشرتش في Supabase — انشرها من Edge Functions كيما في README، ومن بعد عاود."
      : "ما تبعثتش الطلبية لـDHD: " + (msg || "خطأ غير معروف") +
        "\nتحقق بلي مفتاح DHD محفوظ في الإعدادات وبلي البلدية صحيحة، ومن بعد عاود.");
    if (btn){ btn.disabled = false; btn.textContent = "إرسال لـDHD للموافقة"; }
    return false;
  }
  // نجح الإرسال: الدالة حطت tracking، والحالة confirmed (تستنى موافقة صاحب
  // المتجر في DHD) — ولا shipped غير إذا التأكيد التلقائي مفعّل وتأكدت صح
  order.tracking = data.tracking || order.tracking;
  order.status = data.validated ? "shipped" : "confirmed";
  if (!order.stock_deducted){
    const warnings = await adjustStock(order,-1);
    const {error:uerr} = await sb.from("orders").update({stock_deducted:true}).eq("id",order.id);
    if (!uerr) order.stock_deducted = true;
    if (warnings.length) alert("تنبيه مخزون:\n"+warnings.join("\n"));
  }
  alert(data.validated
    ? "تبعثت وتأكدت الطلبية عند DHD ✓\nرقم التتبع: " + (order.tracking || "—")
    : "تخلقت الطلبية في DHD ✓\nرقم التتبع: " + (order.tracking || "—") +
      "\nما يزال ما تشحنتش: ادخل لمنصة DHD ووافق عليها بنفسك قبل الشحن.");
  return true;
}

/* شارة حالة DHD في المنصة: جاهزة للإرسال (تستنى موافقتك في DHD) /
   مقبولة — إلى المركز / ملغية من DHD (تبقى في السجل باش تحذفها بنفسك) */
function dhdBadge(x){
  if (!x.tracking) return "";
  const stage=stageOf(x);
  if (!stage) return "";
  const cls = stage==="ملغية من DHD"||stage==="الطرود المرجعة" ? "riskHigh"
    : stage==="جاهزة للإرسال"||stage==="المعلقة" ? "riskMed" : "riskLow";
  const extra = stage==="جاهزة للإرسال" ? " — يستنى موافقتك" : "";
  return `<span class="badge ${cls}">${esc(stage)}${extra}</span>` +
    (arrivalPending(x) ? ` <span class="badge riskMed">إشعار الوصول يستنى</span>` : "") +
    (x.notified_at ? ` <span class="badge">تبلّغت بالوصول ✓</span>` : "");
}

/* مزامنة حالة DHD: الدالة تقرا حالة كل طرد من DHD وتبدل المنصة —
   وافقت في DHD تولي «مقبولة — إلى المركز»، لغيتها/حذفتها تولي «ملغية من DHD»
   والمخزون يرجع مرة وحدة. silent=true للمزامنة التلقائية (بلا رسائل). */
let dhdAutoSyncDone = false;
async function syncDhdStatuses(silent){
  let data, error;
  try {
    ({data, error} = await sb.functions.invoke("dhd-sync", {body:{}}));
  } catch(e){ error = e; }
  if (error || !data || data.ok === false){
    if (!silent){
      const msg = String((data && data.error) || (error && error.message) || error || "");
      const notDeployed = /404|not found|failed to fetch|functionsfetcherror|relay/i.test(msg) ||
        (error && error.name === "FunctionsFetchError");
      alert(notDeployed
        ? "دالة مزامنة DHD (dhd-sync) ما يزال ما تنشرتش في Supabase — انشرها من Edge Functions كيما في README، ومن بعد عاود."
        : "ما تزامنتش حالة DHD: " + (msg || "خطأ غير معروف"));
    }
    return null;
  }
  if (!silent){
    const c = data.counts || {};
    alert("تزامنت حالة DHD ✓\nتفحصت " + (data.checked||0) + " طلبية، تبدلت " + (data.updated||0) +
      "\n" + DHD_STAGES.filter(st=>(data.stage_counts||{})[st])
        .map(st=>st+": "+data.stage_counts[st]).join(" · ") +
      ((c.pending_notify) ? "\nإشعار وصول يستنى الإرسال: " + c.pending_notify : "") +
      ((c.notified) ? "\nواتساب وصول تبعث وحدو: " + c.notified : "") +
      ((c.unknown||c.errors) ? "\nما تعرفتش/غلطت: " + ((c.unknown||0)+(c.errors||0)) : ""));
  }
  return data;
}
function bindDhdSync(rerender){
  app.querySelectorAll("[data-dhdsync]").forEach(b=>b.onclick=async()=>{
    b.disabled=true; b.textContent="جاري مزامنة DHD…";
    const data = await syncDhdStatuses(false);
    if (data){ await loadAdmin(); await loadData(); }
    rerender(); });
}

/* إشعار الوصول بواتساب: يدوي مجاني (رابط جاهز من رقم المتجر) هو
   الافتراضي، ولا تلقائي بـWhatsApp Business API إذا مهيأ — مرة وحدة */
async function notifyArrival(order, channel){
  let data, error;
  try {
    ({data, error} = await sb.functions.invoke("notify-arrival",
      {body:{order_id:order.id, channel, origin:location.origin+location.pathname}}));
  } catch(e){ error=e; }
  if (error || !data || data.ok===false){
    const msg=String((data&&data.error)||(error&&error.message)||error||"");
    const notDeployed=/404|not found|failed to fetch|functionsfetcherror|relay/i.test(msg);
    alert(notDeployed
      ? "دالة إشعار الوصول (notify-arrival) ما يزال ما تنشرتش في Supabase — انشرها كيما في README."
      : "ما تبعثش الإشعار: "+(msg||"خطأ غير معروف"));
    return false;
  }
  if (channel==="whatsapp" && data.wa_url){
    window.open(data.wa_url,"_blank");
    if (confirm("فتحنا واتساب برسالة الوصول جاهزة لرقم الزبونة.\nابعثها من واتساب المتجر، واضغط OK باش نسجلو بلي تبلّغت وما يتعاودش الإشعار.")){
      await sb.functions.invoke("notify-arrival",
        {body:{order_id:order.id, channel:"whatsapp", confirm:true,
               origin:location.origin+location.pathname}});
      order.notified_at=new Date().toISOString();
    }
    return true;
  }
  order.notified_at=new Date().toISOString();
  alert("تبعث واتساب الوصول للزبونة ✓");
  return true;
}
function bindNotifyArrival(rerender){
  app.querySelectorAll("[data-notify-wa]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.notifyWa); if(!o) return;
    await notifyArrival(o,"whatsapp"); await loadAdmin(); rerender(); });
  app.querySelectorAll("[data-notify-api]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.notifyApi); if(!o) return;
    await notifyArrival(o,"whatsapp_api"); await loadAdmin(); rerender(); });
}
/* ===== تأكيد الطلبية وتذكيرها بواتساب (رسالة واجدة، مرة وحدة) ===== */
const waPhone = p => normPhone(p).replace(/^0/, "213");
const orderItemsText = x => (x.items||[])
  .map(i=>i.product+(itemVariantText(i)?" ("+itemVariantText(i)+")":"")+" × "+(i.qty||1)).join(" + ");
const orderDestText = x => (x.wilaya_name||WILAYAS[x.wilaya_id-1]||"")+" — "+(x.commune||"")+
  (x.delivery_type==="desk" ? " (الاستلام من المكتب)" : " (التوصيل إلى المنزل)");
function waConfirmMsg(x){
  return "مرحباً "+(x.customer_name||"")+"، معك متجر Lil Shopping 🌸\n"+
    "وصلنا طلبك: "+orderItemsText(x)+"\n"+
    "المجموع عند الاستلام: "+fmt(x.total)+" (شاملاً التوصيل)\n"+
    "الوجهة: "+orderDestText(x)+"\n"+
    "هل نؤكد الطلب ونرسله؟ أجيبي بنعم أو لا، وشكراً لك 🌸";
}
function waReminderMsg(x){
  return "مرحباً "+(x.customer_name||"")+"، معك متجر Lil Shopping 🌸\n"+
    "طلبك "+orderItemsText(x)+" بمجموع "+fmt(x.total)+" عند الاستلام ما يزال بانتظار التأكيد.\n"+
    "هل نؤكده ونرسله إلى "+orderDestText(x)+"؟ أجيبي بنعم أو لا، وشكراً لك 🌸";
}
const waConfirmBtn = x => ["new","confirmed"].includes(x.status)
  ? `<button class="btn small" data-waconfirm="${x.id}">تأكيد بواتساب</button>` +
    (x.confirmation_sent_at ? ` <span class="badge">تبعث التأكيد ✓</span>` : "") + "<br>" : "";
const waReminderBtn = x =>
  `<button class="btn small ghost" data-waremind="${x.id}">تذكير بواتساب</button>` +
  (x.reminder_sent_at ? ` <span class="badge">تبعث التذكير ✓</span>` : "");
async function markOrderSent(order, col){
  const now = new Date().toISOString();
  const {error} = await sb.from("orders").update({[col]:now}).eq("id", order.id);
  if (error){ alert("تبعثت الرسالة بصح ما تسجلتش في المنصة — شغّل supabase-schema-v8.sql في Supabase."); return; }
  order[col] = now;
}
function bindWaConfirm(rerender){
  app.querySelectorAll("[data-waconfirm]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.waconfirm); if(!o) return;
    window.open("https://wa.me/"+waPhone(o.phone)+"?text="+encodeURIComponent(waConfirmMsg(o)), "_blank");
    await markOrderSent(o, "confirmation_sent_at"); rerender(); });
  app.querySelectorAll("[data-waremind]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.waremind); if(!o) return;
    window.open("https://wa.me/"+waPhone(o.phone)+"?text="+encodeURIComponent(waReminderMsg(o)), "_blank");
    await markOrderSent(o, "reminder_sent_at"); rerender(); });
}
/* طلبيات جديدة فاتت 3 سوايع بلا تأكيد — قائمة التذكير في الرئيسية */
const REMIND_AFTER_MS = 3*3600*1000;
const unconfirmedLate = () => A.orders.filter(x=>x.status==="new" &&
  (Date.now()-new Date(x.created_at)) > REMIND_AFTER_MS);

/* ===== ملصق الطرد للطباعة =====
   ملصق من المنصة بمعلومات الطلبية ورقم التتبع. ملاحظة: DHD عندها
   ملصقها الرسمي (label API) — هذا للتنظيم واللصق على الطرد عندك،
   والملصق الرسمي يبقى تاع DHD كي توافق على الطرد في منصتهم. */
function barcodeBars(text){
  let seed=0; for (const c of String(text)) seed=(seed*31+c.charCodeAt(0))>>>0;
  let bars=""; for (let i=0;i<48;i++){ seed=(seed*1103515245+12345)>>>0;
    bars+=`<i style="width:${1+(seed%4)}px"></i>`; }
  return bars;
}
function printLabel(x){
  let box=document.getElementById("printLabel");
  if (!box){ box=document.createElement("div"); box.id="printLabel"; document.body.appendChild(box); }
  box.innerHTML=`<div class="parcelLabel">
    <div class="labelHead"><img src="assets/logo.png" alt=""><b>Lil Shopping</b>
      <span>الدفع عند الاستلام</span></div>
    <div class="labelRow"><span>المستلمة</span><b>${esc(x.customer_name)}</b></div>
    <div class="labelRow"><span>الهاتف</span><b dir="ltr">${esc(x.phone)}</b></div>
    <div class="labelRow"><span>الولاية / البلدية</span>
      <b>${x.wilaya_id} ${esc(x.wilaya_name||WILAYAS[x.wilaya_id-1]||"")} — ${esc(x.commune)}</b></div>
    <div class="labelRow"><span>نوع التوصيل</span>
      <b>${x.delivery_type==="desk"?"مكتب (Stop Desk)":"للدار"}${x.address?" — "+esc(x.address):""}</b></div>
    <div class="labelRow"><span>المنتج</span><b>${esc(orderItemsText(x))}</b></div>
    <div class="labelTotal">المجموع عند الاستلام: ${fmt(x.total)}</div>
    ${x.tracking?`<div class="barcode">${barcodeBars(x.tracking)}</div>
      <div class="trackingText" dir="ltr">${esc(x.tracking)}</div>`
      :`<div class="trackingText">رقم الطلبية: ${esc(x.id)} — رقم التتبع يظهر بعد الإرسال لـDHD</div>`}
    <small>ملصق تنظيمي من منصة Lil Shopping — الملصق الرسمي تاع DHD يخرج من منصتهم بعد الموافقة.</small>
  </div>`;
  window.print();
}
const labelBtn = x => `<button class="btn small ghost" data-printlabel="${x.id}">طباعة الملصق</button><br>`;
function bindPrintLabel(){
  app.querySelectorAll("[data-printlabel]").forEach(b=>b.onclick=()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.printlabel); if(o) printLabel(o); });
}

/* ===== تنبيهات الطلبات الجديدة + PWA =====
   اللوحة مفتوحة: فحص كل 30 ثانية، صوت + إشعار + شارة.
   بصراحة: الإشعار والمنصة مسكرة كامل يحتاج Push من خادم (VAPID) —
   تثبيت التطبيق (PWA) يخلي اللوحة تفتح كتطبيق ويخدم الإشعار
   وهي في الخلفية، بصح ليس وهي مسكرة نهائياً. */
let knownOrderIds = null, newOrderTimer = null, deferredInstall = null;
function beep(){
  try { const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.frequency.value=880; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+.6);
    o.start(); o.stop(ctx.currentTime+.6); } catch(e){}
}
async function showNewOrderNotification(n, first){
  const title="طلبية جديدة في Lil Shopping 🌸";
  const body=n+" طلبية جديدة تستنى التأكيد"+(first?": "+first.customer_name+" — "+fmt(first.total):"");
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg && Notification.permission==="granted"){
      await reg.showNotification(title, {body, icon:"assets/icon-192.png",
        badge:"assets/icon-192.png", tag:"lil-new-order",
        data:{url:location.origin+location.pathname+"#/admin/orders"}});
      return;
    }
  } catch(e){}
  if ("Notification" in window && Notification.permission==="granted")
    new Notification(title, {body, icon:"assets/icon-192.png"});
}
function startNewOrderPolling(){
  if (newOrderTimer || !sb || !A) return;
  knownOrderIds = new Set(A.orders.map(x=>String(x.id)));
  newOrderTimer = setInterval(async()=>{
    if (!A){ stopNewOrderPolling(); return; }
    try {
      const {data} = await sb.from("orders").select("*")
        .eq("status","new").order("created_at",{ascending:false}).limit(20);
      const fresh=(data||[]).filter(x=>!knownOrderIds.has(String(x.id)));
      if (!fresh.length) return;
      fresh.forEach(x=>{ knownOrderIds.add(String(x.id));
        if (!A.orders.some(y=>String(y.id)===String(x.id))) A.orders.unshift(x); });
      beep(); showNewOrderNotification(fresh.length, fresh[0]);
      const news=A.orders.filter(x=>x.status==="new").length;
      document.title="("+news+") طلبات جديدة — Lil Shopping";
    } catch(e){}
  }, 30000);
}
function stopNewOrderPolling(){
  if (newOrderTimer){ clearInterval(newOrderTimer); newOrderTimer=null; }
  knownOrderIds=null; document.title="Lil Shopping — الدفع عند الاستلام";
}
function notifCard(){
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  return `<div class="opCard"><h2>تنبيهات الطلبات الجديدة</h2>
    <p>${perm==="granted" ? "الإشعارات مفعّلة ✓ — كي تجي طلبية جديدة واللوحة مفتوحة يوصلك صوت وإشعار وشارة."
      : perm==="denied" ? "الإشعارات مرفوضة في المتصفح — فعّلها من إعدادات الموقع في المتصفح."
      : "فعّل الإشعارات باش توصلك طلبية جديدة بصوت وإشعار واللوحة مفتوحة (فحص كل 30 ثانية)."}</p>
    ${perm==="default"?`<button class="btn small" id="enableNotif">تفعيل إشعارات الطلبات</button>`:""}
    <button class="btn small ghost" id="installAppAdmin" ${deferredInstall?"":"hidden"}>تثبيت تطبيق المنصة</button>
    <p><small>بصراحة: الإشعار والمنصة مسكرة كامل يحتاج Push من خادم — تثبيت التطبيق
    يخلي اللوحة على شاشتك الرئيسية ويخدم الإشعار وهي في الخلفية.</small></p></div>`;
}
function bindNotifCard(rerender){
  const b=document.getElementById("enableNotif");
  if (b) b.onclick=async()=>{ await Notification.requestPermission();
    startNewOrderPolling(); rerender(); };
  const i=document.getElementById("installAppAdmin");
  if (i) i.onclick=async()=>{ if(!deferredInstall) return;
    deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; rerender(); };
}
const notifyBtns = x => arrivalPending(x)
  ? `<button class="btn small" data-notify-wa="${x.id}">إرسال إشعار وصول (واتساب)</button>
     <button class="btn small ghost" data-notify-api="${x.id}">واتساب تلقائي</button>` : "";

function adminShell(tab, body){
  const newCount = A.orders.filter(x=>x.status==="new").length;
  const spamCount = A.orders.filter(x=>riskOf(x).score>=60).length;
  const badge = k => k==="orders"&&newCount ? `<b class="navBadge">${newCount}</b>`
    : k==="spam"&&spamCount ? `<b class="navBadge">${spamCount}</b>` : "";
  const isOpen = g => navOpen===null || navOpen.has(g.key) ||
    g.key===tab || (g.children||[]).some(([k])=>k===tab);
  const link = (k,label,sub) => `<a class="sideLink ${sub?"subLink":""} ${tab===k?"on":""}"
      href="${navHref(k)}" ${tab===k?'aria-current="page"':""}>
      ${sub?"":navIcon(k)}<span>${label}</span>${badge(k)}</a>`;
  const navHtml = NAV_TREE.map(g=>{
    if (!g.children) return link(g.key, g.label);
    const open = isOpen(g);
    return `<div class="navGroup ${open?"open":""}">
      <div class="navGroupHead">${link(g.key, g.label)}
        <button class="navChevron" data-navtoggle="${g.key}" aria-expanded="${open}"
          aria-label="طي/فتح قائمة ${g.label}"><svg viewBox="0 0 24 24" width="16" height="16"
          fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button></div>
      <div class="navChildren">${g.children.map(([k,v])=>link(k,v,true)).join("")}</div>
    </div>`;
  }).join("");
  app.innerHTML = `<div class="adminLayout">
    <button class="btn small ghost navBurger" id="navBurger" aria-expanded="false"
      aria-controls="sideNav">☰ القائمة</button>
    <aside class="sideNav" id="sideNav">
      <div class="sideBrand"><img src="assets/logo.png" alt=""><div><b>${esc(A.settings.store_name||"Lil Shopping")}</b>
        <small>لوحة التحكم</small></div></div>
      <nav aria-label="أقسام لوحة التحكم">${navHtml}</nav>
      <div class="sideFoot">
        <a class="sideLink" href="#/">${navIcon("products")}<span>اعرض المتجر</span></a>
        <button class="sideLink" id="reload">${navIcon("stats")}<span>تحديث البيانات</span></button>
        <button class="sideLink" id="logout">${navIcon("settings")}<span>تسجيل الخروج</span></button>
      </div>
    </aside>
    <section class="adminMain">
      ${A.v2?"":`<p class="err">تنبيه: جداول schema v2 ما تبانش — شغّل supabase-schema-v2.sql في Supabase باش تعمل المصاريف/القائمة السوداء/الإحصائيات/الإعدادات.</p>`}
      ${body}
    </section></div>`;
  document.getElementById("logout").onclick = async ()=>{ await adminSignOut(); viewAdmin(""); };
  document.getElementById("reload").onclick = async ()=>{ await loadAdmin(); viewAdmin(tab); };
  document.getElementById("navBurger").onclick = e=>{
    const nav=document.getElementById("sideNav");
    const open=nav.classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", open); };
  app.querySelectorAll("[data-navtoggle]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.navtoggle;
    if (navOpen===null) navOpen=new Set(NAV_TREE.filter(g=>g.children).map(g=>g.key));
    navOpen.has(key) ? navOpen.delete(key) : navOpen.add(key);
    const grp=b.closest(".navGroup"), open=navOpen.has(key);
    grp.classList.toggle("open", open);
    b.setAttribute("aria-expanded", open); });
}

function tabToday(){
  const today = new Date().toDateString();
  const o=A.orders, news=o.filter(x=>x.status==="new");
  const confirmedNotShipped=o.filter(x=>x.status==="confirmed"&&!x.tracking);
  const shipped=o.filter(x=>x.status==="shipped");
  const late=shipped.filter(x=>(Date.now()-new Date(x.created_at))>5*864e5);
  const low=A.vars.filter(v=>v.stock<=1);
  const callbacks=o.filter(x=>x.callback_at && !["delivered","cancelled","returned"].includes(x.status));
  const confirmedAny=o.some(x=>["confirmed","shipped","delivered"].includes(x.status));
  const checks=[
    [A.prods.length>0,"أضف منتجك الأول","products","أضف منتج",
     A.prods.length?A.prods.length+" منتج في المتجر":"لا توجد منتجات بعد"],
    [A.dhdTokenSaved,"اربط شركة التوصيل","shipping","ربط التوصيل",
     A.dhdTokenSaved?"DHD مربوطة بالمفتاح ✓":"حط مفتاح DHD باش تبعث الطلبية لـDHD وتوافق عليها بنفسك"],
    [o.length>0,"جرّب طلباً من متجرك","","اعرض المتجر",
     o.length?o.length+" طلبية وصلت للوحة ✓":"اطلب كزبونة وشوف الطلبية توصل هنا"],
    [confirmedAny,"أكّد طلبك التجريبي","orders","روح للطلبات",
     confirmedAny?"تأكدت طلبية على الأقل ✓":"اتصل بالزبونة وأكّد، ومن بعد ابعثها لـDHD"]];
  const doneCount=checks.filter(c=>c[0]).length;
  const days=[]; for(let i=13;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i);
    const list=o.filter(x=>new Date(x.created_at).toDateString()===d.toDateString());
    days.push({label:d.toLocaleDateString("fr-DZ",{day:"2-digit",month:"2-digit"}),
      orders:list.length, revenue:list.filter(x=>x.status==="delivered").reduce((a,x)=>a+x.total,0)}); }
  const maxO=Math.max(1,...days.map(d=>d.orders));
  const chart = o.length ? `<svg class="homeChart" viewBox="0 0 560 180" role="img" aria-label="طلبيات آخر 14 يوم">
      ${days.map((d,i)=>{const h=Math.round(d.orders/maxO*120);
        return `<rect x="${14+i*39}" y="${140-h}" width="24" height="${h}" rx="5" class="chartBar">
          <title>${d.label}: ${d.orders} طلبية — مداخيل مسلّمة ${fmt(d.revenue)}</title></rect>
          <text x="${26+i*39}" y="160" text-anchor="middle" class="chartLbl">${d.label}</text>
          ${d.orders?`<text x="${26+i*39}" y="${132-h}" text-anchor="middle" class="chartVal">${d.orders}</text>`:""}`;}).join("")}
    </svg>` : `<p class="emptyState">لا توجد طلبيات بعد — كي تبدا تبيع، أرقامك تظهر هنا يوم بيوم.</p>`;
  const lateConfirm=unconfirmedLate();
  const queue=[
    [news.length,"طلبات جديدة للاتصال والتأكيد","orders"],
    [lateConfirm.length,"طلبات فاتت 3 سوايع بلا تأكيد — ذكّرهم بواتساب","orders"],
    [confirmedNotShipped.length,"مؤكدة ما يزال ما تشحنتش لـDHD","orders"],
    [callbacks.length,"مكالمات معاودة مبرمجة","orders"],
    [late.length,"طرود مشحونة من أكثر من 5 أيام (تحقق من التتبع)","tracking"],
    [low.length,"منتجات مخزونها قليل ولا نفد","inventory"]];
  adminShell("", `
    <h1 class="adminH">الرئيسية</h1>
    <div class="stats">
      <div class="stat"><b>${fmt(o.filter(x=>x.status==="delivered"&&new Date(x.created_at).toDateString()===today).reduce((a,x)=>a+x.total,0))}</b>مبيعات مسلّمة اليوم</div>
      <div class="stat"><b>${A.events.filter(x=>x.type==="visit").length}</b>زيارات مسجلة</div>
      <div class="stat"><b>${A.events.filter(x=>x.type==="visit").length?Math.round(o.length/A.events.filter(x=>x.type==="visit").length*100):0}%</b>نسبة التحويل (طلبيات/زيارات)</div>
      <div class="stat"><b>${fmt(o.length?o.reduce((a,x)=>a+x.total,0)/o.length:0)}</b>متوسط قيمة الطلبية</div>
      <div class="stat"><b>${o.filter(x=>new Date(x.created_at).toDateString()===today).length}</b>طلبية اليوم</div>
      <div class="stat"><b>${news.length}</b>جديدة تستنى التأكيد</div>
      <div class="stat"><b>${fmt(o.filter(x=>x.status==="delivered").reduce((a,x)=>a+x.total,0))}</b>مداخيل المسلّمة</div>
      <div class="stat"><b>${shipped.length}</b>في الطريق</div></div>
    <div class="homeGrid">
      <div class="opCard"><h2>جهّز متجرك لأول طلب</h2>
        <p>${doneCount} من ${checks.length} كملت</p>
        <div class="bar"><i style="width:${Math.round(doneCount/checks.length*100)}%"></i></div>
        ${checks.map(([ok,label,tab,btn,note])=>`<div class="checkRow ${ok?"done":""}">
          <span class="checkMark">${ok?"✓":"○"}</span>
          <span class="checkText"><b>${label}</b><small>${note}</small></span>
          <a class="btn small ${ok?"ghost":""}" href="${tab?"#/admin/"+tab:"#/"}">${btn}</a></div>`).join("")}
        <p><a href="#/admin/pixels">بكسلات التتبع (فيسبوك، تيك توك، قوقل، سناب): ${pixelsOnCount(A)} من 4 محطوطة — عدّلها ›</a></p>
      </div>
      <div class="opCard"><h2>ينتظرك</h2>
        ${queue.every(q=>!q[0])?`<p class="ok">كلش مكمل، لا توجد حاجة تستنى ✓</p>`:
          queue.filter(q=>q[0]).map(([n,label,tab])=>`<a class="checkRow" href="#/admin/${tab}">
            <b class="queueNum">${n}</b><span>${label}</span><span class="checkGo">›</span></a>`).join("")}
      </div>
      <div class="opCard wide"><h2>أرقامك — طلبيات آخر 14 يوم</h2>${chart}
        <p><a href="#/admin/stats">اعرض التحليلات كاملة ›</a></p></div>
      ${lateConfirm.length?`<div class="opCard wide"><h2>تذكير: طلبات بلا تأكيد من أكثر من 3 سوايع (${lateConfirm.length})</h2>
        ${lateConfirm.map(x=>`<div class="checkRow"><span><b>${esc(x.customer_name)}</b> —
          ${esc(orderItemsText(x))} — ${fmt(x.total)} — ${esc(orderDestText(x))}
          <br><small>من ${new Date(x.created_at).toLocaleString("fr-DZ")}</small></span>
          <span>${waConfirmBtn(x)}${waReminderBtn(x)}</span></div>`).join("")}</div>`:""}
      ${notifCard()}
    </div>`);
  bindWaConfirm(tabToday);
  bindNotifCard(tabToday);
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
    <td>${(x.items||[]).map(i=>esc(i.product)+" ("+esc(itemVariantText(i))+") × "+i.qty).join("<br>")}</td>
    <td>${fmt(x.total)}${x.discount_code?`<br><span class="badge">كود ${esc(x.discount_code)} −${fmt(x.discount_amount||0)}</span>`:""}<br><small>${new Date(x.created_at).toLocaleDateString("fr-DZ")} · ${STATUS[x.status]||x.status}${x.tracking?" · تتبع "+esc(x.tracking):""}</small></td>
    <td><select data-status="${x.id}">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${x.status===k?"selected":""}>${v}</option>`).join("")}</select>
      <select data-call="${x.id}">${Object.entries(CALL_OUTCOMES).map(([k,v])=>`<option value="${k}" ${x.call_outcome===k?"selected":""}>${v}</option>`).join("")}</select>
      <input type="datetime-local" data-callback="${x.id}" value="${x.callback_at?new Date(x.callback_at).toISOString().slice(0,16):""}">
      <input data-note="${x.id}" placeholder="ملاحظة…" value="${esc(x.notes||"")}">
      <button class="btn small" data-savecall="${x.id}">حفظ المكالمة</button></td>
    <td>${x.tracking
        ? `${dhdBadge(x)}${dhdBadge(x)?"<br>":""}<span class="badge">تتبع DHD: ${esc(x.tracking)}</span><br>`
        : (["new","confirmed"].includes(x.status)
            ? `<button class="btn small" data-shipdhd="${x.id}">إرسال لـDHD للموافقة</button><br>` : "")}
      ${waConfirmBtn(x)}
      ${notifyBtns(x)}
      ${labelBtn(x)}
      ${x.status!=="cancelled"?`<button class="btn small ghost" data-cancelorder="${x.id}">إلغاء الطلبية</button><br>`:""}
      <button class="btn small danger" data-delorder="${x.id}">حذف</button></td></tr>`;
}
function tabOrders(){
  const wilayas=[...new Set(A.orders.map(x=>x.wilaya_id))].sort((a,b)=>a-b);
  let list=A.orders.filter(x=>
    (!orderFilter.status||x.status===orderFilter.status)&&
    (!orderFilter.wilaya||String(x.wilaya_id)===orderFilter.wilaya)&&
    (!orderFilter.q||(x.customer_name+" "+x.phone+" "+x.commune).includes(orderFilter.q)));
  adminShell("orders", `<h1 class="adminH">الطلبات (${list.length})</h1>
    <div class="toolbar">
      <button class="btn small" data-dhdsync>مزامنة حالة DHD</button>
      <span>وافقت على طرد في DHD ولا لغيتو؟ المزامنة تجيب الحالة الجديدة هنا.</span></div>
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
    ${list.map(orderRow).join("")||'<tr><td colspan="9">لا توجد طلبيات بهذا الفلتر</td></tr>'}</table></div>`);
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
    for(const id of ids){ const o=A.orders.find(x=>String(x.id)===id); if(o) await setOrderStatus(o,st); }
    await loadData(); rerender(); };
  app.querySelectorAll("[data-status]").forEach(s=>s.onchange=async()=>{
    const o=A.orders.find(x=>String(x.id)===s.dataset.status);
    await setOrderStatus(o,s.value); await loadData(); rerender(); });
  app.querySelectorAll("[data-shipdhd]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.shipdhd);
    if(!o) return;
    if(await shipOrderDhd(o,b)){ await loadAdmin(); await loadData(); }
    rerender(); });
  bindOrderDeleteCancel(rerender);
  bindWaConfirm(rerender);
  bindPrintLabel();
  bindDhdSync(rerender);
  app.querySelectorAll("[data-blacklist]").forEach(b=>b.onclick=async()=>{
    const phone=b.dataset.blacklist;
    if(!confirm("تحط الرقم "+phone+" في القائمة السوداء؟"))return;
    const {error}=await sb.from("blacklist").upsert({phone,reason:"طلبية وهمية/مشبوهة"});
    if(error) alert("ما تدارتش — شغّل schema v2 أولاً");
    else { A.blacklist.push({phone}); rerender(); } });
  app.querySelectorAll("[data-savecall]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.savecall, o=A.orders.find(x=>String(x.id)===id);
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
  adminShell("customers", `<h1 class="adminH">الزبائن (${list.length})</h1>
    <div style="overflow-x:auto"><table><tr><th>الاسم</th><th>الهاتف</th><th>طلبيات</th><th>مسلّمة</th><th>مجموع المشتريات</th><th>آخر طلبية</th><th>ملاحظة</th></tr>
    ${list.map(c=>{const n=A.notes.find(x=>normPhone(x.phone)===c.phone);
      const bl=A.blacklist.some(x=>normPhone(x.phone)===c.phone);
      return `<tr><td>${esc(c.name)}${bl?' <span class="badge riskHigh">قائمة سوداء</span>':""}</td>
      <td><a href="https://wa.me/${esc(c.phone.replace(/^0/,"213"))}" target="_blank">${esc(c.phone)}</a></td>
      <td>${c.orders}</td><td>${c.delivered}</td><td>${fmt(c.spent)}</td>
      <td>${new Date(c.last).toLocaleDateString("fr-DZ")}</td>
      <td><input data-cnote="${esc(c.phone)}" value="${esc(n?n.note||"":"")}" placeholder="ملاحظة…">
      <button class="btn small" data-savecnote="${esc(c.phone)}">حفظ</button></td></tr>`;}).join("")
      ||'<tr><td colspan="7">لا توجد زبائن بعد</td></tr>'}</table></div>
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

let productEdit=null; // null=القائمة، {id?}=محرر منتج جديد/موجود
function blankVariant(){ return {id:"",image_url:"",color:"",size:"قياس موحد",customSize:"",stock:0,price:""}; }
function openProductEditor(p){
  if(!p){ productEdit={id:"",name:"",price:"",old_price:"",category:"",description:"",
      status:"active",active:true,cost:"",video_url:"",mainImage:"",gallery:[],
      sku:"",weight:"",dimL:"",dimW:"",dimH:"",brand:"",tags:"",
      seo_title:"",seo_description:"",features:[""],custom_fields:[],
      variants:[blankVariant()],removed:[]}; }
  else{
    const vars=A.vars.filter(v=>v.product_id===p.id).map(v=>{
      const pv=parseVariant(v);
      return {id:v.id,image_url:v.image_url||"",color:pv.color,
        size:SIZES.includes(pv.size)?pv.size:"__custom",
        customSize:SIZES.includes(pv.size)?"":pv.size,
        stock:v.stock||0,price:Number(v.price)>0?v.price:""}; });
    const dims=(p.dimensions&&typeof p.dimensions==="object")?p.dimensions:{};
    productEdit={id:p.id,name:p.name,price:p.price,
      old_price:Number(p.old_price)>0?p.old_price:"",
      category:p.category||"",description:p.description||"",
      status:p.status==="draft"||!p.active?"draft":"active",active:!!p.active,
      cost:A.costs[p.id]??"",video_url:p.video_url||"",
      mainImage:(vars[0]||{}).image_url||"",gallery:productGallery(p),
      sku:p.sku||"",weight:p.weight??"",dimL:dims.l??"",dimW:dims.w??"",dimH:dims.h??"",
      brand:p.brand||"",tags:p.tags||"",
      seo_title:p.seo_title||"",seo_description:p.seo_description||"",
      features:productFeatures(p).length?productFeatures(p):[""],
      custom_fields:productCustomFields(p),
      variants:vars.length?vars:[blankVariant()],removed:[]};
  }
  tabProducts();
}
function variantRowHTML(v,i){
  const sizeOpts=SIZES.map(z=>`<option value="${z}" ${v.size===z?"selected":""}>${z}</option>`).join("")
    +`<option value="__custom" ${v.size==="__custom"?"selected":""}>مقاس آخر…</option>`;
  return `<div class="variantRow" data-vrow="${i}">
    <div class="vImgBox">
      ${v.image_url?`<img class="vThumb" src="${esc(v.image_url)}" alt="">`:`<div class="vThumb vThumbEmpty">بلا صورة</div>`}
      <label class="uploadBtn small">⬆ رفع صورة<input type="file" accept="image/*" data-vfile="${i}" hidden></label>
      ${v.image_url?`<button type="button" class="btn small danger" data-vimgdel="${i}">نحّي الصورة</button>`:""}
    </div>
    <div class="vFields">
      <div class="row"><label>اللون</label><input data-vcolor="${i}" value="${esc(v.color)}" placeholder="مثال: أحمر / بيج / أسود"></div>
      <div class="row"><label>المقاس</label><select data-vsize="${i}">${sizeOpts}</select>
        <input data-vcustom="${i}" value="${esc(v.customSize||"")}" placeholder="اكتب المقاس (مثال: 40 ولا 3XL)"
          style="margin-top:6px;${v.size==="__custom"?"":"display:none"}"></div>
      <div class="row"><label>الكمية (كم من قطعة)</label>
        <input data-vstock="${i}" type="number" min="0" value="${v.stock}"></div>
      <div class="row"><label>سعر هذه القطعة (اختياري)</label>
        <input data-vprice="${i}" type="number" min="0" value="${v.price}" placeholder="خليه فارغ = سعر المنتج"></div>
    </div>
    <button type="button" class="btn small danger" data-vdel="${i}">حذف القطعة</button>
  </div>`;
}
function collectProductEditor(){
  const e=productEdit; if(!e) return;
  const g=id=>document.getElementById(id);
  if(g("peName")){
    e.name=g("peName").value; e.price=g("pePrice").value;
    e.old_price=g("peOldPrice").value; e.category=g("peCat").value;
    e.description=g("peDesc").value; e.cost=g("peCost").value;
    e.status=g("peStatus").value; e.active=e.status==="active";
    e.video_url=g("peVideoUrl").value.trim();
    e.sku=g("peSku").value; e.weight=g("peWeight").value;
    e.dimL=g("peDimL").value; e.dimW=g("peDimW").value; e.dimH=g("peDimH").value;
    e.brand=g("peBrand").value; e.tags=g("peTags").value;
    e.seo_title=g("peSeoTitle").value; e.seo_description=g("peSeoDesc").value;
    e.features=[...app.querySelectorAll("[data-feature]")].map(x=>x.value);
    e.custom_fields=[...app.querySelectorAll("[data-cfrow]")].map(r=>({
      label:r.querySelector("[data-cflabel]").value,
      value:r.querySelector("[data-cfvalue]").value}));
  }
  e.variants=e.variants.map((v,i)=>{
    const q=sel=>app.querySelector(`[data-${sel}="${i}"]`);
    return {...v,
      color:q("vcolor")?q("vcolor").value:v.color,
      size:q("vsize")?q("vsize").value:v.size,
      customSize:q("vcustom")?q("vcustom").value:v.customSize,
      stock:q("vstock")?q("vstock").value:v.stock,
      price:q("vprice")?q("vprice").value:v.price}; });
}
function peSection(title, body){
  return `<section class="peSection"><h2>${title}</h2>${body}</section>`;
}
function productEditorHTML(){
  const e=productEdit, isNew=!e.id;
  const seoTitle=(e.seo_title||e.name||"عنوان المنتج").trim()||"عنوان المنتج";
  const seoDesc=(e.seo_description||e.description||"وصف المنتج يظهر هنا في نتائج البحث…")
    .replace(/[*#]/g,"").trim().slice(0,160);
  const offer=(Number(e.old_price)>Number(e.price)&&Number(e.price)>0)
    ? `<p class="ok">عرض حالي: ${fmt(e.price)} بدل ${fmt(e.old_price)}
       — الزبونة توفّر ${fmt(e.old_price-e.price)}</p>`
    : `<p>لا يوجد عرض على هذا المنتج. إذا كان عندو سعر قديم حقيقي، حطو في
       «التسعير» ويبان للزبونة بلا تخفيض وهمي. أكواد الخصم تلقاها في
       قسم «التخفيضات»، وصفحات الهبوط في قسمها.</p>`;
  return `<div class="peHead"><h1 class="adminH">${isNew?"إضافة منتج":"تعديل المنتج"}</h1>
    <div class="toolbar">
      <button class="btn ghost" id="peCancel">إلغاء</button>
      <button class="btn" id="peSave">${isNew?"إنشاء منتج":"حفظ التعديلات"}</button>
    </div></div>
  ${peSection("الحالة", `
    <div class="row"><label>حالة المنتج</label>
      <select id="peStatus">
        <option value="active" ${e.status!=="draft"?"selected":""}>نشط — يظهر في المتجر</option>
        <option value="draft" ${e.status==="draft"?"selected":""}>مسودة — مخفي على الزبونات</option>
      </select></div>`)}
  ${peSection("معلومات المنتج", `
    <div class="row"><label>العنوان *</label>
      <input id="peName" value="${esc(e.name)}" placeholder="مثال: قميص بأكمام قصيرة"></div>
    <div class="row"><label>الوصف</label>
      <div class="richBar">
        <button type="button" class="btn small ghost" data-rich="bold" title="عريض"><b>B</b></button>
        <button type="button" class="btn small ghost" data-rich="italic" title="مائل"><i>I</i></button>
        <button type="button" class="btn small ghost" data-rich="heading" title="عنوان">عنوان</button>
        <button type="button" class="btn small ghost" data-rich="list" title="قائمة">• قائمة</button>
      </div>
      <textarea id="peDesc" rows="5" placeholder="أدخل وصف المنتج…">${esc(e.description)}</textarea>
      <small>علّم على نص واضغط عريض/مائل، ولا أضف سطر يبدا بـ«- » للقائمة.</small></div>`)}
  ${peSection("الوسائط", `
    <label>صورة المنتج الرئيسية</label>
    <div class="mediaRow"><div class="vImgBox">
      ${e.mainImage?`<img class="vThumb big" src="${esc(e.mainImage)}" alt="">`
        :`<div class="vThumb big vThumbEmpty">+</div>`}
      <label class="uploadBtn">⬆ رفع صورة<input type="file" id="peMainFile" accept="image/*" hidden></label>
      ${e.mainImage?`<button type="button" class="btn small danger" id="peMainDel">نحّي الصورة</button>`:""}
      <small>تتطبق على القطع بلا صورة</small>
    </div>
    <div class="vImgBox">
      ${e.video_url?videoEmbed(e.video_url)||`<p class="ok">فيديو محفوظ ✓</p>`
        :`<div class="vThumb big vThumbEmpty">فيديو</div>`}
      <label class="uploadBtn">⬆ رفع فيديو<input type="file" id="peVideoFile" accept="video/*" hidden></label>
      ${e.video_url?`<button type="button" class="btn small danger" id="peVideoDel">نحّي الفيديو</button>`:""}
      <input id="peVideoUrl" value="${esc(e.video_url)}" placeholder="ولا رابط فيديو MP4 / YouTube">
    </div></div>
    <label>صور إضافية (معرض المنتج)</label>
    <div class="galleryEdit">
      ${e.gallery.map((u,i)=>`<span class="galThumb"><img src="${esc(u)}" alt="">
        <button type="button" class="btn small danger" data-galdel="${i}">حذف</button></span>`).join("")}
      <label class="uploadBtn small">+ أضف صور<input type="file" id="peGalleryFiles" accept="image/*" multiple hidden></label>
    </div>`)}
  ${peSection("التسعير", `
    <div class="toolbar">
      <span style="flex:1;min-width:150px"><label>السعر الحالي (دج) *</label>
        <input id="pePrice" type="number" min="0" value="${e.price}" placeholder="2800"></span>
      <span style="flex:1;min-width:150px"><label>السعر القديم (دج) — اختياري</label>
        <input id="peOldPrice" type="number" min="0" value="${e.old_price}" placeholder="غير إذا كان حقيقي"></span>
      <span style="flex:1;min-width:150px"><label>التكلفة (خاصة، ما تبانش)</label>
        <input id="peCost" type="number" min="0" value="${e.cost}" placeholder="اختياري"></span>
    </div>
    <small>السعر القديم يظهر مشطّب غير إذا كان أكبر من الحالي وكان سعر بيع حقيقي قبل — بلا تخفيضات وهمية.</small>`)}
  ${peSection("المخزون", `
    <div class="toolbar">
      <span style="flex:1;min-width:150px"><label>SKU — رمز المنتج</label>
        <input id="peSku" value="${esc(e.sku)}" placeholder="أدخل رمز المنتج (SKU)"></span>
      <span style="flex:1;min-width:120px"><label>الوزن (كغ)</label>
        <input id="peWeight" type="number" min="0" step="0.01" value="${e.weight}" placeholder="0.5"></span>
    </div>
    <label>أبعاد الطرد (سم)</label>
    <div class="toolbar">
      <span style="flex:1;min-width:100px"><label>الطول</label>
        <input id="peDimL" type="number" min="0" value="${e.dimL}"></span>
      <span style="flex:1;min-width:100px"><label>العرض</label>
        <input id="peDimW" type="number" min="0" value="${e.dimW}"></span>
      <span style="flex:1;min-width:100px"><label>الارتفاع</label>
        <input id="peDimH" type="number" min="0" value="${e.dimH}"></span>
    </div>`)}
  ${peSection("متغيرات", `
    <p>كل خيار بصورتو ولونو ومقاسو وكميتو: أضف خيار لكل لون/مقاس.</p>
    <div id="variantRows">${e.variants.map(variantRowHTML).join("")}</div>
    <button type="button" class="btn ghost" id="peAddVariant">+ إضافة خيار</button>`)}
  ${peSection("العروض", offer)}
  ${peSection("تنظيم المنتج", `
    <div class="row"><label>الماركة</label>
      <input id="peBrand" value="${esc(e.brand)}" placeholder="اختر ماركة أو أنشئ واحدة"></div>
    <div class="row"><label>التصنيفات</label>
      <input id="peCat" value="${esc(e.category)}" placeholder="ملابس / باكات…"></div>
    <div class="row"><label>الوسوم</label>
      <input id="peTags" value="${esc(e.tags)}" placeholder="أضف وسوماً مفصولة بفاصلة"></div>`)}
  ${peSection("إعدادات المنتج", `
    <p>يتبع إعدادات متجرك في التوصيل والمخزون والكمية: الدفع عند الاستلام،
    التأكيد بالهاتف قبل الإرسال، والتوصيل DHD للمكتب أو للدار حسب اختيار الزبونة.
    الظهور في المتجر يتحكم فيه قسم «الحالة» (نشط/مسودة).</p>`)}
  ${peSection("حقول مخصصة", `
    <div id="cfRows">${e.custom_fields.map((f,i)=>`
      <div class="toolbar" data-cfrow="${i}">
        <span style="flex:1;min-width:130px"><label>اسم الحقل</label>
          <input data-cflabel value="${esc(f.label)}" placeholder="مثال: القماش"></span>
        <span style="flex:1;min-width:130px"><label>القيمة</label>
          <input data-cfvalue value="${esc(f.value)}" placeholder="مثال: قطيفة"></span>
        <button type="button" class="btn small danger" data-cfdel="${i}">حذف</button>
      </div>`).join("")}</div>
    <button type="button" class="btn ghost" id="peAddCustom">+ إضافة حقل</button>
    <small>تظهر للزبونة في صفحة المنتج كجدول معلومات.</small>`)}
  ${peSection("مميزات المنتج", `
    <div id="featureRows">${e.features.map((f,i)=>`
      <div class="toolbar">
        <span style="flex:1"><input data-feature="${i}" value="${esc(f)}"
          placeholder="مثال: قماش دافئ ومريح"></span>
        <button type="button" class="btn small danger" data-featuredel="${i}">حذف</button>
      </div>`).join("")}</div>
    <button type="button" class="btn ghost" id="peAddFeature">+ إضافة ميزة</button>`)}
  ${peSection("الظهور في نتائج البحث", `
    <div class="row"><label>عنوان البحث (SEO)</label>
      <input id="peSeoTitle" value="${esc(e.seo_title)}" placeholder="خليه فارغ = عنوان المنتج"></div>
    <div class="row"><label>وصف البحث (SEO)</label>
      <textarea id="peSeoDesc" rows="2" placeholder="خليه فارغ = وصف المنتج">${esc(e.seo_description)}</textarea></div>
    <div class="seoPreview">
      <small>lil-shopping-two.vercel.app › product</small>
      <div class="seoTitle" id="seoTitlePrev">${esc(seoTitle)} — Lil Shopping</div>
      <p id="seoDescPrev">${esc(seoDesc)}</p>
      <small>قد تعرض محركات البحث نصاً مختلفاً.</small>
    </div>`)}
  <p class="err" id="peMsg"></p>
  <div class="toolbar">
    <button class="btn" id="peSave2">${isNew?"إنشاء منتج":"حفظ التعديلات"}</button>
    <button class="btn ghost" id="peCancel2">إلغاء</button>
  </div>`;
}

function bindProductEditor(){
  const e=productEdit, msg=document.getElementById("peMsg");
  const rerender=()=>{ collectProductEditor(); tabProducts(); };
  const onFile=async(file,kind,apply)=>{
    if(!file) return;
    msg.textContent="يترفع… استنى شوية"; msg.className="";
    try{ const url=await uploadMedia(file,kind); collectProductEditor(); apply(url); tabProducts(); }
    catch(err){ msg.textContent=err.message||"ما ترفعش الملف"; msg.className="err"; } };
  const main=document.getElementById("peMainFile");
  if(main) main.onchange=()=>onFile(main.files[0],"image",url=>{e.mainImage=url;});
  const vid=document.getElementById("peVideoFile");
  if(vid) vid.onchange=()=>onFile(vid.files[0],"video",url=>{e.video_url=url;});
  const md=document.getElementById("peMainDel");
  if(md) md.onclick=()=>{collectProductEditor();e.mainImage="";tabProducts();};
  const vd=document.getElementById("peVideoDel");
  if(vd) vd.onclick=()=>{collectProductEditor();e.video_url="";tabProducts();};
  app.querySelectorAll("[data-vfile]").forEach(inp=>inp.onchange=()=>
    onFile(inp.files[0],"image",url=>{e.variants[Number(inp.dataset.vfile)].image_url=url;}));
  app.querySelectorAll("[data-vimgdel]").forEach(b=>b.onclick=()=>{
    collectProductEditor(); e.variants[Number(b.dataset.vimgdel)].image_url=""; tabProducts(); });
  app.querySelectorAll("[data-vsize]").forEach(sel=>sel.onchange=()=>{
    const c=app.querySelector(`[data-vcustom="${sel.dataset.vsize}"]`);
    if(c) c.style.display=sel.value==="__custom"?"":"none"; });
  app.querySelectorAll("[data-vdel]").forEach(b=>b.onclick=()=>{
    collectProductEditor();
    const [gone]=e.variants.splice(Number(b.dataset.vdel),1);
    if(gone&&gone.id) e.removed.push(gone.id);
    if(!e.variants.length) e.variants=[blankVariant()];
    tabProducts(); });
  document.getElementById("peAddVariant").onclick=()=>{
    collectProductEditor(); e.variants.push(blankVariant()); tabProducts(); };
  /* v11: وصف غني + معرض + مميزات + حقول مخصصة + معاينة SEO */
  app.querySelectorAll("[data-rich]").forEach(b=>b.onclick=()=>{
    const ta=document.getElementById("peDesc"); if(!ta) return;
    const a=ta.selectionStart||0, z=ta.selectionEnd||0;
    const sel=ta.value.slice(a,z)||"نص";
    const wrap={bold:"**"+sel+"**", italic:"*"+sel+"*",
      heading:"\n## "+sel+"\n", list:"\n- "+sel+"\n"}[b.dataset.rich];
    ta.value=ta.value.slice(0,a)+wrap+ta.value.slice(z); ta.focus(); });
  const gal=document.getElementById("peGalleryFiles");
  if(gal) gal.onchange=async()=>{
    for(const f of [...gal.files]){
      try{ const url=await uploadMedia(f,"image");
        collectProductEditor(); e.gallery.push(url); }
      catch(err){ msg.textContent=err.message||"ما ترفعتش صورة"; msg.className="err"; } }
    tabProducts(); };
  app.querySelectorAll("[data-galdel]").forEach(b=>b.onclick=()=>{
    collectProductEditor(); e.gallery.splice(Number(b.dataset.galdel),1); tabProducts(); });
  document.getElementById("peAddFeature").onclick=()=>{
    collectProductEditor(); e.features.push(""); tabProducts(); };
  app.querySelectorAll("[data-featuredel]").forEach(b=>b.onclick=()=>{
    collectProductEditor(); e.features.splice(Number(b.dataset.featuredel),1);
    if(!e.features.length) e.features=[""]; tabProducts(); });
  document.getElementById("peAddCustom").onclick=()=>{
    collectProductEditor(); e.custom_fields.push({label:"",value:""}); tabProducts(); };
  app.querySelectorAll("[data-cfdel]").forEach(b=>b.onclick=()=>{
    collectProductEditor(); e.custom_fields.splice(Number(b.dataset.cfdel),1); tabProducts(); });
  const seoSync=()=>{
    const t=document.getElementById("peSeoTitle"), d=document.getElementById("peSeoDesc");
    const tp=document.getElementById("seoTitlePrev"), dp=document.getElementById("seoDescPrev");
    const name=document.getElementById("peName"), desc=document.getElementById("peDesc");
    if(tp) tp.textContent=((t&&t.value.trim())||(name&&name.value.trim())||"عنوان المنتج")+" — Lil Shopping";
    if(dp) dp.textContent=((d&&d.value.trim())||(desc&&desc.value.replace(/[*#]/g,"").trim())
      ||"وصف المنتج يظهر هنا في نتائج البحث…").slice(0,160); };
  ["peSeoTitle","peSeoDesc","peName","peDesc"].forEach(id=>{
    const el=document.getElementById(id); if(el) el.oninput=seoSync; });

  const cancel=()=>{ productEdit=null; tabProducts(); };
  document.getElementById("peCancel").onclick=cancel;
  document.getElementById("peCancel2").onclick=cancel;
  const saveProduct=async()=>{
    collectProductEditor();
    const name=e.name.trim(), price=Number(e.price)||0;
    if(!name||!price){ msg.textContent="العنوان والسعر الحالي لازمين"; return; }
    if(Number(e.old_price)>0 && Number(e.old_price)<=price){
      msg.textContent="السعر القديم لازم يكون أكبر من الحالي (ولا خليه فارغ) — بلا تخفيض وهمي"; return; }
    const vars=e.variants.map(v=>{
      const size=v.size==="__custom"?(v.customSize||"").trim():v.size;
      return {id:v.id,color:(v.color||"").trim(),size:size||"قياس موحد",
        stock:Math.max(0,Number(v.stock)||0),
        price:Number(v.price)>0?Number(v.price):null,
        image_url:v.image_url||e.mainImage||"assets/logo.png"}; })
      .filter(v=>v.color||v.size!=="قياس موحد"||v.stock>0||v.image_url!=="assets/logo.png");
    if(!vars.length) vars.push({id:"",color:"",size:"قياس موحد",stock:0,price:null,
      image_url:e.mainImage||"assets/logo.png"});
    const btn=document.getElementById("peSave"); btn.disabled=true; btn.textContent="يتحفظ…";
    const id=e.id||("p-"+Date.now().toString(36));
    const row={id,name,price,active:e.status==="active",description:e.description||""};
    const full={...row,category:e.category.trim()||null,video_url:e.video_url||null};
    const dims={l:Number(e.dimL)||null,w:Number(e.dimW)||null,h:Number(e.dimH)||null};
    const full11={...full,
      old_price:Number(e.old_price)>price?Number(e.old_price):null,
      sku:e.sku.trim()||null, weight:Number(e.weight)>0?Number(e.weight):null,
      dimensions:(dims.l||dims.w||dims.h)?dims:null,
      brand:e.brand.trim()||null, tags:e.tags.trim()||null,
      seo_title:e.seo_title.trim()||null, seo_description:e.seo_description.trim()||null,
      features:e.features.map(x=>x.trim()).filter(Boolean),
      custom_fields:e.custom_fields.filter(f=>f.label.trim()&&f.value.trim())
        .map(f=>({label:f.label.trim(),value:f.value.trim()})),
      gallery:e.gallery.filter(Boolean), status:e.status};
    let error;
    const attempt=async payload=> e.id
      ? (await sb.from("products").update(payload).eq("id",id)).error
      : (await sb.from("products").insert(payload)).error;
    error=await attempt(full11);          // schema v11
    if(error) error=await attempt(full);  // قبل v11
    if(error) error=await attempt(row);   // الأساسي فقط
    if(error){ msg.textContent="ما تحفظش المنتج: "+(error.message||""); btn.disabled=false; return; }
    if(e.cost!=="") await sb.from("product_costs").upsert({product_id:id,cost:Number(e.cost)||0});
    for(const rid of e.removed) await sb.from("variants").delete().eq("id",rid);
    for(const v of vars){
      const vrow={id:v.id||(id+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5)),
        product_id:id,name:variantName(v.color,v.size),stock:v.stock,image_url:v.image_url};
      const vfull={...vrow,color:v.color||null,size:v.size,price:v.price};
      let r=await sb.from("variants").upsert(vfull);
      if(r.error) r=await sb.from("variants").upsert(vrow); // قبل schema v10
      if(r.error){ msg.textContent="المنتج تحفظ بصح قطعة ما تحفظتش: "+(r.error.message||"");
        btn.disabled=false; return; }
    }
    productEdit=null; await loadAdmin(); await loadData(); tabProducts();
    alert("تحفظ المنتج ✓"); };
  document.getElementById("peSave").onclick=saveProduct;
  document.getElementById("peSave2").onclick=saveProduct;
}
function tabProducts(){
  if(productEdit){ adminShell("products", productEditorHTML()); bindProductEditor(); return; }
  adminShell("products", `<h1 class="adminH">المنتجات</h1>
    <button class="btn" id="newProductBtn">+ إضافة منتج جديد</button>
    ${A.prods.map(p=>{ const vs=A.vars.filter(v=>v.product_id===p.id);
      const totalStock=vs.reduce((a,v)=>a+(v.stock||0),0);
      return `<div class="summary"><div>
        <span><img class="vThumb" style="width:56px;height:56px;display:inline-block;vertical-align:middle"
          src="${esc((vs[0]||{}).image_url||"assets/logo.png")}" alt="">
          <b>${esc(p.name)}</b> — ${fmt(p.price)}
          <span class="badge">${esc(p.category||"أخرى")}</span>
          ${p.active?"":'<span class="badge riskMed">مسودة/مخفي</span>'}
          ${Number(p.old_price)>p.price?`<span class="badge riskLow">عرض: بدل ${fmt(p.old_price)}</span>`:""}
          ${p.sku?`<span class="badge">SKU: ${esc(p.sku)}</span>`:""}
          <span class="badge">${vs.length} قطعة/لون — المخزون ${totalStock}</span></span>
        <span><button class="btn small" data-editp="${p.id}">تعديل (صورة/فيديو/ألوان/مقاسات)</button>
        <button class="btn small danger" data-delp="${p.id}">حذف</button></span></div>
        ${vs.map(v=>{const pv=parseVariant(v);return `<div>
          <span>${esc(pv.color)} — ${esc(pv.size)}${Number(v.price)>0?" — "+fmt(v.price):""}</span>
          <b>${v.stock} قطعة</b></div>`;}).join("")}
      </div>`; }).join("")||"<p>لا توجد منتجات بعد — أضف أول منتج.</p>"}`);
  document.getElementById("newProductBtn").onclick=()=>openProductEditor(null);
  app.querySelectorAll("[data-editp]").forEach(b=>b.onclick=()=>
    openProductEditor(A.prods.find(p=>p.id===b.dataset.editp)));
  app.querySelectorAll("[data-delp]").forEach(b=>b.onclick=async()=>{
    if(confirm("تحذف هذا المنتج وقطعه نهائياً؟")){
      await sb.from("products").delete().eq("id",b.dataset.delp);
      await loadAdmin(); await loadData(); tabProducts(); } });
}

/* آراء الزبائن: الموافقة بيد صاحب المتجر — غير الموافق عليها ما تبانش */
function tabReviews(){
  const pending=A.reviews.filter(r=>!r.approved);
  const approved=A.reviews.filter(r=>r.approved);
  const row=r=>{ const p=A.prods.find(x=>x.id===r.product_id);
    return `<div class="summary"><div><span><b>${esc(r.name)}</b>
      <span class="stars">${stars(r.rating)}</span> — ${esc(p?p.name:r.product_id)}
      <small>${new Date(r.created_at).toLocaleDateString("fr-DZ")}</small>
      ${r.approved?'<span class="badge riskLow">منشور ✓</span>':'<span class="badge riskMed">يستنى الموافقة</span>'}
      ${r.text?`<br>${esc(r.text)}`:""}</span>
      <span>${r.approved?"":`<button class="btn small" data-approvereview="${r.id}">وافق وانشر</button>`}
      <button class="btn small danger" data-delreview="${r.id}">حذف</button></span></div></div>`; };
  adminShell("reviews", `<h1 class="adminH">آراء الزبائن</h1>
    <p>الآراء حقيقية من الزبونات وما تظهر في المتجر حتى توافق عليها بنفسك — لا توجد آراء وهمية.</p>
    <h2>تستنى الموافقة (${pending.length})</h2>
    ${pending.map(row).join("")||"<p>لا توجد آراء تستنى</p>"}
    <h2>المنشورة (${approved.length})</h2>
    ${approved.map(row).join("")||"<p>لا توجد آراء منشورة بعد</p>"}`);
  app.querySelectorAll("[data-approvereview]").forEach(b=>b.onclick=async()=>{
    const {error}=await sb.from("reviews").update({approved:true}).eq("id",b.dataset.approvereview);
    if(error){alert("ما توافقش — شغّل supabase-schema-v8.sql أولاً");return;}
    await loadAdmin(); tabReviews(); });
  app.querySelectorAll("[data-delreview]").forEach(b=>b.onclick=async()=>{
    if(!confirm("تحذف هذا الرأي؟"))return;
    await sb.from("reviews").delete().eq("id",b.dataset.delreview);
    A.reviews=A.reviews.filter(r=>String(r.id)!==b.dataset.delreview); tabReviews(); });
}
/* تقرير الربح اليومي: مبيعات مسلّمة − توصيل − سلعة − إرجاع − مصاريف − إعلانات.
   الإعلانات مصاريف بتصنيف ads. الإرجاع يتحسب بيوم الطلبية (لا توجد تاريخ إرجاع). */
const isAdsExpense = x => ["ads","إعلانات","اعلانات","publicité","pub"]
  .includes(String(x.category||"").trim().toLowerCase());
function dailyProfitRows(days){
  const rows=[];
  for (let i=(days||14)-1;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const key=d.toDateString();
    const delivered=A.orders.filter(x=>x.status==="delivered" &&
      new Date(x.created_at).toDateString()===key);
    const revenue=delivered.reduce((a,x)=>a+(x.total||0),0);
    const delivery=delivered.reduce((a,x)=>a+(x.delivery_fee||0),0);
    let cogs=0; delivered.forEach(o=>(o.items||[]).forEach(it=>{
      const v=A.vars.find(y=>y.id===it.variant_id);
      const cost=v?A.costs[v.product_id]:undefined;
      if (cost!==undefined) cogs+=cost*(it.qty||1); }));
    const returns=A.orders.filter(x=>x.status==="returned" &&
      new Date(x.created_at).toDateString()===key).length*RETURN_FEE;
    const dayExp=A.expenses.filter(x=>new Date(x.spent_at).toDateString()===key);
    const ads=dayExp.filter(isAdsExpense).reduce((a,x)=>a+x.amount,0);
    const expenses=dayExp.filter(x=>!isAdsExpense(x)).reduce((a,x)=>a+x.amount,0);
    rows.push({label:d.toLocaleDateString("fr-DZ",{day:"2-digit",month:"2-digit"}),
      date:d.toISOString().slice(0,10), orders:delivered.length,
      revenue, delivery, cogs, returns, expenses, ads,
      net:revenue-delivery-cogs-returns-expenses-ads});
  }
  return rows;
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
  adminShell("finance", `<h1 class="adminH">المالية</h1>
    <div class="stats">
      <div class="stat"><b>${fmt(revenueGoods)}</b>مبيعات مسلّمة (بلا توصيل)</div>
      <div class="stat"><b>${fmt(deliveryCollected)}</b>توصيل محصّل (يروح لشركة التوصيل)</div>
      <div class="stat"><b>${fmt(cogs)}</b>تكلفة السلعة المسلّمة</div>
      <div class="stat"><b>${fmt(returnFees)}</b>رسوم إرجاع (${returned.length} × ${RETURN_FEE})</div>
      <div class="stat"><b>${fmt(expensesTotal)}</b>مصاريف</div>
      <div class="stat"><b>${fmt(profit)}</b>ربح تقديري</div></div>
    ${missingCost?`<p class="err">تنبيه: ${missingCost} صنف مسلّم بلا تكلفة مدخلة — الربح التقديري ناقص. دخّل التكاليف في «المنتجات والمخزون».</p>`:""}
    <p>الربح التقديري = المبيعات المسلّمة − تكلفة السلعة − رسوم الإرجاع − المصاريف. سعر التوصيل ما يدخلش لأنه يروح لشركة التوصيل.</p>
    <h2>الربح اليومي — آخر 14 يوم</h2>
    <div class="summary"><div class="toolbar">
      <span><b>مصروف إعلانات اليوم:</b></span>
      <input id="adsDate" type="date" style="max-width:170px">
      <input id="adsAmount" type="number" min="0" placeholder="كم صرفت في الإعلان؟" style="max-width:200px">
      <button class="btn small" id="addAds">+ سجّل إعلانات اليوم</button></div>
      <p><small>الصافي اليومي = مبيعات مسلّمة (بالتوصيل) − التوصيل − تكلفة السلعة
      − رسوم الإرجاع − المصاريف − الإعلانات. الإرجاع يتحسب بيوم الطلبية.</small></p></div>
    <div style="overflow-x:auto"><table>
      <tr><th>اليوم</th><th>مسلّمة</th><th>مبيعات</th><th>توصيل</th><th>سلعة</th>
      <th>إرجاع</th><th>مصاريف</th><th>إعلانات</th><th>الصافي</th><th></th></tr>
      ${dailyProfitRows(14).map(r=>`<tr><td>${r.label}</td><td>${r.orders}</td>
        <td>${fmt(r.revenue)}</td><td>${fmt(r.delivery)}</td><td>${fmt(r.cogs)}</td>
        <td>${fmt(r.returns)}</td><td>${fmt(r.expenses)}</td><td>${fmt(r.ads)}</td>
        <td><b class="${r.net>=0?"ok":"err"}">${fmt(r.net)}</b></td>
        <td><div class="bar dailyBar"><i style="width:${Math.min(100,Math.abs(r.net)/50)}%"
          class="${r.net>=0?"":"neg"}"></i></div></td></tr>`).join("")}
      </table></div>
    <h2>المصاريف</h2>
    <div class="summary"><div class="toolbar">
      <input id="expLabel" placeholder="وش صرفت؟ (إعلان، تغليف…)">
      <input id="expAmount" type="number" min="0" placeholder="المبلغ" style="max-width:140px">
      <input id="expCat" placeholder="التصنيف" style="max-width:150px">
      <input id="expDate" type="date" style="max-width:170px">
      <button class="btn small" id="addExp">+ أضف مصروف</button></div></div>
    ${A.expenses.map(x=>`<div class="summary"><div>
      <span>${esc(x.spent_at)} — ${esc(x.label)}${x.category?" ("+esc(x.category)+")":""}</span>
      <span><b>${fmt(x.amount)}</b>
      <button class="btn small danger" data-delexp="${x.id}">حذف</button></span></div></div>`).join("")
      ||"<p>لا توجد مصاريف مدخلة بعد</p>"}`);
  document.getElementById("adsDate").value=new Date().toISOString().slice(0,10);
  document.getElementById("addAds").onclick=async()=>{
    const amount=Number(document.getElementById("adsAmount").value)||0;
    if(!amount){alert("دخّل مبلغ الإعلانات");return;}
    const row={label:"إعلانات",amount,category:"ads"};
    const d=document.getElementById("adsDate").value; if(d) row.spent_at=d;
    const {error}=await sb.from("expenses").insert(row);
    if(error) alert("ما تسجلتش — شغّل schema v2 أولاً");
    else { await loadAdmin(); tabFinance(); } };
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
    A.expenses=A.expenses.filter(x=>String(x.id)!==b.dataset.delexp); tabFinance(); });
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
  adminShell("stats", `<h1 class="adminH">التحليلات</h1>
    <div class="stats">
      <div class="stat"><b>${A.orders.length}</b>مجموع الطلبيات</div>
      <div class="stat"><b>${decided?Math.round(delivered/decided*100):0}%</b>نسبة التوصيل الناجح</div>
      <div class="stat"><b>${fmt(A.orders.length?A.orders.reduce((a,x)=>a+x.total,0)/A.orders.length:0)}</b>متوسط قيمة الطلبية</div></div>
    <h3>الطلبيات حسب الحالة</h3>${barRows(byStatus)}
    <h3>آخر 14 يوم</h3>${barRows(days)}
    <h3>أكثر الولايات طلباً</h3>${topWil.length?barRows(topWil):"<p>لا توجد طلبيات بعد</p>"}
    <h3>قمع التحويل (من أحداث المتجر)</h3>
    ${A.events.length?barRows(funnel):"<p>لا توجد أحداث بعد — تبدا تتسجل بعد تشغيل schema v2 وزيارة الزبائن للمتجر.</p>"}`);
}

function dhdTokenCard(){
  return `<div class="summary"><h3>التوصيل DHD — الإرسال للموافقة</h3>
    <p>حط مفتاح DHD API تاعك هنا مرة وحدة، ومن بعد زر «إرسال لـDHD للموافقة» في الطلبات
    يخلق الطلبية في DHD ويرجع رقم التتبع للوحة. <b>الطلبية تتخلق في DHD بلا تأكيد،
    توافق عليها بنفسك في منصة DHD قبل الشحن</b> — ما تتشحنش وحدها.</p>
    <div class="row"><label><input type="checkbox" id="autoValidateDhd" ${A.autoValidateDhd?"checked":""}>
      تأكيد تلقائي عند DHD (auto_validate_dhd) — مطفي افتراضياً؛ فعّلو غير إذا حبيت
      الطلبية تتأكد وتتشحن وحدها بلا موافقتك في DHD</label></div>
    <div class="row"><label>مفتاح DHD API</label>
      <input id="setDhdToken" type="password" autocomplete="off"
        placeholder="${A.dhdTokenSaved?"•••••••• (محفوظ — اكتب مفتاح جديد للتبديل)":"الصق المفتاح هنا"}"></div>
    <p id="dhdTokenState" class="${A.dhdTokenSaved?"ok":"err"}">${A.dhdTokenSaved?"المفتاح محفوظ ✓":"المفتاح غير محفوظ بعد"}</p>
    <button class="btn" id="saveDhdToken">حفظ مفتاح DHD</button>
    ${A.dhdTokenSaved?`<button class="btn small danger" id="clearDhdToken">مسح المفتاح</button>`:""}
    <p>المفتاح يتحفظ في قاعدة بياناتك الخاصة (Supabase) وما يبانش للزبونات ولا في كود الموقع،
    والإرسال يديرو خادم Supabase (Edge Function) ليس المتصفح. ما تبعث المفتاح لحتى واحد في المحادثة.</p></div>`;
}
function bindDhdTokenForm(rerender){
  const toggle=document.getElementById("autoValidateDhd");
  if(toggle) toggle.onchange=async()=>{
    const value=toggle.checked?"true":"false";
    const {error}=await sb.from("settings").upsert({key:"auto_validate_dhd",value});
    if(error){ toggle.checked=!toggle.checked; alert("ما تحفظش الإعداد — شغّل schema v2 أولاً"); return; }
    A.autoValidateDhd=toggle.checked;
    alert(toggle.checked
      ? "تفعّل التأكيد التلقائي: الطلبية المبعوثة لـDHD تتأكد وتتشحن وحدها."
      : "تطفى التأكيد التلقائي: الطلبية تتخلق في DHD وتوافق عليها بنفسك قبل الشحن.");
    rerender(); };
  const save=document.getElementById("saveDhdToken"); if(!save) return;
  save.onclick=async()=>{
    const input=document.getElementById("setDhdToken");
    const value=input.value.trim();
    if(!value){ alert("الصق مفتاح DHD أولاً"); return; }
    save.disabled=true; save.textContent="جاري الحفظ…";
    const {error}=await sb.from("settings").upsert({key:"dhd_api_token",value});
    input.value="";
    if(error){ alert("ما تحفظش المفتاح — شغّل schema v2 أولاً"); save.disabled=false; save.textContent="حفظ مفتاح DHD"; return; }
    A.dhdTokenSaved=true; alert("تحفظ مفتاح DHD ✓"); rerender(); };
  const clear=document.getElementById("clearDhdToken");
  if(clear) clear.onclick=async()=>{
    if(!confirm("تمسح مفتاح DHD؟ الإرسال المباشر يوقف حتى تحط مفتاح جديد.")) return;
    const {error}=await sb.from("settings").delete().eq("key","dhd_api_token");
    if(error){ alert("ما تمسحش"); return; }
    A.dhdTokenSaved=false; alert("تمسح المفتاح"); rerender(); };
}

function whatsappCard(){
  const st=A.settings;
  return `<div class="summary"><h3>إشعار الوصول للزبونة بواتساب</h3>
    <p>كي توصل الطلبية لولاية الزبونة (إلى الولاية/قيد التحضير/التوصيلات الجارية)
    يظهر زر <b>«إرسال إشعار وصول (واتساب)»</b> في التتبع: يفتح واتساب برسالة عربية
    جاهزة لرقم الزبونة، وتبعثها بنفسك من رقم متجرك — <b>مجاني، وهذا هو الافتراضي</b>.</p>
    <p>الإرسال التلقائي اختياري عبر <b>WhatsApp Business API</b> (Meta): يحتاج
    token وphone_number_id وقالب رسالة <b>معتمد من Meta</b> (لازم خارج نافذة
    24 ساعة)، بمعاملات القالب: {{1}} الوجهة، {{2}} المجموع، {{3}} رقم التتبع،
    {{4}} رابط التتبع. بلا هذو، ما يتبعث والو وحدو واليدوي يعمل عادي.</p>
    <div class="row"><label>WhatsApp API Token (اختياري)</label>
      <input id="waApiToken" type="password" autocomplete="off"
        placeholder="${A.waApiTokenSaved?"•••••••• (محفوظ — اكتب جديد للتبديل)":"الصق التوكن هنا (اختياري)"}"></div>
    <div class="row"><label>Phone Number ID</label>
      <input id="waPhoneNumberId" value="${esc(st.wa_phone_number_id||"")}" autocomplete="off"></div>
    <div class="row"><label>اسم القالب المعتمد</label>
      <input id="waTemplateName" value="${esc(st.wa_template_name||"")}" placeholder="مثال: order_arrival"></div>
    <div class="row"><label>لغة القالب</label>
      <input id="waTemplateLang" value="${esc(st.wa_template_lang||"ar")}"></div>
    <div class="row"><label>رابط المتجر (لرابط التتبع في الميساج)</label>
      <input id="storeUrl" value="${esc(st.store_url||"")}" placeholder="https://lil-shopping-two.vercel.app"></div>
    <p class="${A.waApiTokenSaved?"ok":""}">${A.waApiTokenSaved?"واتساب التلقائي مهيأ ✓":"واتساب التلقائي غير مهيأ — الإشعار يدوي مجاني"}</p>
    <button class="btn" id="saveWhatsapp">حفظ إعدادات واتساب</button>
    <p>التوكن يتحفظ في قاعدة بياناتك وما يبانش للزبونات. ما تبعثوش في المحادثة.</p></div>`;
}
function bindWhatsappForm(rerender){
  const save=document.getElementById("saveWhatsapp"); if(!save) return;
  save.onclick=async()=>{
    const rows=[
      {key:"wa_phone_number_id",value:document.getElementById("waPhoneNumberId").value.trim()},
      {key:"wa_template_name",value:document.getElementById("waTemplateName").value.trim()},
      {key:"wa_template_lang",value:document.getElementById("waTemplateLang").value.trim()||"ar"},
      {key:"store_url",value:document.getElementById("storeUrl").value.trim()}];
    const tok=document.getElementById("waApiToken").value.trim();
    if(tok) rows.push({key:"wa_api_token",value:tok});
    const {error}=await sb.from("settings").upsert(rows);
    document.getElementById("waApiToken").value="";
    if(error){alert("ما تحفظتش — شغّل schema v6 أولاً");return;}
    rows.forEach(r=>{ if(r.key!=="wa_api_token") A.settings[r.key]=r.value; });
    if(tok) A.waApiTokenSaved=true;
    alert("تحفظت إعدادات واتساب ✓"); rerender(); };
}

/* ===== تتبع الطلبات: تبويبات + بحث + فلاتر كيما منصات التوصيل =====
   النشطة = بانتظار التأكيد + في الطريق، والكل = كل الطرود (بما فيها
   المسلّمة والمرجعة والملغية) + المؤكدة اللي تستنى الإرسال لـDHD. */
let trackFilter = {tab:"active", q:"", stage:"", company:"", payment:"", wilaya:"", shipDate:""};
const TRACK_TABS = [["active","النشطة"],["awaiting","بانتظار التأكيد"],
  ["onway","في الطريق"],["delivered","تم التسليم"],["all","الكل"]];
const ONWAY_STAGES = ["في انتظار الالتقاط","إلى المركز","في مركز الطرود",
  "إلى الولاية","قيد التحضير","التوصيلات الجارية","المعلقة"];
const trackDelivered = x => stageOf(x)==="التوصيلات التامة" || x.status==="delivered";
const trackAwaiting = x => stageOf(x)==="جاهزة للإرسال" ||
  (x.status==="confirmed" && !x.tracking);
const trackOnway = x => !!x.tracking && ONWAY_STAGES.includes(stageOf(x));
const trackInBase = x => !!x.tracking || x.status==="confirmed";
const trackTabMatch = (tab,x) => tab==="active" ? (trackAwaiting(x)||trackOnway(x))
  : tab==="awaiting" ? trackAwaiting(x)
  : tab==="onway" ? trackOnway(x)
  : tab==="delivered" ? trackDelivered(x)
  : trackInBase(x);
/* لا توجد عمود shipped_at: تاريخ الشحن = آخر تحديث مرحلة، ولا تاريخ الطلبية */
const shipDateOf = x => String(x.dhd_stage_at || x.created_at || "").slice(0,10);
function trackingCsv(list){
  const head=["id","customer_name","phone","tracking","stage","status","wilaya_id",
    "wilaya_name","commune","delivery_type","total","ship_date"];
  const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  const rows=list.map(x=>head.map(k=>q(k==="stage" ? (stageOf(x)||"مؤكدة تستنى الإرسال")
    : k==="ship_date" ? shipDateOf(x) : x[k])).join(","));
  return "\ufeff"+head.join(",")+"\n"+rows.join("\n");
}

function tabTracking(){
  const base=A.orders.filter(trackInBase);
  const withTracking=A.orders.filter(x=>x.tracking);
  const stageCount=st=>withTracking.filter(x=>stageOf(x)===st).length;
  const awaitingApproval=withTracking.filter(x=>stageOf(x)==="جاهزة للإرسال");
  const cancelledDhd=withTracking.filter(x=>stageOf(x)==="ملغية من DHD");
  const pendingNotify=withTracking.filter(arrivalPending);
  const waiting=A.orders.filter(x=>x.status==="confirmed"&&!x.tracking);
  const inTransit=withTracking.filter(x=>!["جاهزة للإرسال","ملغية من DHD"].includes(stageOf(x)));
  const wilayas=[...new Set(base.map(x=>x.wilaya_id))].filter(Boolean).sort((a,b)=>a-b);
  const tabCount=tab=>base.filter(x=>trackTabMatch(tab,x)).length;
  const f=trackFilter;
  const list=base.filter(x=>trackTabMatch(f.tab,x) &&
    (!f.stage || (f.stage==="waiting" ? !x.tracking : stageOf(x)===f.stage)) &&
    (!f.company || (f.company==="dhd" ? !!x.tracking : !x.tracking)) &&
    (!f.payment || f.payment==="cod") &&
    (!f.wilaya || String(x.wilaya_id)===f.wilaya) &&
    (!f.shipDate || shipDateOf(x)===f.shipDate) &&
    (!f.q || [x.id,x.customer_name,x.phone,x.tracking,x.commune]
      .join(" ").toLowerCase().includes(f.q.toLowerCase())));
  const hasFilters = f.q||f.stage||f.company||f.payment||f.wilaya||f.shipDate;
  const orderCard=x=>`<div class="checkRow"><span><b>${esc(x.customer_name)}</b> — تتبع ${esc(x.tracking)}
      — ${x.wilaya_id} ${esc(x.wilaya_name||"")} ${esc(x.commune)} (${x.delivery_type==="desk"?"مكتب":"دار"})
      — ${fmt(x.total)}${x.dhd_stage_at?`<br><small>آخر تحديث مرحلة: ${new Date(x.dhd_stage_at).toLocaleString("fr-DZ")}</small>`:""}</span>
    ${dhdBadge(x)}${notifyBtns(x)}${labelBtn(x)}
    ${x.status!=="cancelled"?`<button class="btn small ghost" data-cancelorder="${x.id}">إلغاء الطلبية</button>`:""}
    <button class="btn small danger" data-delorder="${x.id}">حذف</button></div>
    ${stageProgress(stageOf(x))}`;
  const parcelCard=x=>`<article class="parcelCard">
    <div class="parcelHead"><div><b>${esc(x.customer_name)}</b>
      <span class="badge">طلبية #${esc(x.id)}</span> ${dhdBadge(x)}
      ${!x.tracking?`<span class="badge riskMed">مؤكدة — تستنى الإرسال لـDHD</span>`:""}</div>
      <b class="parcelTotal">${fmt(x.total)}</b></div>
    <div class="parcelMeta">
      ${x.tracking?`رقم التتبع: <b dir="ltr">${esc(x.tracking)}</b> · شركة التوصيل: DHD`
        :`شركة التوصيل: ما يزال ما تبعثتش`} ·
      الهاتف: <b dir="ltr">${esc(x.phone)}</b> ·
      ${x.wilaya_id} ${esc(x.wilaya_name||WILAYAS[x.wilaya_id-1]||"")} — ${esc(x.commune)}
      (${x.delivery_type==="desk"?"الاستلام من المكتب":"التوصيل للدار"}) ·
      الدفع عند الاستلام (COD) ·
      تاريخ الشحن: ${esc(shipDateOf(x)||"—")}
      ${x.dhd_stage_at?`<br><small>آخر تحديث مرحلة: ${new Date(x.dhd_stage_at).toLocaleString("fr-DZ")}</small>`:""}</div>
    ${x.tracking?stageProgress(stageOf(x))
      :`<p class="emptyState">ابعثها لـDHD للموافقة باش تبدا مراحل التتبع.</p>`}
    <div class="parcelActions">
      ${!x.tracking?`<button class="btn small" data-shipdhd="${x.id}">إرسال لـDHD للموافقة</button>`:""}
      ${notifyBtns(x)}${labelBtn(x)}
      ${x.status!=="cancelled"?`<button class="btn small ghost" data-cancelorder="${x.id}">إلغاء الطلبية</button>`:""}
      <button class="btn small danger" data-delorder="${x.id}">حذف</button></div>
  </article>`;
  const tabLabel=(TRACK_TABS.find(([k])=>k===f.tab)||[])[1]||"الكل";
  adminShell("tracking", `<h1 class="adminH">تتبع الطلبات</h1>
    <div class="trackTabs" role="tablist" aria-label="حالة الطرود">
      ${TRACK_TABS.map(([k,label])=>`<button class="trackTab ${f.tab===k?"on":""}"
        data-tracktab="${k}" role="tab" aria-selected="${f.tab===k}">${label}
        <span class="trackCount">${tabCount(k)}</span></button>`).join("")}</div>
    <div class="trackSearch">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/>
        <path d="M20 20l-3.5-3.5"/></svg>
      <input id="tq" type="search" value="${esc(f.q)}"
        placeholder="ابحث برقم الطلب أو الهاتف أو الاسم أو رقم التتبع"></div>
    <div class="filterChips">
      <label class="filterChip">الحالة +
        <select id="tstage" aria-label="فلتر الحالة"><option value="">الكل</option>
          <option value="waiting" ${f.stage==="waiting"?"selected":""}>مؤكدة تستنى الإرسال</option>
          ${DHD_STAGES.map(st=>`<option value="${esc(st)}" ${f.stage===st?"selected":""}>${esc(st)}</option>`).join("")}
        </select></label>
      <label class="filterChip">الشركة +
        <select id="tcompany" aria-label="فلتر شركة التوصيل"><option value="">الكل</option>
          <option value="dhd" ${f.company==="dhd"?"selected":""}>DHD</option>
          <option value="none" ${f.company==="none"?"selected":""}>ما يزال ما تبعثتش</option>
        </select></label>
      <label class="filterChip">الدفع +
        <select id="tpayment" aria-label="فلتر الدفع"><option value="">الكل</option>
          <option value="cod" ${f.payment==="cod"?"selected":""}>الدفع عند الاستلام (COD)</option>
        </select></label>
      <label class="filterChip">الولاية +
        <select id="twilaya" aria-label="فلتر الولاية"><option value="">الكل</option>
          ${wilayas.map(w=>`<option value="${w}" ${f.wilaya===String(w)?"selected":""}>${w} ${WILAYAS[w-1]||""}</option>`).join("")}
        </select></label>
      <label class="filterChip">تاريخ الشحن +
        <input id="tshipdate" type="date" value="${esc(f.shipDate)}" aria-label="فلتر تاريخ الشحن"></label>
      <button class="btn small ghost" data-dhdsync>حدّث الآن</button>
      <button class="btn small ghost" id="trackExport">تصدير CSV</button>
      ${hasFilters?`<button class="btn small ghost" id="trackClear">مسح الفلاتر</button>`:""}
    </div>
    <p>«حدّث الآن» يزامن مرحلة كل طرد من DHD بنفس خطوات منصتهم، بلا ما تدخل ليها كل مرة.
      المزامنة تعمل وحدها مرة عند دخول اللوحة.</p>
    <div class="opCard"><h2>${tabLabel} (${list.length})</h2>
    ${list.length?list.map(parcelCard).join("")
      :`<div class="trackEmpty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="5" r="2.4"/>
          <path d="M7.4 19H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h1.6" stroke-dasharray="3 3"/></svg>
        <b>لا توجد طرود قيد التوصيل</b>
        <span>${hasFilters?"لا توجد طرد يطابق البحث/الفلاتر — جرّب تمسح الفلاتر."
          :"كي تبعث طلبية لـDHD وتوافق عليها، تظهر هنا بمراحلها."}</span></div>`}
    <p>الزبونة تقدر تتبع طلبيتها بنفسها من <b>#/track</b> برقم هاتفها ورقم التتبع.</p></div>
    <div class="stats">
      ${DHD_STAGES.map(st=>`<div class="stat"><b>${stageCount(st)}</b>${esc(st)}</div>`).join("")}
      <div class="stat"><b>${pendingNotify.length}</b>إشعار وصول يستنى</div>
      <div class="stat"><b>${waiting.length}</b>مؤكدة تستنى الإرسال</div></div>
    ${pendingNotify.length?`<div class="opCard"><h2>إشعار الوصول يستنى الإرسال</h2>
      <p>هذه الطرود وصلو لولاية الزبونة (إلى الولاية/قيد التحضير/التوصيلات الجارية).
      ابعث إشعار الوصول بواتساب مجاناً من رقم متجرك، ولا تلقائياً إذا هيأت WhatsApp Business API في التوصيل والشحن.</p>
      ${pendingNotify.map(orderCard).join("")}</div>`:""}
    ${awaitingApproval.length?`<div class="opCard"><h2>جاهزة للإرسال — يستنى موافقتك</h2>
      <p>هذه تخلقو في DHD بلا تأكيد. وافق عليهم بنفسك في DHD، ومن بعد زامن
      ويتحركو في المراحل هنا. إذا لغيتهم في DHD يوليو «ملغية من DHD» والمخزون يرجع.</p>
      ${awaitingApproval.map(orderCard).join("")}</div>`:""}
    ${cancelledDhd.length?`<div class="opCard"><h2>ملغية من DHD</h2>
      <p>تلغاو/تحذفو في DHD والمخزون رجع. السجل بقى — احذفو بنفسك كي تكمل.</p>
      ${cancelledDhd.map(orderCard).join("")}</div>`:""}
    ${waiting.length?`<div class="opCard"><h2>مؤكدة ما يزال ما تبعثتش لـDHD</h2>
      ${waiting.map(x=>`<div class="checkRow"><span>${esc(x.customer_name)} — ${x.wilaya_id} ${esc(x.wilaya_name||"")} ${esc(x.commune)}</span>
        <button class="btn small" data-shipdhd="${x.id}">إرسال لـDHD للموافقة</button></div>`).join("")}</div>`:""}
    <div class="opCard"><h2>الطرود في الطريق والمنتهية</h2>
    ${inTransit.length?inTransit.map(orderCard).join("")
      :`<p class="emptyState">لا توجد طرود تحركت بعد — الطلبية تبقى «جاهزة للإرسال» حتى توافق عليها في DHD وتتزامن.</p>`}
    <p>الزبونة تقدر تتبع طلبيتها بنفسها من <b>#/track</b> برقم هاتفها ورقم التتبع.</p></div>`);
  const rerender=()=>tabTracking();
  app.querySelectorAll("[data-tracktab]").forEach(b=>b.onclick=()=>{
    trackFilter.tab=b.dataset.tracktab; rerender(); });
  document.getElementById("tq").oninput=e=>{trackFilter.q=e.target.value.trim();
    const pos=e.target.selectionStart; rerender();
    const q=document.getElementById("tq"); q.focus(); q.setSelectionRange(pos,pos);};
  document.getElementById("tstage").onchange=e=>{trackFilter.stage=e.target.value;rerender();};
  document.getElementById("tcompany").onchange=e=>{trackFilter.company=e.target.value;rerender();};
  document.getElementById("tpayment").onchange=e=>{trackFilter.payment=e.target.value;rerender();};
  document.getElementById("twilaya").onchange=e=>{trackFilter.wilaya=e.target.value;rerender();};
  document.getElementById("tshipdate").onchange=e=>{trackFilter.shipDate=e.target.value;rerender();};
  document.getElementById("trackExport").onclick=()=>
    downloadFile("lil-shopping-tracking.csv", trackingCsv(list), "text/csv;charset=utf-8");
  const clear=document.getElementById("trackClear");
  if (clear) clear.onclick=()=>{
    trackFilter={tab:trackFilter.tab,q:"",stage:"",company:"",payment:"",wilaya:"",shipDate:""};
    rerender(); };
  app.querySelectorAll("[data-shipdhd]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.shipdhd);
    if(o && await shipOrderDhd(o,b)){ await loadAdmin(); await loadData(); }
    tabTracking(); });
  bindOrderDeleteCancel(tabTracking);
  bindPrintLabel();
  bindNotifyArrival(tabTracking);
  bindDhdSync(tabTracking);
}

function themePreviewHTML(t){
  const v=t.vars;
  const style=Object.entries(v).map(([k,val])=>`${k}:${val}`).join(";");
  return `<div class="themePreview" style="${style};background:var(--cream);color:var(--brown)">
    <div class="tpHero" style="background:var(--blush)">
      <b style="color:var(--pink-d)">Lil Shopping</b>
      <small>ملابس نسائية — الدفع عند الاستلام</small></div>
    <div class="tpCard" style="background:var(--surface);border-radius:var(--radius)">
      <span>باك الشتاء<br><span class="tpPrice" style="color:var(--pink-d)">3 000 دج</span></span>
      <button class="tpBtn" style="background:var(--pink);border-radius:var(--btn-radius)" tabindex="-1">اطلبي الآن</button>
    </div></div>`;
}
function tabAppearance(){
  const current = THEME_IDS.includes(A.settings.store_theme) ? A.settings.store_theme : STORE_THEME;
  const custom = {primary:A.settings.theme_primary||"", accent:A.settings.theme_accent||"",
                  bg:A.settings.theme_bg||""};
  const base = THEMES.find(t=>t.id===current) || THEMES[0];
  adminShell("appearance", `<h1 class="adminH">السمات والمظهر</h1>
    <div class="opCard"><h2>قوالب المتجر</h2>
      <p>اختار قالب لمتجرك — يتبدل الشكل في المتجر وصفحات الهبوط عند الزبونات
      (الألوان والخط والأزرار والبطاقات والواجهة). القالب الحالي:
      <b>${esc(base.name)}</b>${custom.primary?" + ألوان مخصصة":""}.</p>
      <div class="themeGrid">
      ${THEMES.map(t=>`<div class="themeCard ${t.id===current?"on":""}" data-theme-card="${t.id}">
        ${themePreviewHTML(t)}
        <div class="themeMeta"><h3>${esc(t.name)} ${t.id===current?'<span class="badge">الحالي ✓</span>':""}</h3>
          <p>${esc(t.desc)}</p>
          <div class="swatches">${["--pink","--gold","--cream","--brown"].map(k=>
            `<i style="background:${t.vars[k]}" title="${k}"></i>`).join("")}</div>
          <button class="btn small ${t.id===current?"ghost":""}" data-apply-theme="${t.id}"
            ${t.id===current?"disabled":""}>${t.id===current?"مطبّق":"تطبيق القالب"}</button>
        </div></div>`).join("")}
      </div></div>
    <div class="opCard"><h2>ألوان مخصصة</h2>
      <p>بدّل ألوان القالب الحالي بنفسك — تتحفظ وتتطبق في المتجر وصفحات الهبوط.</p>
      <div class="colorPickRow">
        <div class="row"><label>اللون الأساسي (الأزرار والأسعار)</label>
          <input type="color" id="themePrimary" value="${hexOk(custom.primary)?custom.primary:base.vars["--pink"]}"></div>
        <div class="row"><label>اللون المميز (الحدود والشارات)</label>
          <input type="color" id="themeAccent" value="${hexOk(custom.accent)?custom.accent:base.vars["--gold"]}"></div>
        <div class="row"><label>لون الخلفية</label>
          <input type="color" id="themeBg" value="${hexOk(custom.bg)?custom.bg:base.vars["--cream"]}"></div>
      </div>
      <button class="btn" id="saveCustomColors">حفظ وتطبيق الألوان</button>
      ${custom.primary?`<button class="btn ghost" id="resetCustomColors">رجوع لألوان القالب</button>`:""}
    </div>
    <div class="opCard"><h2>هوية المتجر</h2>
      <div class="row"><label>اسم المتجر (يظهر في الأعلى وفي عنوان الصفحة)</label>
        <input id="setStoreName" value="${esc(A.settings.store_name||"Lil Shopping")}"></div>
      <button class="btn" id="saveStoreName">حفظ الاسم</button>
      <p>تبديل الشعار يحتاج ملف صورة جديد في مجلد assets.</p></div>
    <div class="opCard"><h2>صورة الروب</h2>
      <p class="err">صورة الروب الحالية placeholder (صورة الباك). ابعث صورة الروب الحقيقية
      باش تتحط في assets وتتبدل في المنتج.</p>
      <p><a class="btn small" href="#/admin/products">روح للمنتجات ›</a></p></div>
    <div class="opCard"><h2>اختيار A/B</h2>
      <p>جرّب نسختين من صفحة هبوط وقارن شكون تجيب طلبيات أكثر.</p>
      <p><a class="btn small" href="#/admin/abtest">روح لاختيار A/B ›</a></p></div>`);
  app.querySelectorAll("[data-apply-theme]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.applyTheme;
    if(!THEME_IDS.includes(id)) return;
    b.disabled=true;
    const {error}=await sb.from("settings").upsert([
      {key:"store_theme",value:id},
      {key:"theme_primary",value:""},{key:"theme_accent",value:""},{key:"theme_bg",value:""}]);
    if(error){ b.disabled=false;
      alert("ما تحفظش القالب — شغّل schema v9 أولاً"); return; }
    A.settings.store_theme=id;
    A.settings.theme_primary=A.settings.theme_accent=A.settings.theme_bg="";
    applyTheme(id,{});
    alert("تطبّق قالب «"+(THEMES.find(t=>t.id===id)||{}).name+"» ✓ — الزبونات ياعرضواه في المتجر وصفحات الهبوط");
    tabAppearance(); });
  document.getElementById("saveCustomColors").onclick=async()=>{
    const rows=[
      {key:"theme_primary",value:document.getElementById("themePrimary").value},
      {key:"theme_accent",value:document.getElementById("themeAccent").value},
      {key:"theme_bg",value:document.getElementById("themeBg").value}];
    const {error}=await sb.from("settings").upsert(rows);
    if(error){alert("ما تحفظوش الألوان — شغّل schema v9 أولاً");return;}
    rows.forEach(r=>{ A.settings[r.key]=r.value; });
    applyTheme(current,{primary:rows[0].value,accent:rows[1].value,bg:rows[2].value});
    alert("تحفظو الألوان المخصصة ✓"); tabAppearance(); };
  const reset=document.getElementById("resetCustomColors");
  if(reset) reset.onclick=async()=>{
    const {error}=await sb.from("settings").upsert([
      {key:"theme_primary",value:""},{key:"theme_accent",value:""},{key:"theme_bg",value:""}]);
    if(error){alert("ما تحفظش — شغّل schema v9 أولاً");return;}
    A.settings.theme_primary=A.settings.theme_accent=A.settings.theme_bg="";
    applyTheme(current,{});
    alert("رجعنا لألوان القالب ✓"); tabAppearance(); };
  document.getElementById("saveStoreName").onclick=async()=>{
    const value=document.getElementById("setStoreName").value.trim();
    if(!value){alert("اكتب اسم المتجر");return;}
    const {error}=await sb.from("settings").upsert({key:"store_name",value});
    if(error){alert("ما تحفظش — شغّل schema v2 أولاً");return;}
    A.settings.store_name=value; alert("تحفظ اسم المتجر ✓"); tabAppearance(); };
}

function tabInventory(tab){
  adminShell(tab||"inventory", `<h1 class="adminH">المخزون</h1>
    <div class="opCard">
    ${A.vars.length?`<div style="overflow-x:auto"><table><tr><th>المنتج</th><th>اللون/القياس</th><th>المخزون</th><th>الحالة</th><th></th></tr>
      ${A.vars.map(v=>{const p=A.prods.find(x=>x.id===v.product_id);
        return `<tr><td>${esc(p?p.name:"")}</td><td>${esc(v.name)}</td>
        <td><input type="number" min="0" value="${v.stock}" data-invstock="${v.id}" style="width:90px"></td>
        <td>${v.stock<=0?'<span class="badge riskHigh">نفد</span>':v.stock<=1?'<span class="badge riskMed">قليل</span>':'<span class="badge riskLow">متوفر</span>'}</td>
        <td><button class="btn small" data-saveinv="${v.id}">حفظ</button></td></tr>`;}).join("")}</table></div>`
      :`<p class="emptyState">لا توجد ألوان/قياسات بعد — أضف منتج من قسم المنتجات.</p>`}
    <p>المخزون ينقص وحدو كي تأكد طلبية ولا تبعثها لـDHD، ويرجع كي تلغي ولا ترجع.</p></div>`);
  app.querySelectorAll("[data-saveinv]").forEach(b=>b.onclick=async()=>{
    const id=b.dataset.saveinv;
    const stock=Math.max(0,Number(app.querySelector(`[data-invstock="${id}"]`).value)||0);
    const {error}=await sb.from("variants").update({stock}).eq("id",id);
    if(error){alert("ما تحفظش المخزون");return;}
    const v=A.vars.find(x=>x.id===id); if(v)v.stock=stock;
    alert("تحفظ المخزون ✓"); tabInventory(tab); });
}

function tabTeam(){
  adminShell("team", `<h1 class="adminH">الفريق</h1>
    <div class="opCard"><h2>أعضاء الفريق</h2>
      <p class="emptyState">قريباً — غير مفعّل بعد. الآن الدخول للوحة بحسابك وحدك،
      وهذا يكفي حتى تكبر الطلبيات وتحتاج شكون يعاونك في التأكيد.</p></div>`);
}

function tabShipping(){
  const shipped=A.orders.filter(x=>x.tracking).length;
  adminShell("shipping", `<h1 class="adminH">التوصيل والشحن</h1>
    <div class="stats">
      <div class="stat"><b>${A.dhdTokenSaved?"مربوطة ✓":"غير مربوطة"}</b>شركة DHD</div>
      <div class="stat"><b>${shipped}</b>طرد تبعث بـDHD</div>
      <div class="stat"><b>55</b>ولاية بأسعار حية</div>
      <div class="stat"><b>${fmt(RETURN_FEE)}</b>رسم الإرجاع للطرد</div></div>
    ${dhdTokenCard()}
    ${whatsappCard()}
    <div class="summary"><h3>مفتاح الذكاء الاصطناعي (اختياري)</h3>
      <p>إذا حطيت مفتاح OpenAI، توليد صفحات الهبوط يكون بنموذج لغوي من صورة المنتج.
      بلا مفتاح، التوليد ذكي بقالب من بيانات المنتج — يعمل عادي وبلا تكلفة.</p>
      <div class="row"><label>مفتاح AI API</label>
        <input id="setAiKey" type="password" autocomplete="off"
          placeholder="${A.aiKeySaved?"•••••••• (محفوظ — اكتب مفتاح جديد للتبديل)":"الصق المفتاح هنا (اختياري)"}"></div>
      <p class="${A.aiKeySaved?"ok":""}">${A.aiKeySaved?"المفتاح محفوظ ✓":"لا يوجد مفتاح — التوليد بالقالب"}</p>
      <button class="btn" id="saveAiKey">حفظ مفتاح AI</button>
      ${A.aiKeySaved?`<button class="btn small danger" id="clearAiKey">مسح المفتاح</button>`:""}
      <p>المفتاح يتحفظ في قاعدة بياناتك وما يبانش للزبونات. ما تبعثوش في المحادثة.</p></div>
    <div class="opCard"><h2>كيف يعمل الإرسال</h2>
      <p>1) أكّد الطلبية مع الزبونة بالهاتف. 2) اضغط «إرسال لـDHD للموافقة» في الطلبات:
      الطلبية تتخلق في DHD بلا تأكيد ويرجع رقم التتبع، والحالة تبقى «مؤكد» والمخزون ينقص.
      3) ادخل لمنصة DHD ووافق عليها بنفسك قبل الشحن، ومن بعد بدّل حالتها لـ«تم الشحن» هنا.
      التأكيد التلقائي مطفي افتراضياً وما يعمل غير إذا فعّلتو بنفسك في الأعلى.
      الولايات 50/54/56 توصيلها يدوي، والمكتب غير متوفر في بني عباس والمغير.</p></div>`);
  bindDhdTokenForm(tabShipping);
  bindWhatsappForm(tabShipping);
}

function ordersCsv(){
  const head=["id","created_at","customer_name","phone","wilaya_id","wilaya_name","commune","delivery_type","address","items","subtotal","delivery_fee","total","status","tracking"];
  const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  const rows=A.orders.map(o=>head.map(k=>q(k==="items"
    ? (o.items||[]).map(i=>`${i.product} (${itemVariantText(i)}) x${i.qty}`).join(" + ") : o[k])).join(","));
  return "\ufeff"+head.join(",")+"\n"+rows.join("\n");
}
function tabApps(){
  const pixelOn=pixelsOnCount(A)>0;
  adminShell("apps", `<h1 class="adminH">التطبيقات</h1>
    <div class="opCard"><h2>الربط الحالي</h2>
      <div class="checkRow"><span class="checkMark">${A.dhdTokenSaved?"✓":"○"}</span>
        <span class="checkText"><b>شركة التوصيل DHD</b><small>${A.dhdTokenSaved?"مربوطة — الإرسال المباشر يعمل":"غير مربوطة بعد"}</small></span>
        <a class="btn small ghost" href="#/admin/shipping">التوصيل والشحن</a></div>
      <div class="checkRow"><span class="checkMark">${pixelOn?"✓":"○"}</span>
        <span class="checkText"><b>بكسلات التتبع</b><small>${pixelOn?pixelsOnCount(A)+" من 4 محطوطة (فيسبوك/تيك توك/قوقل/سناب)":"حتى وحدة محطوطة — الإعلانات ما تقيسش التحويل"}</small></span>
        <a class="btn small ghost" href="#/admin/pixels">البكسلات والتتبع</a></div>
      <div class="checkRow"><span class="checkMark">✓</span>
        <span class="checkText"><b>واتساب المتجر</b><small>+${esc(A.settings.whatsapp||WA)}</small></span>
        <a class="btn small ghost" href="#/admin/settings">الإعدادات</a></div>
      <div class="checkRow"><span class="checkMark">✓</span>
        <span class="checkText"><b>قاعدة البيانات Supabase</b><small>الطلبيات والمنتجات والإعدادات محفوظة عندك</small></span></div>
    </div>
    <div class="opCard"><h2>تطبيقات أخرى</h2>
      <p class="emptyState">قريباً — غير مفعّل بعد (ربط منصات إعلانات/محاسبة أخرى).</p>
      <p>تصدير واستيراد الطلبات CSV تلقاه في <a href="#/admin/import">الاستيراد</a>.</p></div>`);
}
/* نسخ احتياطي كامل (بلا أسرار) + استرجاع */
const SECRET_SETTING_KEYS = ["dhd_api_token","ai_api_key","wa_api_token"];
function downloadFile(name, content, type){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([content],{type:type||"application/json"}));
  a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
}
function backupJSON(){
  const settings={}; Object.entries(A.settings||{}).forEach(([k,v])=>{
    if (!SECRET_SETTING_KEYS.includes(k)) settings[k]=v; });
  return JSON.stringify({app:"lil-shopping", version:8,
    exported_at:new Date().toISOString(),
    orders:A.orders, products:A.prods, variants:A.vars,
    customers:customerAgg(), expenses:A.expenses, discounts:A.discounts,
    landings:A.landings, reviews:A.reviews, settings}, null, 2);
}
function productsCsv(){
  const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  const head=["id","name","price","category","active","video_url"];
  return "\ufeff"+head.join(",")+"\n"+
    A.prods.map(p=>head.map(k=>q(p[k])).join(",")).join("\n");
}
async function restoreBackup(data){
  if (!data || data.app!=="lil-shopping") throw new Error("ملف ليس نسخة Lil Shopping");
  let done=[];
  if ((data.products||[]).length){
    const rows=data.products.map(p=>({id:p.id,name:p.name,price:p.price,
      description:p.description||"",active:p.active!==false,
      category:p.category||null,video_url:p.video_url||null}));
    let {error}=await sb.from("products").upsert(rows);
    if (error) ({error}=await sb.from("products").upsert(
      rows.map(({video_url,category,...r})=>r)));
    if (error) throw new Error("المنتجات: "+error.message);
    done.push(rows.length+" منتج");
  }
  if ((data.variants||[]).length){
    const {error}=await sb.from("variants").upsert(data.variants.map(v=>(
      {id:v.id,product_id:v.product_id,name:v.name,stock:v.stock||0,
       image_url:v.image_url||null})));
    if (error) throw new Error("الألوان: "+error.message);
    done.push(data.variants.length+" لون/قياس");
  }
  if ((data.orders||[]).length){
    const cols=["id","customer_name","phone","wilaya_id","wilaya_name","commune",
      "delivery_type","address","items","subtotal","delivery_fee","total",
      "status","tracking","created_at"];
    const rows=data.orders.map(o=>Object.fromEntries(
      cols.filter(k=>o[k]!==undefined).map(k=>[k,o[k]])));
    const {error}=await sb.from("orders").upsert(rows);
    if (error) throw new Error("الطلبيات: "+error.message);
    done.push(rows.length+" طلبية");
  }
  return done;
}
function tabImport(){
  adminShell("import", `<h1 class="adminH">الاستيراد والتصدير</h1>
    <div class="opCard"><h2>نسخ احتياطي كامل</h2>
      <p>نزّل نسخة من طلبياتك ومنتجاتك وزبائنك وإعداداتك (بلا مفاتيح سرية —
      مفتاح DHD وAI وواتساب ما يدخلوش في النسخة أبداً). خليها عندك،
      وإذا صرا مشكل استرجعها من هنا.</p>
      <div class="toolbar">
        <button class="btn" id="backupJson">تنزيل نسخة JSON كاملة</button>
        <button class="btn ghost" id="backupOrdersCsv">طلبيات CSV</button>
        <button class="btn ghost" id="backupProductsCsv">منتجات CSV</button></div>
      <h3>استرجاع من نسخة JSON</h3>
      <p>يرجع المنتجات والألوان والطلبيات (يبدل الموجود بنفس الرقم، ما يحذف والو).</p>
      <input type="file" id="restoreFile" accept=".json,application/json">
      <p id="restoreMsg"></p></div>
    <div class="opCard"><h2>تصدير الطلبات (CSV)</h2>
      <p>نزّل كل الطلبات في ملف يفتح في Excel.</p>
      <button class="btn" id="exportCsv">تنزيل CSV (${A.orders.length} طلبية)</button></div>
    <div class="opCard"><h2>استيراد طلبات (CSV)</h2>
      <p>الأعمدة المطلوبة: customer_name, phone, wilaya_id, commune, delivery_type (desk/home), total.
      اختيارية: wilaya_name, address, subtotal, delivery_fee, items. الطلبات المستوردة تدخل بحالة «جديد».</p>
      <input type="file" id="importFile" accept=".csv,text/csv">
      <p id="importMsg"></p></div>
    <div class="opCard"><h2>ملاحظة</h2>
      <p>الاستيراد يزيد طلبيات جديدة برك، ما يبدلش الطلبيات الموجودة وما يحذف والو.</p></div>`);
  document.getElementById("backupJson").onclick=()=>
    downloadFile("lil-shopping-backup-"+new Date().toISOString().slice(0,10)+".json", backupJSON());
  document.getElementById("backupOrdersCsv").onclick=()=>
    downloadFile("lil-shopping-orders.csv", ordersCsv(), "text/csv;charset=utf-8");
  document.getElementById("backupProductsCsv").onclick=()=>
    downloadFile("lil-shopping-products.csv", productsCsv(), "text/csv;charset=utf-8");
  document.getElementById("restoreFile").onchange=async e=>{
    const file=e.target.files[0]; if(!file) return;
    const msg=document.getElementById("restoreMsg");
    try {
      const data=JSON.parse(await file.text());
      const n=(data.orders||[]).length, p=(data.products||[]).length;
      if(!confirm("تسترجع النسخة؟ "+p+" منتج و"+n+" طلبية (الموجود بنفس الرقم يتبدل)."))return;
      const done=await restoreBackup(data);
      await loadAdmin(); await loadData();
      msg.textContent="تسترجعت النسخة ✓ "+done.join("، ");
    } catch(err){ msg.textContent="فشل الاسترجاع: "+err.message; } };
  document.getElementById("exportCsv").onclick=()=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([ordersCsv()],{type:"text/csv;charset=utf-8"}));
    a.download="lil-shopping-orders.csv"; a.click(); URL.revokeObjectURL(a.href); };
  document.getElementById("importFile").onchange=async e=>{
    const file=e.target.files[0]; if(!file) return;
    const msg=document.getElementById("importMsg");
    const text=await file.text();
    const lines=text.replace(/^\ufeff/,"").split(/\r?\n/).filter(l=>l.trim());
    if(lines.length<2){msg.textContent="الملف فارغ ولا بلا صفوف.";return;}
    const split=l=>l.split(",").map(c=>c.trim().replace(/^"|"$/g,"").replace(/""/g,'"'));
    const head=split(lines[0]);
    const need=["customer_name","phone","wilaya_id","commune","delivery_type","total"];
    if(need.some(k=>!head.includes(k))){msg.textContent="أعمدة ناقصة: لازم "+need.join(", ");return;}
    const rows=lines.slice(1).map(l=>{const c=split(l),r={};
      head.forEach((h,i)=>r[h]=c[i]??"");
      return {customer_name:r.customer_name,phone:r.phone,wilaya_id:Number(r.wilaya_id)||0,
        wilaya_name:r.wilaya_name||WILAYAS[(Number(r.wilaya_id)||1)-1]||"",commune:r.commune,
        delivery_type:r.delivery_type==="desk"?"desk":"home",address:r.address||null,
        items:r.items?[{product:r.items,variant:"",qty:1,price:Number(r.subtotal)||Number(r.total)||0}]:[],
        subtotal:Number(r.subtotal)||Number(r.total)||0,delivery_fee:Number(r.delivery_fee)||0,
        total:Number(r.total)||0,status:"new"};})
      .filter(r=>r.customer_name&&r.phone&&r.wilaya_id&&r.commune&&r.total);
    if(!rows.length){msg.textContent="ما لقينا حتى صف صالح للاستيراد.";return;}
    if(!confirm("تستورد "+rows.length+" طلبية بحالة «جديد»؟"))return;
    const {error}=await sb.from("orders").insert(rows);
    if(error){msg.textContent="فشل الاستيراد: "+error.message;return;}
    await loadAdmin(); msg.textContent="تستوردت "+rows.length+" طلبية ✓ اعرضها في الطلبات."; };
}


/* ===== صفحات الهبوط ===== */
const slugify = t => String(t||"").toLowerCase().trim()
  .replace(/[^a-z0-9\u0600-\u06FF]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60) || ("lp-"+Date.now().toString(36));
const landingUrl = slug => location.origin + location.pathname + "#/lp/" + slug;
const DEFAULT_LP_FAQ = [
  {q:"كيف أدفع؟", a:"الدفع عند الاستلام: تدفعين عند وصول الطلب إليك."},
  {q:"كم تبلغ رسوم التوصيل؟", a:"تظهر رسوم التوصيل في استمارة الطلب بحسب ولايتك، إلى المكتب أو إلى المنزل."},
  {q:"متى تؤكدون الطلب؟", a:"سنتصل بك عبر الهاتف للتأكيد قبل إرسال الطلب."},
  {q:"هل يمكن الاستبدال إذا كان بالمنتج عيب أو وصل بلون خاطئ؟", a:"نعم، تواصلي معنا عبر واتساب خلال 24 ساعة مع إرفاق صورة."}];

async function viewLanding(slug){
  app.innerHTML = `<p>جاري التحميل…</p>`;
  let lp = null;
  if (sb){
    const {data} = await sb.from("landings").select("*").eq("id",slug).maybeSingle();
    lp = data || null;
  }
  if (!lp){ app.innerHTML = `<h1>هذه الصفحة غير موجودة أو لم تُنشر بعد</h1>
    <p><a class="btn" href="#/">العودة إلى المتجر</a></p>`; return; }
  const prod = products.find(x=>x.id===lp.product_id) || null;
  const variants = prod ? (prod.variants||[]).map(v=>({...v,...parseVariant(v)})) : [];
  const price = lp.price || (prod ? prod.price : 0);
  const waNum = (lp.whatsapp||WA).replace(/\D/g,"");
  const images = (Array.isArray(lp.images)&&lp.images.length) ? lp.images
    : variants.map(v=>v.image_url).filter(Boolean);
  /* اختيار صريح للون والمقاس: لا اختيار مسبق */
  let selColor="", selSize="", qty = 1, lpAB = null;
  const lpColors=[...new Set(variants.map(v=>v.color))];
  const lpSizes=c=>[...new Set(variants.filter(v=>v.color===c).map(v=>v.size))];
  const lpPick=()=>(selColor&&selSize)
    ? (variants.find(v=>v.color===selColor&&v.size===selSize)||{}) : {};
  pixel("ViewContent", {content_name:lp.title, value:price, currency:"DZD"});
  trackEvent("product_view", lp.product_id);
  const render = () => {
    const v = lpPick(); const chosen=!!(selColor&&selSize&&v.id);
    const hero = images[0] || v.image_url || "assets/logo.png";
    app.innerHTML = `<div class="lpWrap">
      <img class="lpHero" src="${esc(hero)}" alt="${esc(lp.title)}">
      ${images.length>1?`<div class="thumbs">${images.map((im,i)=>
        `<img src="${esc(im)}" data-lpimg="${i}" class="${i===0?"on":""}" alt="">`).join("")}</div>`:""}
      <h1>${esc(lp.title)}</h1>
      ${lp.subtitle?`<p class="lpSub">${esc(lp.subtitle)}</p>`:""}
      <div class="price">${fmt(price)}
        ${lp.old_price && lp.old_price>price?`<span class="oldPrice">${fmt(lp.old_price)}</span>`:""}</div>
      <p><span class="badge">الدفع عند الاستلام</span><span class="badge">التوصيل إلى المكتب أو إلى المنزل</span>
      <span class="badge">تأكيد بالهاتف قبل الإرسال</span></p>
      ${(lp.benefits||[]).length?`<div class="infoBox"><h2>لماذا سيعجبك؟</h2>
        <ul class="lpBenefits">${lp.benefits.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></div>`:""}
      ${variants.length?`<label>اختاري اللون</label><div>${lpColors.map(c=>{
        const st=variants.filter(x=>x.color===c).reduce((a,x)=>a+(x.stock||0),0);
        return `<button type="button" class="variantBtn ${c===selColor?"on":""}" data-lpcolor="${esc(c)}" ${st<=0?"disabled":""}>${esc(c)}${st<=0?" — نفد المخزون":" — متوفر: "+st}</button>`;}).join("")}</div>
      <label>اختاري المقاس</label>${selColor?`<div>${lpSizes(selColor).map(z=>{
        const zv=variants.find(x=>x.color===selColor&&x.size===z)||{};
        return `<button type="button" class="variantBtn ${z===selSize?"on":""}" data-lpsize="${esc(z)}" ${zv.stock<=0?"disabled":""}>${esc(z)}${zv.stock<=0?" — نفد المخزون":" — متوفر: "+zv.stock}</button>`;}).join("")}</div>`
        :`<p class="err" id="lpVariantHint">اختاري اللون أولاً، ثم اختاري المقاس.</p>`}
      ${selColor&&!selSize?`<p class="err" id="lpVariantHint">اختاري المقاس لإتمام الطلب.</p>`:""}
      ${chosen?`<p class="ok">اخترتِ: اللون ${esc(v.color)}، المقاس ${esc(v.size)} — متوفر: ${v.stock} قطعة</p>`:""}
      <label>الكمية</label><div class="qtyRow">
        <button class="btn small ghost" id="lpMinus">−</button><b>${qty}</b>
        <button class="btn small ghost" id="lpPlus">+</button></div>`:""}
      <form id="lpForm" class="infoBox"><h2>اطلبي الآن — الدفع عند الاستلام</h2>
        <div class="row"><label>الاسم الكامل</label><input name="name" required></div>
        <div class="row"><label>رقم الهاتف</label><input name="phone" required inputmode="tel" placeholder="05 / 06 / 07 ........"></div>
        <div class="row"><label>الولاية</label><select name="wilaya" required>
          <option value="">— اختاري الولاية —</option>
          ${WILAYAS.map((w,i)=>`<option value="${i+1}">${i+1} — ${w}</option>`).join("")}</select></div>
        <div class="row"><label>طريقة التوصيل</label><div class="radioRow">
          <label id="lpLblDesk"><input type="radio" name="dtype" value="desk">إلى المكتب <span id="lpFeeDesk"></span></label>
          <label id="lpLblHome"><input type="radio" name="dtype" value="home">إلى المنزل <span id="lpFeeHome"></span></label></div></div>
        <div class="row"><label>البلدية</label>
          <select name="commune" disabled><option value="">اختاري الولاية وطريقة التوصيل أولاً</option></select>
          <small id="lpHint"></small></div>
        <div class="row"><label>العنوان (اختياري، وهو مهم للتوصيل إلى المنزل)</label><input name="address"></div>
        <div class="summary" id="lpSum"></div>
        ${antiBotHTML()}
        <p class="err" id="lpErr"></p>
        <button class="btn" type="submit" style="width:100%">أكدي الطلب — الدفع عند الاستلام</button>
        <p style="text-align:center"><a target="_blank" rel="noopener"
          href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent("مرحباً، أود الاستفسار عن: "+lp.title)}">استفسري عبر واتساب</a></p>
      </form>
      ${(lp.faq||[]).length?`<div class="infoBox"><h2>أسئلة شائعة</h2>
        ${lp.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>`:""}
      <a class="btn lpSticky" href="#lpForm" id="lpStickyBtn">اطلبي الآن — ${fmt(price)}</a>
    </div>`;
    app.querySelectorAll("[data-lpimg]").forEach(im=>im.onclick=()=>{
      app.querySelector(".lpHero").src = images[Number(im.dataset.lpimg)];
      app.querySelectorAll("[data-lpimg]").forEach(x=>x.classList.toggle("on",x===im)); });
    app.querySelectorAll("[data-lpcolor]").forEach(b=>b.onclick=()=>{selColor=b.dataset.lpcolor;selSize="";qty=1;render();});
    app.querySelectorAll("[data-lpsize]").forEach(b=>b.onclick=()=>{selSize=b.dataset.lpsize;qty=1;render();});
    const minus=document.getElementById("lpMinus"), plus=document.getElementById("lpPlus");
    if(minus) minus.onclick=()=>{qty=Math.max(1,qty-1);render();};
    if(plus) plus.onclick=()=>{qty=Math.min(v.stock||1,qty+1);render();};
    document.getElementById("lpStickyBtn").onclick=e=>{e.preventDefault();
      document.getElementById("lpForm").scrollIntoView({behavior:"smooth"});};
    const f=document.getElementById("lpForm"), err=document.getElementById("lpErr");
    lpAB=initAntiBot(f, lpAB);
    let lpCheckoutFired=false;
    f.addEventListener("focusin",()=>{ if(lpCheckoutFired) return; lpCheckoutFired=true;
      pixel("InitiateCheckout",{content_name:lp.title, value:price*qty, currency:"DZD"});
      trackEvent("checkout_start", lp.product_id); });
    const el=n=>f.querySelector(`[name="${n}"]`);
    let communeNames=[];
    function refresh(){
      const wid=Number(el("wilaya").value)||0, fees=FEES[wid];
      const deskOk=!!(fees&&fees[1]>0);
      document.getElementById("lpFeeDesk").textContent=fees?(deskOk?"("+fmt(fees[1])+")":"(غير متوفر)"):"(يُؤكد عبر واتساب)";
      document.getElementById("lpFeeHome").textContent=fees?"("+fmt(fees[0])+")":"(يُؤكد عبر واتساب)";
      const dtype=(f.querySelector('input[name="dtype"]:checked')||{}).value;
      document.getElementById("lpLblDesk").className=deskOk?(dtype==="desk"?"on":""):"off";
      document.getElementById("lpLblHome").className=dtype==="home"?"on":"";
      f.querySelector('input[value="desk"]').disabled=!deskOk;
      if(!deskOk&&dtype==="desk") f.querySelector('input[value="home"]').checked=true;
      const dtype2=(f.querySelector('input[name="dtype"]:checked')||{}).value;
      const all=communes[String(wid)]||[];
      communeNames=dtype2==="desk"?all.filter(c=>c[1]===1).map(c=>c[0]):all.map(c=>c[0]);
      const selC=el("commune"), prev=selC.value;
      selC.disabled=!wid||!dtype2;
      selC.innerHTML=`<option value="">${!wid?"اختاري الولاية أولاً":!dtype2?"اختاري طريقة التوصيل":"— اختاري البلدية —"}</option>`+
        communeNames.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("");
      if(communeNames.includes(prev)) selC.value=prev;
      document.getElementById("lpHint").textContent=wid&&dtype2&&all.length
        ?(dtype2==="desk"?communeNames.length+" بلدية يتوفر فيها مكتب توصيل في هذه الولاية"
                         :communeNames.length+" بلدية في هذه الولاية")
        :(wid&&!fees?"التوصيل إلى هذه الولاية يتم يدوياً، وسيُؤكد السعر معك عبر واتساب":"");
      const fee=fees&&dtype2?(dtype2==="desk"?fees[1]:fees[0]):null;
      const sub=price*qty;
      document.getElementById("lpSum").innerHTML=
        `<div><span>${esc(lp.title)}${chosen?" — "+esc(variantLabel(v)):" — لم يتم اختيار اللون والمقاس بعد"} × ${qty}</span><b>${fmt(sub)}</b></div>
         <div><span>التوصيل</span><b>${fee===null?"يُؤكد عبر واتساب":fmt(fee)}</b></div>
         <div class="total"><span>المجموع عند الاستلام</span><b>${fee===null?fmt(sub)+" + التوصيل":fmt(sub+fee)}</b></div>`;
      return {wid,dtype:dtype2,fee,sub};
    }
    el("wilaya").onchange=()=>{el("commune").value="";refresh();};
    f.querySelectorAll('input[name="dtype"]').forEach(r=>r.onchange=()=>{el("commune").value="";refresh();});
    refresh();
    f.onsubmit=async e=>{
      e.preventDefault(); err.textContent="";
      const {wid,dtype,fee,sub}=refresh();
      const name=el("name").value.trim(), phone=el("phone").value.replace(/[\s-]/g,""),
            commune=el("commune").value;
      if(!/^(\+213|0)(5|6|7)\d{8}$/.test(phone)){err.textContent="رقم الهاتف غير صحيح";return;}
      if(!wid||!dtype){err.textContent="اختاري الولاية وطريقة التوصيل";return;}
      if(!commune||(communeNames.length&&!communeNames.includes(commune))){
        err.textContent="اختاري بلدية من القائمة";return;}
      if(variants.length&&!chosen){err.textContent="اختاري اللون والمقاس أولاً قبل إتمام الطلب";
        const h=document.getElementById("lpVariantHint"); if(h)h.scrollIntoView({behavior:"smooth",block:"center"}); return;}
      if(variants.length&&v.stock<qty){err.textContent="نفد مخزون هذا اللون والمقاس";return;}
      if(!await verifyAntiBot(f,err,phone+"|"+(sub+(fee||0))))return;
      const lpBtn=f.querySelector('button[type="submit"]');
      if(lpBtn){if(lpBtn.dataset.submitting)return;lpBtn.dataset.submitting="1";
        lpBtn.disabled=true;lpBtn.textContent="جاري إرسال الطلب…";}
      const total=sub+(fee||0);
      const order={customer_name:name,phone,wilaya_id:wid,wilaya_name:WILAYAS[wid-1],commune,
        delivery_type:dtype,address:el("address").value.trim()||null,
        items:[{product:prod?prod.name:lp.title,variant:chosen?variantName(v.color,v.size):"",color:chosen?v.color:"",size:chosen?v.size:"",variant_id:v.id||null,qty,price}],
        subtotal:sub,delivery_fee:fee||0,total,status:"new",
        utm:{...utmParams(),landing:slug}};
      let saved=false;
      if(sb){const {error}=await sb.from("orders").insert(order);saved=!error;
        if(error)console.error(error);}
      abMarkOrdered(phone+"|"+total);
      pixel("Purchase",{value:total,currency:"DZD"}); trackEvent("order",lp.product_id);
      const msg=["طلب جديد — Lil Shopping (صفحة هبوط)",
        `• ${lp.title}${chosen?" ("+variantLabel(v)+")":""} × ${qty} — ${fmt(sub)}`,
        `الاسم: ${name}`,`الهاتف: ${phone}`,`الولاية: ${wid} ${order.wilaya_name}`,
        `البلدية: ${commune}`,
        `التوصيل: ${dtype==="desk"?"إلى المكتب":"إلى المنزل"}${fee===null?" (سيُؤكد السعر)":" — "+fmt(fee)}`,
        order.address?`العنوان: ${order.address}`:"",
        `المجموع عند الاستلام: ${fee===null?fmt(sub)+" + التوصيل":fmt(total)}`].filter(Boolean).join("\n");
      app.innerHTML=`<h1>وصلنا طلبك، شكراً لك ${esc(name)} 🌸</h1>
        ${chosen?`<div class="summary"><div><span>${esc(lp.title)} — ${esc(variantLabel(v))} × ${qty}</span><b>${fmt(sub)}</b></div></div>`:""}
        <p>${saved?"تم تسجيل طلبك في منصتنا.":""} سنتصل بك للتأكيد قبل الإرسال، والدفع عند الاستلام.</p>
        <p><a class="btn" target="_blank" rel="noopener"
          href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent(msg)}">أكدي أيضاً عبر واتساب</a></p>
        <p><a href="#/track">تتبعي طلبك من هنا</a> · <a href="#/">عودي إلى المتجر</a></p>`;
      window.scrollTo(0,0);
    };
  };
  render();
}

/* توليد ذكي بقالب من بيانات المنتج (بلا مفتاح AI) */
function generateLandingDraft(prod, imageUrl){
  const cat=prod.category||"";
  const benefits=[];
  if(prod.description) benefits.push(prod.description);
  benefits.push("الدفع عند الاستلام — لا تدفعي إلا عند وصول الطلب إليك");
  benefits.push("التوصيل إلى المكتب أو إلى المنزل، ويظهر السعر الإجمالي قبل التأكيد");
  benefits.push("سنؤكد معك عبر الهاتف قبل الإرسال");
  if(cat) benefits.push("من تشكيلة "+cat+" في Lil Shopping");
  const inStockVars=(prod.variants||[]).filter(v=>v.stock>0);
  if(inStockVars.length) benefits.push("متوفر الآن: "+inStockVars.map(v=>v.name).join("، "));
  return {id:slugify(prod.id+"-"+Date.now().toString(36)), product_id:prod.id,
    title:prod.name, subtitle:(prod.description||"")+" الدفع عند الاستلام والتوصيل إلى جميع الولايات.",
    price:prod.price, old_price:null, benefits,
    images:[imageUrl||((prod.variants||[])[0]||{}).image_url||"assets/logo.png"].filter(Boolean),
    faq:DEFAULT_LP_FAQ, whatsapp:WA, published:false};
}
/* إذا حط صاحب المتجر مفتاح AI في الإعدادات: توليد بنموذج لغوي (المفتاح يبقى عند صاحب المتجر) */
async function aiGenerateLanding(prod, imageUrl){
  const {data:row}=await sb.from("settings").select("value").eq("key","ai_api_key").maybeSingle();
  const key=(row&&row.value||"").trim();
  if(!key) return null;
  const prompt="اكتب صفحة هبوط بالعربية الفصحى لمنتج: "+prod.name+
    "، السعر "+prod.price+" دج، الوصف: "+(prod.description||"")+
    ". أعد JSON فقط دون شرح: {\"title\":\"...\",\"subtitle\":\"...\",\"benefits\":[\"...\",\"...\",\"...\",\"...\"],\"faq\":[{\"q\":\"...\",\"a\":\"...\"}]}"+
    " دون خصومات وهمية ودون وعود كاذبة، والدفع عند الاستلام. واذكر أن على الزبونة اختيار اللون والمقاس.";
  const content=[{type:"text",text:prompt}];
  if(imageUrl) content.push({type:"image_url",image_url:{url:imageUrl}});
  const res=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",
    headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},
    body:JSON.stringify({model:"gpt-4o-mini",messages:[{role:"user",content}],
      response_format:{type:"json_object"}})});
  if(!res.ok) throw new Error("AI HTTP "+res.status);
  const data=await res.json();
  const parsed=JSON.parse(data.choices[0].message.content);
  const draft=generateLandingDraft(prod,imageUrl);
  return {...draft,title:parsed.title||draft.title,subtitle:parsed.subtitle||draft.subtitle,
    benefits:Array.isArray(parsed.benefits)&&parsed.benefits.length?parsed.benefits:draft.benefits,
    faq:Array.isArray(parsed.faq)&&parsed.faq.length?parsed.faq:draft.faq};
}
function readImageFile(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{ const max=900, scale=Math.min(1,max/Math.max(img.width,img.height));
      const c=document.createElement("canvas");
      c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg",0.82)); };
    img.onerror=reject; img.src=url; });
}

let landingEdit=null; // مسودة/صفحة قيد التحرير
function tabLandings(){
  if(landingEdit) return landingEditor();
  const list=A.landings||[];
  adminShell("landings", `<h1 class="adminH">صفحات الهبوط</h1>
    <div class="homeGrid">
      <div class="opCard"><h2>إنشاء بذكاء اصطناعي من صورة المنتج</h2>
        <p>اختار المنتج والصورة، والمنصة تولّد عنوان ومزايا وأسئلة واستمارة طلب وحدها.
        ${A.aiKeySaved?"مفتاح AI محفوظ: التوليد يكون بنموذج لغوي."
          :"بلا مفتاح AI، التوليد ذكي بقالب من بيانات المنتج (تقدر تزيد مفتاح AI في الإعدادات)."}</p>
        <div class="row"><label>المنتج</label><select id="aiProduct">
          ${A.prods.map(p=>`<option value="${p.id}">${esc(p.name)} — ${fmt(p.price)}</option>`).join("")}</select></div>
        <div class="row"><label>صورة المنتج (اختيارية — ولا نستعملو صورة المنتج)</label>
          <input type="file" id="aiImage" accept="image/*"></div>
        <div class="row"><label>ولا رابط صورة</label><input id="aiImageUrl" placeholder="assets/... ولا https://..."></div>
        <button class="btn" id="aiGenerate">ولّد صفحة الهبوط</button>
        <p class="err" id="aiMsg"></p></div>
      <div class="opCard"><h2>صفحة هبوط يدوية</h2>
        <p>اكتب كلش بنفسك: العنوان، السعر، المزايا، الصور، الأسئلة، والنشر.</p>
        <button class="btn ghost" id="manualLanding">+ صفحة يدوية جديدة</button></div>
    </div>
    <div class="opCard"><h2>صفحاتك (${list.length})</h2>
    ${list.length?list.map(lp=>`<div class="checkRow">
      <span><b>${esc(lp.title)}</b><br><small>#/lp/${esc(lp.id)} — ${fmt(lp.price)}</small></span>
      <span class="badge ${lp.published?"riskLow":"riskMed"}">${lp.published?"منشورة":"مسودة"}</span>
      <span style="margin-inline-start:auto;display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn small" data-lpedit="${esc(lp.id)}">تعديل</button>
        <button class="btn small ghost" data-lppub="${esc(lp.id)}">${lp.published?"إخفاء":"نشر"}</button>
        <button class="btn small ghost" data-lpcopy="${esc(lp.id)}">نسخ الرابط</button>
        <a class="btn small ghost" href="#/lp/${esc(lp.id)}" target="_blank">معاينة</a>
        <button class="btn small danger" data-lpdel="${esc(lp.id)}">حذف</button></span></div>`).join("")
      :`<p class="emptyState">لا توجد صفحات هبوط بعد — ولّد وحدة من صورة منتجك ولا ديرها يدوياً،
        ومن بعد حط رابطها في إعلان فيسبوك.</p>`}
    </div>`);
  document.getElementById("manualLanding").onclick=()=>{
    landingEdit={id:"",product_id:(A.prods[0]||{}).id||null,title:"",subtitle:"",
      price:(A.prods[0]||{}).price||0,old_price:null,benefits:[],images:[],
      faq:DEFAULT_LP_FAQ,whatsapp:WA,published:false,_new:true};
    tabLandings(); };
  document.getElementById("aiGenerate").onclick=async()=>{
    const btn=document.getElementById("aiGenerate"), msg=document.getElementById("aiMsg");
    const prod=A.prods.find(p=>p.id===document.getElementById("aiProduct").value);
    if(!prod){msg.textContent="أضف منتج أولاً من قسم المنتجات.";return;}
    btn.disabled=true; btn.textContent="جاري التوليد…"; msg.textContent="";
    try{
      let imageUrl=document.getElementById("aiImageUrl").value.trim();
      const file=document.getElementById("aiImage").files[0];
      if(file) imageUrl=await readImageFile(file);
      let draft=null;
      if(A.aiKeySaved){
        try{ draft=await aiGenerateLanding(prod,imageUrl); }
        catch(e){ msg.textContent="توليد AI فشل ("+e.message+") — ولّدنا بقالب ذكي بدلاً منو."; }
      }
      landingEdit={...(draft||generateLandingDraft(prod,imageUrl)),_new:true};
      tabLandings();
    }catch(e){ msg.textContent="فشل التوليد: "+e.message;
      btn.disabled=false; btn.textContent="ولّد صفحة الهبوط"; } };
  app.querySelectorAll("[data-lpedit]").forEach(b=>b.onclick=()=>{
    landingEdit={...A.landings.find(x=>x.id===b.dataset.lpedit)}; tabLandings(); });
  app.querySelectorAll("[data-lppub]").forEach(b=>b.onclick=async()=>{
    const lp=A.landings.find(x=>x.id===b.dataset.lppub);
    const {error}=await sb.from("landings").update({published:!lp.published,
      updated_at:new Date().toISOString()}).eq("id",lp.id);
    if(error){alert("ما تبدلتش — شغّل schema v3 أولاً");return;}
    lp.published=!lp.published; tabLandings(); });
  app.querySelectorAll("[data-lpcopy]").forEach(b=>b.onclick=async()=>{
    const url=landingUrl(b.dataset.lpcopy);
    try{ await navigator.clipboard.writeText(url); alert("تنسخ الرابط ✓\n"+url); }
    catch(e){ prompt("انسخ الرابط:",url); } });
  app.querySelectorAll("[data-lpdel]").forEach(b=>b.onclick=async()=>{
    if(!confirm("تحذف صفحة الهبوط هذه نهائياً؟"))return;
    const {error}=await sb.from("landings").delete().eq("id",b.dataset.lpdel);
    if(error){alert("ما تحذفتش");return;}
    A.landings=A.landings.filter(x=>x.id!==b.dataset.lpdel); tabLandings(); });
}
function landingEditor(){
  const lp=landingEdit;
  adminShell("landings", `<h1 class="adminH">${lp._new?"صفحة هبوط جديدة":"تعديل صفحة الهبوط"}</h1>
    <div class="opCard">
      <div class="row"><label>المنتج المرتبط (الألوان والمخزون يجيو منو)</label>
        <select id="lpProduct"><option value="">— بلا منتج —</option>
        ${A.prods.map(p=>`<option value="${p.id}" ${lp.product_id===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select></div>
      <div class="row"><label>رابط الصفحة (slug بالإنجليزية)</label>
        <input id="lpSlug" value="${esc(lp.id)}" placeholder="winter-pack" dir="ltr"></div>
      <div class="row"><label>العنوان</label><input id="lpTitle" value="${esc(lp.title)}"></div>
      <div class="row"><label>العنوان الفرعي</label><textarea id="lpSubtitle" rows="2">${esc(lp.subtitle||"")}</textarea></div>
      <div class="toolbar">
        <span>السعر <input id="lpPrice" type="number" min="0" value="${lp.price||0}" style="width:130px;display:inline-block"></span>
        <span>السعر القديم (غير إذا كان حقيقي) <input id="lpOldPrice" type="number" min="0"
          value="${lp.old_price||""}" style="width:130px;display:inline-block"></span></div>
      <div class="row"><label>المزايا (كل ميزة في سطر)</label>
        <textarea id="lpBenefits" rows="5">${esc((lp.benefits||[]).join("\n"))}</textarea></div>
      <div class="row"><label>الصور (كل رابط في سطر)</label>
        <textarea id="lpImages" rows="3" dir="ltr">${esc((lp.images||[]).filter(i=>!String(i).startsWith("data:")).join("\n"))}</textarea>
        ${(lp.images||[]).some(i=>String(i).startsWith("data:"))?`<p>كاينة صورة مرفوعة محفوظة مع الصفحة ✓</p>`:""}
        <input type="file" id="lpImageFile" accept="image/*"></div>
      <div class="row"><label>الأسئلة الشائعة (كل سطر: السؤال | الجواب)</label>
        <textarea id="lpFaq" rows="5">${esc((lp.faq||[]).map(f=>f.q+" | "+f.a).join("\n"))}</textarea></div>
      <div class="row"><label>رقم واتساب الصفحة</label>
        <input id="lpWhatsapp" value="${esc(lp.whatsapp||WA)}"></div>
      <label style="display:block;margin:12px 0"><input type="checkbox" id="lpPublished"
        ${lp.published?"checked":""} style="width:auto"> منشورة (الزبونات يقدرو ياعرضواها ويطلبو)</label>
      <p class="err" id="lpMsg"></p>
      <button class="btn" id="lpSave">حفظ الصفحة</button>
      <button class="btn ghost" id="lpBack">رجوع للقائمة</button>
      ${lp.id?`<a class="btn ghost" href="#/lp/${esc(lp.id)}" target="_blank">معاينة</a>`:""}
    </div>`);
  let uploaded=(lp.images||[]).filter(i=>String(i).startsWith("data:"));
  document.getElementById("lpImageFile").onchange=async e=>{
    const file=e.target.files[0]; if(!file)return;
    uploaded=[await readImageFile(file)];
    document.getElementById("lpMsg").textContent="الصورة واجدة، تتحفظ مع الصفحة كي تضغط حفظ ✓"; };
  document.getElementById("lpBack").onclick=()=>{landingEdit=null;tabLandings();};
  document.getElementById("lpSave").onclick=async()=>{
    const msg=document.getElementById("lpMsg");
    const title=document.getElementById("lpTitle").value.trim();
    const slug=slugify(document.getElementById("lpSlug").value||title);
    const price=Number(document.getElementById("lpPrice").value)||0;
    if(!title||!price){msg.textContent="العنوان والسعر لازمين.";return;}
    const row={id:slug,product_id:document.getElementById("lpProduct").value||null,
      title,subtitle:document.getElementById("lpSubtitle").value.trim()||null,price,
      old_price:Number(document.getElementById("lpOldPrice").value)||null,
      benefits:document.getElementById("lpBenefits").value.split("\n").map(x=>x.trim()).filter(Boolean),
      images:[...uploaded,...document.getElementById("lpImages").value.split("\n").map(x=>x.trim()).filter(Boolean)],
      faq:document.getElementById("lpFaq").value.split("\n").map(l=>{
        const [q,...rest]=l.split("|"); return {q:(q||"").trim(),a:rest.join("|").trim()};})
        .filter(f=>f.q&&f.a),
      whatsapp:document.getElementById("lpWhatsapp").value.replace(/\D/g,"")||null,
      published:document.getElementById("lpPublished").checked,
      updated_at:new Date().toISOString()};
    const {error}=await sb.from("landings").upsert(row);
    if(error){msg.textContent="ما تحفظتش — شغّل schema v3 أولاً ("+error.message+")";return;}
    await loadAdmin(); landingEdit=null;
    alert("تحفظت صفحة الهبوط ✓\nرابطها: "+landingUrl(slug));
    tabLandings(); };
}

/* ===== أقسام فرعية: سبام / تصنيفات / عروض / A-B / تسويق / إعدادات ===== */
function tabSpam(){
  const list=A.orders.map(o=>({o,r:riskOf(o)}))
    .filter(x=>x.r.score>=60 || A.blacklist.some(b=>normPhone(b.phone)===normPhone(x.o.phone)))
    .sort((a,b)=>b.r.score-a.r.score);
  adminShell("spam", `<h1 class="adminH">سبام — طلبيات مشبوهة (${list.length})</h1>
    <p>هنا الطلبيات بخطر عالي (60+) ولا أرقام في القائمة السوداء. راجعها قبل ما تبعث أي طرد.</p>
    ${list.length?`<div style="overflow-x:auto"><table><tr><th>التاريخ</th><th>الزبونة</th><th>الهاتف</th><th>الخطر والأسباب</th><th>المجموع</th><th>الحالة</th><th></th></tr>
      ${list.map(({o,r})=>`<tr><td>${new Date(o.created_at).toLocaleString("fr-DZ")}</td>
        <td>${esc(o.customer_name)}</td>
        <td><a href="https://wa.me/${esc(normPhone(o.phone).replace(/^0/,"213"))}" target="_blank">${esc(o.phone)}</a></td>
        <td>${riskBadge(o)}<br><small>${esc(r.reasons.join("، "))}</small></td>
        <td>${fmt(o.total)}</td><td>${STATUS[o.status]||o.status}</td>
        <td>${A.blacklist.some(b=>normPhone(b.phone)===normPhone(o.phone))
          ?`<button class="btn small ghost" data-unblack="${esc(normPhone(o.phone))}">نحّي من القائمة السوداء</button>`
          :`<button class="btn small" data-blacklist="${esc(normPhone(o.phone))}">قائمة سوداء</button>`}
        ${o.status!=="cancelled"?`<button class="btn small danger" data-cancelspam="${o.id}">إلغاء الطلبية</button>`:""}</td></tr>`).join("")}
      </table></div>`
      :`<div class="opCard"><p class="ok">لا توجد طلبيات مشبوهة الآن ✓</p>
        <p>الطلبية تولي هنا إذا الرقم غير صالح، ولا في القائمة السوداء، ولا تكررت مع إلغاءات/إرجاعات سابقة.</p></div>`}
    <p><a href="#/admin/spam-protection">الحماية من السبام والقائمة السوداء ›</a></p>`);
  app.querySelectorAll("[data-blacklist]").forEach(b=>b.onclick=async()=>{
    const phone=b.dataset.blacklist;
    if(!confirm("تحط الرقم "+phone+" في القائمة السوداء؟"))return;
    const {error}=await sb.from("blacklist").upsert({phone,reason:"طلبية وهمية/مشبوهة"});
    if(error) alert("ما تدارتش — شغّل schema v2 أولاً");
    else { A.blacklist.push({phone}); tabSpam(); } });
  app.querySelectorAll("[data-unblack]").forEach(b=>b.onclick=async()=>{
    await sb.from("blacklist").delete().eq("phone",b.dataset.unblack);
    A.blacklist=A.blacklist.filter(x=>normPhone(x.phone)!==b.dataset.unblack); tabSpam(); });
  app.querySelectorAll("[data-cancelspam]").forEach(b=>b.onclick=async()=>{
    const o=A.orders.find(x=>String(x.id)===b.dataset.cancelspam);
    if(o && confirm("تلغي هذه الطلبية المشبوهة؟")){ await setOrderStatus(o,"cancelled"); tabSpam(); } });
}

function tabCategories(){
  const cats={};
  A.prods.forEach(p=>{ const c=(p.category||"أخرى").trim()||"أخرى";
    (cats[c]=cats[c]||{name:c,prods:[],stock:0});
    cats[c].prods.push(p);
    cats[c].stock+=A.vars.filter(v=>v.product_id===p.id).reduce((a,v)=>a+(v.stock||0),0); });
  const list=Object.values(cats).sort((a,b)=>b.prods.length-a.prods.length);
  adminShell("categories", `<h1 class="adminH">التصنيفات (${list.length})</h1>
    ${list.length?list.map(c=>`<div class="opCard">
      <h2>${esc(c.name)}</h2>
      <p>${c.prods.length} منتج · ${c.prods.filter(p=>p.active).length} يظهر في المتجر · المخزون الكلي ${c.stock}</p>
      <p>${c.prods.map(p=>esc(p.name)+" ("+fmt(p.price)+")").join("، ")}</p>
      <div class="toolbar"><input data-catrename="${esc(c.name)}" value="${esc(c.name)}" style="max-width:220px">
        <button class="btn small" data-savecat="${esc(c.name)}">بدّل اسم التصنيف</button></div>
    </div>`).join("")
    :`<div class="opCard"><p class="emptyState">لا توجد منتجات بعد — أضف منتج أولاً.</p></div>`}
    <div class="opCard"><h2>تصنيف جديد</h2>
      <p>التصنيف يتخلق كي تحطو في خانة «التصنيف» عند منتج جديد ولا تعديل منتج موجود في
      <a href="#/admin/products">المنتجات</a>، ويبان وحدو هنا وفي فلاتر المتجر.</p></div>`);
  app.querySelectorAll("[data-savecat]").forEach(b=>b.onclick=async()=>{
    const old=b.dataset.savecat;
    const name=app.querySelector(`[data-catrename="${CSS.escape(old)}"]`).value.trim();
    if(!name||name===old){alert("اكتب اسم جديد مختلف");return;}
    const targets=A.prods.filter(p=>((p.category||"أخرى").trim()||"أخرى")===old);
    for(const p of targets){
      const {error}=await sb.from("products").update({category:name}).eq("id",p.id);
      if(error){alert("ما تبدلش — شغّل schema v2 أولاً");return;}
      p.category=name; }
    alert("تبدل اسم التصنيف ✓"); await loadData(); tabCategories(); });
}

function tabOffers(){
  const lpOffers=(A.landings||[]).filter(l=>l.old_price && l.old_price>l.price);
  const prodOffers=A.prods.filter(p=>p.old_price && p.old_price>p.price);
  adminShell("offers", `<h1 class="adminH">العروض</h1>
    <p>العرض يظهر هنا غير إذا السعر القديم حقيقي وأعلى من سعر البيع — بلا تخفيضات وهمية.</p>
    ${prodOffers.length?`<div class="opCard"><h2>منتجات بعرض</h2>
      ${prodOffers.map(p=>`<div class="checkRow"><span class="checkText"><b>${esc(p.name)}</b>
        <small>${fmt(p.price)} بدل ${fmt(p.old_price)}</small></span>
        <a class="btn small ghost" href="#/admin/products">عدّل في المنتجات</a></div>`).join("")}</div>`:""}
    ${lpOffers.length?`<div class="opCard"><h2>صفحات هبوط بعرض</h2>
      ${lpOffers.map(l=>`<div class="checkRow"><span class="checkText"><b>${esc(l.title)}</b>
        <small>${fmt(l.price)} بدل ${fmt(l.old_price)} · ${l.published?"منشورة":"غير منشورة"}</small></span>
        <a class="btn small ghost" href="#/admin/landings">عدّل الصفحة</a></div>`).join("")}</div>`:""}
    ${!prodOffers.length&&!lpOffers.length?`<div class="opCard">
      <p class="emptyState">لا توجد عروض حالياً.</p>
      <p>باش دير عرض: في <a href="#/admin/landings">صفحة هبوط</a> حط «السعر القديم» الحقيقي
      (السعر اللي كنت تبيع بيه قبل) أعلى من سعر البيع، ويبان العرض للزبونات وهنا.</p></div>`:""}`);
}

function tabAbTest(){
  const byLanding={};
  A.orders.forEach(o=>{ const slug=o.utm&&o.utm.landing;
    if(slug){ (byLanding[slug]=byLanding[slug]||{slug,orders:0,delivered:0,revenue:0});
      byLanding[slug].orders++;
      if(o.status==="delivered"){byLanding[slug].delivered++;byLanding[slug].revenue+=o.total;} } });
  const rows=Object.values(byLanding).sort((a,b)=>b.orders-a.orders);
  adminShell("abtest", `<h1 class="adminH">اختيار A/B</h1>
    <div class="opCard"><h2>كيف تجرّب</h2>
      <p>اختبار A/B التلقائي (تقسيم الزوار) <b>قريباً — غير مفعّل بعد</b>. اللي يعمل الآن:
      دير زوج صفحات هبوط لنفس المنتج (عنوان/صورة/سعر مختلف) في
      <a href="#/admin/landings">صفحات الهبوط</a>، ابعث إعلان لكل وحدة، وقارن الطلبيات هنا —
      كل طلبية تتسجل باسم الصفحة اللي جات منها.</p></div>
    <div class="opCard"><h2>طلبيات كل صفحة هبوط</h2>
    ${rows.length?`<div style="overflow-x:auto"><table><tr><th>الصفحة</th><th>طلبيات</th><th>مسلّمة</th><th>مداخيل المسلّمة</th></tr>
      ${rows.map(r=>`<tr><td>${esc(r.slug)}</td><td>${r.orders}</td><td>${r.delivered}</td><td>${fmt(r.revenue)}</td></tr>`).join("")}
      </table></div>`
      :`<p class="emptyState">ما وصلت حتى طلبية من صفحة هبوط بعد — كي توصل، المقارنة تظهر هنا.</p>`}</div>`);
}

function tabTeamPerformance(){
  const outcomes={};
  A.orders.forEach(o=>{ if(o.call_outcome) outcomes[o.call_outcome]=(outcomes[o.call_outcome]||0)+1; });
  const rows=Object.entries(outcomes).map(([k,v])=>[CALL_OUTCOMES[k]||k,v]).sort((a,b)=>b[1]-a[1]);
  adminShell("team-performance", `<h1 class="adminH">أداء الفريق</h1>
    <div class="opCard"><h2>نتائج مكالمات التأكيد</h2>
      <p>الآن تعمل وحدك في اللوحة، فهذه أرقام مكالماتك نتا. كي يتفعل
      <a href="#/admin/team">الفريق</a>، الأداء يتبدل لكل عضو وحدو.</p>
      ${rows.length?barRows(rows)
        :`<p class="emptyState">ما تسجلت حتى نتيجة مكالمة بعد — سجلها من الطلبات عند كل تأكيد.</p>`}
    </div>
    <div class="stats">
      <div class="stat"><b>${A.orders.filter(x=>x.status==="confirmed").length}</b>مؤكدة تستنى الشحن</div>
      <div class="stat"><b>${A.orders.filter(x=>x.status==="delivered").length}</b>مسلّمة</div>
      <div class="stat"><b>${A.orders.filter(x=>x.callback_at&&!["delivered","cancelled","returned"].includes(x.status)).length}</b>معاودة اتصال مبرمجة</div>
    </div>`);
}

function tabMarketing(){
  const ev=t=>A.events.filter(x=>x.type===t).length;
  const funnel=[["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],
    ["بدء الطلب",ev("checkout_start")],["طلبية مكتملة",ev("order")],["ضغط واتساب",ev("whatsapp_click")]];
  const src={};
  A.orders.forEach(o=>{ const u=o.utm||{};
    const k=[u.utm_source,u.utm_medium,u.utm_campaign].filter(Boolean).join(" / ") ||
      (u.landing?"صفحة هبوط: "+u.landing:"بلا مصدر (مباشر/واتساب)");
    (src[k]=src[k]||{orders:0,delivered:0}); src[k].orders++;
    if(o.status==="delivered")src[k].delivered++; });
  const rows=Object.entries(src).sort((a,b)=>b[1].orders-a[1].orders);
  const pixelOn=pixelsOnCount(A)>0;
  adminShell("marketing", `<h1 class="adminH">التسويق</h1>
    <div class="opCard"><h2>قمع التحويل</h2>
      ${A.events.length?barRows(funnel)
        :`<p class="emptyState">لا توجد أحداث بعد — تبدا تتسجل كي الزبونات يزورو المتجر.</p>`}
      <p>بكسلات التتبع: ${pixelOn?'<span class="ok">'+pixelsOnCount(A)+' من 4 محطوطة ✓</span>':'<span class="err">حتى وحدة محطوطة</span> — <a href="#/admin/pixels">حطهم من البكسلات والتتبع</a>'}</p></div>
    <div class="opCard"><h2>الطلبيات حسب مصدر الإعلان (UTM)</h2>
      ${rows.length?`<div style="overflow-x:auto"><table><tr><th>المصدر</th><th>طلبيات</th><th>مسلّمة</th></tr>
        ${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.orders}</td><td>${v.delivered}</td></tr>`).join("")}</table></div>`
        :`<p class="emptyState">لا توجد طلبيات بعد.</p>`}
      <p>أضف في رابط الإعلان: <code>?utm_source=facebook&amp;utm_medium=cpc&amp;utm_campaign=pack</code>
      باش تعرف كل إعلان كم جاب طلبية مسلّمة، ليس غير رسائل.</p></div>`);
}

const PIXEL_PLATFORMS=[
  {key:"meta_pixel_id", field:"setPixelMeta", label:"Facebook / Meta Pixel ID",
   hint:"من Meta Events Manager ← Data Sources ← اختار الـPixel ← الـID يظهر الفوق (أرقام)."},
  {key:"tiktok_pixel_id", field:"setPixelTikTok", label:"TikTok Pixel ID",
   hint:"من TikTok Ads Manager ← Tools ← Events ← Web Events ← Create Pixel، انسخ الـPixel ID."},
  {key:"google_measurement_id", field:"setPixelGoogle", label:"Google Measurement ID (GA4 / Google Ads)",
   hint:"GA4: Admin ← Data Streams ← Measurement ID يبدا بـG-. Google Ads: يبدا بـAW-. تقدر تحط الزوج مفصولين بفاصلة."},
  {key:"snapchat_pixel_id", field:"setPixelSnap", label:"Snapchat Pixel ID",
   hint:"من Snap Ads Manager ← Events Manager ← Create Pixel، انسخ الـPixel ID."}];
const pixelValue=(A,key)=> (A.settings[key]||(key==="meta_pixel_id"?PIXEL_ID:"")||"").trim();
const pixelsOnCount=A=>PIXEL_PLATFORMS.filter(p=>pixelValue(A,p.key)).length;

function tabPixels(){
  const ev=t=>A.events.filter(x=>x.type===t).length;
  adminShell("pixels", `<h1 class="adminH">البكسلات والتتبع</h1>
    <div class="summary">
      <p>حط الـID تاع كل منصة إعلانات تستعملها، وخلي فارغ اللي ما تستعملوش —
      البكسل يتحمّل في المتجر وصفحات الهبوط غير إذا الـID محطوط، ولا يوجد أي ID مكتوب في الكود.
      الأحداث اللي تتبعث: زيارة الصفحة، مشاهدة منتج، زيادة للسلة، بدء الطلب، وطلبية مكتملة
      (Purchase / CompletePayment) بالقيمة بالدينار.</p>
      ${PIXEL_PLATFORMS.map(p=>`<div class="row">
        <label>${p.label} ${pixelValue(A,p.key)?'<span class="ok">— محطوط ✓</span>':"— غير محطوط"}</label>
        <input id="${p.field}" value="${esc(pixelValue(A,p.key))}" autocomplete="off"
          placeholder="خليه فارغ إذا ما عندكش">
        <small>${p.hint}</small></div>`).join("")}
      <button class="btn" id="savePixels">حفظ البكسلات</button>
      <p>يبداو يخدمو من الزيارة الجاية للمتجر بعد الحفظ. الـIDs عامة بطبيعتها
      (تظهر في صفحة المتجر كيما أي بكسل)، بصح مفاتيح DHD وAI تبقى خاصة بيك وما تبانش للزبونات.</p></div>
    <div class="opCard"><h2>أحداث مسجلة في منصتك</h2>
      ${barRows([["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],
        ["بدء الطلب",ev("checkout_start")],["طلبية مكتملة",ev("order")],["ضغط واتساب",ev("whatsapp_click")]])}
      <p><a href="#/admin/marketing">اعرض التسويق وقمع التحويل ›</a></p></div>`);
  document.getElementById("savePixels").onclick=async()=>{
    const rows=PIXEL_PLATFORMS.map(p=>({key:p.key,
      value:document.getElementById(p.field).value.trim()}));
    const google=rows.find(r=>r.key==="google_measurement_id").value;
    if(google && google.split(/[\s,;]+/).filter(Boolean)
        .some(id=>!/^(G|AW)-[A-Za-z0-9-]+$/.test(id))){
      alert("Google Measurement ID لازم يبدا بـG- (GA4) ولا AW- (Google Ads)"); return; }
    if(rows.some(r=>r.value && /[<>"'\s]/.test(r.value.replace(/[\s,;]+/g,"")))){
      alert("الـID فيه رموز غير صالحة — انسخو كيما هو من المنصة"); return; }
    const {error}=await sb.from("settings").upsert(rows);
    if(error){alert("ما تحفظش — شغّل schema v4 أولاً");return;}
    rows.forEach(r=>{ A.settings[r.key]=r.value; });
    PIXEL_ID=rows[0].value; TRACK.meta=PIXEL_ID;
    TRACK.tiktok=rows[1].value; TRACK.google=rows[2].value; TRACK.snap=rows[3].value;
    alert("تحفظت البكسلات ✓ ("+pixelsOnCount(A)+" من 4 محطوطة)"); tabPixels(); };
}

function tabDomains(){
  const storeUrl=location.origin+location.pathname;
  adminShell("domains", `<h1 class="adminH">النطاقات</h1>
    <div class="opCard"><h2>رابط متجرك الحالي</h2>
      <p><b>${esc(storeUrl)}</b></p>
      <p>هذا نطاق Vercel المجاني اللي منشور عليه متجرك درك، ويخدم للإعلانات عادي.</p>
      <button class="btn small" id="copyStoreUrl">انسخ رابط المتجر</button>
      <p id="copyMsg"></p></div>
    <div class="opCard"><h2>نطاق خاص بيك (مثلاً lil-shopping.dz)</h2>
      <p>النطاق الخاص <b>غير مربوط بعد</b>. كي تشري نطاق من مسجّل نطاقات، يتربط من
      إعدادات مشروعك في Vercel (Domains) بلا ما يتبدل المتجر ولا الطلبيات.
      ما تحتاجوش باش تبدا تبيع — خليه حتى تكبر المبيعات.</p></div>`);
  document.getElementById("copyStoreUrl").onclick=async()=>{
    try{ await navigator.clipboard.writeText(storeUrl);
      document.getElementById("copyMsg").textContent="تنسخ الرابط ✓"; }
    catch(e){ document.getElementById("copyMsg").textContent="انسخو يدوياً: "+storeUrl; } };
}

function tabPlan(){
  adminShell("plan", `<h1 class="adminH">الخطة والفوترة</h1>
    <div class="opCard"><h2>خطتك الحالية: منصتك الخاصة — مجاناً</h2>
      <p>لا توجد اشتراك شهري ولا فوترة: المتجر منشور على Vercel (خطة مجانية)،
      وقاعدة البيانات عندك في Supabase (خطة مجانية)، والكود عندك في GitHub.</p>
      <div class="checkRow"><span class="checkMark">✓</span><span class="checkText">
        <b>طلبيات ومنتجات وصفحات هبوط</b><small>بلا حد شهري من عندنا</small></span></div>
      <div class="checkRow"><span class="checkMark">✓</span><span class="checkText">
        <b>إرسال مباشر لـDHD</b><small>بمفتاحك نتا، بلا وسيط</small></span></div>
      <div class="checkRow"><span class="checkMark">○</span><span class="checkText">
        <b>حدود الخطط المجانية</b><small>إذا كبرت الزيارات بزاف، Vercel/Supabase يطلبو ترقية مدفوعة عندهم هوما — ليس عندنا</small></span></div>
    </div>`);
}

function tabStatuses(){
  adminShell("statuses", `<h1 class="adminH">تخصيص الحالات</h1>
    <p>حالات الطلبية الحالية وعدد الطلبيات في كل وحدة. اضغط على حالة باش تشوف طلبياتها.</p>
    ${Object.entries(STATUS).map(([k,v])=>{
      const n=A.orders.filter(x=>x.status===k).length;
      return `<div class="checkRow"><span class="checkText"><b>${v}</b>
        <small>${n} طلبية</small></span>
        <button class="btn small ghost" data-gostatus="${k}">اعرض الطلبيات</button></div>`;}).join("")}
    <div class="opCard"><h2>تبديل أسماء الحالات</h2>
      <p class="emptyState">قريباً — غير مفعّل بعد. الأسماء ثابتة الآن باش المخزون والإرسال لـDHD
      يخدمو بلا أخطاء (التأكيد ينقّص المخزون، الإلغاء/الإرجاع يرجعو).</p></div>`);
  app.querySelectorAll("[data-gostatus]").forEach(b=>b.onclick=()=>{
    orderFilter={q:"",status:b.dataset.gostatus,wilaya:""};
    location.hash="#/admin/orders"; });
}

function tabSpamProtection(){
  const high=A.orders.filter(o=>riskOf(o).score>=60).length;
  adminShell("spam-protection", `<h1 class="adminH">الحماية من السبام</h1>
    <div class="stats">
      <div class="stat"><b>${high}</b>طلبية بخطر عالي</div>
      <div class="stat"><b>${A.blacklist.length}</b>رقم في القائمة السوداء</div></div>
    <div class="opCard"><h2>كيف تتحسب درجة الخطر</h2>
      <p>رقم في القائمة السوداء +100 · رقم هاتف غير صالح +40 · إلغاء/إرجاع سابق بنفس الرقم +25 لكل وحدة ·
      طلبيات مكررة بنفس الرقم حتى +30 · اسم قصير كثير +10.
      من 60 وطلع تولي «خطر عالي» وتبان في <a href="#/admin/spam">سبام</a> قبل ما تبعث الطرد.</p></div>
    <div class="opCard"><h2>تحقق ضد البوتات في الطلب</h2>
      <p>يعمل الآن بلا ما تدير والو: حقل مخفي يصيد البوتات، وقت أدنى للتعمير،
      سؤال حسابي بسيط (مثال 3 + 4) في استمارة الطلب وصفحات الهبوط،
      وحدّ محاولات محلي. هذا يوقف أغلب الطلبيات الوهمية الآلية.</p>
      <p><b>Cloudflare Turnstile (اختياري، أقوى):</b> إذا حبيت تحقق إضافي،
      اخلق widget في حسابك في Cloudflare (Turnstile) وحط الـ<b>site key</b> هنا.
      الـ<b>secret key</b> ما يتحطش هنا أبداً — يتحط في Supabase ← Edge Functions ←
      <b>verify-captcha</b> كمتغير <b>TURNSTILE_SECRET_KEY</b>، وهو اللي يتحقق في الخادم.
      بلا site key، السؤال الحسابي يبقى هو التحقق.</p>
      <div class="row"><label>Turnstile site key ${A.settings.turnstile_site_key?'<span class="ok">— محطوط ✓</span>':"— غير محطوط (السؤال الحسابي فقط)"}</label>
        <input id="setTurnstile" value="${esc(A.settings.turnstile_site_key||"")}"
          autocomplete="off" placeholder="خليه فارغ إذا ما عندكش"></div>
      <button class="btn small" id="saveTurnstile">حفظ مفتاح Turnstile</button></div>
    <div class="opCard"><h2>القائمة السوداء</h2>
      <div class="toolbar"><input id="blPhone" placeholder="رقم الهاتف (05/06/07…)" style="max-width:240px">
        <input id="blReason" placeholder="السبب" style="max-width:240px">
        <button class="btn small" id="addBlacklist">+ أضف رقم</button></div>
      ${A.blacklist.length?A.blacklist.map(b=>`<div class="checkRow">
        <span class="checkText"><b>${esc(b.phone)}</b><small>${esc(b.reason||"")}</small></span>
        <button class="btn small danger" data-unblack="${esc(b.phone)}">نحّي</button></div>`).join("")
        :`<p class="emptyState">القائمة فارغة — أضف أرقام الطلبيات الوهمية باش تتعرف وحدها المرة الجاية.</p>`}
    </div>`);
  document.getElementById("saveTurnstile").onclick=async()=>{
    const value=document.getElementById("setTurnstile").value.trim();
    if(value && /[<>"'\s]/.test(value)){alert("المفتاح فيه رموز غير صالحة — انسخو كيما هو من Cloudflare");return;}
    const {error}=await sb.from("settings").upsert({key:"turnstile_site_key",value});
    if(error){alert("ما تحفظش — شغّل schema v7 أولاً");return;}
    A.settings.turnstile_site_key=value; TURNSTILE_SITE_KEY=value;
    alert(value?"تحفظ Turnstile ✓ — يبدا يظهر في استمارات الطلب من الزيارة الجاية، وما تنساش الـsecret في دالة verify-captcha"
               :"تنحّى Turnstile — بقى السؤال الحسابي فقط");
    tabSpamProtection(); };
  document.getElementById("addBlacklist").onclick=async()=>{
    const phone=normPhone(document.getElementById("blPhone").value);
    if(!phoneOk(phone)){alert("اكتب رقم هاتف جزائري صحيح");return;}
    const reason=document.getElementById("blReason").value.trim()||"طلبية وهمية/مشبوهة";
    const {error}=await sb.from("blacklist").upsert({phone,reason});
    if(error){alert("ما تزادش — شغّل schema v2 أولاً");return;}
    A.blacklist.push({phone,reason}); tabSpamProtection(); };
  app.querySelectorAll("[data-unblack]").forEach(b=>b.onclick=async()=>{
    await sb.from("blacklist").delete().eq("phone",b.dataset.unblack);
    A.blacklist=A.blacklist.filter(x=>normPhone(x.phone)!==normPhone(b.dataset.unblack));
    tabSpamProtection(); });
}


/* ===== أقسام احترافية إضافية (تصميم أصلي) ===== */
const placeholderCard=(t,txt)=>`<div class="opCard"><h2>${t}</h2><p>${txt}</p><p class="emptyState">قريباً — غير مفعّل بعد، بلا وعود وهمية.</p></div>`;
function tabDrafts(){
  const drafts=A.orders.filter(o=>o.status==="draft");
  adminShell("drafts",`<h1 class="adminH">مسودات الطلبات (${drafts.length})</h1>
  <div class="opCard"><h2>طلبية يدوية جديدة (من الهاتف/واتساب)</h2>
   <div class="row"><label>اسم الزبونة</label><input id="drName"></div>
   <div class="row"><label>الهاتف</label><input id="drPhone" inputmode="tel"></div>
   <div class="row"><label>المنتج</label><select id="drProd">${A.prods.map(p=>`<option value="${p.id}">${esc(p.name)} — ${fmt(p.price)}</option>`).join("")}</select></div>
   <div class="row"><label>اللون والمقاس</label><select id="drVariant"></select></div>
   <div class="row"><label>الولاية (رقم)</label><input id="drWilaya" type="number" min="1" max="58" value="28"></div>
   <div class="row"><label>البلدية</label><input id="drCommune"></div>
   <div class="row"><label>وسوم (tags، مفصولة بفاصلة)</label><input id="drTags" placeholder="واتساب، زبونة قديمة"></div>
   <button class="btn" id="drSave">حفظ كمسودة</button> <button class="btn ghost" id="drSaveNew">حفظ كطلبية جديدة</button>
   <p id="drMsg"></p></div>
  ${drafts.length?drafts.map(o=>`<div class="opCard"><b>${esc(o.customer_name)}</b> ${esc(o.phone)} — ${fmt(o.total)}
    <br><small>${esc((o.items||[]).map(i=>i.product).join("، "))} · ${esc(o.notes||"")}</small>
    <br><button class="btn small" data-draftconfirm="${o.id}">حوّلها لطلبية جديدة</button></div>`).join("")
    :`<div class="opCard"><p class="emptyState">لا توجد مسودات بعد.</p></div>`}`);
  const fillVariants=()=>{ const pid=document.getElementById("drProd").value;
    document.getElementById("drVariant").innerHTML=(A.vars||[]).filter(v=>v.product_id===pid)
      .map(v=>`<option value="${v.id}" ${v.stock<=0?"disabled":""}>${esc(variantLabel(v))} — متوفر: ${v.stock}</option>`).join("")
      ||`<option value="">لا توجد ألوان ومقاسات لهذا المنتج</option>`; };
  document.getElementById("drProd").onchange=fillVariants; fillVariants();
  const save=async status=>{
    const p=A.prods.find(x=>x.id===document.getElementById("drProd").value);
    const dv=(A.vars||[]).find(v=>v.id===document.getElementById("drVariant").value);
    const dx=dv?parseVariant(dv):null;
    if(p&&!dv){document.getElementById("drMsg").textContent="اختر اللون والمقاس أولاً";return;}
    const wid=Number(document.getElementById("drWilaya").value)||28;
    const fee=(FEES[wid]||[700,400])[1]||700;
    const row={customer_name:document.getElementById("drName").value.trim(),
      phone:document.getElementById("drPhone").value.trim(),wilaya_id:wid,wilaya_name:WILAYAS[wid-1]||"",
      commune:document.getElementById("drCommune").value.trim(),delivery_type:"desk",
      items:p?[{product:p.name,variant:variantName(dx.color,dx.size),color:dx.color,size:dx.size,
        variant_id:dv.id,qty:1,price:variantPrice(p,dv)}]:[],
      subtotal:p?variantPrice(p,dv):0,delivery_fee:fee,total:(p?variantPrice(p,dv):0)+fee,status,
      notes:document.getElementById("drTags").value.trim()||null,utm:{source:"manual"}};
    if(!row.customer_name||!phoneOk(row.phone)){document.getElementById("drMsg").textContent="الاسم ورقم هاتف صحيح لازمين";return;}
    const {error}=await sb.from("orders").insert(row);
    if(error){document.getElementById("drMsg").textContent="ما تحفظتش: "+error.message;return;}
    await loadAdmin(); tabDrafts();};
  document.getElementById("drSave").onclick=()=>save("draft");
  document.getElementById("drSaveNew").onclick=()=>save("new");
  app.querySelectorAll("[data-draftconfirm]").forEach(b=>b.onclick=async()=>{
    await sb.from("orders").update({status:"new"}).eq("id",b.dataset.draftconfirm);
    await loadAdmin(); tabDrafts();});
}
function tabAbandoned(){
  const starts=A.events.filter(e=>e.type==="checkout_start").length;
  const done=A.events.filter(e=>e.type==="order").length;
  adminShell("abandoned",`<h1 class="adminH">طلبات غير مكتملة</h1>
  <div class="stats"><div class="stat"><b>${starts}</b>بدء طلب</div>
  <div class="stat"><b>${done}</b>طلبية مكتملة</div>
  <div class="stat"><b>${Math.max(0,starts-done)}</b>غير مكتملة (تقدير من الأحداث)</div></div>
  <div class="opCard"><p>الأحداث ما فيهاش اسم/هاتف الزبونة قبل الإرسال، فما نقدروش نتصلو بيهم من هنا.
  نقصيها بـ: السعر الكلي واضح، التوصيل للمكتب أرخص، وزر واتساب يظهر.</p>
  <p><a href="#/admin/reports">اعرض قمع التحويل في التقارير ›</a></p></div>`);
}
function customerAgg(){
  const m={}; A.orders.forEach(o=>{const k=normPhone(o.phone);
    (m[k]=m[k]||{phone:o.phone,name:o.customer_name,orders:0,spent:0,delivered:0,wilaya:o.wilaya_name||o.wilaya_id});
    m[k].orders++; if(o.status==="delivered"){m[k].delivered++;m[k].spent+=o.total;}});
  return Object.values(m);
}
function tabSegments(){
  const cs=customerAgg();
  const seg=[["زبونات جدد (طلبية وحدة)",cs.filter(c=>c.orders===1)],
    ["زبونات متكررات (2+)",cs.filter(c=>c.orders>=2)],
    ["أفضل الزبونات (مسلّمة وصرف 6000+)",cs.filter(c=>c.spent>=6000)],
    ["طلبت وما استلمتش",cs.filter(c=>c.orders>0&&c.delivered===0)]];
  const wil={}; cs.forEach(c=>{wil[c.wilaya]=(wil[c.wilaya]||0)+1;});
  adminShell("segments",`<h1 class="adminH">شرائح الزبائن</h1>
  ${seg.map(([t,list])=>`<div class="opCard"><h2>${t} (${list.length})</h2>
    ${list.length?list.slice(0,20).map(c=>`<div class="checkRow"><span class="checkText"><b>${esc(c.name)}</b>
    <small>${esc(c.phone)} · ${c.orders} طلبية · صرفت ${fmt(c.spent)} · ${esc(String(c.wilaya))}</small></span>
    <a class="btn small ghost" target="_blank" href="https://wa.me/${esc(normPhone(c.phone).replace(/^0/,"213"))}">واتساب</a></div>`).join("")
    :`<p class="emptyState">لا توجد في هذه الشريحة بعد.</p>`}</div>`).join("")}
  <div class="opCard"><h2>الزبائن حسب الولاية</h2>${Object.keys(wil).length?barRows(Object.entries(wil).sort((a,b)=>b[1]-a[1])):`<p class="emptyState">لا توجد زبائن بعد.</p>`}</div>`);
}
function tabCollections(){ tabCategories(); }
function tabTransfers(){
  adminShell("transfers",`<h1 class="adminH">تحويلات المخزون</h1>
  ${placeholderCard("تحويل بين مواقع","عندك موقع مخزون واحد الآن (عندك في الدار/المحل)، فلا توجد تحويلات. كي يولي عندك مخزن ثاني، التحويلات تتسجل هنا.")}
  <p><a href="#/admin/inventory">اعرض المخزون الحالي ›</a></p>`);
}
function tabGiftCards(){
  adminShell("gift-cards",`<h1 class="adminH">بطاقات الهدايا</h1>
  ${placeholderCard("بطاقات هدايا مدفوعة مسبقاً","الدفع عند الاستلام ما يدعمش بطاقات مدفوعة مسبقاً بأمان الآن. البديل اللي يعمل: أكواد التخفيض.")}
  <p><a href="#/admin/discounts">روح لأكواد التخفيض ›</a></p>`);
}
function tabContent(){
  adminShell("content",`<h1 class="adminH">المحتوى</h1>
  <div class="opCard"><h2>صفحات المتجر</h2><p>الأسئلة الشائعة والسياسات وصفحات تعريفية تعدّلها من هنا.</p>
  <a class="btn small" href="#/admin/pages">الصفحات والأسئلة ›</a></div>
  <div class="opCard"><h2>القوائم</h2><p>روابط التنقل في المتجر.</p>
  <a class="btn small ghost" href="#/admin/menus">القوائم ›</a></div>`);
}
function tabPages(){
  adminShell("pages",`<h1 class="adminH">الصفحات والأسئلة الشائعة</h1>
  <div class="opCard"><h2>صفحة جديدة / تعديل</h2>
   <div class="row"><label>العنوان</label><input id="pgTitle"></div>
   <div class="row"><label>المحتوى (سطر لكل فقرة، سؤال|جواب للأسئلة)</label><textarea id="pgBody" rows="6"></textarea></div>
   <label><input type="checkbox" id="pgPub" checked> منشورة</label><br>
   <button class="btn" id="pgSave">حفظ الصفحة</button><p id="pgMsg"></p></div>
  ${(A.pages||[]).length?A.pages.map(pg=>`<div class="opCard"><b>${esc(pg.title)}</b>
    <small>${pg.published?"منشورة":"مسودة"}</small><p>${esc(pg.body||"")}</p>
    <button class="btn small danger" data-delpage="${pg.id}">حذف</button></div>`).join("")
    :`<div class="opCard"><p class="emptyState">لا توجد صفحات محفوظة بعد — شغّل schema v5 أولاً، والأسئلة الافتراضية تظهر في المتجر.</p></div>`}`);
  document.getElementById("pgSave").onclick=async()=>{
    const title=document.getElementById("pgTitle").value.trim();
    if(!title)return;
    const {error}=await sb.from("pages").insert({title,body:document.getElementById("pgBody").value,
      published:document.getElementById("pgPub").checked});
    if(error){document.getElementById("pgMsg").textContent="ما تحفظتش — شغّل schema v5 أولاً";return;}
    await loadAdmin(); tabPages();};
  app.querySelectorAll("[data-delpage]").forEach(b=>b.onclick=async()=>{
    await sb.from("pages").delete().eq("id",b.dataset.delpage); await loadAdmin(); tabPages();});
}
function tabMenus(){
  adminShell("menus",`<h1 class="adminH">القوائم</h1>
  <div class="opCard"><h2>قائمة المتجر الحالية</h2>
  <p>المتجر · المفضلة · السلة (ثابتة في التصميم الآن).</p>
  ${placeholderCard("تعديل القوائم","تخصيص روابط القائمة قريباً — الروابط الأساسية تعمل وبلا ما تثقل المتجر.")}</div>`);
}
function tabReports(){
  const byDay={}; A.orders.forEach(o=>{const d=new Date(o.created_at).toLocaleDateString("fr-DZ");
    (byDay[d]=byDay[d]||{n:0,rev:0}); byDay[d].n++; if(o.status==="delivered")byDay[d].rev+=o.total;});
  const prod={}; A.orders.forEach(o=>(o.items||[]).forEach(i=>{prod[i.product]=(prod[i.product]||0)+(i.qty||1);}));
  const src={}; A.orders.forEach(o=>{const u=o.utm||{};const k=u.utm_source||(u.landing?"صفحة هبوط":"مباشر");
    src[k]=(src[k]||0)+1;});
  const ev=t=>A.events.filter(x=>x.type===t).length;
  adminShell("reports",`<h1 class="adminH">التقارير</h1>
  <div class="opCard"><h2>المبيعات عبر الوقت</h2>
  ${Object.keys(byDay).length?`<div style="overflow-x:auto"><table><tr><th>اليوم</th><th>طلبيات</th><th>مداخيل مسلّمة</th></tr>
   ${Object.entries(byDay).slice(-14).map(([d,v])=>`<tr><td>${d}</td><td>${v.n}</td><td>${fmt(v.rev)}</td></tr>`).join("")}</table></div>`
   :`<p class="emptyState">لا توجد مبيعات بعد.</p>`}</div>
  <div class="opCard"><h2>أفضل المنتجات</h2>${Object.keys(prod).length?barRows(Object.entries(prod).sort((a,b)=>b[1]-a[1])):`<p class="emptyState">لا توجد بعد.</p>`}</div>
  <div class="opCard"><h2>الجلسات/الطلبيات حسب المصدر</h2>${barRows([["زيارات",ev("visit")],...Object.entries(src)])}</div>
  <div class="opCard"><h2>قمع التحويل</h2>${barRows([["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],["بدء الطلب",ev("checkout_start")],["طلبية",ev("order")]])}</div>`);
}
function tabMarketingHub(){
  adminShell("marketing-hub",`<h1 class="adminH">التسويق والحملات</h1>
  <div class="opCard"><h2>روابط الحملات</h2><p>ابني رابط إعلان بمصدر واضح وقارن النتائج.</p>
  <a class="btn small" href="#/admin/campaigns">باني روابط UTM ›</a></div>
  <div class="opCard"><h2>الأداء</h2><a class="btn small ghost" href="#/admin/marketing">قمع التحويل والمصادر ›</a></div>`);
}
function tabCampaigns(){
  const base=location.origin+location.pathname;
  adminShell("campaigns",`<h1 class="adminH">روابط الحملات UTM</h1>
  <div class="opCard">
   <div class="row"><label>الصفحة</label><select id="utPage"><option value="">المتجر</option>
   ${(A.landings||[]).filter(l=>l.published).map(l=>`<option value="#/lp/${esc(l.id)}">صفحة هبوط: ${esc(l.title)}</option>`).join("")}</select></div>
   <div class="row"><label>المصدر utm_source</label><input id="utSrc" value="facebook"></div>
   <div class="row"><label>الوسيلة utm_medium</label><input id="utMed" value="cpc"></div>
   <div class="row"><label>الحملة utm_campaign</label><input id="utCamp" value="pack-hiver"></div>
   <button class="btn" id="utBuild">ابني الرابط</button>
   <div class="row"><label>الرابط الواجد للإعلان</label><input id="utOut" readonly></div>
   <button class="btn small ghost" id="utCopy">انسخ الرابط</button><p id="utMsg"></p></div>`);
  const build=()=>{const q=new URLSearchParams({utm_source:document.getElementById("utSrc").value.trim(),
    utm_medium:document.getElementById("utMed").value.trim(),utm_campaign:document.getElementById("utCamp").value.trim()});
    document.getElementById("utOut").value=base+"?"+q+document.getElementById("utPage").value;};
  document.getElementById("utBuild").onclick=build; build();
  document.getElementById("utCopy").onclick=async()=>{build();
    try{await navigator.clipboard.writeText(document.getElementById("utOut").value);
    document.getElementById("utMsg").textContent="تنسخ ✓ حطو في إعلانك";}catch(e){}};
}
function tabAutomations(){
  adminShell("automations",`<h1 class="adminH">الأتمتة</h1>
  ${placeholderCard("رسائل تلقائية","لا توجد إرسال تلقائي للزبونات الآن (يحتاج واتساب Business API). اللي يعمل: قوالب رسائل تنسخها وتبعثها بنفسك.")}
  <p><a href="#/admin/notifications">قوالب الإشعارات ›</a></p>`);
}
function tabDiscounts(){
  adminShell("discounts",`<h1 class="adminH">التخفيضات</h1>
  <div class="opCard"><h2>كود تخفيض جديد</h2>
   <div class="row"><label>الكود</label><input id="dcCode" placeholder="LIL10" style="text-transform:uppercase"></div>
   <div class="row"><label>النوع</label><select id="dcKind"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت دج</option></select></div>
   <div class="row"><label>القيمة</label><input id="dcVal" type="number" value="10"></div>
   <div class="row"><label>أدنى مجموع (اختياري)</label><input id="dcMin" type="number" value="0"></div>
   <button class="btn" id="dcSave">إنشاء الكود</button><p id="dcMsg"></p>
   <p><small>الزبونة تحط الكود في صفحة الطلب، والتخفيض يتنقص من المجموع قبل التوصيل.</small></p></div>
  ${(A.discounts||[]).length?A.discounts.map(d=>`<div class="opCard"><b>${esc(d.code)}</b>
    — ${d.kind==="percent"?d.value+"%":fmt(d.value)} ${d.min_subtotal?"· من "+fmt(d.min_subtotal):""}
    · ${d.active?"يعمل ✓":"موقف"}
    <button class="btn small ghost" data-dctoggle="${d.id}" data-on="${d.active?0:1}">${d.active?"أوقف":"فعّل"}</button>
    <button class="btn small danger" data-dcdel="${d.id}">حذف</button></div>`).join("")
    :`<div class="opCard"><p class="emptyState">لا توجد أكواد بعد — شغّل schema v5 أولاً.</p></div>`}`);
  document.getElementById("dcSave").onclick=async()=>{
    const code=document.getElementById("dcCode").value.trim().toUpperCase();
    const value=Number(document.getElementById("dcVal").value)||0;
    if(!code||!value){document.getElementById("dcMsg").textContent="الكود والقيمة لازمين";return;}
    const {error}=await sb.from("discounts").upsert({code,kind:document.getElementById("dcKind").value,
      value,min_subtotal:Number(document.getElementById("dcMin").value)||0,active:true},{onConflict:"code"});
    if(error){document.getElementById("dcMsg").textContent="ما تخلقش — شغّل schema v5 أولاً";return;}
    await loadAdmin(); tabDiscounts();};
  app.querySelectorAll("[data-dctoggle]").forEach(b=>b.onclick=async()=>{
    await sb.from("discounts").update({active:b.dataset.on==="1"}).eq("id",b.dataset.dctoggle);
    await loadAdmin(); tabDiscounts();});
  app.querySelectorAll("[data-dcdel]").forEach(b=>b.onclick=async()=>{
    await sb.from("discounts").delete().eq("id",b.dataset.dcdel); await loadAdmin(); tabDiscounts();});
}
function settingsCard(tab,title,body){adminShell(tab,`<h1 class="adminH">${title}</h1>${body}`);}
function tabStoreDetails(){
  settingsCard("store-details","تفاصيل المتجر",`<div class="opCard">
   <div class="row"><label>اسم المتجر</label><input id="sdName" value="${esc(A.settings.store_name||"Lil Shopping")}"></div>
   <div class="row"><label>واتساب المتجر</label><input id="sdWa" value="${esc(A.settings.whatsapp||WA)}"></div>
   <div class="row"><label>العملة / المنطقة</label><input value="DZD — الجزائر (Africa/Algiers)" disabled></div>
   <button class="btn" id="sdSave">حفظ</button><p id="sdMsg"></p></div>`);
  document.getElementById("sdSave").onclick=async()=>{
    const {error}=await sb.from("settings").upsert([
      {key:"store_name",value:document.getElementById("sdName").value.trim()},
      {key:"whatsapp",value:document.getElementById("sdWa").value.replace(/\D/g,"")}]);
    document.getElementById("sdMsg").textContent=error?"ما تحفظش":"تحفظ ✓";};
}
function tabLocations(){
  const stock=A.vars.reduce((a,v)=>a+(v.stock||0),0);
  settingsCard("locations","المواقع",`<div class="opCard"><h2>الموقع الرئيسي</h2>
   <p>مخزون واحد عند صاحب المتجر — ${A.vars.length} لون/صنف، مجموع المخزون ${stock}.</p>
   <p><a href="#/admin/inventory">إدارة المخزون ›</a></p></div>
   ${placeholderCard("مواقع إضافية","مخزن/محل ثاني قريباً كي تكبر الخدمة.")}`);
}
function tabShippingZones(){
  const rows=Object.entries(FEES).map(([id,f])=>`<tr><td>${id} ${WILAYAS[id-1]||""}</td><td>${fmt(f[0])}</td><td>${f[1]?fmt(f[1]):"غير متوفر"}</td></tr>`).join("");
  settingsCard("shipping-zones","مناطق وأسعار الشحن",`<div class="opCard">
   <p>أسعار DHD الحية لكل ولاية (دار / مكتب). الولايات الغائبة (50، 54، 56) توصيلها يدوي يتأكد في واتساب.
   رسم الإرجاع ${fmt(RETURN_FEE)} للطرد.</p>
   <div style="overflow-x:auto"><table><tr><th>الولاية</th><th>للدار</th><th>للمكتب</th></tr>${rows}</table></div></div>`);
}
function tabTaxes(){
  settingsCard("taxes","الضرائب",`<div class="opCard"><h2>الدفع عند الاستلام</h2>
   <p>الأسعار في المتجر نهائية للزبونة (منتج + توصيل)، ولا توجد ضريبة مضافة في صفحة الطلب.
   الالتزامات الجبائية تاع نشاطك (تصريح/بطاقة مقاول ذاتي إذا درتها) تتحسب برا المنصة — استشر محاسب كي تكبر المبيعات.</p></div>`);
}
function tabCheckoutSettings(){
  settingsCard("checkout-settings","إعدادات الطلب",`<div class="opCard">
   <p>الطلب: اسم، هاتف جزائري متحقق منو، ولاية، توصيل مكتب/دار، بلدية من قائمة DHD، عنوان اختياري، كود تخفيض اختياري.
   التأكيد بالهاتف قبل الإرسال، والدفع عند الاستلام.</p>
   <p><a href="#/admin/discounts">أكواد التخفيض ›</a> · <a href="#/admin/spam-protection">الحماية من السبام ›</a></p></div>`);
}
function tabNotifications(){
  const tpls=[["تأكيد الطلب","مرحباً {الاسم}، معك متجر Lil Shopping 🌸 وصلنا طلبك {المنتج} بمجموع {المجموع} دج شاملاً التوصيل. هل نؤكده الآن؟"],
   ["تم الشحن","مرحباً {الاسم}، تم شحن طلبك مع DHD، ورقم التتبع {التتبع}. المبلغ عند الاستلام {المجموع} دج."],
   ["إعادة الاتصال","مرحباً {الاسم}، حاولنا الاتصال بك لتأكيد طلبك في Lil Shopping. متى يناسبك أن نتصل بك مرة أخرى؟"]];
  settingsCard("notifications","الإشعارات",`<div class="opCard"><h2>قوالب واتساب (انسخها وأرسلها بنفسك)</h2>
   ${tpls.map(([t,b],i)=>`<div class="row"><label>${t}</label><textarea id="tpl${i}" rows="3">${esc(b)}</textarea>
   <button class="btn small ghost" data-copytpl="${i}">نسخ القالب</button></div>`).join("")}
   <p id="tplMsg"></p><p><small>الإرسال التلقائي يحتاج WhatsApp Business API — غير مفعّل بعد.</small></p></div>`);
  app.querySelectorAll("[data-copytpl]").forEach(b=>b.onclick=async()=>{
    try{await navigator.clipboard.writeText(document.getElementById("tpl"+b.dataset.copytpl).value);
    document.getElementById("tplMsg").textContent="تم نسخ القالب ✓";}catch(e){}});
}
function tabUsers(){
  settingsCard("users","المستخدمون والصلاحيات",`<div class="opCard"><h2>صاحب المتجر</h2>
   <p>دخول واحد فقط الآن (إيميلك وكلمة السر في Supabase Auth) — اللوحة تظهر غير ليك، والزبونات ياعرضوا المنتجات فقط.</p></div>
   ${placeholderCard("فريق بصلاحيات","حسابات للفريق (تأكيد طلبيات برك، بلا مالية) قريباً كي تحتاج معاون.")}`);
}
function tabPolicies(){
  settingsCard("policies","السياسات",`<div class="opCard"><h2>سياسة التوصيل والتبديل الحالية</h2>
   <p>الدفع عند الاستلام. يتم تأكيد كل طلب عبر الهاتف قبل الإرسال. يُستبدل المنتج إذا وصل بلون خاطئ أو به عيب في الصنع خلال 24 ساعة من الاستلام مع إرفاق صورة عبر واتساب.</p>
   <p>عدّل نصوص السياسات والأسئلة من <a href="#/admin/pages">الصفحات والأسئلة ›</a></p></div>`);
}


function tabSettings(){
  adminShell("settings", `<h1 class="adminH">الإعدادات</h1>
    <div class="summary">
      <div class="row"><label>رقم واتساب المتجر (بصيغة دولية بلا +)</label>
        <input id="setWa" value="${esc(A.settings.whatsapp||WA)}"></div>
      <div class="row"><label>Facebook Pixel ID (خليه فارغ إذا ما عندكش)</label>
        <input id="setPixel" value="${esc(A.settings.meta_pixel_id||PIXEL_ID)}"></div>
      <button class="btn" id="saveSettings">حفظ الإعدادات</button>
      <p>بكسلات تيك توك وقوقل وسناب تلقاهم في <a href="#/admin/pixels">البكسلات والتتبع</a>.
      يبداو يخدمو من الزيارة الجاية للمتجر بعد الحفظ.</p></div>
    ${dhdTokenCard()}
    <div class="summary"><h3>مفتاح الذكاء الاصطناعي (اختياري)</h3>
      <p>إذا حطيت مفتاح OpenAI، توليد صفحات الهبوط يكون بنموذج لغوي من صورة المنتج.
      بلا مفتاح، التوليد ذكي بقالب من بيانات المنتج — يعمل عادي وبلا تكلفة.</p>
      <div class="row"><label>مفتاح AI API</label>
        <input id="setAiKey" type="password" autocomplete="off"
          placeholder="${A.aiKeySaved?"•••••••• (محفوظ — اكتب مفتاح جديد للتبديل)":"الصق المفتاح هنا (اختياري)"}"></div>
      <p class="${A.aiKeySaved?"ok":""}">${A.aiKeySaved?"المفتاح محفوظ ✓":"لا يوجد مفتاح — التوليد بالقالب"}</p>
      <button class="btn" id="saveAiKey">حفظ مفتاح AI</button>
      ${A.aiKeySaved?`<button class="btn small danger" id="clearAiKey">مسح المفتاح</button>`:""}
      <p>المفتاح يتحفظ في قاعدة بياناتك وما يبانش للزبونات. ما تبعثوش في المحادثة.</p></div>
    <div class="summary"><h3>صورة الروب</h3>
      <p class="err">صورة الروب الحالية placeholder (صورة الباك). ابعث صورة الروب الحقيقية لـClaude
      باش تتحط في assets وتتبدل في المنتج.</p></div>`);
  document.getElementById("saveSettings").onclick=async()=>{
    const rows=[{key:"whatsapp",value:document.getElementById("setWa").value.replace(/\D/g,"")},
                {key:"meta_pixel_id",value:document.getElementById("setPixel").value.trim()}];
    const {error}=await sb.from("settings").upsert(rows);
    if(error){ alert("ما تحفظتش — شغّل schema v2 أولاً"); return; }
    WA=rows[0].value||WA; applyWa(); A.settings.whatsapp=WA; A.settings.meta_pixel_id=rows[1].value;
    PIXEL_ID=rows[1].value; TRACK.meta=PIXEL_ID;
    alert("تحفظت الإعدادات"); };
  bindDhdTokenForm(tabSettings);
  document.getElementById("saveAiKey").onclick=async()=>{
    const input=document.getElementById("setAiKey"), value=input.value.trim();
    if(!value){alert("الصق مفتاح AI أولاً");return;}
    const {error}=await sb.from("settings").upsert({key:"ai_api_key",value});
    input.value="";
    if(error){alert("ما تحفظش — شغّل schema v2 أولاً");return;}
    A.aiKeySaved=true; alert("تحفظ مفتاح AI ✓"); tabSettings(); };
  const clearAi=document.getElementById("clearAiKey");
  if(clearAi) clearAi.onclick=async()=>{
    if(!confirm("تمسح مفتاح AI؟ التوليد يرجع للقالب الذكي."))return;
    const {error}=await sb.from("settings").delete().eq("key","ai_api_key");
    if(error){alert("ما تمسحش");return;}
    A.aiKeySaved=false; tabSettings(); };
}


/* ===== خصوصية لوحة التحكم =====
   لا يوجد أي رابط للوحة في واجهة الزبونات (متجر/هبوط/فوتر) — الدخول
   بالرابط المباشر #/admin برك، وغير إيميل صاحب المتجر يقدر يدخل.
   أي حساب آخر يتسجل خروجو مباشرة. الجلسة تتسكر وحدها بعد 30 دقيقة
   بلا نشاط. زيادة: عطّل التسجيلات الجديدة وفعّل 2FA في Supabase Auth
   (اعرض README — خطوة في لوحة Supabase). */
const OWNER_EMAIL = "khalilmailbi600@gmail.com";
const ADMIN_IDLE_MS = 30*60*1000;
let adminIdleTimer = null;
const isOwnerSession = session =>
  !!session && String((session.user||{}).email||"").trim().toLowerCase() === OWNER_EMAIL;
async function adminSignOut(){
  stopAdminIdleTimer(); stopNewOrderPolling();
  try{ await sb.auth.signOut(); }catch(e){}
  A=null; dhdAutoSyncDone=false;
}
function stopAdminIdleTimer(){
  if (adminIdleTimer){ clearTimeout(adminIdleTimer); adminIdleTimer=null; }
}
function armAdminIdleTimer(){
  stopAdminIdleTimer();
  adminIdleTimer = setTimeout(async()=>{
    await adminSignOut();
    if (location.hash.startsWith("#/admin")){
      viewAdmin("");
      setTimeout(()=>{ const e=document.getElementById("lerr");
        if(e) e.textContent="تسكرت الجلسة بعد 30 دقيقة بلا نشاط — عاود الدخول"; },50);
    }
  }, ADMIN_IDLE_MS);
}
["click","keydown","touchstart","scroll"].forEach(ev=>
  document.addEventListener(ev, ()=>{
    if (adminIdleTimer && location.hash.startsWith("#/admin")) armAdminIdleTimer();
  }, {passive:true}));

async function viewAdmin(tab){
  if (!sb){ app.innerHTML = `<h1>لوحة التحكم</h1><p class="err">Supabase ليس مربوط بعد: عمّر SUPABASE_URL و SUPABASE_ANON_KEY في config.js (اعرض README).</p>`; return; }
  const {data:{session}} = await sb.auth.getSession();
  if (session && !isOwnerSession(session)){
    await adminSignOut();
    app.innerHTML = `<h1>دخول صاحب المتجر</h1>
      <p class="err">هذا الحساب ليس حساب صاحب المتجر — الدخول مرفوض وتسجل الخروج.</p>
      <p><a class="btn" href="#/">رجوع للمتجر</a></p>`;
    return;
  }
  if (!session){
    app.innerHTML = `<h1>دخول صاحب المتجر</h1><form id="login">
      <div class="row"><label>الإيميل</label><input name="email" type="email" required></div>
      <div class="row"><label>كلمة السر</label><input name="password" type="password" required></div>
      <p class="err" id="lerr"></p><button class="btn">دخول</button></form>`;
    document.getElementById("login").onsubmit = async e => { e.preventDefault();
      const fd = new FormData(e.target);
      const {error} = await sb.auth.signInWithPassword({email:fd.get("email"), password:fd.get("password")});
      if (error) document.getElementById("lerr").textContent = "بيانات الدخول غير صحيحة";
      else { A=null; viewAdmin(tab); } }; // viewAdmin يتحقق من إيميل المالك ويخرّج أي حساب آخر
    return;
  }
  if (!A) await loadAdmin();
  armAdminIdleTimer(); // خروج تلقائي بعد 30 دقيقة بلا نشاط
  startNewOrderPolling();
  // مزامنة حالة DHD وحدها مرة وحدة عند دخول اللوحة (إذا المفتاح محفوظ
  // وكاين طرود في الطريق) — بصمت، الفشل ما يوقفش اللوحة
  if (!dhdAutoSyncDone){
    dhdAutoSyncDone = true;
    if (A.dhdTokenSaved &&
        A.orders.some(x=>x.tracking&&["confirmed","shipped"].includes(x.status))){
      const synced = await syncDhdStatuses(true);
      if (synced && synced.updated) await loadAdmin();
    }
  }
  ({"":tabToday, orders:tabOrders, tracking:tabTracking, customers:tabCustomers,
    spam:tabSpam, products:tabProducts, categories:tabCategories, offers:tabOffers,
    appearance:tabAppearance, abtest:tabAbTest, inventory:()=>tabInventory("inventory"),
    "settings-inventory":()=>tabInventory("settings-inventory"),
    finance:tabFinance, stats:tabStats, "team-performance":tabTeamPerformance,
    marketing:tabMarketing, team:tabTeam, shipping:tabShipping,
    apps:tabApps, import:tabImport, landings:tabLandings, settings:tabSettings,
    pixels:tabPixels, domains:tabDomains, plan:tabPlan, statuses:tabStatuses,
    "spam-protection":tabSpamProtection, drafts:tabDrafts, abandoned:tabAbandoned,
    segments:tabSegments, collections:tabCollections, transfers:tabTransfers,
    "gift-cards":tabGiftCards, content:tabContent, pages:tabPages, menus:tabMenus,
    reports:tabReports, "marketing-hub":tabMarketingHub, campaigns:tabCampaigns,
    automations:tabAutomations, discounts:tabDiscounts, "store-details":tabStoreDetails,
    locations:tabLocations, "shipping-zones":tabShippingZones, taxes:tabTaxes,
    "checkout-settings":tabCheckoutSettings, notifications:tabNotifications,
    users:tabUsers, policies:tabPolicies, reviews:tabReviews}[tab] || tabToday)();
}

let firstRoute=true;
async function route(){
  const h = location.hash || "#/";
  if(firstRoute) firstRoute=false;
  else if(!h.startsWith("#/admin")) pixel("PageView");
  if (h.startsWith("#/lp/")) viewLanding(decodeURIComponent(h.split("/")[2]||""));
  else if (h.startsWith("#/product/")) viewProduct(h.split("/")[2]);
  else if (h === "#/cart") viewCart();
  else if (h === "#/checkout") viewCheckout();
  else if (h === "#/track") viewTrack();
  else if (h === "#/favorites"){ shopState.favOnly=true; viewHome(); }
  else if (h.startsWith("#/admin")) viewAdmin(h.split("/")[2] || "");
  else { if(h==="#/") shopState.favOnly=false; viewHome(); }
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);
/* PWA: تثبيت المنصة كتطبيق + Service Worker للإشعارات والسرعة */
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  navigator.serviceWorker.register("sw.js").catch(()=>{});
window.addEventListener("beforeinstallprompt", e=>{
  e.preventDefault(); deferredInstall=e;
  const b=document.getElementById("installApp"); if(b) b.hidden=false;
  const a=document.getElementById("installAppAdmin"); if(a) a.hidden=false; });
window.addEventListener("appinstalled", ()=>{ deferredInstall=null;
  const b=document.getElementById("installApp"); if(b) b.hidden=true; });
document.addEventListener("DOMContentLoaded", ()=>{
  const b=document.getElementById("installApp");
  if (b) b.onclick=async()=>{ if(!deferredInstall) return;
    deferredInstall.prompt(); await deferredInstall.userChoice;
    deferredInstall=null; b.hidden=true; }; });
loadData().then(()=>{ saveCart(); route();
  if(!sessionStorage.getItem("lil_visited")){ sessionStorage.setItem("lil_visited","1"); trackEvent("visit"); } });
