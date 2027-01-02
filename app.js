"use strict";
/* LILMA — منصة واحدة: متجر + لوحة تحكم (Supabase)
 ملاحظة: صورة الروب (robe-std) إنها placeholder بصورة الباك مؤقتاً —
 خليل يجب يرسل صورة الروب الحقيقية ونستبدلها في assets + variants.image_url. */
const CFG = window.LIL_CONFIG || {};
const configured = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-PROJECT") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const sb = configured && window.supabase ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
let WA = CFG.WHATSAPP || "213673557402";
let PIXEL_ID = CFG.META_PIXEL_ID || "";
/* بكسلات التتبع: الـIDs توضع من لوحة التحكم (settings) — لا يوجد أي ID مكتوب في الكود.
 كل منصة تُحمّل فقط إذا كان الـID الخاص بها موضوع. */
const TRACK = {meta:PIXEL_ID, tiktok:"", google:"", snap:"", pinterest:"", x:"", linkedin:"", gtm:""};
/* v29: صور بانر الواجهة التي اختارها المالك — ليست صور منتجات للبيع،
 ولا تُستبدل تلقائيًا بصور المنتجات أو المتغيرات. */
const HERO_BANNER_IMAGES=["assets/banner-lilma.webp",
 "assets/banner-robe-purple.webp","assets/banner-bag-black.webp",
 "assets/banner-robe-blue.webp","assets/banner-bag-beige.webp",
 "assets/banner-robe-burgundy.webp","assets/banner-bag-brown.webp",
 "assets/banner-robe-teal.webp","assets/banner-robe-black.webp"];
const PUBLIC_SETTING_KEYS = ["whatsapp","store_name","meta_pixel_id","tiktok_pixel_id",
 "google_measurement_id","snapchat_pixel_id","turnstile_site_key",
 "store_theme","theme_primary","theme_accent","theme_bg","announcement",
 "free_delivery_threshold","weight_fee_per_kg","checkout_fields",
 "popup_enabled","popup_title","popup_text","popup_code",
 "seo_title","seo_description","inspect_before_pay","preparation_time","store_editor",
 "payment_methods","currencies","seo_redirects","delivery_companies","flash_sale_end",
 "collections_v31","bundles_v31","lead_form_v31","track_scan_enabled","track_upload_enabled",
 "pinterest_pixel_id","x_pixel_id","linkedin_partner_id","gtm_id","category_icons_v34","referral_v34","human_verify_v37"];
let TURNSTILE_SITE_KEY = "";
/* v13: إعدادات متجر عامة (توصيل مجاني/وزن/حقول طلب/نافذة عرض/SEO) */
const STORE_CFG={freeThreshold:0,weightFeePerKg:0,checkoutFields:[],
 popupEnabled:false,popupTitle:"",popupText:"",popupCode:"",
 seoTitle:"",seoDescription:"",inspectBeforePay:false,announcement:"",preparationTime:"",
 paymentMethods:null,currencies:[],seoRedirects:[],deliveryCompanies:[],flashSaleEnd:"",
 collections:[],bundles:[],leadForm:null,trackScan:true,trackUpload:true,categoryIcons:{},referral:null,humanVerify:{enabled:true,mode:'both',tolerance:7}};
/* ===== محرر المتجر (v17): كل واجهة العميل من settings.store_editor =====
 JSON واحد عام (دون أسرار) يعدّله المالك من اللوحة ← محرر المتجر،
 وينعكس في الرئيسية/المنتج/الهبوط/إتمام الطلب/التذييل. المفاتيح القديمة
 (store_name/announcement/store_theme/theme colors/whatsapp) تبقى مرآة متوافقة. */
const EDITOR_SECTION_DEFS=[
 ["hero","الواجهة الرئيسية"],["categories","التصنيفات بالأيقونات"],["collections","المجموعات"],["featured","المنتجات"],
 ["bestsellers","منتجات مختارة"],["newarrivals","وصل حديثاً"],["bundles","حزم وعروض مجمعة"],
 ["offers","العروض / المتوفر"],["flash","تخفيضات سريعة"],["trustbar","شارات الثقة"],
 ["textbanner","نص تعريفي"],["video","فيديو تعريفي"],["reviews","آراء العملاء"],["blog","المدونة"],
 ["social","روابط التواصل"],["deliveryinfo","معلومات التوصيل والدفع"],["faq","الأسئلة والسياسات"],
 ["leadform","استمارة الاهتمام"],["newsletter","النشرة البريدية"]];
const EDITOR_NEW_SECTIONS=["categories","bestsellers","newarrivals","flash","trustbar","textbanner","video","social","deliveryinfo"];
const EDITOR_FONTS={
 "":"خط القالب",
 system:"system-ui,'Segoe UI',Tahoma,Arial,sans-serif",
 tahoma:"Tahoma,Arial,sans-serif",
 arial:"Arial,Tahoma,sans-serif",
 georgia:"Georgia,'Times New Roman',Tahoma,serif",
 serif:"'Times New Roman',Georgia,Tahoma,serif",
 verdana:"Verdana,Tahoma,Arial,sans-serif"};
const EDITOR_DEFAULTS={
 identity:{name:"LILMA",logo:"assets/logo-lilma.png",favicon:"assets/logo-lilma.png"},
 nav:{shop:"المتجر",favorites:"المفضلة",blog:"المدونة",track:"تتبع طلبك",cart:"السلة"},
 announcement:{text:"الدفع عند الاستلام — التوصيل متوفر، ويظهر السعر الإجمالي قبل الطلب",visible:true},
 welcomeCoupon:{visible:true,code:"WELCOME10",text:"كوبون ترحيبي لأول طلب"},
 splash:{cards:[
 {image:"assets/banner-robe-purple.webp",label:"روب قطيفة"},
 {image:"assets/banner-bag-beige.webp",label:"باك الشتاء"},
 {image:"assets/banner-robe-burgundy.webp",label:"تشكيلة جديدة"}]},
 hero:{title:"LILMA",subtitle:"ملابس — الدفع عند الاستلام في جميع الولايات",
 image:"assets/logo-lilma.png",buttonText:"تسوق الآن",buttonLink:"#/featured",
 badge:"الدفع عند الاستلام · التوصيل إلى جميع الولايات",
 bannerImages:[...HERO_BANNER_IMAGES],bannerAutoplay:true,bannerSpeed:3.2,
 showLogo:true,showTitle:true,showSubtitle:true,showBadge:true,
 badges:["الدفع عند الاستلام","تأكيد بالهاتف قبل الإرسال","السعر الإجمالي يظهر قبل الطلب","التوصيل إلى المكتب أو إلى المنزل"]},
 sections:EDITOR_SECTION_DEFS.map(([id],i)=>({id,
 title:{hero:"",categories:"تسوق حسب التصنيف",collections:"تسوق حسب المجموعة",featured:"كل المنتجات",
 bestsellers:"منتجات مختارة",newarrivals:"وصل حديثاً",bundles:"حزم مجمعة بسعر واحد",offers:"متوفر الآن",
 flash:"تخفيضات سريعة",trustbar:"لماذا تطلب منا؟",textbanner:"عن متجرنا",video:"شاهد متجرنا",
 social:"تابعنا",deliveryinfo:"التوصيل والدفع",leadform:"اطلب إشعاراً بالجديد",
 reviews:"آراء العملاء",blog:"من المدونة",faq:"أسئلة شائعة",newsletter:"النشرة البريدية"}[id],
 visible:!EDITOR_NEW_SECTIONS.includes(id),order:i})),
 extra:{textTitle:"",textBody:"",videoUrl:"",deliveryText:""},
 footer:{text:"الدفع عند الاستلام، تأكيد بالهاتف قبل الإرسال.",
 links:[{label:"تتبع طلبك",url:"#/track"},{label:"المدونة",url:"#/blog"}],
 social:[],copyright:"© {year} {store} — جميع الحقوق محفوظة"},
 contact:{phone:"",email:"",address:"",whatsapp:"",whatsappLabel:"تواصل معنا عبر واتساب"},
 policies:{
 delivery:"الدفع عند الاستلام، ويتم تأكيد كل طلب عبر الهاتف قبل الإرسال. تختلف رسوم ومدة التوصيل بحسب الولاية وطريقة التوصيل (إلى المكتب أو إلى المنزل)، ويظهر السعر الإجمالي قبل تأكيد الطلب.",
 returns:"يُستغيّر المنتج إذا وصل بلون خاطئ أو به عيب في الصنع خلال 24 ساعة من الاستلام، مع إرفاق صورة عبر واتساب. لا يوجد استرجاع عام بعد الاستعمال.",
 privacy:"نستعمل الاسم ورقم الهاتف والعنوان فقط لتأكيد الطلب وتوصيله، ولا نبيع بيانات العملاء."},
 faq:[
 {q:"كيف أطلب؟",a:"اختر المنتج واللون والمقاس، ثم املأ الاسم ورقم الهاتف والولاية والبلدية وأكد الطلب. سنتصل بك للتأكيد قبل الإرسال."},
 {q:"كيف أدفع؟",a:"الدفع عند الاستلام نقداً عند وصول المنتج إليك. لا يوجد دفع مسبق."},
 {q:"كم تبلغ رسوم التوصيل؟",a:"تختلف رسوم التوصيل بحسب الولاية وطريقة التوصيل (إلى المكتب أو إلى المنزل)، ويظهر السعر الإجمالي في استمارة الطلب قبل التأكيد."},
 {q:"متى يصلني الطلب؟",a:"تختلف مدة التوصيل بحسب الولاية شركة التوصيل، وسنؤكد معك عبر الهاتف قبل الإرسال."},
 {q:"ماذا أفعل إذا وصلني لون خاطئ أو منتج به عيب؟",a:"تواصل معنا عبر واتساب خلال 24 ساعة مع إرفاق صورة، وسنستغيّر المنتج أو نجد حلاً مناسباً."}],
 trust:[
 {icon:"💵",title:"الدفع عند الاستلام",subtitle:"لا دفع مسبق"},
 {icon:"📞",title:"تأكيد بالهاتف",subtitle:"قبل إرسال الطلب"},
 {icon:"🚚",title:"مكتب أو منزل",subtitle:"حسب ولايتك وبلديتك"},
 {icon:"↩️",title:"استبدال العيب",subtitle:"لون خاطئ أو عيب خلال 24 ساعة"}],
 productLabels:{buyNow:"اشترِ الآن — الدفع عند الاستلام",buyNowShort:"اشترِ الآن",
 addCart:"أضف إلى السلة",chooseOptions:"اختر الخيارات أولاً",quantity:"الكمية",
 deliveryTitle:"🚚 احسب التوصيل لولايتك",related:"أكمل طلبك — قد يعجبك أيضاً",
 description:"الوصف",info:"معلومات إضافية",shipping:"التوصيل والاسترجاع",reviews:"الآراء",
 available:"متوفر",soldOut:"نفد المخزون",orderNow:"اطلب الآن",details:"عرض التفاصيل"},
 checkoutLabels:{title:"إتمام الطلب — الدفع عند الاستلام",name:"الاسم الكامل",phone:"رقم الهاتف",
 email:"البريد الإلكتروني (اختياري — لتأكيد الطلب)",wilaya:"الولاية",deliveryType:"طريقة التوصيل",
 desk:"إلى المكتب",home:"إلى المنزل",commune:"البلدية",
 address:"العنوان (اختياري، وهو مهم للتوصيل إلى المنزل)",
 coupon:"هل لديك رمز تخفيض؟ اضغط هنا",summary:"ملخص الطلب",
 submit:"أكد الطلب — الدفع عند الاستلام",total:"المجموع عند الاستلام",delivery:"التوصيل"},
 appearance:{theme:"",primary:"",accent:"",bg:"",font:"",headingFont:""},
 currency:"دج",preparationTime:"",
 newsletter:{title:"النشرة البريدية",text:"اشترك ليصلك جديد المنتجات والعروض الحقيقية.",
 placeholder:"بريدك الإلكتروني",button:"اشترك"}};
function editorClone(x){ return JSON.parse(JSON.stringify(x)); }
function editorMerge(base,raw){
 if(Array.isArray(base)) return Array.isArray(raw)?raw:editorClone(base);
 if(base&&typeof base==="object"){
 const out={};
 Object.keys(base).forEach(k=>{ out[k]=editorMerge(base[k],raw&&typeof raw==="object"?raw[k]:undefined); });
 return out;
 }
 return raw===undefined||raw===null?base:raw;
}
const editorText=(v,max)=>String(v??"").slice(0,max||500);
function editorSafeUrl(v,fallback){
 const u=String(v||"").trim();
 if(!u) return fallback||"";
 if(/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(u)) return u.slice(0,900000);
 if(/^(https?:\/\/|mailto:|tel:|#\/|assets\/|\/)/i.test(u)) return u.slice(0,2000);
 return fallback||"";
}
function normalizeStoreEditor(raw){
 let parsed=raw;
 if(typeof raw==="string"){ try{parsed=JSON.parse(raw||"{}");}catch(e){parsed={};} }
 const c=editorMerge(EDITOR_DEFAULTS,parsed||{});
 c.identity.name=editorText(c.identity.name,80)||"LILMA";
 c.identity.logo=editorSafeUrl(c.identity.logo,"assets/logo-lilma.png");
 c.identity.favicon=editorSafeUrl(c.identity.favicon,c.identity.logo);
 Object.keys(c.nav).forEach(k=>c.nav[k]=editorText(c.nav[k],40)||EDITOR_DEFAULTS.nav[k]);
 c.announcement.text=editorText(c.announcement.text,240);
 c.announcement.visible=c.announcement.visible!==false;
 c.welcomeCoupon.visible=c.welcomeCoupon.visible!==false;
 c.welcomeCoupon.code=editorText(c.welcomeCoupon.code,30).toUpperCase();
 c.welcomeCoupon.text=editorText(c.welcomeCoupon.text,120);
 c.splash.cards=(Array.isArray(c.splash.cards)?c.splash.cards:[]).slice(0,3)
 .map((x,i)=>({image:editorSafeUrl(x&&x.image,EDITOR_DEFAULTS.splash.cards[i].image),
 label:editorText(x&&x.label,40)||EDITOR_DEFAULTS.splash.cards[i].label}));
 while(c.splash.cards.length<3)c.splash.cards.push({...EDITOR_DEFAULTS.splash.cards[c.splash.cards.length]});
 ["title","subtitle","buttonText","badge"].forEach(k=>c.hero[k]=editorText(c.hero[k],k==="subtitle"?300:160));
 c.hero.image=editorSafeUrl(c.hero.image,c.identity.logo);
 c.hero.buttonLink=editorSafeUrl(c.hero.buttonLink,"#/");
 c.hero.bannerImages=(Array.isArray(c.hero.bannerImages)?c.hero.bannerImages:[])
 .map(x=>editorSafeUrl(x,"")).filter(Boolean).slice(0,12);
 c.hero.bannerAutoplay=c.hero.bannerAutoplay!==false;
 c.hero.bannerSpeed=Math.min(10,Math.max(1.5,Number(c.hero.bannerSpeed)||3.2));
 ["showLogo","showTitle","showSubtitle","showBadge"].forEach(k=>c.hero[k]=c.hero[k]!==false);
 c.hero.badges=(Array.isArray(c.hero.badges)?c.hero.badges:[])
 .map(x=>editorText(x,80)).filter(Boolean).slice(0,8);
 const seen=new Set(), sections=[];
 (Array.isArray(c.sections)?c.sections:[]).forEach(s=>{
 if(!s||seen.has(s.id)||!EDITOR_SECTION_DEFS.some(([id])=>id===s.id))return;
 seen.add(s.id); sections.push({id:s.id,title:editorText(s.title,80),
 visible:s.visible!==false,order:sections.length}); });
 EDITOR_SECTION_DEFS.forEach(([id],defIdx)=>{ if(!seen.has(id)){
 const d=EDITOR_DEFAULTS.sections.find(x=>x.id===id);
 // قسم جديد (v31) يدخل في موضعه المقصود لا في آخر الصفحة
 sections.splice(Math.min(defIdx,sections.length),0,{...d}); } });
 sections.forEach((sec,i)=>sec.order=i);
 c.sections=sections;
 const linkList=a=>(Array.isArray(a)?a:[]).map(x=>({label:editorText(x&&x.label,60),
 url:editorSafeUrl(x&&x.url,"")})).filter(x=>x.label&&x.url).slice(0,12);
 c.footer.text=editorText(c.footer.text,500);
 c.footer.copyright=editorText(c.footer.copyright,160);
 c.footer.links=linkList(c.footer.links); c.footer.social=linkList(c.footer.social);
 ["phone","email","address","whatsappLabel"].forEach(k=>c.contact[k]=editorText(c.contact[k],160));
 c.contact.whatsapp=String(c.contact.whatsapp||"").replace(/\D/g,"").slice(0,15);
 ["delivery","returns","privacy"].forEach(k=>c.policies[k]=editorText(c.policies[k],2000));
 c.faq=(Array.isArray(c.faq)?c.faq:[]).map(x=>({q:editorText(x&&x.q,200),
 a:editorText(x&&x.a,1000)})).filter(x=>x.q&&x.a).slice(0,20);
 c.trust=(Array.isArray(c.trust)?c.trust:[]).map(x=>({icon:editorText(x&&x.icon,8),
 title:editorText(x&&x.title,80),subtitle:editorText(x&&x.subtitle,120)}))
 .filter(x=>x.title).slice(0,8);
 Object.keys(c.productLabels).forEach(k=>c.productLabels[k]=
 editorText(c.productLabels[k],100)||EDITOR_DEFAULTS.productLabels[k]);
 Object.keys(c.checkoutLabels).forEach(k=>c.checkoutLabels[k]=
 editorText(c.checkoutLabels[k],120)||EDITOR_DEFAULTS.checkoutLabels[k]);
 c.appearance.theme=String(c.appearance.theme||"");
 ["primary","accent","bg"].forEach(k=>c.appearance[k]=
 /^#[0-9a-fA-F]{6}$/.test(String(c.appearance[k]||""))?c.appearance[k]:"");
 ["font","headingFont"].forEach(k=>{ if(!(c.appearance[k] in EDITOR_FONTS))c.appearance[k]=""; });
 c.currency="دج";
 c.preparationTime=editorText(c.preparationTime,80);
 ["title","text","placeholder","button"].forEach(k=>c.newsletter[k]=editorText(c.newsletter[k],300));
 c.extra=c.extra&&typeof c.extra==="object"?c.extra:{};
 ["textTitle","textBody","deliveryText"].forEach(k=>c.extra[k]=editorText(c.extra[k],1000));
 c.extra.videoUrl=editorSafeUrl(c.extra.videoUrl,"");
 return c;
}
let EDITOR=normalizeStoreEditor(null);
const editorSection=id=>EDITOR.sections.find(s=>s.id===id)||{id,title:"",visible:true};
function renderStoreFooter(){
 const foot=document.getElementById("storeFooter"); if(!foot)return;
 const c=EDITOR, contact=[];
 if(c.contact.phone)contact.push(`<a href="tel:${esc(c.contact.phone.replace(/[^\d+]/g,""))}" dir="ltr">${esc(c.contact.phone)}</a>`);
 if(c.contact.email)contact.push(`<a href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a>`);
 if(c.contact.address)contact.push(`<span>${esc(c.contact.address)}</span>`);
 const links=c.footer.links.map(x=>`<a href="${esc(x.url)}"
 ${/^https?:/i.test(x.url)?'target="_blank" rel="noopener"':""}>${esc(x.label)}</a>`).join(" · ");
 const social=c.footer.social.map(x=>`<a class="socialLink" href="${esc(x.url)}"
 target="_blank" rel="noopener">${esc(x.label)}</a>`).join(" ");
 foot.innerHTML=`<div class="footerBrand"><img src="${esc(c.identity.logo)}" alt="">
 <b>${esc(c.identity.name)}</b></div>
 ${c.footer.text?`<p>${esc(c.footer.text)}</p>`:""}
 ${contact.length?`<p class="footerContact">${contact.join(" · ")}</p>`:""}
 ${links?`<p class="footerLinks">${links}</p>`:""}
 ${social?`<p class="footerSocial">${social}</p>`:""}
 <p><a id="waFooter" target="_blank" rel="noopener" href="https://wa.me/${esc(WA)}">${esc(c.contact.whatsappLabel)}</a></p>
 ${c.footer.copyright?`<p class="footerCopy">${esc(c.footer.copyright
 .replace(/\{year\}/g,new Date().getFullYear()).replace(/\{store\}/g,c.identity.name))}</p>`:""}`;
}
function applyStoreEditor(raw,opts){
 EDITOR=normalizeStoreEditor(raw);
 const c=EDITOR, o=opts||{};
 STORE_CFG.announcement=c.announcement.text;
 STORE_CFG.preparationTime=c.preparationTime;
 if(c.contact.whatsapp) WA=c.contact.whatsapp;
 const brand=document.querySelector(".brand span");
 if(brand)brand.textContent=c.identity.name;
 const logo=document.getElementById("storeLogo");
 if(logo){logo.src=c.identity.logo;logo.alt=c.identity.name;}
 const fav=document.getElementById("siteFavicon"); if(fav)fav.href=c.identity.favicon;
 const touch=document.getElementById("siteTouchIcon"); if(touch)touch.href=c.identity.favicon;
 const og=document.querySelector('meta[property="og:image"]');
 if(og)og.setAttribute("content",c.identity.logo);
 document.querySelectorAll("[data-nav-label]").forEach(el=>{
 const v=c.nav[el.dataset.navLabel]; if(v)el.textContent=v; });
 const install=document.getElementById("installApp");
 if(install)install.textContent="تثبيت تطبيق "+c.identity.name;
 if(o.appearance!==false){
 if(c.appearance.theme||c.appearance.primary)
 applyTheme(c.appearance.theme||STORE_THEME,
 {primary:c.appearance.primary,accent:c.appearance.accent,bg:c.appearance.bg});
 const rootEl=document.documentElement;
 if(c.appearance.font)rootEl.style.setProperty("--font",EDITOR_FONTS[c.appearance.font]);
 else rootEl.style.removeProperty("--font");
 if(c.appearance.headingFont)
 rootEl.style.setProperty("--heading-font",EDITOR_FONTS[c.appearance.headingFont]);
 else rootEl.style.removeProperty("--heading-font");
 }
 document.querySelectorAll("#lilSplash .splashCards figure").forEach((fig,i)=>{
 const card=c.splash.cards[i]; if(!card)return;
 const img=fig.querySelector("img"), cap=fig.querySelector("figcaption");
 if(img&&card.image)img.src=card.image;
 if(cap&&card.label)cap.textContent=card.label; });
 try{localStorage.setItem("lil_splash_cards",JSON.stringify(c.splash.cards));}catch(e){}
 renderStoreFooter(); applyWa(); updateAnnouncementBar();
 return EDITOR;
}
/* المفاتيح القديمة مرآة: إذا بدّلها المالك من صفحاتها القديمة تنعكس هنا أيضاً */
function editorFromSettingsMap(map){
 const m=map||{}, c=normalizeStoreEditor(m.store_editor||null);
 if("store_name" in m && String(m.store_name||"").trim())c.identity.name=String(m.store_name).trim();
 if("announcement" in m)c.announcement.text=String(m.announcement||"");
 if("preparation_time" in m)c.preparationTime=String(m.preparation_time||"").trim();
 if("whatsapp" in m && String(m.whatsapp||"").replace(/\D/g,""))
 c.contact.whatsapp=String(m.whatsapp).replace(/\D/g,"");
 if("store_theme" in m && String(m.store_theme||"").trim())c.appearance.theme=String(m.store_theme).trim();
 ["primary","accent","bg"].forEach(k=>{ const key="theme_"+k;
 if(key in m)c.appearance[k]=String(m[key]||"").trim(); });
 return normalizeStoreEditor(c);
}

const productType=p=>["digital","service"].includes(p&&p.product_type)?p.product_type:"physical";
const productTypeLabel=p=>({digital:"منتج رقمي",service:"خدمة",physical:"منتج مادي"})[productType(p)];
const isShippable=p=>productType(p)==="physical";
function parseCheckoutFields(raw){
 try{const a=typeof raw==="string"?JSON.parse(raw||"[]"):raw;
 return (Array.isArray(a)?a:[]).map(f=>({label:String((f&&f.label)||"").trim(),
 type:["text","tel","textarea","select"].includes(f&&f.type)?f.type:"text",
 required:!!(f&&f.required),
 options:(Array.isArray(f&&f.options)?f.options:String((f&&f.options)||"").split(","))
 .map(x=>String(x).trim()).filter(Boolean)}))
 .filter(f=>f.label).slice(0,8);}catch(e){return[];}
}
function checkoutFieldsHTML(){
 return STORE_CFG.checkoutFields.map((f,i)=>`<div class="row">
 <label>${esc(f.label)}${f.required?" *":""}</label>
 ${f.type==="textarea"?`<textarea name="custom_${i}" rows="2"></textarea>`
 :f.type==="select"?`<select name="custom_${i}"><option value="">— اختر —</option>
 ${f.options.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select>`
 :`<input name="custom_${i}" ${f.type==="tel"?'inputmode="tel"':""}>`}
 <small class="fieldErr" data-error-for="custom_${i}" role="alert"></small>
 </div>`).join("");
}
function collectCustomFields(form){
 const out=[];let missing="";
 STORE_CFG.checkoutFields.forEach((f,i)=>{
 const el=form.querySelector(`[name="custom_${i}"]`);
 const value=el?el.value.trim():"";
 if(f.required&&!value)missing=f.label;
 if(value)out.push({label:f.label,value});});
 return {fields:out,missing};
}
/* رسم التوصيل: أساسي DHD + وزن فوق 1كغ، ومجاني فوق العتبة */
function deliveryFeeCalc(baseFee, subtotalAfterDiscount, totalWeightKg){
 if(baseFee===null||baseFee===undefined)return{fee:null,free:false,weightExtra:0};
 const extraKg=Math.max(0,Math.ceil((Number(totalWeightKg)||0)-1));
 const weightExtra=extraKg*(Number(STORE_CFG.weightFeePerKg)||0);
 const free=STORE_CFG.freeThreshold>0&&subtotalAfterDiscount>=STORE_CFG.freeThreshold;
 return{fee:free?0:baseFee+weightExtra,free,weightExtra};
}
const cartWeightKg=lines=>lines.reduce((a,l)=>a+(Number(l.p.weight)||0)*l.qty,0);
/* شريط الإعلان: عتبة التوصيل المجاني تظهر تلقائياً إذا فعّلها المالك */
function updateAnnouncementBar(){
 const a=document.querySelector(".announce"); if(!a) return;
 a.hidden=EDITOR.announcement.visible===false;
 const parts=[];
 if(STORE_CFG.freeThreshold>0)
 parts.push("🚚 توصيل مجاني للطلبات ابتداءً من "+Number(STORE_CFG.freeThreshold).toLocaleString("fr-DZ"));
 const prepTime=EDITOR.preparationTime||STORE_CFG.preparationTime;
 if(prepTime) parts.push("⏳ مدة التحضير: "+prepTime);
 if(EDITOR.announcement.text) parts.push(EDITOR.announcement.text);
 /* لا علامة عملة في الشريط العلوي؛ تبقى في أسعار المنتجات والطلب فقط */
 const txt=parts.join("  ✦  ").replace(/\s*دج(?=\s|•|$)/g,"");
 a.innerHTML=txt?`<div class="marqueeTrack"><span>${esc(txt)}</span><span aria-hidden="true">${esc(txt)}</span></div>`:"";
}
/* سطر ثقة اختياري: يفعّله المالك من إعدادات الطلب فقط إذا كان يسمح فعلاً بالمعاينة */
const inspectLineHTML=()=>STORE_CFG.inspectBeforePay
 ?`<p class="inspectLine">👀 يمكنك معاينة المنتج عند الاستلام قبل الدفع — إذا لم يعجبك، لا تدفع.</p>`:"";
const emailOk=v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const emailFieldHTML=()=>`<div class="row"><label>${esc(EDITOR.checkoutLabels.email)}</label>
 <input name="email" type="email" inputmode="email" autocomplete="email" placeholder="مثال: name@example.com">
 <small class="fieldErr" data-error-for="email" role="alert"></small>
 <label class="checkLine"><input type="checkbox" name="newsletter_optin">
 أرغب في تلقي إشعار بالبريد عند وصول منتجات جديدة</label></div>`;
/* طلب غير مكتمل: يُحفظ فقط بعد كتابة اسم وهاتف صحيح (لاسترداده بواتساب) */
let incompleteSavedKey="";
async function saveIncomplete(name,phone,items,total,source){
 if(!sb||!phoneOk(phone)||(name||"").trim().length<2)return;
 const key=normPhone(phone)+"|"+total+"|"+source;
 if(key===incompleteSavedKey)return;incompleteSavedKey=key;
 try{await sb.from("incomplete_orders").insert({customer_name:name.trim(),
 phone:normPhone(phone),items,total,status:"abandoned",utm:{...utmParams(),source}});}catch(e){}
}
function setSeoMeta(title,description){
 if(title)document.title=title;
 const set=(sel,val)=>{const el=document.querySelector(sel);if(el&&val)el.setAttribute("content",val);};
 set('meta[name="description"]',description);
 set('meta[property="og:title"]',title);set('meta[property="og:description"]',description);
 set('meta[name="twitter:title"]',title);set('meta[name="twitter:description"]',description);
} // عام بطبيعتو — الـsecret يبقى في Edge Function فقط
/* ===== قوالب المتجر (سمات أصلية لملابس — COD الجزائر) =====
 القالب يُحفظ في settings.store_theme ويقراوه العملاء (مفتاح عام، schema v9).
 ألوان مخصصة اختيارية: theme_primary/theme_accent/theme_bg فوق القالب. */
const THEMES = [
 {id:"rose", name:"وردي أنيق", desc:"الهوية الحالية: وردي وذهبي وكريمي — دافئ وأنثوي.",
 vars:{"--pink":"#c94f7c","--pink-d":"#a83a63","--gold":"#c9a227","--brown":"#4a3226","--cream":"#fdf6ee","--blush":"#fbeef2","--surface":"#fff","--radius":"16px","--btn-radius":"12px","--tp-font":"system-ui,Tahoma,sans-serif"}},
 {id:"gold", name:"ذهبي فاخر", desc:"ذهبي وبني بخط كلاسيعندما — للمناسبات والقطع الفاخرة.",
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
/* ===== الوضع الفاتح/الداكن (المتجر + لوحة التحكم) =====
 اختيار الزائر/المالك يُحفظ في هذا الجهاز (lil_mode): light | dark | system.
 الداكن يغيّر متغيرات الخلفية/البطاقات/النص فقط، ولون القالب يبقى. */
const MODE_LABELS={light:"فاتح ☀️",dark:"داكن 🌙",system:"حسب النظام"};
let MODE_PREF="system";
try{ const m=localStorage.getItem("lil_mode");
 if(["light","dark","system"].includes(m)) MODE_PREF=m; }catch(e){}
function resolvedMode(pref){
 if(pref==="dark"||pref==="light") return pref;
 try{ return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"; }
 catch(e){ return "light"; }
}
function applyMode(pref){
 MODE_PREF=["light","dark","system"].includes(pref)?pref:"system";
 const mode=resolvedMode(MODE_PREF);
 document.documentElement.dataset.mode=mode;
 document.documentElement.dataset.modePref=MODE_PREF;
 try{ localStorage.setItem("lil_mode",MODE_PREF); }catch(e){}
 document.querySelectorAll("[data-mode-toggle]").forEach(b=>{
 b.textContent="الوضع: "+MODE_LABELS[MODE_PREF];
 b.setAttribute("aria-label","تبديل الوضع الفاتح والداكن — الحالي "+MODE_LABELS[MODE_PREF]);});
 return mode;
}
function cycleMode(){
 const next={system:"dark",dark:"light",light:"system"}[MODE_PREF]||"dark";
 return applyMode(next);
}
applyMode(MODE_PREF);
try{ window.matchMedia("(prefers-color-scheme: dark)")
 .addEventListener("change",()=>{ if(MODE_PREF==="system") applyMode("system"); }); }catch(e){}
document.addEventListener("click",e=>{
 if(e.target.closest && e.target.closest("[data-mode-toggle]")) cycleMode(); });

function applyWa(){ const u="https://wa.me/"+WA;
 const f=document.getElementById("waFloat"); if(f)f.href=u;
 const foot=document.getElementById("waFooter"); if(foot)foot.href=u; }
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
function initPinterestPixel(){
 if(!TRACK.pinterest||window.pintrk)return;
 const q=window.pintrk=function(){q.queue.push(Array.prototype.slice.call(arguments));};
 q.queue=[];q.version="3.0"; loadScript("https://s.pinimg.com/ct/core.js");
 pintrk("load",TRACK.pinterest);pintrk("page");
}
function initXPixel(){
 if(!TRACK.x||window.twq)return;
 const q=window.twq=function(){q.exe?q.exe.apply(q,arguments):q.queue.push(arguments);};
 q.version="1.1";q.queue=[]; loadScript("https://static.ads-twitter.com/uwt.js");
 twq("config",TRACK.x);
}
function initLinkedInPixel(){
 if(!TRACK.linkedin||window.__lilLinkedIn)return;
 window.__lilLinkedIn=true;window._linkedin_partner_id=TRACK.linkedin;
 window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];
 window._linkedin_data_partner_ids.push(TRACK.linkedin);
 loadScript("https://snap.licdn.com/li.lms-analytics/insight.min.js");
}
function initGtm(){
 if(!TRACK.gtm||window.__lilGtm)return;
 window.__lilGtm=true;window.dataLayer=window.dataLayer||[];
 window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
 loadScript("https://www.googletagmanager.com/gtm.js?id="+encodeURIComponent(TRACK.gtm));
}
function initPixels(){ initMetaPixel(); initTikTokPixel(); initGooglePixel(); initSnapPixel();
 initPinterestPixel(); initXPixel(); initLinkedInPixel(); initGtm(); }
function initPixel(){ initPixels(); } // توافق مع النداءات القديمة
/* حدث واحد يذهب لكل المنصات الموضوعة، بأسماء كل منصة:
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
 try{ if(window.pintrk){ const pn={ViewContent:"pagevisit",AddToCart:"addtocart",
 InitiateCheckout:"checkout",Purchase:"checkout"}[ev];
 if(ev==="PageView")pintrk("page");
 else if(pn)pintrk("track",pn,{value,currency,line_items:name?[{product_name:name}]:undefined}); } }catch(e){}
 try{ if(window.twq&&TRACK.x){ const xe={PageView:"PageView",ViewContent:"ViewContent",
 AddToCart:"AddToCart",InitiateCheckout:"InitiateCheckout",Purchase:"Purchase"}[ev];
 if(xe)twq("event","tw-"+TRACK.x+"-"+xe,{value,currency,content_name:name}); } }catch(e){}
 try{ if(window.lintrk&&["Purchase","InitiateCheckout"].includes(ev))
 lintrk("track",{conversion_id:ev}); }catch(e){}
 try{ if(window.dataLayer&&TRACK.gtm){ const g={PageView:"page_view",ViewContent:"view_item",
 AddToCart:"add_to_cart",InitiateCheckout:"begin_checkout",Purchase:"purchase"}[ev];
 if(g)window.dataLayer.push({event:g,currency,value,content_name:name}); } }catch(e){}
};
const utmParams = () => Object.fromEntries(new URLSearchParams(location.search));
function trackEvent(type, product_id){
 if (!sb) return;
 // fire-and-forget: إذا جدول events لم يُنشأ بعد (schema v2) ما يعطّل شيئاً
 try{ sb.from("events").insert({type, product_id: product_id || null, utm: utmParams()}).then(()=>{},()=>{}); }catch(e){}
}

const WILAYAS = ["أدرار","الشلف","الأغواط","أم البواقي","باتنة","بجاية","بسكرة","بشار","الأندة","البويرة","تمنراست","تبسة","تلمسان","تيارت","تيزي وزو","الجزائر","الجلفة","جيجل","سطيف","سعيدة","سكيكدة","سيدي بلعباس","عنابة","قالمة","قسنطينة","المدية","مستغانم","المسيلة","معسكر","ورقلة","وهران","البيض","إليزي","برج بوعريريج","بومرداس","الطارف","تندوف","تيسمسيلت","الوادي","خنشلة","سوق أهراس","تيبازة","ميلة","عين الدفلى","النعامة","عين تممانت","غرداية","غليزان","تيميمون","برج باجي مختار","أولاد جلال","بني عباس","عين صالح","عين قزام","تقرت","جانت","المغير","المنيعة"];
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
 // TODO(خليل): صورة placeholder — يجب صورة الروب الحقيقية
 variants:[{id:"robe-std", name:"قياس موحد", stock:0, image_url:"assets/pack-beige.jpg"}]}
];

let products = SEED, communes = {}, REVIEWS = [], PAGES = []; // آراء موافق عليها فقط (schema v8)
let cart = JSON.parse(localStorage.getItem("lil_cart") || "[]");
let favs = JSON.parse(localStorage.getItem("lil_favs") || "[]");
const app = document.getElementById("app");
const fmt = n => Number(n||0).toLocaleString("fr-DZ") + " دج"; // الأسعار بالدينار فقط، الدفع عند الاستلام
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
applyStoreEditor(EDITOR,{appearance:false});
const normPhone = p => String(p||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s\-().]/g,"").replace(/^(?:\+213|00213|213)/,"0");
const phoneOk = p => /^0(5|6|7)\d{8}$/.test(normPhone(p));
/* ===== تحقق ضد الطلبات الوهمية (v14) ===== */
function phoneFakeReason(p){
 const n=normPhone(p); if(!phoneOk(n)) return "رقم الهاتف غير صحيح";
 const sub=n.slice(2);
 if(/(\d)\1{5,}/.test(sub)) return "رقم الهاتف يبدو وهمياً — اكتب رقماً حقيقياً تستعمله";
 if(/012345|123456|234567|345678|456789|987654|876543|765432|654321|543210/.test(sub))
 return "رقم الهاتف يبدو وهمياً — اكتب رقماً حقيقياً تستعمله";
 if(new Set(sub).size<=2) return "رقم الهاتف يبدو وهمياً — اكتب رقماً حقيقياً تستعمله";
 return "";
}
function validateCustomer(name,phone,address,deliveryType){
 const nm=String(name||"").trim().replace(/\s+/g," ");
 if(nm.length<3||!/[\p{L}]{2,}/u.test(nm)) return "اكتب الاسم الكامل";
 if(/[0-9]/.test(nm)||/(https?:|www\.)/i.test(nm)) return "الاسم غير صالح — اكتب اسمك الحقيقي";
 if(/(.)\1{4,}/u.test(nm)) return "الاسم غير صالح — اكتب اسمك الحقيقي";
 const pr=phoneFakeReason(phone); if(pr) return pr;
 const ad=String(address||"").trim();
 if(deliveryType==="home"&&ad.length<12) return "للتوصيل إلى المنزل اكتب العنوان كاملاً: الحي والشارع ومعلم قريب (12 حرفاً على الأقل)";
 if(deliveryType==="home"&&!/[\p{L}]{3,}/u.test(ad)) return "العنوان غير واضح — اكتب الحي والشارع بالحروف";
 if(ad&&ad.length<5) return "العنوان قصير جداً";
 if(ad&&/(.)\1{5,}/u.test(ad)) return "العنوان يبدو غير حقيقي — اكتبه كما يعرفه عامل التوصيل";
 if(ad&&/(https?:|www\.)/i.test(ad)) return "احذف الروابط من العنوان";
 return "";
}
function clientRisk(name,phone,address,deliveryType){
 let score=0; const reasons=[];
 if(phoneFakeReason(phone)){score+=50;reasons.push("هاتف مشبوه");}
 if(String(name||"").trim().split(/\s+/).length<2){score+=10;reasons.push("اسم واحد فقط");}
 if(deliveryType==="home"&&String(address||"").trim().length<15){score+=10;reasons.push("عنوان منزل قصير");}
 return {score,reasons};
}
/* حارس خادمي: حد محاأصبحت IP/هاتف + قائمة سوداء + تكرار + Turnstile.
 إذا الدالة غير منشورة بعد، لا نوقف البيع: الحماية المحلية تبقى. */
async function orderGuard(form,err,payload){
 if(!sb) return {ok:true,risk:0,reasons:[]};
 try{
 const {data,error}=await sb.functions.invoke("order-guard",
 {body:{...payload,turnstile_token:(form._ab||{}).token||"",human_proof:(form._ab||{}).proof||null}});
 if(error||!data) return {ok:true,unavailable:true,risk:0,reasons:[]};
 if(!data.ok){ err.textContent=data.message||"تعذر إرسال الطلب الآن — حاول لاحقاً أو تواصل عبر واتساب"; err.scrollIntoView({behavior:"smooth",block:"center"}); alert(err.textContent); return data; }
 return data;
 }catch(e){ return {ok:true,unavailable:true,risk:0,reasons:[]}; }
}
/* ===== حماية ضد البوتات في استمارات الطلب (متجر + صفحات هبوط) =====
 افتراضياً مجاني: حقل مخفي (honeypot) + وقت أدنى للتعمير + سؤال حسابي
 بسيط + حد محاأصبحت محلي + منع الإرسال المكرر/روابط السبام.
 اختياري: Cloudflare Turnstile إذا ضع صاحب المتجر site key في
 الحماية من السبام — الـsecret يوضع في Edge Function verify-captcha
 (مخفٍ TURNSTILE_SECRET_KEY) ولا يظهر للعملاء أبداً. */
const AB_MIN_FILL_MS = 3000; // أقل وقت تعمير لإنسان
const AB_MAX_ATTEMPTS = 5; // أقصى محاأصبحت إرسال
const AB_WINDOW_MS = 10*60*1000; // في 10 دقائق (محلياً في المتصفح)
const AB_DUP_MS = 10*60*1000; // منع نفس الطلب مرتين في 10 دقائق
const abDigits = v => String(v||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d))
 .replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).trim();
function abAttempts(){ try{ const now=Date.now();
 return (JSON.parse(localStorage.getItem("lil_order_attempts")||"[]"))
 .filter(t=>now-t<AB_WINDOW_MS); }catch(e){ return []; } }
function abRecordAttempt(){ try{ const list=abAttempts(); list.push(Date.now());
 localStorage.setItem("lil_order_attempts",JSON.stringify(list)); }catch(e){} }
const HV_TILES=[["bag","👜","حقيبة يد"],["dress","👗","فستان"],["shoe","👠","حذاء"],["lipstick","💄","أحمر شفاه"],["glasses","🕶️","نظارة شمسية"],["watch","⌚","ساعة"]];
function hvCfg(){ const c=STORE_CFG.humanVerify||{}; return {enabled:c.enabled!==false,mode:["both","slider","image"].includes(c.mode)?c.mode:"both",tolerance:Math.min(12,Math.max(4,Number(c.tolerance)||7))}; }
function antiBotHTML(){
 if(!hvCfg().enabled) return `<div class="hpField" aria-hidden="true"><label>اترك هذا الحقل فارغاً<input name="website" tabindex="-1" autocomplete="off"></label></div><div class="turnstileBox"></div>`;
 return `<div class="hpField" aria-hidden="true"><label>اترك هذا الحقل فارغاً
 <input name="website" tabindex="-1" autocomplete="off"></label></div>
 <div class="hvBox" data-hv>
  <div class="hvHead"><span class="hvShield" aria-hidden="true">🛡️</span>
  <span><b>تحقق الأمان</b><small>أكمل التحقق لتفعيل زر الطلب. عند الخطأ يتغير التحدي تلقائياً.</small></span>
  <span class="hvSteps" data-hv-steps></span></div>
  <div data-hv-body></div>
  <div class="hvCount" data-hv-count hidden><span>انتظر</span><b data-hv-count-num>30</b><span>ثانية</span><div class="hvCountBar"><i data-hv-count-bar></i></div></div>
  <p class="hvMsg" data-hv-msg role="status" aria-live="polite"></p>
  <div class="toolbar"><button type="button" class="btn small ghost" data-hv-audio>🔊 تحقق صوتي بديل</button></div>
 </div>
 <div class="turnstileBox"></div>`;
}
function abNewChallenge(ab){
 const cfg=hvCfg(); ab.mode=cfg.mode; ab.tolerance=cfg.tolerance;
 ab.target=38+Math.floor(Math.random()*52); ab.pos=0; ab.sliderDone=cfg.mode==="image";
 ab.imgDone=cfg.mode==="slider"; ab.done=false; ab.proof=null; ab.points=[]; ab.moves=0;
 ab.tiles=[...HV_TILES].sort(()=>Math.random()-.5);
 ab.imgTarget=ab.tiles[Math.floor(Math.random()*ab.tiles.length)];
 ab.op=Math.random()<.5?"+":"-";
 if(ab.op==="+"){ab.a=3+Math.floor(Math.random()*12); ab.b=3+Math.floor(Math.random()*12); ab.answer=ab.a+ab.b;}
 else {ab.a=8+Math.floor(Math.random()*13); ab.b=2+Math.floor(Math.random()*(ab.a-3)); ab.answer=ab.a-ab.b;}
 ab.challengeAt=Date.now(); return ab;
}
function abVerified(form){
 const ab=form._ab||{};
 if(!hvCfg().enabled) return !TURNSTILE_SITE_KEY||!!ab.token;
 return !!(ab.done&&ab.proof&&Date.now()-ab.proof.at<15*60*1000&&(!TURNSTILE_SITE_KEY||ab.token));
}
function abSyncButton(form){
 const btn=form.querySelector('button[type="submit"]');
 if(!btn||btn.dataset.submitting) return;
 const ok=abVerified(form);
 btn.disabled=false; btn.classList.toggle("btnLocked",!ok);
 btn.title=ok?"":"أكمل تحقق الأمان أولاً";
}
function hvLocked(ab){return !!(ab&&ab.lockedUntil&&Date.now()<ab.lockedUntil);}
function hvStartCountdown(form){
 const ab=form._ab, box=form.querySelector("[data-hv-count]"); if(!box)return;
 clearInterval(ab._countTimer);
 const num=box.querySelector("[data-hv-count-num]"), bar=box.querySelector("[data-hv-count-bar]");
 const tick=()=>{ const left=Math.max(0,Math.ceil(((ab.lockedUntil||0)-Date.now())/1000));
  if(left>0){box.hidden=false; if(num)num.textContent=left; if(bar)bar.style.width=(left/30*100)+"%";
   form.querySelectorAll("[data-hv-piece],[data-hv-tile],[data-hv-audio],[data-hv-listen],[data-hv-audio-check]").forEach(el=>el.disabled=true);}
  else {box.hidden=true; clearInterval(ab._countTimer); ab.lockedUntil=0;
   form.querySelectorAll("[data-hv-piece],[data-hv-tile],[data-hv-audio],[data-hv-listen],[data-hv-audio-check]").forEach(el=>el.disabled=false);
   const m=form.querySelector("[data-hv-msg]"); if(m)m.textContent="انتهى الانتظار — أكمل التحدي الجديد الآن.";} };
 tick(); if(hvLocked(ab))ab._countTimer=setInterval(tick,200);
}
function hvFail(form,msg){
 const ab=form._ab; if(hvLocked(ab)){hvStartCountdown(form);return;}
 ab.fails=(ab.fails||0)+1;
 const locked=ab.fails>=3; if(locked){ab.lockedUntil=Date.now()+30000;ab.fails=0;}
 const wasAudio=ab.audioMode; abNewChallenge(ab); ab.audioMode=wasAudio; initAntiBot(form,ab);
 const m=form.querySelector("[data-hv-msg]");
 if(m)m.textContent=locked?"محاولات خاطئة متكررة — انتظر حتى ينتهي العدّاد ثم أكمل التحدي الجديد.":(msg+" تغيّر التحدي تلقائياً، حاول مرة أخرى.");
 if(locked)hvStartCountdown(form);
 abSyncButton(form);
}
const HV_NUM_WORDS=["صفر","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة","عشرة","أحد عشر","اثنا عشر","ثلاثة عشر","أربعة عشر","خمسة عشر","ستة عشر","سبعة عشر","ثمانية عشر","تسعة عشر","عشرون"];
function hvAudioQuestion(ab){
 const opWord=ab.op==="-"?"ناقص":"زائد";
 return {spoken:"كم يساوي "+(HV_NUM_WORDS[ab.a]||ab.a)+" "+opWord+" "+(HV_NUM_WORDS[ab.b]||ab.b)+"؟",
  written:ab.a+ab.op+ab.b+"=؟"};
}
function hvTextQuestion(form,ab){
 const q=hvAudioQuestion(ab), box=form.querySelector("[data-hv-audio-fallback]"), m=form.querySelector("[data-hv-msg]");
 if(box){box.hidden=false; box.innerHTML='تعذّر تشغيل الصوت. أجب عن السؤال المكتوب: <b dir="ltr">'+q.written+'</b>';}
 if(m)m.textContent="اكتب الإجابة ثم أكّد الإجابة.";
 const input=form.querySelector('[name="captchaAnswer"]'); if(input)input.focus();
 return false;
}
/* تشغيل سؤال الجمع/الطرح صوتياً، خصوصاً داخل متصفح Messenger الداخلي
 حيث speechSynthesis غالباً صامت أو بلا أصوات عربية:
 1) ملف صوت عبر عنصر Audio (يُشغَّل كوسائط داخل WebView)،
 2) قارئ المتصفح speechSynthesis مع إبقاء مرجع للعبارة ومهلة كافية،
 3) السؤال المكتوب 8-3=؟ فقط إذا فشل الاثنان فعلاً. */
function hvSpeakQuestion(form,ab){
 const m=form.querySelector("[data-hv-msg]"), box=form.querySelector("[data-hv-audio-fallback]");
 if(box)box.hidden=true;
 const seq=(ab._speakSeq=(ab._speakSeq||0)+1);
 const live=()=>ab._speakSeq===seq&&ab.audioMode&&!ab.done;
 let settled=false;
 const ok=()=>{if(!live()||settled)return;settled=true;
  if(m)m.textContent="يُقرأ السؤال الآن صوتياً… اكتب الإجابة بالأرقام.";};
 const fallback=()=>{if(!live()||settled)return;settled=true;hvTextQuestion(form,ab);};
 if(m)m.textContent="جارٍ تشغيل السؤال صوتياً…";
 const q=hvAudioQuestion(ab);
 const tryNative=()=>{
  if(!live()||settled)return;
  try{
   if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined")return fallback();
   const speak=()=>{
    if(!live()||settled)return;
    try{
     speechSynthesis.cancel();
     /* إلغاء ثم نطق فوري يقتل النطق في بعض WebView؛ مهلة قصيرة بينهما */
     setTimeout(()=>{
      if(!live()||settled)return;
      try{
       speechSynthesis.resume&&speechSynthesis.resume();
       const u=new SpeechSynthesisUtterance(q.spoken);
       window.__lilHvUtterance=u; /* مرجع حي حتى لا تُجمع العبارة قبل نطقها */
       u.lang="ar"; u.rate=.8; u.volume=1;
       const v=(speechSynthesis.getVoices()||[]).find(x=>/^ar/i.test(x.lang)); if(v)u.voice=v;
       let started=false;
       u.onstart=()=>{started=true;ok();};
       u.onerror=()=>{if(!started)fallback();};
       speechSynthesis.speak(u);
       setTimeout(()=>{if(!started&&!speechSynthesis.speaking&&!speechSynthesis.pending)fallback();},3000);
      }catch(e){fallback();}
     },60);
    }catch(e){fallback();}
   };
   if((speechSynthesis.getVoices()||[]).length)speak();
   else{
    let done=false; const go=()=>{if(!done){done=true;speak();}};
    if(speechSynthesis.addEventListener)speechSynthesis.addEventListener("voiceschanged",go,{once:true});
    setTimeout(go,800);
   }
  }catch(e){fallback();}
 };
 try{
  if(window.__lilHvAudio){window.__lilHvAudio.pause();window.__lilHvAudio.removeAttribute("src");}
  const audio=new Audio("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q="+encodeURIComponent(q.spoken));
  window.__lilHvAudio=audio; audio.preload="auto"; audio.volume=1;
  let playing=false;
  audio.onplaying=()=>{playing=true;ok();};
  audio.onerror=()=>{if(!playing)tryNative();};
  const pr=audio.play();
  if(pr&&pr.catch)pr.catch(()=>{if(!playing)tryNative();});
  setTimeout(()=>{if(!playing&&!settled){try{audio.pause();}catch(e){}tryNative();}},4000);
 }catch(e){tryNative();}
}
function hvComplete(form,method){
 const ab=form._ab; ab.done=true;
 ab.proof={method,at:Date.now(),duration:Date.now()-ab.challengeAt,moves:ab.moves||0,points:(ab.points||[]).length,fails:ab.fails||0};
 initAntiBot(form,ab);
 const m=form.querySelector("[data-hv-msg]"); if(m)m.textContent="تم التحقق بنجاح ✓ يمكنك تأكيد الطلب الآن.";
 abSyncButton(form);
}
function initAntiBot(form, prev){
 const ab=(prev&&prev.target!==undefined)?prev:abNewChallenge({startedAt:Date.now(),token:"",fails:0});
 if(!ab.startedAt)ab.startedAt=Date.now(); form._ab=ab;
 const body=form.querySelector("[data-hv-body]"), steps=form.querySelector("[data-hv-steps]");
 if(body){
  const total=ab.mode==="both"?2:1, cur=ab.done?total:(ab.sliderDone?total:1);
  if(steps)steps.textContent=ab.done?"✓ تم":(total===2?"الخطوتان معاً · "+cur+" من 2":"خطوة واحدة");
  if(ab.done){
   body.innerHTML=`<div class="hvDone">✓ تم التحقق من أنك إنسان</div>`;
  } else if(ab.audioMode){
   body.innerHTML=`<div class="row"><p class="hvInstr">اسمع سؤال الجمع أو الطرح ثم اكتب الإجابة بالأرقام.</p>
    <p class="hvInstr" data-hv-audio-fallback hidden></p>
    <label>الإجابة
    <input name="captchaAnswer" inputmode="numeric" autocomplete="off" placeholder="اكتب الإجابة"></label>
    <div class="toolbar"><button type="button" class="btn small" data-hv-listen>🔊 اسمع السؤال</button>
    <button type="button" class="btn small" data-hv-audio-check>تأكيد الإجابة</button>
    <button type="button" class="btn small ghost" data-hv-visual>عودة إلى التحقق المرئي</button></div></div>`;
   body.querySelector("[data-hv-listen]").onclick=()=>{if(!hvLocked(ab))hvSpeakQuestion(form,ab);};
   body.querySelector("[data-hv-visual]").onclick=()=>{ab.audioMode=false;abNewChallenge(ab);initAntiBot(form,ab);};
   body.querySelector("[data-hv-audio-check]").onclick=()=>{ if(hvLocked(ab)){hvStartCountdown(form);return;}
    const given=parseInt(abDigits(body.querySelector('[name="captchaAnswer"]').value),10);
    if(given===ab.answer){ab.audioMode=false;hvComplete(form,"audio");} else hvFail(form,"إجابة غير صحيحة."); };
   const ae=body.querySelector('[name="captchaAnswer"]'); ae.addEventListener("paste",e=>e.preventDefault());
  } else if(!ab.sliderDone){
   body.innerHTML=`<p class="hvInstr"><b>الخطوة 1:</b> اسحب القطعة حتى تصل إلى العلامة الذهبية ثم اتركها.</p>
    <div class="hvTrack" data-hv-track>
     <span class="hvTarget" style="left:calc(${ab.target}% - 17px)" aria-hidden="true">◆</span>
     <button type="button" class="hvPiece" data-hv-piece role="slider" aria-label="قطعة التحقق، اسحبها إلى العلامة أو استعمل الأسهم ثم Enter"
      aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(ab.pos)}" style="left:calc(${ab.pos}% - 22px)">⇆</button>
    </div><small>يمكن استعمال لوحة المفاتيح: الأسهم للتحريك وEnter للتأكيد.</small>
    ${ab.mode==="both"?`<p class="hvInstr"><b>الخطوة 2 معها:</b> بعد السحب اختر صورة ${esc(ab.imgTarget[2])}</p>
    <div class="hvGrid">${ab.tiles.map(t=>`<button type="button" class="hvTile" data-hv-tile="${t[0]}" disabled aria-label="${esc(t[2])}"><span aria-hidden="true">${t[1]}</span></button>`).join("")}</div>
    <small>تُفعَّل الصور بعد إتمام السحب.</small>`:""}`;
   const track=body.querySelector("[data-hv-track]"), piece=body.querySelector("[data-hv-piece]");
   let dragging=false,dragStart=0;
   const setPos=x=>{ const r=track.getBoundingClientRect();
    ab.pos=Math.max(0,Math.min(100,((x-r.left)/r.width)*100));
    piece.style.left="calc("+ab.pos+"% - 22px)"; piece.setAttribute("aria-valuenow",Math.round(ab.pos)); };
   const check=dur=>{ if(hvLocked(ab)){hvStartCountdown(form);return;}
    if(Math.abs(ab.pos-ab.target)<=ab.tolerance&&dur>=300&&(ab.points.length>=4||ab.moves>=4)){
     ab.sliderDone=true; if(ab.mode==="slider")hvComplete(form,"slider");
     else {piece.disabled=true; piece.textContent="✓";
      body.querySelectorAll("[data-hv-tile]").forEach(b=>{b.disabled=false;
       b.onclick=()=>{if(hvLocked(ab)){hvStartCountdown(form);return;}
        if(b.dataset.hvTile===ab.imgTarget[0])hvComplete(form,"slider+image");
        else hvFail(form,"اختيار غير صحيح.");};});
      const st=form.querySelector("[data-hv-steps]"); if(st)st.textContent="الخطوتان معاً · 2 من 2";
      const m=form.querySelector("[data-hv-msg]"); if(m)m.textContent="أحسنت، أكمل الخطوة الثانية: اختر الصورة.";}
    } else hvFail(form,"لم تصل القطعة إلى العلامة."); };
   piece.addEventListener("pointerdown",e=>{dragging=true;dragStart=Date.now();ab.points=[];piece.setPointerCapture(e.pointerId);setPos(e.clientX);});
   piece.addEventListener("pointermove",e=>{if(!dragging)return;setPos(e.clientX);ab.points.push(Date.now());});
   piece.addEventListener("pointerup",e=>{if(!dragging)return;dragging=false;setPos(e.clientX);check(Date.now()-dragStart);});
   piece.addEventListener("keydown",e=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();ab.moves++;
     ab.pos=Math.max(0,Math.min(100,ab.pos+(e.key==="ArrowLeft"?-2:2)));
     piece.style.left="calc("+ab.pos+"% - 22px)";piece.setAttribute("aria-valuenow",Math.round(ab.pos));}
    if(e.key==="Enter"||e.key===" "){e.preventDefault();check(1000);} });
  } else {
   body.innerHTML=`<p class="hvInstr"><b>${ab.mode==="both"?"الخطوة 2:":""} اختر صورة ${esc(ab.imgTarget[2])}</b></p>
    <div class="hvGrid">${ab.tiles.map(t=>`<button type="button" class="hvTile" data-hv-tile="${t[0]}" aria-label="${esc(t[2])}"><span aria-hidden="true">${t[1]}</span></button>`).join("")}</div>`;
   body.querySelectorAll("[data-hv-tile]").forEach(b=>b.onclick=()=>{
    if(hvLocked(ab)){hvStartCountdown(form);return;}
    if(b.dataset.hvTile===ab.imgTarget[0])hvComplete(form,ab.mode==="both"?"slider+image":"image");
    else hvFail(form,"اختيار غير صحيح."); });
  }
  if(hvLocked(ab))hvStartCountdown(form);
  const audioBtn=form.querySelector("[data-hv-audio]");
  if(audioBtn){audioBtn.style.display=ab.done||ab.audioMode?"none":"";
   audioBtn.onclick=()=>{if(hvLocked(ab)){hvStartCountdown(form);return;}ab.audioMode=true;abNewChallenge(ab);ab.audioMode=true;initAntiBot(form,ab);};}
 }
 const hp=form.querySelector('[name="website"]');
 if(hp)hp.addEventListener("paste",e=>e.preventDefault());
 if(TURNSTILE_SITE_KEY)renderTurnstile(form);
 abSyncButton(form); return ab;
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
/* يعود true إذا العميل اجتاز التحقق؛ وإلا يكتب السبب في err ويعود false.
 fingerprint: بصمة الطلب لمنع التكرار (هاتف+مجموع مثلاً). */
async function verifyAntiBot(form, err, fingerprint){
 const ab=form._ab||initAntiBot(form);
 const fail=msg=>{ err.textContent=msg; err.scrollIntoView({behavior:"smooth",block:"center"}); alert(msg); return false; };
 if(form.querySelector('[name="website"]').value.trim())
 return fail("تعذر إرسال الطلب — حاول مرة أخرى");
 if(hvCfg().enabled&&!ab.done)
 return fail("أكمل تحقق الأمان أولاً: اسحب القطعة إلى العلامة واختر الصورة الصحيحة");
 if(Date.now()-ab.startedAt<AB_MIN_FILL_MS)
 return fail("انتظر قليلاً وأكمل ملء الاستمارة، ثم أكد الطلب");
 if(abAttempts().length>=AB_MAX_ATTEMPTS)
 return fail("محاأصبحت كثيرة في وقت قصير — انتظر 10 دقائق أو تواصل معنا عبر واتساب");
 if(ab.done&&Date.now()-ab.proof.at>=15*60*1000){ abNewChallenge(ab); initAntiBot(form,ab);
 return fail("انتهت صلاحية التحقق — أكمل التحدي الجديد وحاول مرة أخرى"); }
 // روابط/سبام في الاسم أو العنوان
 const spammy=["name","address"].some(n=>{ const el=form.querySelector(`[name="${n}"]`);
 return el && /(https?:\/\/|www\.|\.com|\.net|\.org)/i.test(el.value); });
 if(spammy) return fail("احذف الروابط من الاسم والعنوان وحاول مرة أخرى");
 if(fingerprint){ try{ const last=JSON.parse(localStorage.getItem("lil_last_order")||"null");
 if(last && last.fp===fingerprint && Date.now()-last.at<AB_DUP_MS)
 return fail("تم تسجيل طلبك قبل قليل — سنتصل بك للتأكيد، فلا ترسله مرة أخرى (انتظر 10 دقائق إذا أردت طلباً آخر)");
 }catch(e){} }
 if(TURNSTILE_SITE_KEY){
 if(!ab.token) return fail("أكمل تحقق Cloudflare في الأسفل ثم أكد مرة أخرى");
 /* التوكن يُتحقق منه مرة واحدة فقط في orderGuard؛ التحقق مرتين يستهلكه ويفشل الطلب */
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
 if (sb) { try {
 const {data:p} = await sb.from("products").select("*").eq("active", true).order("created_at");
 const {data:v} = await sb.from("variants").select("*");
 if (p && p.length) products = p.map(x => ({...x,
 category: x.category || (x.id==="pack" ? "مجموعات" : x.id==="robe" ? "ملابس" : "أخرى"),
 variants:(v||[]).filter(y=>y.product_id===x.id)}));
 } catch(e){ console.error(e); }
 // إعدادات عامة من schema v2 (واتساب/Pixel) — إذا الجدول لا يوجد، نبقى على config.js
 try {
 const {data:s} = await sb.from("settings").select("*").in("key",PUBLIC_SETTING_KEYS);
 const settingsMap=Object.fromEntries((s||[]).map(r=>[r.key,r.value||""]));
 const themeSettings = {};
 (s||[]).forEach(r=>{ if(r.key==="whatsapp" && r.value) WA=r.value.replace(/\D/g,"");
 if(r.key==="meta_pixel_id" && r.value){ PIXEL_ID=r.value.trim(); TRACK.meta=PIXEL_ID; }
 if(r.key==="tiktok_pixel_id" && r.value) TRACK.tiktok=r.value.trim();
 if(r.key==="google_measurement_id" && r.value) TRACK.google=r.value.trim();
 if(r.key==="snapchat_pixel_id" && r.value) TRACK.snap=r.value.trim();
 if(r.key==="pinterest_pixel_id" && r.value) TRACK.pinterest=r.value.trim();
 if(r.key==="x_pixel_id" && r.value) TRACK.x=r.value.trim();
 if(r.key==="linkedin_partner_id" && r.value) TRACK.linkedin=r.value.trim();
 if(r.key==="gtm_id" && r.value) TRACK.gtm=r.value.trim();
 if(r.key==="category_icons_v34"){try{STORE_CFG.categoryIcons=JSON.parse(r.value||"{}")||{};}catch(e){}}
 if(r.key==="referral_v34"){try{STORE_CFG.referral=JSON.parse(r.value||"null");}catch(e){}}
 if(r.key==="human_verify_v37"){try{const hv=JSON.parse(r.value||"null");if(hv)STORE_CFG.humanVerify={enabled:hv.enabled!==false,mode:["both","slider","image"].includes(hv.mode)?hv.mode:"both",tolerance:Math.min(12,Math.max(4,Number(hv.tolerance)||7))};}catch(e){}}
 if(r.key==="turnstile_site_key" && r.value) TURNSTILE_SITE_KEY=r.value.trim();
 if(["store_theme","theme_primary","theme_accent","theme_bg"].includes(r.key))
 themeSettings[r.key]=(r.value||"").trim();
 if(r.key==="free_delivery_threshold") STORE_CFG.freeThreshold=Number(r.value)||0;
 if(r.key==="weight_fee_per_kg") STORE_CFG.weightFeePerKg=Number(r.value)||0;
 if(r.key==="checkout_fields") STORE_CFG.checkoutFields=parseCheckoutFields(r.value);
 if(r.key==="popup_enabled") STORE_CFG.popupEnabled=["1","true","on","yes"].includes(String(r.value).toLowerCase());
 if(r.key==="popup_title") STORE_CFG.popupTitle=r.value||"";
 if(r.key==="popup_text") STORE_CFG.popupText=r.value||"";
 if(r.key==="popup_code") STORE_CFG.popupCode=r.value||"";
 if(r.key==="seo_title") STORE_CFG.seoTitle=r.value||"";
 if(r.key==="seo_description") STORE_CFG.seoDescription=r.value||"";
 if(r.key==="announcement") STORE_CFG.announcement=r.value||"";
 if(r.key==="inspect_before_pay")
 STORE_CFG.inspectBeforePay=["1","true","on","yes"].includes(String(r.value).toLowerCase());
 if(r.key==="preparation_time") STORE_CFG.preparationTime=(r.value||"").trim();
 if(r.key==="payment_methods"){try{STORE_CFG.paymentMethods=JSON.parse(r.value||"null");}catch(e){}}
 if(r.key==="currencies"){try{STORE_CFG.currencies=JSON.parse(r.value||"[]");}catch(e){}}
 if(r.key==="seo_redirects"){try{STORE_CFG.seoRedirects=JSON.parse(r.value||"[]");}catch(e){}}
 if(r.key==="delivery_companies"){try{STORE_CFG.deliveryCompanies=JSON.parse(r.value||"[]");}catch(e){}}
 if(r.key==="flash_sale_end") STORE_CFG.flashSaleEnd=(r.value||"").trim();
 if(r.key==="collections_v31"){try{STORE_CFG.collections=JSON.parse(r.value||"[]");}catch(e){}}
 if(r.key==="bundles_v31"){try{STORE_CFG.bundles=JSON.parse(r.value||"[]");}catch(e){}}
 if(r.key==="lead_form_v31"){try{STORE_CFG.leadForm=JSON.parse(r.value||"null");}catch(e){}}
 if(r.key==="track_scan_enabled")STORE_CFG.trackScan=!["0","false","off","no"].includes(String(r.value).toLowerCase());
 if(r.key==="track_upload_enabled")STORE_CFG.trackUpload=!["0","false","off","no"].includes(String(r.value).toLowerCase());
 if(r.key==="store_name" && r.value){ const b=document.querySelector(".brand span");
 if(b) b.textContent=r.value; document.title=r.value+" — الدفع عند الاستلام"; } });
 applyStoreEditor(editorFromSettingsMap(settingsMap));
 document.title=EDITOR.identity.name+" — الدفع عند الاستلام";
 } catch(e){}
 }
 if (sb) { try { const {data:pg} = await sb.from("pages").select("*")
 .eq("published", true).order("created_at", {ascending:false});
 PAGES = pg || []; } catch(e){ PAGES = []; } }
 if (sb) { try { const {data:rv} = await sb.from("reviews").select("*")
 .eq("approved", true).order("created_at", {ascending:false});
 REVIEWS = rv || []; } catch(e){ REVIEWS = []; } }
 try{ initPixels(); }catch(e){ console.error(e); }
}
function findVariant(vid){ for (const p of products){ const v=(p.variants||[]).find(x=>x.id===vid); if(v) return {p,v}; } return null; }
const inStock = p => (p.variants||[]).some(v=>v.stock>0);
/* dest: "checkout" = اشترِ الآن مباشرة، "cart" = السلة، "stay" = أضف وابقَ في الصفحة */
function addToCart(vid, qty, dest){
 const f = findVariant(vid); if(!f) return false;
 const line = cart.find(i=>i.variant_id===vid);
 const want = (line?line.qty:0) + qty;
 if (want > f.v.stock){ alert("تبقّى " + f.v.stock + " فقط من هذا اللون والمقاس"); return false; }
 if (line) line.qty = want; else cart.push({variant_id:vid, qty});
 pixel("AddToCart", {content_name:f.p.name, value:variantPrice(f.p,f.v)*qty, currency:"DZD", quantity:qty});
 saveCart();
 if(dest==="stay") return true;
 location.hash = dest==="checkout" ? "#/checkout" : "#/cart";
 return true;
}

/* ===== المتجر ===== */
let shopState = {q:"", cat:"الكل", sort:"new", favOnly:false};

/* ===== ألوان/مقاسات/أسعار القطع (variants) ===== */
const SIZES = ["XS","S","M","L","XL","XXL","قياس موحد"];
const variantPrice = (p,v) => (v && Number(v.price)>0) ? Number(v.price) : (p?p.price:0);
/* ===== v12: مجموعات خيارات مستقلة (لون/مقاس/حجم/صورة-شكل/مخصص) =====
 products.option_groups = [{key,name,type,values:[...]}]
 variants.options = [{key,name,value}] — وتبقى color/size/name للتوافق. */
const OPTION_PRESETS = [
 {key:"color", name:"اللون", type:"color"},
 {key:"size", name:"المقاس", type:"size"},
 {key:"volume", name:"الحجم", type:"volume"},
 {key:"shape", name:"الصورة / الشكل", type:"shape"},
 {key:"custom", name:"خيار مخصص", type:"custom"}];
const optionPresetName = key =>
 (OPTION_PRESETS.find(x=>x.key===key)||{}).name || key;
/* ===== v19: قوالب فئات المنتجات — بسيطة كما طلب خليل =====
 حقيبة يد = اللون فقط؛ فستان/سروال/قميص/حذاء/عباءة/بيجامة/عام =
 اللون + المقاس فقط، كل واحد على حدة، لكي يوضح الطلب ما سيُرسل.
 باقي المعلومات (خامة/طول/قماش/أكمام/كعب…) حقول مخصصة اختيارية،
 ليس متغيرات. اختيار القالب ينشئ الخيارات + حقول مقترحة + دليل مقاسات،
 وكل شيء يبقى قابل للتعديل/الحذف. القيم المقترحة (suggestions) تظهر
 كأزرار سريعة في المحرر ولا تدخل في التركيبات حتى يضغطها المالك،
 لكي لا تُنشأ مئات التركيبات وحدها. */
const COLOR_SUGGEST=["أسود","بيج","بني","أبيض","وردي","أحمر","كحلي","عنابي"];
const PRODUCT_TEMPLATES=[
 {id:"handbag",icon:"👜",name:"حقيبة يد",category:"حقائب يد",
 hint:"اللون فقط — دون مقاس",
 namePlaceholder:"مثال: حقيبة يد أنيقة بسلسلة ذهبية",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],suggestions:COLOR_SUGGEST}],
 fields:[["أبعاد الحقيبة",""],["الخامة",""],["الحزام","يد + كتف"],
 ["عدد الجيوب",""],["الإغلاق","سحاب"]],
 features:["جيوب دااتركة لتنظيم الأغراض","حزام مريح لليد والكتف"]},
 {id:"dress",icon:"👗",name:"فستان",category:"فساتين",
 hint:"اللون + المقاس 36–48",
 namePlaceholder:"مثال: فستان سهرة طويل بالدانتيل",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],suggestions:COLOR_SUGGEST},
 {key:"size",name:"المقاس",type:"size",values:["38","40","42","44"],
 suggestions:["36","46","48","S","M","L","XL","XXL"]}],
 fields:[["الطول","طويل"],["القماش",""],["البطانة",""],["الإغلاق","سحاب خلفي"],["العناية","غسيل لطيف"],
 ["دليل المقاسات","36: صدر 84 سم; 38: صدر 88 سم; 40: صدر 92 سم; 42: صدر 98 سم; 44: صدر 104 سم; 46: صدر 112 سم; 48: صدر 120 سم"]],
 features:["قصّة مريحة تناسب المناسبات","قماش خفيف وانسيابي"]},
 {id:"pants",icon:"👖",name:"سروال",category:"سراويل",
 hint:"اللون + المقاس 28–42",
 namePlaceholder:"مثال: سروال جينز واسع بخصر مرتفع",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],
 suggestions:["أزرق جينز","أسود","أبيض","بيج","رمادي"]},
 {key:"size",name:"المقاس",type:"size",values:["30","32","34","36"],
 suggestions:["28","38","40","42"],
 hint:"المقاس هو مقاس الخصر بالإنش كما في الجينز — الدليل أدناه يحوّله إلى السنتيمتر"}],
 fields:[["القصّة","مستقيم"],["طول السروال","طويل"],["القماش",""],["الخصر","مرتفع"],["الجيوب",""],
 ["دليل المقاسات","28: خصر 71 سم; 30: خصر 76 سم; 32: خصر 81 سم; 34: خصر 86 سم; 36: خصر 91 سم; 38: خصر 97 سم; 40: خصر 102 سم; 42: خصر 107 سم"]],
 features:["خصر مريح لا يضغط","قماش يتحمل الغسيل المتكرر"]},
 {id:"shirt",icon:"👕",name:"قميص",category:"قمصان",
 hint:"اللون + المقاس S–XXL",
 namePlaceholder:"مثال: قميص قطني بأكمام طويلة",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],suggestions:COLOR_SUGGEST},
 {key:"size",name:"المقاس",type:"size",values:["S","M","L","XL"],
 suggestions:["XS","XXL","36","38","40","42","44"]}],
 fields:[["الأكمام","طويلة"],["القماش",""],["الياقة",""],["الإغلاق","أزرار"],["العناية",""],
 ["دليل المقاسات","S: صدر 88 سم; M: صدر 92 سم; L: صدر 98 سم; XL: صدر 104 سم; XXL: صدر 112 سم"]],
 features:["قماش يتنفس ومريح طوال اليوم","خياطة نظيفة بأزرار متينة"]},
 {id:"shoes",icon:"👠",name:"حذاء",category:"أحذية",
 hint:"اللون + المقاس 36–45",
 namePlaceholder:"مثال: حذاء مريح بكعب صغير",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],suggestions:COLOR_SUGGEST},
 {key:"size",name:"المقاس",type:"size",values:["37","38","39","40"],
 suggestions:["36","41","42","43","44","45"],
 hint:"إذا كنت بين مقاسين اختر الأكبر — الدليل أدناه بالسنتيمتر"}],
 fields:[["الكعب / النعل","نعل مسطح"],["الخامة",""],["الإغلاق",""],["النعل الدااترك","مبطن"],
 ["دليل المقاسات","36: قدم 23 سم; 37: قدم 23.5 سم; 38: قدم 24 سم; 39: قدم 24.5 سم; 40: قدم 25 سم; 41: قدم 25.5 سم; 42: قدم 26 سم; 43: قدم 26.5 سم; 44: قدم 27 سم; 45: قدم 27.5 سم"]],
 features:["نعل مريح للمشي اليومي","خامة تتحمل الاستعمال"]},
 {id:"abaya",icon:"🧕",name:"عباءة / طقم صلاة",category:"عباءات وأطقم صلاة",
 hint:"اللون + المقاس",
 namePlaceholder:"مثال: طقم صلاة قطعتين بالدانتيل",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],
 suggestions:["أسود","كحلي","عنابي","موف","بيج","أخضر غامق"]},
 {key:"size",name:"المقاس",type:"size",values:["M","L","XL"],
 suggestions:["S","XXL","قياس موحد","38","40","42","44"]}],
 fields:[["القطع","عباءة + خمار"],["الطول","طويل"],["القماش",""],["التطريز / الدانتيل",""],["العناية","غسيل لطيف"],
 ["دليل المقاسات","M: طول 140 سم; L: طول 145 سم; XL: طول 150 سم; قياس موحد: يناسب أغلب المقاسات"]],
 features:["قماش ساتر لا يشف","قصّة واسعة ومريحة"]},
 {id:"pajama",icon:"🌙",name:"بيجامة",category:"بيجامات",
 hint:"اللون + المقاس",
 namePlaceholder:"مثال: بيجامة شتوية قطيفة دافئة",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],
 suggestions:["وردي","أحمر","كحلي","رمادي","بيج","بنفسجي"]},
 {key:"size",name:"المقاس",type:"size",values:["M","L","XL"],
 suggestions:["S","XXL","قياس موحد"]}],
 fields:[["القطع","قميص + سروال"],["الأكمام","طويلة"],["القماش",""],["الخصر","مطاطي مريح"],["العناية",""],
 ["دليل المقاسات","S: صدر 88 سم; M: صدر 92 سم; L: صدر 98 سم; XL: صدر 104 سم; XXL: صدر 112 سم"]],
 features:["قماش ناعم على البشرة","خصر مطاطي مريح للنوم"]},
 {id:"general",icon:"✨",name:"عام",category:"ملابس ",
 hint:"اللون + المقاس",
 namePlaceholder:"مثال: منتج جديد",
 groups:[
 {key:"color",name:"اللون",type:"color",values:[""],suggestions:COLOR_SUGGEST},
 {key:"size",name:"المقاس",type:"size",values:["S","M","L","XL"],
 suggestions:["XS","XXL","قياس موحد"]}],
 fields:[["القماش / الخامة",""],
 ["دليل المقاسات","S: صدر 88 سم; M: صدر 92 سم; L: صدر 98 سم; XL: صدر 104 سم"]],
 features:[]}];
const productTemplate = id => PRODUCT_TEMPLATES.find(t=>t.id===id) || null;
/* تخمين قالب منتج موجود من تصنيفه (قبل schema v19 لا يوجد عمود template) */
function inferProductTemplate(p){
 if(p && productTemplate(p.template)) return p.template;
 const c=String((p&&p.category)||"")+" "+String((p&&p.name)||"");
 if(/حقيبة|حقائب|باك/.test(c)) return "handbag";
 if(/فستان|فساتين|روب/.test(c)) return "dress";
 if(/سروال|سراويل|جينز|بنطلون/.test(c)) return "pants";
 if(/حذاء|أحذية|صندل|بوت/.test(c)) return "shoes";
 if(/عباءة|عباءات|طقم صلاة|صلاة/.test(c)) return "abaya";
 if(/بيجامة|بيجامات|منامة/.test(c)) return "pajama";
 if(/قميص|قمصان|بلوزة/.test(c)) return "shirt";
 return "general";
}
/* تطبيق قالب على محرر منتج: مجموعات + حقول مقترحة + مميزات + تصنيف.
 القيم الذي كتبها المالك في حقول بنفس الاسم تبقى، والتركيبات القديمة
 تتحذف عند الحفظ لأن خياراتها لم تعد تطابق القالب الجديد. */
function applyProductTemplate(e, tpl){
 if(!e || !tpl) return e;
 const oldFields={};
 (e.custom_fields||[]).forEach(f=>{ if(f.label&&f.value) oldFields[f.label.trim()]=f.value; });
 (e.variants||[]).forEach(v=>{ if(v.id) e.removed.push(v.id); });
 e.template=tpl.id;
 e.category=tpl.category;
 e.optionGroups=tpl.groups.map(g=>({...g,values:[...g.values],
 suggestions:g.suggestions?[...g.suggestions]:undefined}));
 e.custom_fields=tpl.fields.map(([label,value])=>({label,
 value:oldFields[label]!==undefined?oldFields[label]:value}));
 if(!(e.features||[]).some(f=>String(f||"").trim())) e.features=[...(tpl.features||[]),""];
 e.variants=[];
 return e;
}
/* اللون والمقاس يتبينو دايماً بنفس الاسم والترتيب: اللون أولاً ثم المقاس،
 لكي خليل يعرف من الطلب ما يرسل دون أن يفكر. */
const canonicalOptionName=(key,name)=>key==="color"?"اللون":key==="size"?"المقاس"
 :(String(name||"").trim()||optionPresetName(key));
const optionRank=key=>key==="color"?0:key==="size"?1:2;
const sortOptionEntries=entries=>[...(entries||[])]
 .map((e,i)=>({...e,_i:i}))
 .sort((a,b)=>optionRank(a.key)-optionRank(b.key)||a._i-b._i)
 .map(({_i,...e})=>({...e,name:canonicalOptionName(e.key,e.name)}));
function normalizeOptionGroups(raw, variants){
 let groups = Array.isArray(raw) ? raw : [];
 groups = groups.map((g,i)=>({
 key:String((g&&g.key)||("custom-"+(i+1))).trim(),
 name:canonicalOptionName(String((g&&g.key)||"").trim(),(g&&g.name)||optionPresetName((g&&g.key)||"")||"خيار"),
 type:String((g&&g.type)||(g&&g.key)||"custom"),
 hint:String((g&&g.hint)||"").trim()||undefined,
 suggestions:(Array.isArray(g&&g.suggestions)?g.suggestions:[])
 .map(x=>String(x||"").trim()).filter(Boolean),
 values:[...new Set((Array.isArray(g&&g.values)?g.values:[])
 .map(x=>String(x||"").trim()).filter(Boolean))]}))
 .filter(g=>g.key&&g.name&&g.values.length);
 if (groups.length) return groups.map((g,i)=>({...g,_i:i}))
 .sort((a,b)=>optionRank(a.key)-optionRank(b.key)||a._i-b._i)
 .map(({_i,...g})=>g);
 // توافق قديم: اشتق المجموعات من options أو color/size في القطع الموجودة
 const byKey=new Map();
 (variants||[]).forEach(v=>{
 const entries=variantOptionEntries(v);
 entries.forEach(e=>{
 if(!byKey.has(e.key)) byKey.set(e.key,{key:e.key,name:e.name,type:e.key,values:[]});
 const g=byKey.get(e.key);
 if(e.value&&!g.values.includes(e.value)) g.values.push(e.value);
 });
 });
 return [...byKey.values()].filter(g=>g.values.length)
 .sort((a,b)=>optionRank(a.key)-optionRank(b.key));
}
function variantOptionEntries(v){
 const raw=v&&v.options;
 if (Array.isArray(raw) && raw.length)
 return sortOptionEntries(raw.map(e=>({key:String((e&&e.key)||"custom"),
 name:String((e&&e.name)||optionPresetName((e&&e.key)||"custom")),
 value:String((e&&e.value)||"").trim()})).filter(e=>e.value));
 if (raw && typeof raw==="object" && Object.keys(raw).length)
 return sortOptionEntries(Object.entries(raw).map(([key,value])=>({key,
 name:optionPresetName(key),value:String(value||"").trim()})).filter(e=>e.value));
 let color=(v&&v.color)||"", size=(v&&v.size)||"";
 if(!color && !size && v && v.name){
 const parts=String(v.name).split(/\s*[-–—/]\s*/).map(x=>x.trim()).filter(Boolean);
 if(parts.length>=2){ color=parts[0]; size=parts.slice(1).join(" - "); }
 else if(SIZES.includes(parts[0])) size=parts[0];
 else color=parts[0]||"";
 }
 /* دون اختراع: حقيبة بلون فقط تبقى بلون فقط (دون «قياس موحد»)،
 وفستان بلون ومقاس يظهر الاثنان. */
 return sortOptionEntries([
 color?{key:"color",name:"اللون",value:String(color).trim()}:null,
 size?{key:"size",name:"المقاس",value:String(size).trim()}:null].filter(Boolean));
}
const variantOptionsMap = v => Object.fromEntries(
 variantOptionEntries(v).map(e=>[e.key,e.value]));
function parseVariant(v){
 const m=variantOptionsMap(v);
 return {color:m.color||"", size:m.size||"",
 options:variantOptionEntries(v), optionsMap:m};
}
/* نص الخيارات لعنصر طلب محفوظ (جديد: options، ثم color/size، ثم variant) */
function itemVariantText(i){
 /* يُظهر الطلب «اللون: …، المقاس: …» — والحقيبة «اللون: …» فقط.
 هذا النص هو الذي يظهر في اللوحة وواتساب والملصق والفاتورة. */
 let entries=[];
 if(i && Array.isArray(i.options) && i.options.length)
 entries=i.options.map(e=>({key:String((e&&e.key)||"custom"),
 name:(e&&e.name)||"",value:String((e&&e.value)||"").trim()}));
 else if(i && i.options && typeof i.options==="object" && Object.keys(i.options).length)
 entries=Object.entries(i.options).map(([key,value])=>({key,name:"",
 value:String(value||"").trim()}));
 else if(i && (i.color||i.size))
 entries=[i.color?{key:"color",name:"اللون",value:String(i.color).trim()}:null,
 i.size?{key:"size",name:"المقاس",value:String(i.size).trim()}:null].filter(Boolean);
 entries=sortOptionEntries(entries.filter(e=>e.value));
 if(entries.length) return entries.map(e=>e.name+": "+e.value).join("، ");
 return (i&&i.variant)||"";
}
const variantLabel = v => variantOptionEntries(v)
 .map(e=>e.name+": "+e.value).join("، ");
const variantName = (color,size) =>
 [String(color||"").trim(), String(size||"").trim()].filter(Boolean).join(" - ") || "بدون خيارات";
const optionsName = entries => sortOptionEntries(entries||[])
 .map(e=>e.value).filter(Boolean).join(" - ") || "بدون خيارات";
/* كل التركيبات من مجموعات الخيارات (2 لون × 3 مقاس = 6) */
function generateCombinations(groups){
 const clean=(groups||[]).map(g=>({...g,
 values:[...new Set((g.values||[]).map(x=>String(x||"").trim()).filter(Boolean))]}))
 .filter(g=>g.values.length);
 if(!clean.length) return [];
 return clean.reduce((rows,g)=>rows.flatMap(row=>
 g.values.map(value=>[...row,{key:g.key,name:g.name,value}])),[[]]);
}
const comboKey = entries => (entries||[]).map(e=>e.key+"="+e.value).join("|");
/* اختيار العميل: كل مجموعة على حدة، والقيم تُصفّى بما اختارته قبلها */
function optionValuesFor(groups, variants, sel, groupIndex){
 const g=groups[groupIndex]; if(!g) return [];
 const prior=groups.slice(0,groupIndex);
 return g.values.map(value=>{
 const matching=(variants||[]).filter(v=>{
 const m=variantOptionsMap(v);
 return m[g.key]===value && prior.every(pg=>!sel[pg.key]||m[pg.key]===sel[pg.key]);
 });
 return {value, stock:matching.reduce((a,v)=>a+(v.stock||0),0),
 price:(matching.find(v=>Number(v.price)>0)||{}).price};
 });
}
const pickVariantByOptions = (groups,variants,sel) =>
 (groups.length && groups.every(g=>sel[g.key]))
 ? ((variants||[]).find(v=>{ const m=variantOptionsMap(v);
 return groups.every(g=>m[g.key]===sel[g.key]); })||{})
 : {};
/* ===== v11: حقول المنتج الإضافية (سعر قديم/معرض/مميزات/SEO) ===== */
const asArray = x => Array.isArray(x) ? x : (typeof x==="string" && x.trim().startsWith("[")
 ? (()=>{try{return JSON.parse(x)||[]}catch(e){return[]}})() : []);
const productGallery = p => [...new Set(asArray(p&&p.gallery).filter(Boolean))];
const productFeatures = p => asArray(p&&p.features).map(x=>String(x||"").trim()).filter(Boolean);
const productCustomFields = p => asArray(p&&p.custom_fields)
 .map(x=>({label:String((x&&x.label)||"").trim(), value:String((x&&x.value)||"").trim()}))
 .filter(x=>x.label&&x.value);
/* السعر القديم يظهر فقط إذا كان حقيقيًا وأكبر من السعر الحالي — دون تخفيض وهمي */
const discountPct=(p,price)=>{const old=Number(p&&p.old_price),cur=Number(price||(p&&p.price));
 return old>cur&&cur>0?Math.round((old-cur)/old*100):0;};
const discountBadgeHTML=(p,price)=>{const d=discountPct(p,price);
 return d?`<span class="discountBadge">خصم ${d}%</span>`:"";};
const COLOR_DOTS={"أسود":"#1a1a1a","أبيض":"#ffffff","أحمر":"#c62828","وردي":"#e88bb0",
 "زهري":"#e88bb0","أزرق":"#2456a6","كحلي":"#1b2a4a","أخضر":"#2e7d52","بيج":"#d9c3a5",
 "كريمي":"#f3e9d2","بني":"#6d4c3d","بني غامق":"#4a3226","رمادي":"#8a8a8a","ذهبي":"#c9a227",
 "فضي":"#c0c0c0","بنفسجي":"#7c3aed","موف":"#b39ddb","عنابي":"#6e1423","خمري":"#6e1423",
 "تركوازي":"#1abc9c","فيروزي":"#1abc9c","أصفر":"#f2c94c","برتقالي":"#e67e22",
 "زيتي":"#6b7c4a","سماوي":"#7fb3d5","فوشيا":"#d63384","ماجنتا":"#c2187a"};
const colorDotHTML=value=>{const c=COLOR_DOTS[String(value||"").trim()];
 return c?`<span class="colorDot" style="background:${c}" aria-hidden="true"></span>`:"";};
const oldPriceHTML = (p,price) => (Number(p&&p.old_price)>Number(price||p.price))
 ? `<span class="oldPrice">${fmt(p.old_price)}</span>
 <span class="badge riskLow">وفّر ${fmt(p.old_price-(price||p.price))}</span>` : "";
/* وصف غني خفيف: **عريض** *مائل* ## عنوان - قائمة (بعد esc، دون HTML خام) */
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
 إذا الـbucket ما يزال لم يُنشأ: الصورة تتخزن مصغّرة data-URL،
 والفيديو يطلب تشغيل schema v10 أو رابط مباشر. */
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
 const img = (p.variants[0]||{}).image_url || EDITOR.identity.logo;
 const totalStock=(p.variants||[]).reduce((a,v)=>a+(v.stock||0),0);
 const colors=[...new Set((p.variants||[]).map(v=>parseVariant(v).color).filter(Boolean))];
 const rating=REVIEWS.filter(r=>r.product_id===p.id);
 const avg=rating.length?(rating.reduce((a,r)=>a+Number(r.rating||0),0)/rating.length):0;
 return `<article class="card productCard">
 <button class="favBtn ${isFav(p.id)?"on":""}" data-fav="${p.id}" aria-label="المفضلة">${isFav(p.id)?"♥":"♡"}</button>
 <a class="cardMedia" href="#/product/${p.id}"><img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy">
 <span class="cardBadges">${discountBadgeHTML(p)}${inStock(p)
 ?(totalStock<=3?`<span class="stockBadge low">كمية محدودة</span>`:`<span class="stockBadge">${esc(EDITOR.productLabels.available)}</span>`)
 :`<span class="stockBadge out">${esc(EDITOR.productLabels.soldOut)}</span>`}</span></a>
 <div class="pad"><div class="cardMeta"><span class="badge">${esc(p.category||"أخرى")}</span>${productType(p)!=="physical"?`<span class="badge riskLow">${productTypeLabel(p)} — دون توصيل</span>`:""}
 ${avg?`<span class="cardRating">★ ${avg.toFixed(1)} (${rating.length})</span>`:""}</div>
 <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>${p.brand?`<p class="brandLine">${esc(p.brand)}</p>`:""}
 ${colors.length?`<div class="colorDots" aria-label="الألوان المتوفرة">${colors.slice(0,6).map(c=>`<span title="${esc(c)}"></span>`).join("")}<small>${colors.map(esc).join("، ")}</small></div>`:""}
 <div class="price">${fmt(p.price)}${oldPriceHTML(p)}</div>
 <p class="codLine">الدفع عند الاستلام · تأكيد بالهاتف</p>
 <div class="cardActions"><a class="btn cardBtn" href="#/product/${p.id}">${esc(inStock(p)?EDITOR.productLabels.orderNow:EDITOR.productLabels.details)}</a>
 ${inStock(p)?`<button class="btn ghost cardQuick" data-quickadd="${p.id}" aria-label="إضافة سريعة">+ سلة</button>`:""}</div></div></article>`;
}
function bindFavs(scope, rerender){
 scope.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav);rerender();});
 scope.querySelectorAll("[data-quickadd]").forEach(b=>b.onclick=()=>{
 const prod=products.find(x=>String(x.id)===String(b.dataset.quickadd));
 const vars=(prod&&prod.variants||[]).filter(v=>v.stock>0);
 if(vars.length===1){ if(addToCart(vars[0].id,1,"stay")){b.textContent="تمت الإضافة ✓";} }
 else location.hash="#/product/"+b.dataset.quickadd; });
}
function policiesHTML(){
 const p=EDITOR.policies;
 return `<section class="infoBox"><h2>سياسة التوصيل والتبديل</h2>
 ${p.delivery?`<div class="richDesc">${richText(p.delivery)}</div>`:""}
 ${EDITOR.preparationTime?`<p>⏳ مدة التحضير قبل الإرسال: <b>${esc(EDITOR.preparationTime)}</b>.</p>`:""}
 ${p.returns?`<div class="richDesc">${richText(p.returns)}</div>`:""}
 ${p.privacy?`<h3>الخصوصية</h3><div class="richDesc">${richText(p.privacy)}</div>`:""}
 </section>`;
}
function faqSectionHTML(title){
 const t=title||editorSection("faq").title||"أسئلة شائعة";
 return `<section class="infoBox"><h2>${esc(t)}</h2>
 ${EDITOR.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}
 </section>${policiesHTML()}`;
}
function newsletterHTML(title){
 const n=EDITOR.newsletter;
 return `<section class="infoBox newsletterBox"><h2>${esc(title||n.title)}</h2>
 ${n.text?`<p>${esc(n.text)}</p>`:""}
 <form id="newsletterForm" class="toolbar">
 <input name="email" type="email" required inputmode="email" autocomplete="email"
 placeholder="${esc(n.placeholder)}" aria-label="${esc(n.placeholder)}">
 <button class="btn" type="submit">${esc(n.button)}</button></form>
 <p class="err" id="newsletterMsg" role="status"></p></section>`;
}
function bindNewsletter(){
 const f=document.getElementById("newsletterForm"); if(!f)return;
 f.onsubmit=async e=>{ e.preventDefault();
 const email=f.querySelector('[name="email"]').value.trim(), msg=document.getElementById("newsletterMsg");
 if(!emailOk(email)||!email){msg.textContent="اكتب بريداً إلكترونياً صحيحاً";return;}
 let saved=false;
 if(sb){ try{ const {error}=await sb.from("newsletter_subscribers")
 .insert({email:email.toLowerCase()});
 saved=!error||error.code==="23505"; }catch(err){} }
 if(saved){ msg.className="ok"; msg.textContent="تم الاشتراك ✓ شكراً لك"; f.reset(); return; }
 // قبل schema v17: الاشتراك عبر واتساب حتى لا يضيع العميل
 msg.className="ok"; msg.innerHTML=`<a target="_blank" rel="noopener"
 href="https://wa.me/${esc(WA)}?text=${encodeURIComponent("أود الاشتراك في نشرة "+EDITOR.identity.name+": "+email)}">
 أكمل الاشتراك عبر واتساب ›</a>`; };
}
/* v30: كاروسيل صور البانر — انزلاق تلقائي سلس كتقليب الصور،
 يتوقف عند اللمس/التمرير/التركيز، مع نقاط وسحب، ويحترم تقليل الحركة. */
let heroCarouselTimer=null;
function bindHeroCarousel(){
 const carousel=app.querySelector("[data-hero-carousel]");
 if(heroCarouselTimer){clearInterval(heroCarouselTimer);heroCarouselTimer=null;}
 if(!carousel)return;
 const section=carousel.closest(".heroBanner")||carousel;
 const track=carousel.querySelector(".heroTrack");
 const slides=[...carousel.querySelectorAll(".heroSlide")];
 const dots=[...section.querySelectorAll("[data-hero-dot]")];
 const count=EDITOR.hero.bannerImages.length;
 if(!track||!count||slides.length<count)return;
 let index=0,paused=false,resumeTimer=null,resetTimer=null,startX=null;
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const slideWidth=()=>slides[0].getBoundingClientRect().width||carousel.clientWidth/4;
 const draw=(animate=true)=>{
  track.style.transition=animate&&!reduced?"transform .78s cubic-bezier(.22,.75,.25,1)":"none";
  track.style.transform=`translate3d(${-index*slideWidth()}px,0,0)`;
  slides.forEach((slide,i)=>slide.classList.toggle("is-active",i===index));
  dots.forEach((dot,i)=>{
   const active=i===(index%count);
   dot.classList.toggle("on",active);
   dot.setAttribute("aria-current",active?"true":"false");
  });
 };
 const scheduleReset=()=>{
  if(index!==count)return;
  clearTimeout(resetTimer);
  resetTimer=setTimeout(()=>{index=0;draw(false);},reduced?0:820);
 };
 const go=next=>{
  index=Math.max(0,Math.min(count,next));
  draw(true);scheduleReset();
 };
 const restart=()=>{
  if(heroCarouselTimer)clearInterval(heroCarouselTimer);
  heroCarouselTimer=null;
  if(paused||reduced||document.hidden||!EDITOR.hero.bannerAutoplay||count<2)return;
  const timer=setInterval(()=>{
   if(!document.body.contains(carousel)){
    clearInterval(timer);if(heroCarouselTimer===timer)heroCarouselTimer=null;return;
   }
   if(!paused&&!document.hidden)go(index+1);
  },EDITOR.hero.bannerSpeed*1000);
  heroCarouselTimer=timer;
 };
 const pause=()=>{
  paused=true;clearTimeout(resumeTimer);
  if(heroCarouselTimer)clearInterval(heroCarouselTimer);
  heroCarouselTimer=null;
 };
 const resume=(delay=900)=>{
  clearTimeout(resumeTimer);
  resumeTimer=setTimeout(()=>{paused=false;restart();},delay);
 };
 dots.forEach(dot=>dot.addEventListener("click",()=>{
  go(Number(dot.dataset.heroDot)||0);restart();
 }));
 section.addEventListener("mouseenter",pause);
 section.addEventListener("mouseleave",()=>resume(500));
 section.addEventListener("focusin",pause);
 section.addEventListener("focusout",()=>resume(700));
 section.addEventListener("touchstart",e=>{
  pause();startX=e.changedTouches[0].clientX;
 },{passive:true});
 section.addEventListener("touchend",e=>{
  if(startX!==null){
   const dx=e.changedTouches[0].clientX-startX;startX=null;
   if(Math.abs(dx)>=45)go(dx<0?index+1:Math.max(0,index-1));
  }
  resume(2600);
 },{passive:true});
 section.addEventListener("touchcancel",()=>{startX=null;resume(1200);},{passive:true});
 section.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse")startX=e.clientX;
 });
 section.addEventListener("pointerup",e=>{
  if(e.pointerType!=="mouse"||startX===null)return;
  const dx=e.clientX-startX;startX=null;
  if(Math.abs(dx)>=55)go(dx<0?index+1:Math.max(0,index-1));
 });
 document.addEventListener("visibilitychange",()=>{
  if(!document.body.contains(carousel))return;
  if(document.hidden)pause();else resume(500);
 },{once:false});
 window.addEventListener("resize",()=>{if(document.body.contains(carousel))draw(false);},{passive:true});
 draw(false);restart();
}
const catIcon=c=>{const v=(STORE_CFG.categoryIcons||{})[c];
 return v?esc(String(v).slice(0,8))+" ":"";};
function viewHome(){
 const cats = ["الكل", ...new Set(products.map(p=>p.category||"أخرى"))];
 let list = products.filter(p =>
 (shopState.cat==="الكل" || (p.category||"أخرى")===shopState.cat) &&
 (!shopState.favOnly || isFav(p.id)) &&
 (!shopState.q || (p.name+" "+(p.description||"")).includes(shopState.q)));
 if (shopState.sort==="priceAsc") list=[...list].sort((a,b)=>a.price-b.price);
 if (shopState.sort==="priceDesc") list=[...list].sort((a,b)=>b.price-a.price);
 if (shopState.sort==="name") list=[...list].sort((a,b)=>String(a.name).localeCompare(String(b.name),"ar"));
 if (shopState.sort==="stock") list=[...list].sort((a,b)=>(inStock(b)?1:0)-(inStock(a)?1:0));
 const discounted=products.filter(p=>inStock(p)&&Number(p.old_price)>Number(p.price));
 const offers = discounted.length?discounted:products.filter(inStock);
 const blogPosts=PAGES.filter(pg=>(pg.kind||"page")==="blog");
 const latestReviews=[...REVIEWS].slice(0,6);
 const heroBtn=EDITOR.hero.buttonText?(
 EDITOR.hero.buttonLink.startsWith("#/")&&EDITOR.hero.buttonLink.length>2&&
 !EDITOR_SECTION_DEFS.some(([id])=>EDITOR.hero.buttonLink==="#/"+id)
 ?`<a class="btn heroBtn" href="${esc(EDITOR.hero.buttonLink)}">${esc(EDITOR.hero.buttonText)}</a>`
 :`<button type="button" class="btn heroBtn" data-scroll-section="${esc(
 EDITOR.hero.buttonLink.replace(/^#\/?/,"")||"featured")}">${esc(EDITOR.hero.buttonText)}</button>`):"";
 const sectionHTML={
 hero:(()=>{const images=EDITOR.hero.bannerImages;
 const slides=images.length>1?images.concat(images):images;
 return `<section class="hero heroBanner" id="section-hero">
 ${images.length?`<div class="heroCarousel" data-hero-carousel dir="ltr" aria-label="صور واجهة المتجر">
 <div class="heroTrack">${slides.map((src,i)=>`<div class="heroSlide${i===0?" is-active":""}" ${i>=images.length?'aria-hidden="true"':""}><img src="${esc(src)}" alt="" loading="${i<4?"eager":"lazy"}" ${i===0?'fetchpriority="high"':""} decoding="async" draggable="false"></div>`).join("")}</div></div>`:""}
 <div class="heroShade"></div>
 <div class="heroCopy">
 ${EDITOR.hero.showLogo?`<img class="heroLogo" src="${esc(EDITOR.identity.logo)}" alt="${esc(EDITOR.identity.name)}">`:""}
 ${EDITOR.hero.showBadge&&EDITOR.hero.badge?`<span class="heroKicker">${esc(EDITOR.hero.badge)}</span>`:""}
 ${EDITOR.hero.showTitle?`<h1>${esc(EDITOR.hero.title||EDITOR.identity.name)}</h1>`:""}
 ${EDITOR.hero.showSubtitle&&EDITOR.hero.subtitle?`<p class="heroSubtitle">${esc(EDITOR.hero.subtitle)}</p>`:""}
 ${heroBtn}
 ${images.length>1?`<div class="heroDots" dir="ltr" aria-label="التنقل بين صور الواجهة">${images.map((_,i)=>`<button type="button" class="heroDot${i===0?" on":""}" data-hero-dot="${i}" aria-label="الصورة ${i+1}" aria-current="${i===0?"true":"false"}"></button>`).join("")}</div>`:""}
 </div>`;})()+`
 <div class="bannerCarousel" aria-label="عروض المتجر">${products.filter(inStock).slice(0,5).map(prod=>
 `<a class="bannerSlide" href="#/product/${prod.id}"><img src="${esc((prod.variants[0]||{}).image_url||EDITOR.identity.logo)}" alt="">
 <span><b>${esc(prod.name)}</b><small>${fmt(prod.price)} · الدفع عند الاستلام</small></span></a>`).join("")}</div>
 <div class="heroBadges">${EDITOR.hero.badges.map(b=>`<span class="badge">${esc(b)}</span>`).join("")}
 ${EDITOR.preparationTime?`<span class="badge">⏳ مدة التحضير: ${esc(EDITOR.preparationTime)}</span>`:""}</div>
 </section>`,
 featured:`<section class="homeSection" id="section-featured"><div class="sectionHead"><h2>${esc(editorSection("featured").title)}</h2><p>${list.length} منتج · الأسعار بالدينار والدفع عند الاستلام</p></div>
 <div class="categoryChips" aria-label="تصنيفات المنتجات">${cats.map(c=>`<button type="button" class="catChip ${shopState.cat===c?"on":""}" data-cat="${esc(c)}">${catIcon(c)}${esc(c)}</button>`).join("")}</div>
 ${EDITOR.welcomeCoupon.visible&&EDITOR.welcomeCoupon.code?`<div class="welcomeCoupon" style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;background:#fff0f5;border:1px dashed #c2185b;border-radius:14px;padding:10px;margin:10px 0">
 <span>🎁 ${esc(EDITOR.welcomeCoupon.text)}: <b dir="ltr">${esc(EDITOR.welcomeCoupon.code)}</b></span>
 <button type="button" class="btn small" id="copyWelcome">انسخ الكود</button></div>`:""}
 <div class="toolbar shopToolbar">
 <input id="q" type="search" list="searchSuggest" placeholder="ابحث عن منتج…" value="${esc(shopState.q)}">
 <label class="btn small ghost" title="ابحث بصورة" aria-label="ابحث بصورة">📷<input type="file" id="imgSearchFile" accept="image/*" hidden></label><datalist id="searchSuggest">${products.map(prod=>`<option value="${esc(prod.name)}">`).join("")}${cats.map(c=>`<option value="${esc(c)}">`).join("")}</datalist>
 <select id="sort"><option value="new">الأحدث</option>
 <option value="priceAsc" ${shopState.sort==="priceAsc"?"selected":""}>السعر: من الأقل</option>
 <option value="priceDesc" ${shopState.sort==="priceDesc"?"selected":""}>السعر: من الأعلى</option><option value="name" ${shopState.sort==="name"?"selected":""}>الاسم</option><option value="stock" ${shopState.sort==="stock"?"selected":""}>المتوفر أولاً</option></select>
 <button class="btn small ${shopState.favOnly?"":"ghost"}" id="favOnly">♥ ${esc(EDITOR.nav.favorites)}</button>
 </div>
 <div id="imgSearchResults"></div>
 ${list.length?`<div class="grid">${list.map(productCard).join("")}</div>`
 :`<p>لم نجد أي منتج مطابق لبحثك.</p>`}</section>`,
 categories:`<section class="homeSection" id="section-categories"><div class="sectionHead">
 <h2>${esc(editorSection("categories").title)}</h2><p>اختر تصنيفاً لعرض منتجاته</p></div>
 <div class="categoryChips">${cats.filter(c=>c!=="الكل").map(c=>`<button type="button" class="catChip ${shopState.cat===c?"on":""}" data-cat="${esc(c)}">${catIcon(c)}${esc(c)}</button>`).join("")}</div></section>`,
 bestsellers:(()=>{const l=products.filter(inStock).slice(0,8);return l.length?
 `<section class="homeSection" id="section-bestsellers"><div class="sectionHead"><h2>${esc(editorSection("bestsellers").title)}</h2><p>الدفع عند الاستلام</p></div><div class="grid">${l.map(productCard).join("")}</div></section>`:"";})(),
 newarrivals:(()=>{const l=[...products].reverse().slice(0,8);return l.length?
 `<section class="homeSection" id="section-newarrivals"><div class="sectionHead"><h2>${esc(editorSection("newarrivals").title)}</h2><p>أحدث المنتجات في المتجر</p></div><div class="grid">${l.map(productCard).join("")}</div></section>`:"";})(),
 flash:discounted.length?`<section class="homeSection flashSection" id="section-flash"><div class="sectionHead"><h2>${esc(editorSection("flash").title)}</h2><p>تخفيضات حقيقية بسعر قديم موثق</p></div><div class="grid">${discounted.map(productCard).join("")}</div></section>`:"",
 trustbar:`<section class="homeSection" id="section-trustbar"><div class="sectionHead"><h2>${esc(editorSection("trustbar").title)}</h2></div>
 <div class="trustGrid">${EDITOR.trust.map(t=>`<div class="trustItem"><span aria-hidden="true">${esc(t.icon)}</span><b>${esc(t.title)}</b><small>${esc(t.subtitle)}</small></div>`).join("")}</div></section>`,
 textbanner:(EDITOR.extra.textTitle||EDITOR.extra.textBody)?
 `<section class="homeSection infoBox" id="section-textbanner"><h2>${esc(EDITOR.extra.textTitle||editorSection("textbanner").title)}</h2><p>${esc(EDITOR.extra.textBody)}</p></section>`:"",
 video:EDITOR.extra.videoUrl?`<section class="homeSection" id="section-video"><div class="sectionHead"><h2>${esc(editorSection("video").title)}</h2></div>${videoEmbed(EDITOR.extra.videoUrl)}</section>`:"",
 social:EDITOR.footer.social.length?`<section class="homeSection infoBox" id="section-social"><h2>${esc(editorSection("social").title)}</h2>
 <p>${EDITOR.footer.social.map(x=>`<a class="socialLink" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a>`).join(" ")}</p></section>`:"",
 deliveryinfo:`<section class="homeSection infoBox" id="section-deliveryinfo"><h2>${esc(editorSection("deliveryinfo").title)}</h2>
 <p>${esc(EDITOR.extra.deliveryText||EDITOR.policies.delivery)}</p></section>`,
 collections:collectionsSectionHTML(),
 bundles:bundlesSectionHTML(),
 leadform:leadFormSectionHTML(),
 offers:offers.length?`<section class="homeSection flashSection" id="section-offers"><div class="sectionHead"><h2>${discounted.length?"عروض سريعة":esc(editorSection("offers").title)}</h2>
 ${STORE_CFG.flashSaleEnd&&new Date(STORE_CFG.flashSaleEnd)>new Date()?`<p class="flashCountdown" data-flash-end="${esc(STORE_CFG.flashSaleEnd)}">ينتهي العرض خلال …</p>`:`<p>أسعار واضحة والدفع عند الاستلام</p>`}</div>
 <div class="grid">${offers.map(productCard).join("")}</div></section>`:"",
 reviews:`<section id="section-reviews" class="infoBox"><h2>${esc(editorSection("reviews").title)}</h2>
 ${latestReviews.length?latestReviews.map(r=>{const prod=products.find(x=>x.id===r.product_id);
 return `<div class="reviewRow"><b>${esc(r.name)}</b>
 <span class="stars">${stars(r.rating)}</span>
 ${prod?`<small>${esc(prod.name)}</small>`:""}
 ${r.text?`<p>${esc(r.text)}</p>`:""}</div>`;}).join("")
 :`<p>لا توجد آراء منشورة بعد — آراء العملاء الحقيقية تظهر هنا بعد موافقة المتجر.</p>`}
 </section>`,
 blog:blogPosts.length?`<section id="section-blog"><h2>${esc(editorSection("blog").title)}</h2>
 <div class="grid">${blogPosts.slice(0,3).map(pg=>
 `<article class="card"><div class="pad"><h3>${esc(pg.title)}</h3>
 <p>${esc(String(pg.body||"").slice(0,140))}…</p>
 <a class="btn small" href="#/page/${esc(pg.slug||pg.id)}">اقرأ المقال</a></div></article>`).join("")}</div>
 <p><a href="#/blog">كل المقالات ›</a></p></section>`:"",
 faq:`<div id="section-faq">${faqSectionHTML(editorSection("faq").title)}</div>`,
 newsletter:`<div id="section-newsletter">${newsletterHTML(editorSection("newsletter").title)}</div>`
 };
 app.innerHTML=EDITOR.sections.filter(sec=>sec.visible)
 .map(sec=>sectionHTML[sec.id]||"").join("");
 const q=document.getElementById("q");
 if(q)q.oninput=e=>{ shopState.q=e.target.value.trim();
 const pos=e.target.selectionStart; viewHome();
 const nq=document.getElementById("q"); if(nq){nq.focus();nq.setSelectionRange(pos,pos);} };
 const sort=document.getElementById("sort");
 if(sort)sort.onchange=e=>{ shopState.sort=e.target.value; viewHome(); };
 const favOnly=document.getElementById("favOnly");
 if(favOnly)favOnly.onclick=()=>{ shopState.favOnly=!shopState.favOnly; viewHome(); };
 app.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{
 shopState.cat=b.dataset.cat; viewHome();
 const target=document.getElementById("section-featured");
 if(target&&target.scrollIntoView)target.scrollIntoView({behavior:"smooth"}); });
 app.querySelectorAll("[data-scroll-section]").forEach(b=>b.onclick=()=>{
 const target=document.getElementById("section-"+b.dataset.scrollSection)||
 document.getElementById("section-featured");
 if(target&&target.scrollIntoView)target.scrollIntoView({behavior:"smooth"}); });
 bindNewsletter(); bindLeadForm(); bindBundles(app);
 bindHeroCarousel();
 bindFavs(app, viewHome);
 const fc=app.querySelector("[data-flash-end]");
 if(fc){const tick=()=>{const ms=new Date(fc.dataset.flashEnd)-new Date();
 if(ms<=0){fc.textContent="انتهى العرض";return;}
 const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),sec=Math.floor(ms%60000/1000);
 fc.textContent="ينتهي العرض خلال "+h+" ساعة و"+m+" دقيقة و"+sec+" ثانية";};
 tick();const timer=setInterval(()=>{if(!document.body.contains(fc)){clearInterval(timer);return;}tick();},1000);}
}

/* فيديو المنتج: MP4/WebM مباشر أو YouTube (embed دون تتبع) */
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
 return `<section class="infoBox" id="reviewsBox"><h2>${esc(EDITOR.productLabels.reviews)} ${avg?`— ${avg} ${stars(Math.round(avg))} (${list.length})`:""}</h2>
 ${list.length ? list.map(r=>`<div class="reviewRow"><b>${esc(r.name)}</b>
 <span class="stars">${stars(r.rating)}</span>
 <small>${new Date(r.created_at).toLocaleDateString("fr-DZ")}</small>
 ${r.text?`<p>${esc(r.text)}</p>`:""}</div>`).join("")
 : `<p>لا توجد آراء منشورة بعد عن هذا المنتج — كن أول من يجرّب المنتج ويشارك رأيه بصراحة.</p>`}
 <form id="reviewForm"><h3>شارك رأيك (سيظهر بعد موافقة المتجر)</h3>
 <div class="row"><label>اسمك</label><input name="rname" required maxlength="60"></div>
 <div class="row"><label>التقييم</label><select name="rrating">
 <option value="5">★★★★★ ممتاز</option><option value="4">★★★★ جيد</option>
 <option value="3">★★★ متوسط</option><option value="2">★★ ضعيف</option>
 <option value="1">★ لم يعجبني</option></select></div>
 <div class="row"><label>رأيك</label><textarea name="rtext" rows="3" maxlength="500"
 placeholder="كيف كانت الجودة والتوصيل؟"></textarea></div>
 <p class="err" id="reviewErr"></p>
 <button class="btn small">أرسل رأيك</button></form></section>`;
}
function bindReviewForm(p){
 const f=document.getElementById("reviewForm"); if(!f) return;
 f.onsubmit=async e=>{ e.preventDefault();
 const fd=new FormData(f), err=document.getElementById("reviewErr");
 const name=String(fd.get("rname")||"").trim();
 if (name.length<2){ err.textContent="اكتب اسمك"; return; }
 if (!sb){ err.textContent="المتجر غير مرتبط بعد"; return; }
 const {error}=await sb.from("reviews").insert({product_id:p.id, name,
 rating:Number(fd.get("rrating"))||5,
 text:String(fd.get("rtext")||"").trim()||null, approved:false});
 if (error){ err.textContent="لم يُرسل الرأي — حاول مرة أخرى لاحقاً"; return; }
 f.innerHTML="<p class=\"ok\">وصلنا رأيك، شكراً لك 🌸 سيظهر في الصفحة بعد موافقة المتجر عليه.</p>"; };
}
/* ===== صفحة منتج احترافية: معرض/تكبير + عينات لون بالصور + مقاسات + كمية ===== */
function trustBadgesHTML(){
 return `<div class="pdTrust">
 ${EDITOR.trust.map(t=>`<div><span aria-hidden="true">${esc(t.icon)}</span>
 <b>${esc(t.title)}</b>${t.subtitle?`<small>${esc(t.subtitle)}</small>`:""}</div>`).join("")}
 ${STORE_CFG.inspectBeforePay?`<div><span aria-hidden="true">👀</span><b>عاين قبل الدفع</b><small>افحص المنتج عند الاستلام</small></div>`:""}
 </div>`;
}
function qtyStepperHTML(qty,max,ids){
 const atMax=max>0&&qty>=max;
 return `<div class="pdQty"><label for="${ids.input}">${esc(EDITOR.productLabels.quantity)}</label>
 <div class="qtyStepper">
 <button type="button" class="qtyBtn" id="${ids.minus}" ${qty<=1?"disabled":""} aria-label="إنقاص الكمية">−</button>
 <input id="${ids.input}" class="qtyInput" type="number" inputmode="numeric" min="1"
 ${max>0?`max="${max}"`:""} value="${qty}" aria-label="${esc(EDITOR.productLabels.quantity)}">
 <button type="button" class="qtyBtn" id="${ids.plus}" ${atMax?"disabled":""} aria-label="زيادة الكمية">+</button>
 </div>
 ${max>0?`<small class="pdQtyMax">${atMax?"وصلت إلى أقصى كمية متوفرة ("+max+")":"المتوفر من هذه التركيبة: "+max+" قطعة"}</small>`:""}
 </div>`;
}
function galleryHTML(imgs,current,alt,badgesHTML){
 const list=(imgs&&imgs.length)?imgs:[EDITOR.identity.logo];
 const idx=Math.max(0,list.indexOf(current));
 const cur=list[idx]||list[0];
 return `<div class="pdGallery">
 <div class="pdMainWrap" data-zoomwrap title="اضغط لعرض الصورة بملء الشاشة">
 <img class="main pdMain" src="${esc(cur)}" alt="${esc(alt||"")}">
 ${badgesHTML?`<span class="pdGalleryBadges">${badgesHTML}</span>`:""}
 ${list.length>1?`<button type="button" class="pdArrow pdPrev" data-galnav="-1" aria-label="الصورة السابقة">›</button>
 <button type="button" class="pdArrow pdNext" data-galnav="1" aria-label="الصورة التالية">‹</button>
 <span class="pdCounter" dir="ltr">${idx+1} / ${list.length}</span>`:""}
 <span class="pdZoomHint">🔍 اضغط على الصورة لعرضها بملء الشاشة</span>
 </div>
 ${list.length>1?`<div class="thumbs pdThumbs">${list.map((u,i)=>
 `<button type="button" class="pdThumb ${i===idx?"on":""}" data-galidx="${i}"
 aria-label="صورة ${i+1}"><img src="${esc(u)}" alt="${esc(alt||"")}" loading="lazy"></button>`).join("")}</div>`:""}
 </div>`;
}
/* عارض صور بملء الشاشة: ضغط الصورة الرئيسية يفتحه (أسهم/مصغرات/سحب/Escape) */
function openImageViewer(imgs,startIdx,alt,onPick){
 const list=(imgs&&imgs.length)?imgs:[EDITOR.identity.logo];
 let idx=Math.max(0,Math.min(list.length-1,startIdx||0));
 document.querySelectorAll(".imgViewer").forEach(x=>x.remove());
 const box=document.createElement("div"); box.className="imgViewer";
 box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true");
 box.setAttribute("aria-label","عارض صور المنتج بملء الشاشة");
 const draw=()=>{ box.innerHTML=`
 <button type="button" class="imgViewerClose" aria-label="إغلاق العارض">×</button>
 <span class="imgViewerCounter" dir="ltr">${idx+1} / ${list.length}</span>
 <img class="imgViewerImg" src="${esc(list[idx])}" alt="${esc(alt||"")}">
 ${list.length>1?`<button type="button" class="imgViewerNav imgViewerPrev" aria-label="الصورة السابقة">›</button>
 <button type="button" class="imgViewerNav imgViewerNext" aria-label="الصورة التالية">‹</button>
 <div class="imgViewerThumbs">${list.map((u,i)=>`<button type="button" class="imgViewerThumb ${i===idx?"on":""}"
 data-viewidx="${i}" aria-label="صورة ${i+1}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}`;
 box.querySelector(".imgViewerClose").onclick=close;
 const prev=box.querySelector(".imgViewerPrev"), next=box.querySelector(".imgViewerNext");
 if(prev)prev.onclick=()=>go(idx-1); if(next)next.onclick=()=>go(idx+1);
 box.querySelectorAll("[data-viewidx]").forEach(b=>b.onclick=()=>go(Number(b.dataset.viewidx))); };
 const go=n=>{ idx=(n+list.length)%list.length; draw();
 if(onPick)onPick(list[idx],true); };
 const close=()=>{ box.remove(); document.removeEventListener("keydown",onKey);
 document.body.classList.remove("viewerOpen"); };
 const onKey=e=>{ if(e.key==="Escape")close();
 else if(e.key==="ArrowLeft")go(idx+1); else if(e.key==="ArrowRight")go(idx-1); };
 box.addEventListener("click",e=>{ if(e.target===box)close(); });
 let tx=null;
 box.addEventListener("touchstart",e=>{tx=e.changedTouches[0].clientX;},{passive:true});
 box.addEventListener("touchend",e=>{ if(tx===null||list.length<2)return;
 const dx=e.changedTouches[0].clientX-tx; tx=null;
 if(Math.abs(dx)>=40)go(idx+(dx>0?-1:1)); },{passive:true});
 document.addEventListener("keydown",onKey);
 document.body.appendChild(box); document.body.classList.add("viewerOpen"); draw();
 const c=box.querySelector(".imgViewerClose"); if(c&&c.focus)c.focus();
 return box;
}
/* دليل المقاسات: من حقل مخصص في المنتج إن وُجد، وإلا جدول افتراضي تقريبي */
const SIZE_GUIDE_DEFAULT={XS:[84,66,90,132],S:[88,70,94,134],M:[92,74,98,136],
 L:[98,80,104,138],XL:[104,86,110,140],XXL:[112,94,118,142],
 "36":[84,66,90,132],"38":[88,70,94,134],"40":[92,74,98,136],"42":[98,80,104,138],
 "44":[104,86,110,140],"46":[112,94,118,142],"48":[120,102,126,144]};
function sizeGuideRows(p,groups){
 const field=productCustomFields(p).find(f=>/دليل (المقاس|الحجم)|جدول المقاس|size guide/i.test(f.label));
 if(field){
 const rows=String(field.value).split(/\n|;/).map(x=>x.trim()).filter(Boolean)
 .map(line=>{ const m=line.split(/[:|\-–]/).map(x=>x.trim()).filter(Boolean);
 return m.length>=2?[m[0],m.slice(1).join(" — ")]:null; }).filter(Boolean);
 return {custom:true,rows,text:field.value};
 }
 const sizeGroup=(groups||[]).find(g=>g.key==="size"||g.type==="size");
 const tpl=inferProductTemplate(p);
 if(sizeGroup && (tpl==="shoes"||tpl==="pants")){
 const foot={"36":"23","37":"23.5","38":"24","39":"24.5","40":"25","41":"25.5","42":"26","43":"26.5","44":"27","45":"27.5"};
 const waist={"28":"71","30":"76","32":"81","34":"86","36":"91","38":"97","40":"102","42":"107"};
 const table=tpl==="shoes"?foot:waist;
 const rows=sizeGroup.values.filter(v=>table[v])
 .map(v=>[v,table[v]+" (سم)"]);
 if(rows.length) return {custom:true,rows,text:""};
 }
 const values=(sizeGroup?sizeGroup.values:["S","M","L","XL"])
 .filter(v=>SIZE_GUIDE_DEFAULT[String(v).trim().toUpperCase()]||SIZE_GUIDE_DEFAULT[v]);
 return {custom:false,rows:(values.length?values:["S","M","L","XL"]).map(v=>{
 const m=SIZE_GUIDE_DEFAULT[String(v).trim().toUpperCase()]||SIZE_GUIDE_DEFAULT[v];
 return [v,m[0],m[1],m[2],m[3]];})};
}
function openSizeGuide(p,groups){
 document.querySelectorAll(".sizeGuideOverlay").forEach(x=>x.remove());
 const g=sizeGuideRows(p,groups);
 const box=document.createElement("div"); box.className="sizeGuideOverlay popupOverlay";
 box.innerHTML=`<div class="popupCard sizeGuideCard" role="dialog" aria-modal="true" aria-label="دليل المقاسات">
 <button type="button" class="popupClose" aria-label="إغلاق دليل المقاسات">×</button>
 <h2>📏 دليل المقاسات</h2>
 ${g.custom?(g.rows.length?`<div class="sizeGuideTableWrap"><table class="sizeGuideTable">
 <tr><th>المقاس</th><th>القياسات</th></tr>
 ${g.rows.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join("")}</table></div>`
 :`<p>${esc(g.text)}</p>`)
 :`<div class="sizeGuideTableWrap"><table class="sizeGuideTable">
 <tr><th>المقاس</th><th>الصدر (سم)</th><th>الخصر (سم)</th><th>الأرداف (سم)</th><th>الطول (سم)</th></tr>
 ${g.rows.map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join("")}
 </table></div>
 <p><small>قياسات تقريبية إرشادية قد تختلف بحسب القصّة والقماش — إذا كنت بين مقاسين اختر الأكبر، أو اسألنا عبر واتساب قبل الطلب.</small></p>`}
 <button type="button" class="btn sizeGuideOk">فهمت، شكراً</button></div>`;
 document.body.appendChild(box);
 const close=()=>{box.remove();document.removeEventListener("keydown",onKey);};
 const onKey=e=>{if(e.key==="Escape")close();};
 document.addEventListener("keydown",onKey);
 box.querySelector(".popupClose").onclick=close;
 box.querySelector(".sizeGuideOk").onclick=close;
 box.onclick=e=>{if(e.target===box)close();};
 return box;
}
function bindGallery(scope,imgs,onPick,alt){
 const list=(imgs&&imgs.length)?imgs:[EDITOR.identity.logo];
 const wrap=scope.querySelector("[data-zoomwrap]");
 const img=wrap?wrap.querySelector(".pdMain"):null;
 const curIdx=()=>{ const on=scope.querySelector(".pdThumb.on");
 return on?Number(on.dataset.galidx):Math.max(0,list.indexOf(img?img.getAttribute("src"):"")); };
 if(wrap&&img){
 wrap.addEventListener("click",e=>{
 if(e.target.closest("[data-galnav]")) return;
 openImageViewer(list,curIdx(),alt||(img?img.alt:""),
 (u,fromViewer)=>{ if(onPick)onPick(u,fromViewer); }); });
 const move=e=>{ if(!wrap.classList.contains("zoomed")) return;
 const r=wrap.getBoundingClientRect();
 const x=((e.clientX-r.left)/r.width*100).toFixed(1);
 const y=((e.clientY-r.top)/r.height*100).toFixed(1);
 img.style.transformOrigin=x+"% "+y+"%"; };
 wrap.addEventListener("mousemove",move);
 let tx=null;
 wrap.addEventListener("touchstart",e=>{ tx=e.changedTouches[0].clientX; },{passive:true});
 wrap.addEventListener("touchend",e=>{ if(tx===null||wrap.classList.contains("zoomed")) return;
 const dx=e.changedTouches[0].clientX-tx; tx=null;
 if(Math.abs(dx)<40||list.length<2) return;
 onPick(list[(curIdx()+(dx>0?-1:1)+list.length)%list.length]); },{passive:true});
 }
 scope.querySelectorAll("[data-galidx]").forEach(b=>b.onclick=()=>onPick(list[Number(b.dataset.galidx)]));
 scope.querySelectorAll("[data-galnav]").forEach(b=>b.onclick=e=>{ e.stopPropagation();
 onPick(list[(curIdx()+Number(b.dataset.galnav)+list.length)%list.length]); });
}
/* منتقي خيارات عام: كل مجموعة (لون/مقاس/حجم/شكل/مخصص) تُختار على حدة بالترتيب.
 اللون والشكل عينات بالصور، والمقاس والحجم أزرار واضحة بالمخزون. */
function optionSelectorHTML(groups, variants, sel, attr){
 if(!groups.length) return "";
 const nextIdx=groups.findIndex(g=>!sel[g.key]);
 return `<div class="pdOptions">`+groups.map((g,gi)=>{
 const locked=gi>0 && groups.slice(0,gi).some(x=>!sel[x.key]);
 const vals=optionValuesFor(groups,variants,sel,gi);
 const imgFor=value=>{ const m=(variants||[]).find(v=>
 variantOptionsMap(v)[g.key]===value && v.image_url); return m?m.image_url:""; };
 const isSwatch=["color","shape"].includes(g.key)||["color","shape"].includes(g.type);
 return `<div class="optionGroup pdOptGroup">
 <div class="pdOptHead"><span>اختر ${esc(g.name)}</span>
 ${sel[g.key]?`<b class="pdOptChosen">✓ ${esc(sel[g.key])}</b>`
 :`<small class="pdOptPending">لم يتم الاختيار بعد</small>`}</div>
 ${g.hint?`<p class="pdOptHint"><small>${esc(g.hint)}</small></p>`:""}
 ${locked?`<p class="err" ${gi===nextIdx?'id="variantHint"':""}>اختر ${esc(groups[gi-1].name)} أولاً، ثم اختر ${esc(g.name)}.</p>`:""}
 <div class="${isSwatch?"pdSwatches":"pdPills"}">${vals.map(({value,stock,price})=>{
 const img=isSwatch?imgFor(value):"";
 const on=sel[g.key]===value, out=stock<=0;
 const stockTxt=out?EDITOR.productLabels.soldOut:EDITOR.productLabels.available+": "+stock;
 if(isSwatch) return `<button type="button" class="variantBtn pdSwatch ${on?"on":""} ${out?"out":""}"
 ${attr}="${esc(g.key)}" data-optvalue="${esc(value)}" ${out||locked?"disabled":""}
 aria-pressed="${on}" title="${esc(g.name)}: ${esc(value)} — ${stockTxt}">
 ${img?`<img class="pdSwatchImg" src="${esc(img)}" alt="${esc(value)}" loading="lazy">`
 :`<span class="pdSwatchImg pdSwatchBlank">${esc(value.slice(0,1))}</span>`}
 <span class="pdSwatchName">${g.key==="color"||g.type==="color"?colorDotHTML(value):""}${esc(value)}</span>
 <small class="pdSwatchStock">${stockTxt}${Number(price)>0?" · "+fmt(price):""}</small>
 ${on?`<span class="pdCheck" aria-hidden="true">✓</span>`:""}</button>`;
 return `<button type="button" class="variantBtn pdPill ${on?"on":""} ${out?"out":""}"
 ${attr}="${esc(g.key)}" data-optvalue="${esc(value)}" ${out||locked?"disabled":""}
 aria-pressed="${on}" title="${esc(g.name)}: ${esc(value)} — ${stockTxt}">
 <b>${esc(value)}</b><small>${stockTxt}${Number(price)>0?" · "+fmt(price):""}</small>
 ${on?`<span class="pdCheck" aria-hidden="true">✓</span>`:""}</button>`;}).join("")}</div>
 </div>`;}).join("") +
 (nextIdx>0?`<p class="err" id="variantHint">اختر ${esc(groups[nextIdx].name)} لإتمام الطلب.</p>`:"") +
 `</div>`;
}
/* تبويبات صفحة المنتج: الوصف / معلومات إضافية / التوصيل والاسترجاع / الآراء */
function productTabsHTML(p, vars, groups, reviewsCount){
 const colors=[...new Set(vars.flatMap(v=>variantOptionEntries(v)
 .filter(e=>e.key==="color").map(e=>e.value)))];
 const sizes=[...new Set(vars.flatMap(v=>variantOptionEntries(v)
 .filter(e=>e.key==="size").map(e=>e.value)))];
 const otherGroups=groups.filter(g=>!["color","size"].includes(g.key));
 const fabric=(productCustomFields(p).find(f=>/قماش|خامة|fabric/i.test(f.label))||{}).value;
 const infoRows=[
 colors.length?["الألوان المتوفرة",colors.join("، ")]:null,
 sizes.length?["المقاسات المتوفرة",sizes.join("، ")]:null,
 ...otherGroups.map(g=>[g.name,g.values.join("، ")]),
 fabric?["القماش / الخامة",fabric]:null,
 p.brand?["الماركة",p.brand]:null,
 p.sku?["رمز المنتج (SKU)",p.sku]:null,
 Number(p.weight)>0?["الوزن",p.weight+" كغ"]:null,
 ...productCustomFields(p).filter(f=>f.value!==fabric).map(f=>[f.label,f.value]),
 ].filter(Boolean);
 const tabs=[
 ["desc",EDITOR.productLabels.description,`<div class="richDesc">${richText(p.description||"لا يوجد وصف إضافي لهذا المنتج بعد.")}</div>
 ${productFeatures(p).length?`<ul class="lpBenefits">${productFeatures(p).map(f=>`<li>${esc(f)}</li>`).join("")}</ul>`:""}`],
 ["info",EDITOR.productLabels.info,infoRows.length
 ?`<div class="summary">${infoRows.map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>`
 :`<p>لا توجد معلومات إضافية بعد — اسألنا عبر واتساب عن اللون والمقاس والقماش.</p>`],
 ["ship",EDITOR.productLabels.shipping,`
 <div class="richDesc">${richText(EDITOR.policies.delivery)}</div>
 ${STORE_CFG.preparationTime?`<p>⏳ مدة تحضير الطلب قبل الإرسال: <b>${esc(STORE_CFG.preparationTime)}</b>، ثم تبدأ مدة التوصيل بحسب الولاية.</p>`:""}
 <p>التوصيل إلى المكتب أو إلى المنزل بحسب الولاية والبلدية، ويظهر السعر الإجمالي قبل تأكيد الطلب.
 ${STORE_CFG.freeThreshold>0?`التوصيل مجاني للطلبات ابتداءً من ${fmt(STORE_CFG.freeThreshold)}.`:""}</p>
 ${STORE_CFG.inspectBeforePay?`<p>يمكنك معاينة المنتج عند الاستلام قبل الدفع.</p>`:""}
 <div class="richDesc">${richText(EDITOR.policies.returns)}</div>`],
 ["reviews",`${EDITOR.productLabels.reviews} (${reviewsCount})`,reviewsHTML(p)],
 ];
 return `<section class="infoBox pdTabsBox">
 <div class="pdTabs" role="tablist">${tabs.map(([id,label],i)=>
 `<button type="button" class="pdTab ${i===0?"on":""}" role="tab" aria-selected="${i===0}"
 data-pdtab="${id}">${esc(label)}</button>`).join("")}</div>
 ${tabs.map(([id,,body],i)=>`<div class="pdTabPanel" data-pdpanel="${id}" ${i?"hidden":""}>${body}</div>`).join("")}
 </section>`;
}
function bindProductTabs(scope){
 scope.querySelectorAll("[data-pdtab]").forEach(btn=>btn.onclick=()=>{
 scope.querySelectorAll("[data-pdtab]").forEach(b=>{
 b.classList.toggle("on",b===btn); b.setAttribute("aria-selected",b===btn);});
 scope.querySelectorAll("[data-pdpanel]").forEach(panel=>
 panel.hidden=panel.dataset.pdpanel!==btn.dataset.pdtab);
 });
 scope.querySelectorAll('a[href="#reviewsBox"]').forEach(a=>a.onclick=e=>{
 e.preventDefault();
 const det=scope.querySelector(".pdDetails"); if(det)det.open=true;
 const t=scope.querySelector('[data-pdtab="reviews"]'); if(t)t.click();
 const box=scope.querySelector(".pdTabsBox");
 if(box&&box.scrollIntoView)box.scrollIntoView({behavior:"smooth",block:"start"});});
}
function viewProduct(id){
 const p = products.find(x=>x.id===id); if(!p){ app.innerHTML="<p>المنتج غير موجود</p>"; return; }
 pixel("ViewContent", {content_name:p.name, value:p.price, currency:"DZD"});
 trackEvent("product_view", p.id);
 setSeoMeta((p.seo_title||p.name)+" — "+EDITOR.identity.name,
 p.seo_description||String(p.description||"").replace(/[*#]/g,"").slice(0,160));
 const vars=(p.variants||[]).map(v=>({...v,...parseVariant(v)}));
 const groups=normalizeOptionGroups(p.option_groups, vars);
 /* اختيار صريح لكل مجموعة على حدة — لا اختيار مسبق */
 let sel={}, qty=1, gallerySel="";
 let pdWilaya=0, pdType="desk";
 try{ pdWilaya=Number(localStorage.getItem("lil_wilaya"))||0; }catch(e){}
 /* استمارة الطلب السريع المدمجة: نحفظ ما كتبه العميل عند أي إعادة رسم
 (تغيير لون/مقاس/كمية/صورة) أي لا يضيع الاسم والهاتف والبلدية. */
 let qfState={}, qfAB=null;
 const captureQuickForm=()=>{ const f=document.getElementById("quickOrderForm"); if(!f)return;
 qfState={}; f.querySelectorAll("input,select,textarea").forEach(el=>{
 if(!el.name)return;
 if(el.type==="radio"){ if(el.checked)qfState[el.name]=el.value; }
 else if(el.type==="checkbox")qfState[el.name]=el.checked;
 else qfState[el.name]=el.value; });
  };
 const restoreQuickForm=f=>{ Object.entries(qfState).forEach(([name,val])=>{
 f.querySelectorAll(`[name="${name}"]`).forEach(el=>{
 if(el.type==="radio")el.checked=el.value===val;
 else if(el.type==="checkbox")el.checked=!!val;
 else el.value=val; }); }); };
 const pick=()=>pickVariantByOptions(groups,vars,sel);
 const related = products.filter(x=>x.id!==p.id)
 .sort((a,b)=>((b.category===p.category)-(a.category===p.category))
 ||((inStock(b)?1:0)-(inStock(a)?1:0))).slice(0,4);
 const pReviews=REVIEWS.filter(r=>r.product_id===p.id);
 const ratingAvg=pReviews.length
 ?(pReviews.reduce((a,r)=>a+r.rating,0)/pReviews.length).toFixed(1):null;
 function bindQuickOrder(ctx){
 const f=document.getElementById("quickOrderForm"); if(!f)return;
 const err=document.getElementById("qfErr");
 const el=n=>f.querySelector(`[name="${n}"]`);
 if(!qfState.wilaya&&pdWilaya)qfState.wilaya=String(pdWilaya);
 if(!qfState.dtype)qfState.dtype=pdType;
 restoreQuickForm(f);
 qfAB=initAntiBot(f,qfAB);
 let checkoutFired=false;
 f.addEventListener("focusin",()=>{ if(checkoutFired)return; checkoutFired=true;
 pixel("InitiateCheckout",{content_name:p.name,value:ctx.price*qty,currency:"DZD"});
 trackEvent("checkout_start",p.id); });
 const setErr=(name,msg)=>{ const box=f.querySelector(`[data-error-for="${name}"]`);
 if(box)box.textContent=msg||"";
 f.querySelectorAll(`[name="${name}"]`).forEach(x=>{
 x.classList.toggle("invalid",!!msg);
 if(msg)x.setAttribute("aria-invalid","true"); else x.removeAttribute("aria-invalid"); });
 return msg||""; };
 let communeNames=[];
 function refresh(){
 const wid=Number(el("wilaya").value)||0, fees=FEES[wid];
 const deskOk=!!(fees&&fees[1]>0);
 document.getElementById("qfFeeDesk").textContent=ctx.noShip?"":fees?(deskOk?"("+fmt(fees[1])+")":"(غير متوفر)"):"(يُؤكد عبر واتساب)";
 document.getElementById("qfFeeHome").textContent=ctx.noShip?"":fees?"("+fmt(fees[0])+")":"(يُؤكد عبر واتساب)";
 let dtype=(f.querySelector('input[name="dtype"]:checked')||{}).value;
 f.querySelector('input[value="desk"]').disabled=!deskOk&&!ctx.noShip;
 if(!ctx.noShip&&!deskOk&&dtype==="desk"){f.querySelector('input[value="home"]').checked=true;dtype="home";}
 document.getElementById("qfLblDesk").className=deskOk||ctx.noShip?(dtype==="desk"?"on":""):"off";
 document.getElementById("qfLblHome").className=dtype==="home"?"on":"";
 const all=communes[String(wid)]||[];
 communeNames=dtype==="desk"?all.filter(c=>c[1]===1).map(c=>c[0]):all.map(c=>c[0]);
 const selC=el("commune"), prev=selC.value||qfState.commune||"";
 selC.disabled=ctx.noShip||!wid||!dtype;
 selC.innerHTML=`<option value="">${!wid?"اختر الولاية أولاً":!dtype?"اختر طريقة التوصيل":"— اختر البلدية —"}</option>`+
 communeNames.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("");
 if(communeNames.includes(prev))selC.value=prev;
 document.getElementById("qfCommuneHint").textContent=!ctx.noShip&&wid&&dtype&&all.length
 ?(dtype==="desk"?communeNames.length+" بلدية يتوفر فيها مكتب توصيل في هذه الولاية"
 :communeNames.length+" بلدية في هذه الولاية")
 :(!ctx.noShip&&wid&&!fees?"التوصيل إلى هذه الولاية يتم يدوياً، وسيُؤكد السعر معك عبر واتساب":"");
 document.getElementById("qfAddressLabel").textContent=ctx.noShip
 ?"العنوان (اختياري)":dtype==="home"
 ?"العنوان الكامل * (إجباري للتوصيل إلى المنزل)"
 :"العنوان (اختياري للتوصيل إلى المكتب)";
 const sub=ctx.price*qty, oldSub=Number(p.old_price)>ctx.price?Number(p.old_price)*qty:0;
 const feeCalc=deliveryFeeCalc(ctx.noShip?0:(fees&&dtype?(dtype==="desk"?fees[1]:fees[0]):null),
 sub,(Number(p.weight)||0)*qty);
 const fee=feeCalc.fee;
 document.getElementById("qfSum").innerHTML=
 `<div><span>${esc(p.name)}${ctx.chosen?" — "+esc(variantLabel(ctx.v)):" — لم يتم اختيار كل الخيارات بعد"} × ${qty}</span>
 <b>${oldSub?`<span class="oldPrice">${fmt(oldSub)}</span> `:""}${fmt(sub)}</b></div>`+
 (oldSub?`<div><span>توفيرك عن السعر القديم</span><b class="ok">−${fmt(oldSub-sub)} (${discountPct(p,ctx.price)}%)</b></div>`:"")+
 `<div><span>التوصيل${!ctx.noShip&&wid?" إلى "+esc(WILAYAS[wid-1])+" ("+(dtype==="desk"?"المكتب":dtype==="home"?"المنزل":"—")+")":""}${feeCalc.weightExtra?` (منه رسم وزن ${fmt(feeCalc.weightExtra)})`:""}</span>
 <b>${ctx.noShip?"دون توصيل":fee===null?"يُؤكد عبر واتساب":feeCalc.free?"مجاني 🎉":fmt(fee)}</b></div>`+
 (STORE_CFG.freeThreshold>0&&!ctx.noShip&&!feeCalc.free&&sub<STORE_CFG.freeThreshold
 ?`<div><span>أضف ${fmt(STORE_CFG.freeThreshold-sub)} ويصبح التوصيل مجانياً</span><b>🚚</b></div>`:"")+
 (giftAmountFor(sub+(fee||0))?`<div><span>بطاقة هدية ${esc(appliedGift.code)}</span><b>−${fmt(giftAmountFor(sub+(fee||0)))}</b></div>`:"")+
 `<div class="total"><span>${esc(EDITOR.checkoutLabels.total)}${giftAmountFor(sub+(fee||0))?" بعد بطاقة الهدية":""}</span>
 <b>${fee===null&&!ctx.noShip?fmt(Math.max(0,sub-giftAmountFor(sub)))+" + التوصيل":fmt(sub+(fee||0)-giftAmountFor(sub+(fee||0)))}</b></div>`;
 return {wid,dtype,fee,sub,fees};
 }
 function fieldError(name){
 const dtype=(f.querySelector('input[name="dtype"]:checked')||{}).value;
 const val=n=>(el(n)?el(n).value:"").trim();
 if(name==="phone")return phoneFakeReason(val("phone"));
 if(name==="name"){const nm=val("name").replace(/\s+/g," ");
 if(nm.length<3||!/[\p{L}]{2,}/u.test(nm))return "اكتب الاسم الكامل";
 if(/[0-9]/.test(nm)||/(https?:|www\.)/i.test(nm)||/(.)\1{4,}/u.test(nm))
 return "الاسم غير صالح — اكتب اسمك الحقيقي"; return "";}
 if(name==="email")return emailOk(val("email"))?"":"البريد الإلكتروني غير صحيح — صححه أو اتركه فارغاً";
 if(name==="wilaya")return ctx.noShip||val("wilaya")?"":"اختر الولاية";
 if(name==="dtype")return ctx.noShip||dtype?"":"اختر التوصيل إلى المكتب أو إلى المنزل";
 if(name==="commune")return ctx.noShip||(val("commune")&&(!communeNames.length||communeNames.includes(val("commune"))))
 ?"":"اختر بلدية من القائمة";
 if(name==="address"){const ad=val("address");
 if(!ctx.noShip&&dtype==="home"&&ad.length<8)
 return "للتوصيل إلى المنزل اكتب العنوان كاملاً (الحي/الشارع/معلم قريب)";
 if(ad&&ad.length<5)return "العنوان قصير جداً";
 if(ad&&/(https?:|www\.)/i.test(ad))return "احذف الروابط من العنوان"; return "";}
 if(name==="options")return !ctx.chosen
 ?"اختر "+groups.filter(g=>!sel[g.key]).map(g=>g.name).join(" ثم ")+" في الأعلى أولاً"
 :(ctx.v.stock<qty?"نفد مخزون هذه التركيبة — اختر تركيبة أخرى":"");
 const cm=name.match(/^custom_(\d+)$/);
 if(cm){const cf=STORE_CFG.checkoutFields[Number(cm[1])];
 return cf&&cf.required&&!val(name)?"املأ حقل: "+cf.label:"";}
 return "";
 }
 const validateOne=name=>setErr(name,fieldError(name));
 ["phone","name","email","wilaya","commune","address"].forEach(name=>{
 const x=el(name); if(!x)return;
 x.addEventListener("blur",()=>validateOne(name));
 x.addEventListener("input",()=>{captureQuickForm();
 if(f.querySelector(`[data-error-for="${name}"]`).textContent)validateOne(name);});});
 STORE_CFG.checkoutFields.forEach((cf,i)=>{const x=el("custom_"+i); if(!x)return;
 x.addEventListener("blur",()=>validateOne("custom_"+i));
 x.addEventListener("input",()=>captureQuickForm());});
 const captureIncomplete=()=>saveIncomplete(el("name").value,el("phone").value,
 [{product:p.name,variant:ctx.chosen?variantLabel(ctx.v):"",qty,price:ctx.price}],
 ctx.price*qty,"product_quick");
 el("phone").addEventListener("change",captureIncomplete);
 el("name").addEventListener("change",captureIncomplete);
 el("wilaya").onchange=()=>{captureQuickForm();pdWilaya=Number(el("wilaya").value)||0;
 qfState.wilaya=String(pdWilaya||"");qfState.commune="";el("commune").value="";
 try{localStorage.setItem("lil_wilaya",String(pdWilaya));}catch(e){}
 refresh();validateOne("wilaya");validateOne("commune");};
 f.querySelectorAll('input[name="dtype"]').forEach(r=>r.onchange=()=>{
 captureQuickForm();pdType=r.value;qfState.dtype=r.value;qfState.commune="";
 el("commune").value="";refresh();validateOne("dtype");validateOne("commune");validateOne("address");});
 el("commune").onchange=()=>{captureQuickForm();validateOne("commune");};
 refresh();
 if(qfState.commune){el("commune").value=qfState.commune;refresh();}
 f.onsubmit=async e=>{
 e.preventDefault(); err.textContent=""; captureQuickForm();
 const {wid,dtype,fee,sub}=refresh();
 const names=["options","phone","name","email","wilaya","dtype","commune","address",
 ...STORE_CFG.checkoutFields.map((cf,i)=>"custom_"+i)];
 const errors=names.map(n=>[n,validateOne(n)]).filter(x=>x[1]);
 if(errors.length){ err.textContent="صحح الحقول المحددة بالأحمر ثم أكد الطلب: "+errors.map(x=>x[1]).join("، "); alert(err.textContent);
 const first=f.querySelector(`[name="${errors[0][0]}"]`);
 if(first&&first.focus)first.focus();
 else {const h=document.getElementById("variantHint")||f;
 if(h.scrollIntoView)h.scrollIntoView({behavior:"smooth",block:"center"});}
 return; }
 const name=el("name").value.trim(),phone=el("phone").value.replace(/[\s-]/g,""),
 commune=el("commune").value,address=el("address").value.trim(),
 email=el("email").value.trim(),custom=collectCustomFields(f);
 const total=sub+(fee||0);
 if(!await verifyAntiBot(f,err,phone+"|"+total))return;
 const guard=await orderGuard(f,err,{name,phone,address,
 delivery_type:ctx.noShip?productType(p):dtype,total,source:"product_quick"});
 if(!guard.ok)return;
 const btn=f.querySelector('button[type="submit"]');
 if(btn){if(btn.dataset.submitting)return;btn.dataset.submitting="1";
 btn.disabled=true;btn.textContent="جاري إرسال الطلب…";}
 const orderRef=makeOrderRef();
 const giftRes=await redeemGift(total,orderRef);
 if(!giftRes.ok){err.textContent=giftRes.message;
  if(btn){delete btn.dataset.submitting;btn.disabled=false;
   btn.textContent=EDITOR.checkoutLabels.submit;}return;}
 const giftAmt=giftRes.amount||0, dueTotal=total-giftAmt;
 const x=parseVariant(ctx.v);
 const item={product:p.name,product_type:productType(p),variant:optionsName(x.options),
 options:x.options,color:x.color,size:x.size,variant_id:ctx.v.id,qty,price:ctx.price};
 const risk=clientRisk(name,phone,address,dtype);
 const order={customer_name:name,phone,customer_email:email||null,
 wilaya_id:ctx.noShip?null:wid,wilaya_name:ctx.noShip?null:WILAYAS[wid-1],
 commune:ctx.noShip?null:commune,
 delivery_type:ctx.noShip?productType(p):dtype,address:address||null,
 custom_fields:custom.fields, payment_method:(f.querySelector('input[name="paymethod"]:checked')||{}).value||"cod",items:[item],subtotal:sub,delivery_fee:fee||0,
 total:dueTotal,gift_code:giftAmt?appliedGift.code:null,gift_amount:giftAmt,
 status:"new",utm:{...utmParams(),source:"product_quick",product_id:p.id,ref:orderRef,...(giftAmt?{gift_code:appliedGift.code,gift_amount:giftAmt}:{})},
 risk_score:Math.max(risk.score,Number(guard.risk)||0),
 risk_reasons:[...risk.reasons,...(guard.reasons||[])].join("، ")||null};
 let saved=false;
 if(sb){let {error}=await sb.from("orders").insert(order);
 if(error){const o2={...order};delete o2.custom_fields;delete o2.risk_score;
 delete o2.risk_reasons;delete o2.customer_email; delete o2.payment_method;
 delete o2.gift_code;delete o2.gift_amount;
 if(ctx.noShip){o2.wilaya_id=o2.wilaya_id||28;o2.wilaya_name=o2.wilaya_name||WILAYAS[27];
 o2.commune=o2.commune||"رقمي/خدمة";o2.delivery_type="desk";}
 ({error}=await sb.from("orders").insert(o2));}
 saved=!error;if(error)console.error(error);}
 if(!saved&&giftAmt)await refundGift(appliedGift.code,giftAmt,orderRef);
 abMarkOrdered(phone+"|"+dueTotal); syncSheets(order); notifyEmail(order);
 try{localStorage.setItem("lil_customer",JSON.stringify({name,phone,address:el("address").value.trim(),wilaya:wid,dtype,commune}));}catch(e){}
 pixel("Purchase",{value:total,currency:"DZD"});trackEvent("order",p.id);
 const msg=["طلب جديد — "+EDITOR.identity.name,
 `• ${p.name} (${itemVariantText(item)}) × ${qty} — ${fmt(sub)}`,
 `الاسم: ${name}`,`الهاتف: ${phone}`,email?`البريد: ${email}`:"",
 ctx.noShip?"النوع: رقمي/خدمة — دون توصيل":`الولاية: ${wid} ${order.wilaya_name}`,
 ctx.noShip?"":`البلدية: ${commune}`,
 ctx.noShip?"":`التوصيل: ${dtype==="desk"?"إلى المكتب":"إلى المنزل"}${fee===null?" (سيُؤكد السعر)":" — "+fmt(fee)}`,
 ...custom.fields.map(c=>`${c.label}: ${c.value}`),
 address?`العنوان: ${address}`:"",
 STORE_CFG.preparationTime?`مدة التحضير: ${STORE_CFG.preparationTime}`:"",
 giftAmt?`بطاقة هدية: −${fmt(giftAmt)} (المتبقي في البطاقة ${fmt(appliedGift.balance)})`:"",
 `المجموع عند الاستلام: ${fee===null&&!ctx.noShip?fmt(Math.max(0,sub-giftAmt))+" + التوصيل":fmt(dueTotal)}`,
 `رمز تتبع الطلب: ${orderRef}`]
 .filter(Boolean).join("\n");
 app.innerHTML=`<h1>وصلنا طلبك، شكراً لك ${esc(name)} 🌸</h1>
 <div class="summary"><div><span>${esc(p.name)} — ${esc(itemVariantText(item))} × ${qty}</span><b>${fmt(sub)}</b></div>
 ${giftAmt?`<div><span>بطاقة هدية</span><b>−${fmt(giftAmt)}</b></div>`:""}
 <div class="total"><span>${esc(EDITOR.checkoutLabels.total)}</span><b>${fee===null&&!ctx.noShip?fmt(Math.max(0,sub-giftAmt))+" + التوصيل":fmt(dueTotal)}</b></div></div>
 <p>${saved?"تم تسجيل طلبك في منصتنا.":""} سنتصل بك للتأكيد قبل الإرسال، والدفع عند الاستلام.
 ${STORE_CFG.preparationTime?`مدة التحضير قبل الإرسال: <b>${esc(STORE_CFG.preparationTime)}</b>.`:""}</p>
 ${saved?trackQrHTML(orderRef):""}
 <p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">أكد أيضاً عبر واتساب</a></p>
 <p><a href="#/track">تتبع طلبك من هنا</a> · <a href="#/product/${p.id}">عد إلى المنتج</a> · <a href="#/">عد إلى المتجر</a></p>`;
 window.scrollTo(0,0);
 };
 }
 const render = () => {
 const v = pick();
 const chosen = !!(groups.every(g=>sel[g.key])&&v.id);
 if(chosen) qty=Math.max(1,Math.min(qty,Math.max(1,v.stock||1)));
 else qty=Math.max(1,Math.min(qty,10));
 const price=chosen?variantPrice(p,v):p.price;
 const subtotal=price*qty;
 const galleryImgs=[...new Set([...(chosen&&v.image_url?[v.image_url]:[]),
 ...vars.map(x=>x.image_url),...productGallery(p)].filter(Boolean))];
 const mainImg=gallerySel&&galleryImgs.includes(gallerySel)?gallerySel
 :(chosen&&v.image_url)||galleryImgs[0]||EDITOR.identity.logo;
 const noShip=!isShippable(p);
 const fees=FEES[pdWilaya], deskOk=!!(fees&&fees[1]>0);
 const effType=noShip?productType(p):(pdType==="desk"&&deskOk?"desk":"home");
 const feeCalc=deliveryFeeCalc(noShip?0:(fees?(effType==="desk"?fees[1]:fees[0]):null),
 subtotal,(Number(p.weight)||0)*qty);
 const fee=feeCalc.fee, grand=subtotal+(fee||0);
 const stockBadge=!chosen?`<span class="badge">اختر الخيارات لعرض المخزون</span>`
 :v.stock<=0?`<span class="soldout">نفد مخزون هذه التركيبة</span>`
 :v.stock<=3?`<span class="badge riskMed">تبقّى ${v.stock} فقط من هذه التركيبة</span>`
 :`<span class="ok">متوفر: ${v.stock} قطعة</span>`;
 app.innerHTML = `<div class="gallery pdLayout">
 ${galleryHTML(galleryImgs,mainImg,p.name,discountBadgeHTML(p,price)+
 (chosen?(v.stock<=0?`<span class="stockBadge out">نفد المخزون</span>`
 :v.stock<=3?`<span class="stockBadge low">تبقّى ${v.stock} فقط</span>`
 :`<span class="stockBadge">متوفر: ${v.stock}</span>`)
 :(inStock(p)?`<span class="stockBadge">متوفر</span>`:`<span class="stockBadge out">نفد المخزون</span>`)))}
 <div class="pdInfo"><span class="badge">${esc(p.category||"أخرى")}</span>
 ${p.brand?`<span class="badge">${esc(p.brand)}</span>`:""}${noShip?`<span class="badge riskLow">${productTypeLabel(p)} — دون توصيل</span>`:""}
 <h1>${esc(p.name)}</h1>
 <div class="price pdPrice">${fmt(price)}${oldPriceHTML(p,price)}</div>
 ${ratingAvg?`<p class="pdRating"><a href="#reviewsBox">${stars(Math.round(ratingAvg))} ${ratingAvg} — ${pReviews.length} رأي من العملاء</a></p>`:""}
 <p>${stockBadge}</p>
 ${p.description?`<p class="pdShortDesc">${esc(String(p.description).replace(/[*#]/g,"").slice(0,160))}</p>`:""}
 ${optionSelectorHTML(groups,vars,sel,"data-optgroup")}
 ${groups.some(g=>g.key==="size"||g.type==="size")
 ?`<p class="sizeGuideRow"><button type="button" class="btn small ghost" id="sizeGuideBtn">📏 دليل المقاسات</button></p>`:""}
 ${chosen?`<p class="pdChosen">تم اختيار: <b>${esc(variantLabel(v))}</b> — المخزون: ${v.stock} قطعة</p>`
 :`<p class="pdChosen">اختر ${groups.filter(g=>!sel[g.key]).map(g=>esc(g.name)).join(" ثم ")} لتفعيل زر الشراء</p>`}
 <div class="pdBuyBox">
 <div class="pdDtype" role="group" aria-label="طريقة الاستلام">
 <button type="button" class="pdDtypeBtn ${effType==="home"?"on":""}" data-pdtype="home">
 ${esc(EDITOR.checkoutLabels.home)}<small>${fmt(fees?fees[0]:0)}</small></button>
 <button type="button" class="pdDtypeBtn ${effType==="desk"?"on":""}" data-pdtype="desk" ${deskOk?"":"disabled"}>
 ${esc(EDITOR.checkoutLabels.desk)}<small>${deskOk?fmt(fees[1]):"غير متوفر في هذه الولاية"}</small></button>
 </div>
 ${noShip?`<p class="pdNoShip">منتج رقمي — التوصيل إلكتروني فور الدفع، دون رسوم توصيل.</p>`
 :`<div class="pdDelivery">
 <label>${esc(EDITOR.checkoutLabels.wilaya)}
 <select id="pdWilaya">${WILAYAS.map((w,i)=>`<option value="${i+1}" ${pdWilaya===i+1?"selected":""}>${i+1} — ${w}</option>`).join("")}</select></label>
 <div><span>التوصيل إلى ${esc(WILAYAS[pdWilaya-1]||"—")} (${effType==="desk"?"المكتب":"المنزل"})${feeCalc.weightExtra?` — منه رسم وزن ${fmt(feeCalc.weightExtra)}`:""}</span>
 <b>${fee!==null?fmt(grand):"—"}</b></div>
 <div class="pdTotalLine"><span>${esc(EDITOR.checkoutLabels.total)}</span><b>${fmt(grand)}</b></div>
 ${!fees?`<small>اختر الولاية أولاً لحساب رسوم التوصيل قبل الإرسال.</small>`:`<small>تُحسب رسوم التوصيل النهائية بحسب البلدية وتظهر في استمارة الطلب قبل التأكيد.</small>`}
 </div>`}
 ${qtyStepperHTML(qty,chosen?v.stock:0,{minus:"qMinus",plus:"qPlus",input:"qVal"})}
 </div>
 ${trustBadgesHTML()}
 ${inspectLineHTML()}
 <p class="pdTrustLine">الدفع عند الاستلام · تأكيد بالهاتف قبل الإرسال${STORE_CFG.preparationTime?` · مدة التحضير: ${esc(STORE_CFG.preparationTime)}`:""}</p>
 <div class="pdActions">
 <button class="btn buyBtn" data-buy="now" ${(!chosen||v.stock<=0)?"disabled":""}>${esc(chosen?EDITOR.productLabels.buyNow:EDITOR.productLabels.chooseOptions)}</button>
 <button class="btn ghost addCartBtn" data-buy="cart" ${(!chosen||v.stock<=0)?"disabled":""}>${esc(EDITOR.productLabels.addCart)}</button>
 <button class="btn ghost" id="favBtn">${isFav(p.id)?"♥ في المفضلة":"♡ أضف إلى المفضلة"}</button>
 </div>
 <p class="ok" id="addedMsg" hidden>تمت الإضافة إلى السلة ✓ <a href="#/cart">عرض السلة</a> · <a href="#/checkout">إتمام الطلب</a></p>
 <form id="quickOrderForm" class="quickOrder" novalidate>
 <h2>⚡ اطلب الآن من هنا — الدفع عند الاستلام</h2>
 <p class="quickOrderSub">اكتب هاتفك واسمك وولايتك، وسنتصل بك للتأكيد قبل الإرسال.</p>
 ${chosen?`<p class="pdChosen ok">اخترت: ${esc(variantLabel(v))} × ${qty}</p>`
 :`<p class="pdChosen">اختر ${groups.filter(g=>!sel[g.key]).map(g=>esc(g.name)).join(" ثم ")} في الأعلى أولاً.</p>`}
 <small class="fieldErr" data-error-for="options" role="alert"></small>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.phone)} *</label>
 <input name="phone" required inputmode="tel" autocomplete="tel" autocomplete="tel"
 placeholder="مثال: 0550 12 34 56" dir="ltr" style="text-align:left">
 <small class="fieldErr" data-error-for="phone" role="alert"></small></div>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.name)} *</label>
 <input name="name" required autocomplete="name" placeholder="الاسم الكامل">
 <small class="fieldErr" data-error-for="name" role="alert"></small></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.wilaya)} *</label>
 <select name="wilaya"><option value="">— اختر الولاية —</option>
 ${WILAYAS.map((w,i)=>`<option value="${i+1}">${i+1} — ${w}</option>`).join("")}</select>
 <small class="fieldErr" data-error-for="wilaya" role="alert"></small></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.deliveryType)} *</label>
 <div class="radioRow">
 <label id="qfLblDesk"><input type="radio" name="dtype" value="desk">${esc(EDITOR.checkoutLabels.desk)} <span id="qfFeeDesk"></span></label>
 <label id="qfLblHome"><input type="radio" name="dtype" value="home">${esc(EDITOR.checkoutLabels.home)} <span id="qfFeeHome"></span></label>
 </div>
 <small class="fieldErr" data-error-for="dtype" role="alert"></small></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.commune)} *</label>
 <select name="commune" disabled><option value="">اختر الولاية وطريقة التوصيل أولاً</option></select>
 <small id="qfCommuneHint"></small>
 <small class="fieldErr" data-error-for="commune" role="alert"></small></div>
 <div class="row"><label id="qfAddressLabel">العنوان (اختياري للتوصيل إلى المكتب)</label>
 <input name="address" autocomplete="street-address" placeholder="الحي / الشارع / معلم قريب">
 <small class="fieldErr" data-error-for="address" role="alert"></small></div>
 ${qtyStepperHTML(qty,chosen?v.stock:0,{minus:"qfMinus",plus:"qfPlus",input:"qfQty"})}
 <details class="qfMore"><summary>خيارات إضافية (اختياري)</summary>
 ${emailFieldHTML()}${checkoutFieldsHTML()}${giftFieldHTML("qf")}</details>
 <div class="summary liveSummary" id="qfSum" aria-live="polite"></div>
 ${antiBotHTML()}
 <p class="err" id="qfErr"></p>
 <button class="btn quickSubmit" type="submit">${esc(EDITOR.checkoutLabels.submit)}</button>
 <p class="quickAlt">تفضل السلة؟ زرّا «اشترِ الآن» و«أضف إلى السلة» في الأعلى يبقىان متاحين،
 وإتمام الطلب العادي من <a href="#/checkout">صفحة إتمام الطلب</a>.</p>
 </form>
 </div></div>
 <p><a href="#/track">تتبع طلبك بعد الشراء</a> · تُحسب رسوم التوصيل النهائية بحسب البلدية وتظهر في استمارة الطلب قبل التأكيد.</p>
 ${p.video_url?videoEmbed(p.video_url):""}
 ${productTabsHTML(p,vars,groups,pReviews.length)}
 ${related.length?`<section><h2>${esc(EDITOR.productLabels.related)}</h2><div class="grid">${related.map(productCard).join("")}</div></section>`:""}
 ${faqSectionHTML()}
 <div class="pdSticky" role="region" aria-label="طلب سريع">
 <div class="pdStickyInfo"><b>${fmt(subtotal)}</b>
 <small>${chosen?esc(variantLabel(v))+" × "+qty:"اختر "+groups.map(g=>esc(g.name)).join(" ثم ")+" أولاً"}</small></div>
 <div class="pdActions">
 <button class="btn buyBtn" data-buy="now" ${(!chosen||v.stock<=0)?"disabled":""}>${esc(chosen?EDITOR.productLabels.buyNow:EDITOR.productLabels.chooseOptions)}</button>
 <button class="btn ghost" data-buy="cart" ${(!chosen||v.stock<=0)?"disabled":""}>${esc(EDITOR.productLabels.addCart)}</button>
 </div>
 </div>`;
 bindGallery(app,galleryImgs,(u,fromViewer)=>{captureQuickForm();gallerySel=u;
 if(fromViewer){ const im=app.querySelector(".pdMain");
 if(im)im.src=u;
 app.querySelectorAll("[data-galidx]").forEach(b=>
 b.classList.toggle("on",galleryImgs[Number(b.dataset.galidx)]===u));
 const c=app.querySelector(".pdCounter");
 if(c)c.textContent=(galleryImgs.indexOf(u)+1)+" / "+galleryImgs.length;
 return; }
 render(); },p.name);
 const sgBtn=document.getElementById("sizeGuideBtn");
 if(sgBtn)sgBtn.onclick=()=>openSizeGuide(p,groups);
 app.querySelectorAll("[data-optgroup]").forEach(el=>el.onclick=()=>{captureQuickForm();
 const key=el.dataset.optgroup, gi=groups.findIndex(g=>g.key===key);
 sel[key]=el.dataset.optvalue;
 groups.slice(gi+1).forEach(g=>delete sel[g.key]);
 qty=1; gallerySel=""; render(); });
 const qMax=chosen?v.stock:10;
 const setQtyBoth=n=>{captureQuickForm();qty=Math.max(1,Math.min(qMax,n));render();};
 document.getElementById("qMinus").onclick=()=>setQtyBoth(qty-1);
 document.getElementById("qPlus").onclick=()=>setQtyBoth(qty+1);
 document.getElementById("qVal").onchange=e=>setQtyBoth(parseInt(e.target.value,10)||1);
 const qfMinus=document.getElementById("qfMinus"),qfPlus=document.getElementById("qfPlus"),
 qfQty=document.getElementById("qfQty");
 if(qfMinus)qfMinus.onclick=()=>setQtyBoth(qty-1);
 if(qfPlus)qfPlus.onclick=()=>setQtyBoth(qty+1);
 if(qfQty)qfQty.onchange=()=>setQtyBoth(parseInt(qfQty.value,10)||1);
 const wil=document.getElementById("pdWilaya");
 if(wil) wil.onchange=()=>{ captureQuickForm(); pdWilaya=Number(wil.value)||0;
 qfState.wilaya=String(pdWilaya||""); qfState.commune="";
 try{ localStorage.setItem("lil_wilaya",String(pdWilaya)); }catch(e){}
 render(); };
 app.querySelectorAll("[data-pdtype]").forEach(b=>b.onclick=()=>{
 captureQuickForm(); pdType=b.dataset.pdtype;
 qfState.dtype=pdType; qfState.commune=""; render(); });
 document.getElementById("favBtn").onclick=()=>{captureQuickForm();toggleFav(p.id);render();};
 bindFavs(app, render);
 app.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{
 if(!chosen){ alert("اختر كل الخيارات أولاً"); return; }
 if(b.dataset.buy==="now"){ addToCart(v.id,qty,"checkout"); return; }
 if(addToCart(v.id,qty,"stay")){
 const m=document.getElementById("addedMsg"); if(m)m.hidden=false;
 b.textContent="تمت الإضافة ✓"; setTimeout(()=>{b.textContent=EDITOR.productLabels.addCart;},2000); } });
 bindGiftField("qf",rerender=>{captureQuickForm();render();});
 bindProductTabs(app);
 bindReviewForm(p);
 bindQuickOrder({v,chosen,price,noShip});
 };
 render();
}
function cartLines(){ return cart.map(i=>{const f=findVariant(i.variant_id); return f?{...i,...f}:null;}).filter(Boolean); }
const linePrice=l=>(l&&Number(l.unit_price)>0)?Number(l.unit_price):variantPrice(l.p,l.v);
function viewCart(){
 const lines = cartLines();
 if(!lines.length){ app.innerHTML = `<h1>السلة فارغة</h1><p><a class="btn" href="#/">عد إلى المتجر</a></p>`; return; }
 const sub = lines.reduce((a,l)=>a+linePrice(l)*l.qty,0);
 app.innerHTML = `<h1>السلة</h1><p>تأكد من لون كل منتج ومقاسه (إن كان له مقاس) قبل إتمام الطلب، ويمكنك تغيير كل خيار على حدة هنا.</p>${lines.map(l=>{
 const vars=(l.p.variants||[]).map(v=>({...v,...parseVariant(v)}));
 const groups=normalizeOptionGroups(l.p.option_groups, vars);
 const cur=variantOptionsMap(l.v);
 return `<div class="summary"><div>
 <span>${esc(l.p.name)}${l.bundle_name?` <span class="badge riskLow">حزمة: ${esc(l.bundle_name)}</span>`:""}<br><small>${esc(variantLabel(l.v))} — متوفر: ${l.v.stock}</small></span><b>${fmt(linePrice(l)*l.qty)}</b></div>
 <div class="cartOptions">${groups.map((g,gi)=>`<label>${esc(g.name)}
 <select data-cartopt="${l.variant_id}" data-cartkey="${esc(g.key)}">${optionValuesFor(groups,vars,cur,gi).map(({value,stock})=>
 `<option value="${esc(value)}" ${value===cur[g.key]?"selected":""} ${stock<=0&&value!==cur[g.key]?"disabled":""}>${esc(value)}${stock<=0?" — نفد المخزون":" — متوفر: "+stock}</option>`).join("")}</select></label>`).join("")}</div>
 <div><span class="qtyRow"><button class="btn small ghost" data-dec="${l.variant_id}">−</button>
 <b>${l.qty}</b><button class="btn small ghost" data-inc="${l.variant_id}">+</button></span>
 <button class="btn small danger" data-del="${l.variant_id}">حذف</button></div></div>`;}).join("")}
 <div class="summary"><div><span>المجموع دون التوصيل</span><b>${fmt(sub)}</b></div></div>
 ${(()=>{const inCart=new Set(lines.map(l=>l.p.id));
 const cross=products.filter(p=>!inCart.has(p.id)&&inStock(p)).slice(0,3);
 return cross.length?`<section><h2>أكمل طلبك</h2><div class="grid">${cross.map(productCard).join("")}</div></section>`:"";})()}
 <a class="btn" href="#/checkout">إتمام الطلب</a> <a class="btn ghost" href="#/">متابعة التسوق</a>`;
 const setQty=(vid,q)=>{ const f=findVariant(vid);
 if(q<=0) cart=cart.filter(i=>i.variant_id!==vid);
 else if(f && q>f.v.stock){ alert("تبقّى "+f.v.stock+" فقط من هذه التركيبة"); return; }
 else cart.find(i=>i.variant_id===vid).qty=q;
 saveCart(); viewCart(); };
 const changeVariant=(vid,key,value)=>{ const f=findVariant(vid); if(!f) return;
 const vars=(f.p.variants||[]).map(v=>({...v,...parseVariant(v)}));
 const groups=normalizeOptionGroups(f.p.option_groups, vars);
 const wantSel={...variantOptionsMap(f.v), [key]:value};
 let nv=pickVariantByOptions(groups,vars,wantSel);
 if(!nv.id||nv.stock<=0) // التركيبة الدقيقة نافدة: أول تركيبة متوفرة بالقيمة الجديدة
 nv=vars.find(v=>variantOptionsMap(v)[key]===value&&v.stock>0)||{};
 if(!nv.id||nv.stock<=0){ alert("هذه التركيبة غير متوفرة"); viewCart(); return; }
 const line=cart.find(i=>i.variant_id===vid);
 const other=cart.find(i=>i.variant_id===nv.id&&i!==line);
 const want=(other?other.qty:0)+line.qty;
 if(want>nv.stock){ alert("تبقّى "+nv.stock+" فقط من هذه التركيبة"); viewCart(); return; }
 if(other){ other.qty=want; cart=cart.filter(i=>i!==line); }
 else line.variant_id=nv.id;
 saveCart(); viewCart(); };
 app.querySelectorAll("[data-cartopt]").forEach(sel=>sel.onchange=()=>
 changeVariant(sel.dataset.cartopt, sel.dataset.cartkey, sel.value));
 bindFavs(app, viewCart);
 app.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>setQty(b.dataset.del,0));
 app.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>setQty(b.dataset.inc,(cart.find(i=>i.variant_id===b.dataset.inc)||{}).qty+1));
 app.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>setQty(b.dataset.dec,(cart.find(i=>i.variant_id===b.dataset.dec)||{}).qty-1));
}

function viewCheckout(){
 const lines = cartLines();
 if(!lines.length){ location.hash="#/cart"; return; }
 const sub0 = lines.reduce((a,l)=>a+linePrice(l)*l.qty,0);
 pixel("InitiateCheckout", {value:sub0, currency:"DZD"}); trackEvent("checkout_start");
 const sub = lines.reduce((a,l)=>a+linePrice(l)*l.qty,0);
 const noShip = lines.every(l=>!isShippable(l.p));
 const noShipType = lines.some(l=>productType(l.p)==="service")&&
 !lines.some(l=>productType(l.p)==="digital") ? "service" : "digital";
 app.innerHTML = `<h1>${esc(EDITOR.checkoutLabels.title)}</h1><ol class="coSteps"><li class="on">بياناتك</li><li>التوصيل</li><li>التأكيد — الدفع عند الاستلام</li></ol>
 ${noShip?`<p class="ok">طلبك رقمي/خدمة — لا يوجد توصيل ولا رسم شحن، وسنؤكد معك بالهاتف طريقة التسليم أو الموعد.</p>`:""}
 ${STORE_CFG.freeThreshold>0&&!noShip?`<p><span class="badge riskLow">التوصيل مجاني للطلبات من ${fmt(STORE_CFG.freeThreshold)}</span></p>`:""}
 <form id="co">
 <div class="row"><label>${esc(EDITOR.checkoutLabels.name)}</label><input name="name" required autocomplete="name"></div>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.phone)}</label><input name="phone" required inputmode="tel" placeholder="مثال: 0550 12 34 56" dir="ltr" style="text-align:left"></div>
 ${emailFieldHTML()}
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.wilaya)}</label><select name="wilaya">
 <option value="">— اختر الولاية —</option>
 ${WILAYAS.map((w,i)=>`<option value="${i+1}">${i+1} — ${w}</option>`).join("")}</select></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.deliveryType)}</label><div class="radioRow">
 <label id="lblDesk"><input type="radio" name="dtype" value="desk">${esc(EDITOR.checkoutLabels.desk)} <span id="feeDesk"></span></label>
 <label id="lblHome"><input type="radio" name="dtype" value="home">${esc(EDITOR.checkoutLabels.home)} <span id="feeHome"></span></label></div></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.commune)}</label>
 <select name="communeSearch" disabled>
 <option value="">اختر الولاية وطريقة التوصيل أولاً</option></select>
 <small id="communeHint"></small></div>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.address)}</label><input name="address" autocomplete="street-address" placeholder="الحي، الشارع، معلم قريب (مهم للتوصيل إلى المنزل)"><small id="addrHint"></small></div>
 ${checkoutFieldsHTML()}
 <details class="couponBox" id="couponBox"><summary>${esc(EDITOR.checkoutLabels.coupon)}</summary>
 <div class="toolbar"><input id="discCode" placeholder="مثال: LIL10" style="text-transform:uppercase">
 <button class="btn small ghost" type="button" id="applyDisc">تطبيق الكود</button></div>
 <small id="discMsg"></small></details>
 ${giftFieldHTML("co")}
 <h2 class="sumTitle">${esc(EDITOR.checkoutLabels.summary)}</h2>
 <div class="summary liveSummary" id="sum" aria-live="polite"></div>
 ${inspectLineHTML()}
 ${antiBotHTML()}
 <p class="err" id="coErr"></p>
 <button class="btn" type="submit" style="width:100%">${esc(EDITOR.checkoutLabels.submit)}</button>
 </form>`;
 const f = document.getElementById("co"), err = document.getElementById("coErr");
 initAntiBot(f);
 let appliedDiscount=null;
 document.getElementById("applyDisc").onclick=async()=>{
 const code=document.getElementById("discCode").value.trim().toUpperCase();
 const msg=document.getElementById("discMsg");
 if(!code||!sb){msg.textContent="اكتب الكود أولاً";return;}
 const {data,error}=await sb.from("discounts").select("*").eq("code",code).eq("active",true).maybeSingle();
 if(error||!data){appliedDiscount=null;msg.textContent="الكود غير صالح أو منتهي الصلاحية";refresh();return;}
 if(data.min_subtotal&&sub<data.min_subtotal){msg.textContent="الكود صالح للطلبات ابتداءً من "+fmt(data.min_subtotal);return;}
 appliedDiscount=data;msg.textContent="تم تطبيق التخفيض ✓";refresh();};
 bindGiftField("co",rerender=>{ if(rerender){viewCheckout();return;} refresh(); });
 const el = n => f.querySelector(`[name="${n}"]`);
 let communeNames = [];
 const discountAmount=s=>{ if(!appliedDiscount)return 0;
 if(appliedDiscount.kind==="percent")return Math.min(s,Math.round(s*appliedDiscount.value/100));
 if(appliedDiscount.kind==="bogo"){ const units=lines.flatMap(l=>Array(l.qty).fill(linePrice(l))).sort((a,b)=>a-b);
 const freeCount=Math.floor(units.length/2); return Math.min(s,units.slice(0,freeCount).reduce((a,x)=>a+x,0)); }
 if(appliedDiscount.kind==="free_shipping")return 0;
 return Math.min(s,Number(appliedDiscount.value)||0); };
 const discountFreeShip=()=>appliedDiscount&&appliedDiscount.kind==="free_shipping";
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
 input.innerHTML = `<option value="">${!wid ? "اختر الولاية أولاً" :
 !dtype ? "اختر طريقة التوصيل" : "— اختر البلدية —"}</option>` +
 communeNames.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("");
 if (communeNames.includes(prevCommune)) input.value = prevCommune;
 document.getElementById("communeHint").textContent = wid && dtype && all.length ?
 (dtype==="desk" ? communeNames.length + " بلدية يتوفر فيها مكتب توصيل في هذه الولاية" : communeNames.length + " بلدية في هذه الولاية") :
 (wid && !fees ? "التوصيل إلى هذه الولاية يتم يدوياً، وسيُؤكد السعر معك عبر واتساب" : "");
 const baseFee = noShip ? 0 : (fees && dtype ? (dtype==="desk" ? fees[1] : fees[0]) : null);
 const feeCalc = deliveryFeeCalc(baseFee, sub-discountAmount(sub), cartWeightKg(lines));
 const fee = discountFreeShip()&&baseFee!==null?0:feeCalc.fee;
 document.getElementById("sum").innerHTML =
 lines.map(l=>`<div><span>${esc(l.p.name)} — ${esc(variantLabel(l.v))} × ${l.qty}</span><b>${fmt(linePrice(l)*l.qty)}</b></div>`).join("") +
 (appliedDiscount?`<div><span>تخفيض ${esc(appliedDiscount.code)}</span><b>−${fmt(discountAmount(sub))}</b></div>`:"") +
 `<div><span>${esc(EDITOR.checkoutLabels.delivery)}${feeCalc.weightExtra?` (منه رسم وزن ${fmt(feeCalc.weightExtra)})`:""}</span><b>${fee===null?"يُؤكد عبر واتساب":feeCalc.free?"مجاني 🎉":fmt(fee)}</b></div>` +
 (STORE_CFG.freeThreshold>0&&!noShip&&!feeCalc.free&&sub-discountAmount(sub)<STORE_CFG.freeThreshold
 ?`<div><span>أضف ${fmt(STORE_CFG.freeThreshold-(sub-discountAmount(sub)))} ويصبح التوصيل مجانياً</span><b>🚚</b></div>`:"") +
 (giftAmountFor(sub-discountAmount(sub)+(fee||0))?`<div><span>بطاقة هدية ${esc(appliedGift.code)}</span><b>−${fmt(giftAmountFor(sub-discountAmount(sub)+(fee||0)))}</b></div>`:"") +
 `<div class="total"><span>${esc(EDITOR.checkoutLabels.total)}${giftAmountFor(sub-discountAmount(sub)+(fee||0))?" بعد بطاقة الهدية":""}</span><b>${fee===null?fmt(Math.max(0,sub-discountAmount(sub)-giftAmountFor(sub-discountAmount(sub))))+" + التوصيل":fmt(sub-discountAmount(sub)+fee-giftAmountFor(sub-discountAmount(sub)+fee))}</b></div>`;
 return {wid, fees, dtype, fee, feeCalc};
 }
 const captureIncomplete=()=>saveIncomplete(el("name").value, el("phone").value,
 lines.map(l=>({product:l.p.name,variant:variantLabel(l.v),qty:l.qty,
 price:linePrice(l)})), sub, "checkout");
 el("phone").addEventListener("change",captureIncomplete);
 el("name").addEventListener("change",captureIncomplete);
 el("wilaya").onchange = () => { el("communeSearch").value=""; refresh(); };
 f.querySelectorAll('input[name="dtype"]').forEach(r=>r.onchange=()=>{ el("communeSearch").value=""; refresh(); });
 refresh();
 try{const savedC=JSON.parse(localStorage.getItem("lil_customer")||"null");
 if(savedC&&!noShip){["name","phone","address"].forEach(n=>{if(savedC[n]&&el(n))el(n).value=savedC[n];});
 if(savedC.wilaya){el("wilaya").value=savedC.wilaya;refresh();
 const r=f.querySelector(`input[name="dtype"][value="${savedC.dtype||"desk"}"]`);
 if(r&&!r.disabled){r.checked=true;refresh();}
 if(savedC.commune)el("communeSearch").value=savedC.commune;}}}catch(e){}
 el("address").addEventListener("input",()=>{const h=document.getElementById("addrHint");
 const dt=(f.querySelector('input[name="dtype"]:checked')||{}).value;
 h.textContent=dt==="home"&&el("address").value.trim().length<12
 ?"اكتب الحي والشارع ومعلماً قريباً حتى يصلك عامل التوصيل دون اتصالات كثيرة":"";});
 f.onsubmit = async e => {
 e.preventDefault(); err.textContent = "";
 const {wid, fees, dtype, fee} = refresh();
 const name = el("name").value.trim(), phone = el("phone").value.replace(/[\s-]/g,""), commune = el("communeSearch").value.trim();
 const vErr=validateCustomer(name,phone,el("address").value,noShip?"digital":dtype);
 if (vErr){ err.textContent=vErr; return; }
 if (!noShip && (!wid || !dtype)){ err.textContent="اختر الولاية وطريقة التوصيل"; return; }
 if (!noShip && !commune){ err.textContent="اختر البلدية"; return; }
 const lpOption=(selColor||selSize)
 ?[selColor?("اللون: "+selColor):"",selSize?("المقاس: "+selSize):""].filter(Boolean).join("، ")
 :(el("lpOption")?el("lpOption").value.trim():"");
 const custom=collectCustomFields(f);
 if (custom.missing){ err.textContent="املأ حقل: "+custom.missing; return; }
 const email=el("email").value.trim();
 if(!emailOk(email)){ err.textContent="البريد الإلكتروني غير صحيح — صححه أو اتركه فارغاً"; return; }
 const badLine=lines.find(l=>l.v.stock<l.qty);
 if (badLine){ err.innerHTML='نفد مخزون إحدى التركيبات — عدّل الخيارات من <a href="#/cart">السلة</a> قبل إتمام الطلب.'; return; }
 if (!noShip && communeNames.length && !communeNames.includes(commune)){ err.textContent="اختر بلدية من القائمة"; return; }
 const discAmt0 = discountAmount(sub);
 if (!await verifyAntiBot(f, err, phone+"|"+(sub-discAmt0+(fee||0)))) return;
 const guard=await orderGuard(f,err,{name,phone,address:el("address").value.trim(),
 delivery_type:noShip?noShipType:dtype,total:sub-discAmt0+(fee||0),source:"store"});
 if(!guard.ok) return;
 const submitBtn=f.querySelector('button[type="submit"]');
 if(submitBtn){ if(submitBtn.dataset.submitting) return;
 submitBtn.dataset.submitting="1"; submitBtn.disabled=true;
 submitBtn.textContent="جاري إرسال الطلب…"; }
 const orderRef=makeOrderRef();
 const discAmt = discAmt0;
 const grossTotal = sub - discAmt + (fee || 0);
 const giftRes = await redeemGift(grossTotal, orderRef);
 if(!giftRes.ok){ err.textContent=giftRes.message;
  if(submitBtn){delete submitBtn.dataset.submitting;submitBtn.disabled=false;
   submitBtn.textContent=EDITOR.checkoutLabels.submit;} return; }
 const giftAmt = giftRes.amount||0;
 const total = grossTotal - giftAmt;
 const order = { customer_name:name, phone, customer_email:email||null,
 wilaya_id:noShip?null:wid, wilaya_name:noShip?null:WILAYAS[wid-1],
 commune:noShip?null:commune,
 delivery_type:noShip?noShipType:dtype, address:el("address").value.trim()||null,
 custom_fields:custom.fields, payment_method:(f.querySelector('input[name="paymethod"]:checked')||{}).value||"cod",
 items:lines.map(l=>{ const x=parseVariant(l.v); return {product:l.p.name, product_type:productType(l.p), variant:optionsName(x.options), options:x.options, color:x.color, size:x.size, variant_id:l.variant_id, qty:l.qty, price:linePrice(l), ...(l.bundle_id?{bundle_id:l.bundle_id,bundle_name:l.bundle_name}:{})}; }),
 subtotal:sub, delivery_fee:fee||0, total, status:"new",
 gift_code:giftAmt?appliedGift.code:null, gift_amount:giftAmt,
 utm:{...utmParams(),ref:orderRef,...(giftAmt?{gift_code:appliedGift.code,gift_amount:giftAmt}:{})},
 risk_score:Math.max(clientRisk(name,phone,el("address").value,dtype).score,Number(guard.risk)||0),
 risk_reasons:[...clientRisk(name,phone,el("address").value,dtype).reasons,...(guard.reasons||[])].join("، ")||null,
 ...(appliedDiscount?{discount_code:appliedDiscount.code,discount_amount:discAmt}:{}) };
 let saved = false;
 if (sb){ let {error} = await sb.from("orders").insert(order);
 if (error){ const o2={...order}; delete o2.custom_fields; delete o2.risk_score; delete o2.risk_reasons; delete o2.customer_email; delete o2.payment_method;
 if (o2.discount_code){ delete o2.discount_code; delete o2.discount_amount; }
 delete o2.gift_code; delete o2.gift_amount;
 // قبل schema v13: رقمي/خدمة يُحفظ كتوصيل مكتب دون رسم حتى لا يضيع الطلب
 if (noShip){ o2.wilaya_id=o2.wilaya_id||28; o2.wilaya_name=o2.wilaya_name||WILAYAS[27];
 o2.commune=o2.commune||"رقمي/خدمة"; o2.delivery_type="desk"; }
 ({error} = await sb.from("orders").insert(o2)); }
 saved = !error; if (error) console.error(error); }
 if(!saved&&giftAmt)await refundGift(appliedGift.code,giftAmt,orderRef);
 abMarkOrdered(phone+"|"+total); syncSheets(order); notifyEmail(order);
 pixel("Purchase", {value:total, currency:"DZD"});
 trackEvent("order");
 const msg = ["طلب جديد — "+EDITOR.identity.name,
 ...order.items.map(i=>`• ${i.product} (${itemVariantText(i)}) × ${i.qty} — ${fmt(i.price*i.qty)}`),
 `الاسم: ${name}`, `الهاتف: ${phone}`, email?`البريد: ${email}`:"",
 noShip?"النوع: رقمي/خدمة — دون توصيل":`الولاية: ${wid} ${order.wilaya_name}`,
 noShip?"":`البلدية: ${commune}`,
 noShip?"":`التوصيل: ${dtype==="desk"?"إلى المكتب":"إلى المنزل"}${fee===null?" (سيُؤكد السعر)":" — "+fmt(fee)}`,
 ...custom.fields.map(c=>`${c.label}: ${c.value}`),
 order.address?`العنوان: ${order.address}`:"",
 giftAmt?`بطاقة هدية: −${fmt(giftAmt)} (المتبقي في البطاقة ${fmt(appliedGift.balance)})`:"",
 `المجموع عند الاستلام: ${fee===null?fmt(sub-discAmt-giftAmt)+" + التوصيل":fmt(total)}`,
 `رمز تتبع الطلب: ${orderRef}`].filter(Boolean).join("\n");
 cart = []; saveCart();
 app.innerHTML = `<h1>وصلنا طلبك، شكراً لك ${esc(name)} 🌸</h1>
 <div class="summary">${order.items.map(i=>`<div><span>${esc(i.product)} — ${esc(itemVariantText(i))} × ${i.qty}</span><b>${fmt(i.price*i.qty)}</b></div>`).join("")}</div>
 <p>${saved?"تم تسجيل طلبك في منصتنا.":""} سنتصل بك للتأكيد قبل الإرسال، والدفع عند الاستلام.</p>
 ${saved?trackQrHTML(orderRef):""}
 <p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">أكد أيضاً عبر واتساب</a></p>
 <p><a href="#/track">تتبع طلبك من هنا</a> · <a href="#/">عد إلى المتجر</a></p>`;
 };
}

/* ===== المدونة والصفحات العامة ===== */
const pageSlug=pg=>pg.slug||pg.id;
function viewBlog(){
 const posts=PAGES.filter(pg=>(pg.kind||"page")==="blog");
 setSeoMeta("المدونة — "+EDITOR.identity.name,"مقالات ونصائح من متجر "+EDITOR.identity.name);
 app.innerHTML=`<h1>المدونة</h1>${posts.length?`<div class="grid">${posts.map(pg=>
 `<article class="card"><div class="pad"><h3>${esc(pg.title)}</h3>
 <small>${pg.created_at?new Date(pg.created_at).toLocaleDateString("fr-DZ"):""}</small>
 <p>${esc(String(pg.body||"").slice(0,180))}…</p>
 <a class="btn small" href="#/page/${esc(pageSlug(pg))}">اقرأ المقال</a></div></article>`).join("")}</div>`
 :`<p>لا توجد مقالات منشورة بعد.</p>`}
 <p><a href="#/">عد إلى المتجر</a></p>`;
}
function viewPage(slug){
 const pg=PAGES.find(x=>String(pageSlug(x))===String(slug));
 if(!pg){app.innerHTML=`<h1>هذه الصفحة غير موجودة</h1><p><a class="btn" href="#/">عد إلى المتجر</a></p>`;return;}
 setSeoMeta(pg.title+" — "+EDITOR.identity.name,String(pg.body||"").replace(/[*#]/g,"").slice(0,160));
 app.innerHTML=`<article class="infoBox"><h1>${esc(pg.title)}</h1>
 <div class="richDesc">${richText(pg.body||"")}</div></article>
 <p><a href="#/blog">المدونة</a> · <a href="#/">عد إلى المتجر</a></p>`;
}
/* نافذة عرض صادقة: مرة في الجلسة، دون عدّاد وهمي، وتُغلق بسهولة */
function maybeShowPopup(){
 if(!STORE_CFG.popupEnabled||location.hash.startsWith("#/admin"))return;
 if(sessionStorage.getItem("lil_popup_seen"))return;
 if(!STORE_CFG.popupTitle&&!STORE_CFG.popupText)return;
 setTimeout(()=>{
 if(document.getElementById("offerPopup"))return;
 sessionStorage.setItem("lil_popup_seen","1");
 const box=document.createElement("div");box.id="offerPopup";box.className="popupOverlay";
 box.innerHTML=`<div class="popupCard" role="dialog" aria-modal="true">
 <button class="popupClose" aria-label="إغلاق">×</button>
 <h2>${esc(STORE_CFG.popupTitle||"عرض خاص")}</h2>
 <p>${esc(STORE_CFG.popupText||"")}</p>
 ${STORE_CFG.popupCode?`<p>كود التخفيض: <b class="popupCode">${esc(STORE_CFG.popupCode)}</b></p>`:""}
 <a class="btn" href="#/">تسوق الآن</a></div>`;
 document.body.appendChild(box);
 const close=()=>box.remove();
 box.querySelector(".popupClose").onclick=close;
 box.onclick=e=>{if(e.target===box)close();};
 box.querySelector("a.btn").onclick=close;
 },2500);
}

/* ===== v32: رمز QR ومسح الكود لتتبع الطلب (اختياري) =====
 QR يُولّد محلياً (byte mode، تصحيح M، إصدارات 1-6) دون مكتبة خارجية،
 ويرمز لرابط صفحة التتبع مع رمز الطلب. المسح اختياري دائماً:
 الكتابة اليدوية لرقم التتبع أو رقم الطلب تبقى متاحة. */
/* QR encoder: byte mode, EC level M, versions 1-6, fixed mask 2 */
const QR_M=[null,
 {ec:10,blocks:[16],align:[],rem:0},
 {ec:16,blocks:[28],align:[18],rem:7},
 {ec:26,blocks:[44],align:[22],rem:7},
 {ec:18,blocks:[32,32],align:[26],rem:7},
 {ec:24,blocks:[43,43],align:[30],rem:7},
 {ec:16,blocks:[27,27,27,27],align:[34],rem:7}];
const QR_EXP=new Array(512),QR_LOG=new Array(256);
(()=>{let x=1;for(let i=0;i<255;i++){QR_EXP[i]=x;QR_LOG[x]=i;x<<=1;if(x&0x100)x^=0x11d;}for(let i=255;i<512;i++)QR_EXP[i]=QR_EXP[i-255];})();
const qrMul=(a,b)=>a&&b?QR_EXP[QR_LOG[a]+QR_LOG[b]]:0;
function qrEC(data,ecLen){
 let gen=[1];
 for(let i=0;i<ecLen;i++){const next=new Array(gen.length+1).fill(0);
  for(let j=0;j<gen.length;j++){next[j]^=qrMul(gen[j],QR_EXP[i]);next[j+1]^=gen[j];}
  gen=next;}
 const res=new Array(ecLen).fill(0);
 for(const b of data){const f=b^res.shift();res.push(0);
  if(f)for(let i=0;i<ecLen;i++)res[i]^=qrMul(gen[ecLen-1-i],f);}
 return res;
}
function qrMatrix(text){
 const bytes=[...new TextEncoder().encode(String(text))];
 let ver=0,spec=null;
 for(let v=1;v<=6;v++){const cap=QR_M[v].blocks.reduce((a,b)=>a+b,0);
  if(4+8+bytes.length*8<=cap*8){ver=v;spec=QR_M[v];break;}}
 if(!spec)return null;
 const cap=spec.blocks.reduce((a,b)=>a+b,0);
 const bits=[];
 const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>i)&1);};
 push(0b0100,4);push(bytes.length,8);bytes.forEach(b=>push(b,8));
 const term=Math.min(4,cap*8-bits.length);
 for(let i=0;i<term;i++)bits.push(0);
 while(bits.length%8)bits.push(0);
 const data=[];
 for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b);}
 for(let p=0;data.length<cap;p++)data.push(p%2?0x11:0xec);
 const blocks=[];let off=0;
 for(const len of spec.blocks){const d=data.slice(off,off+len);off+=len;
  blocks.push({d,ec:qrEC(d,spec.ec)});}
 const codewords=[];
 const maxD=Math.max(...spec.blocks);
 for(let i=0;i<maxD;i++)for(const b of blocks)if(i<b.d.length)codewords.push(b.d[i]);
 for(let i=0;i<spec.ec;i++)for(const b of blocks)codewords.push(b.ec[i]);
 const size=17+4*ver;
 const m=Array.from({length:size},()=>new Array(size).fill(null));
 const set=(x,y,v)=>{if(x>=0&&x<size&&y>=0&&y<size)m[y][x]=v;};
 const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
  const d=Math.max(Math.abs(dx),Math.abs(dy));
  set(cx+dx,cy+dy,(d!==2&&d!==4)?1:0);}};
 finder(3,3);finder(size-4,3);finder(3,size-4);
 for(let i=8;i<size-8;i++){const v=i%2?0:1;set(i,6,v);set(6,i,v);}
 for(const cy of spec.align)for(const cx of spec.align){
  if(m[cy][cx]!==null)continue;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
   set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1?1:0);}
 /* format info areas reserved (filled after data) */
 for(let i=0;i<9;i++){if(m[8][i]===null)set(i,8,0);if(m[i][8]===null)set(8,i,0);}
 for(let i=0;i<8;i++){set(size-1-i,8,0);set(8,size-1-i,0);}
 set(8,size-8,1);
 /* data placement, mask 2: column % 3 == 0 */
 const allBits=[];
 codewords.forEach(b=>{for(let i=7;i>=0;i--)allBits.push((b>>i)&1);});
 for(let i=0;i<spec.rem;i++)allBits.push(0);
 let bi=0,up=true;
 for(let x=size-1;x>0;x-=2){
  if(x===6)x=5;
  for(let k=0;k<size;k++){
   const y=up?size-1-k:k;
   for(const xx of [x,x-1]){
    if(m[y][xx]===null){
     let bit=bi<allBits.length?allBits[bi++]:0;
     if(xx%3===0)bit^=1;
     m[y][xx]=bit;
    }
   }
  }
  up=!up;
 }
 /* format information: EC M indicator 00, mask 2 */
 const fdata=(0<<3)|2;
 let rem=fdata<<10;
 for(let i=14;i>=10;i--)if(rem&(1<<i))rem^=0x537<<(i-10);
 const fbits=((fdata<<10)|rem)^0x5412;
 for(let i=0;i<15;i++){
  const bit=(fbits>>i)&1;
  if(i>=7)set(i>=9?14-i:(i===8?7:8),8,bit);
  if(i<=7)set(8,i<=5?i:(i===6?7:8),bit);
  if(i<=7)set(size-8+(7-i),8,bit);
  if(i>=8)set(8,size-7+(i-8),bit);
 }
 set(8,size-8,1);
 return m;
}

function qrSVG(text,px){
 const m=qrMatrix(text); if(!m)return "";
 const n=m.length,q=4,size=n+q*2;
 let d="";
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])d+=`M${x+q} ${y+q}h1v1h-1z`;
 return `<svg class="qrSvg" width="${px||150}" height="${px||150}" viewBox="0 0 ${size} ${size}" role="img" aria-label="رمز QR لتتبع الطلب"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}
const trackUrlFor=code=>location.origin+location.pathname+"#/track?code="+encodeURIComponent(code);
function makeOrderRef(){
 const abc="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let s="";
 const buf=new Uint8Array(8);
 if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(buf);
 else for(let i=0;i<8;i++)buf[i]=Math.floor(Math.random()*256);
 for(const b of buf)s+=abc[b%abc.length];
 return "LIL-"+s;
}
/* ===== v36: بطاقات الهدايا للعملاء ===== */
let appliedGift=null; // {code,balance}
const giftNorm=c=>String(c||"").trim().toUpperCase().replace(/\s+/g,"");
function makeGiftCode(){
 const abc="ABCDEFGHJKMNPQRSTUVWXYZ23456789";let out="";
 const buf=new Uint8Array(8);
 if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(buf);
 else for(let i=0;i<8;i++)buf[i]=Math.floor(Math.random()*256);
 for(const b of buf)out+=abc[b%abc.length];
 return "LIL-GIFT-"+out.slice(0,4)+"-"+out.slice(4);
}
const giftAmountFor=total=>appliedGift?Math.max(0,Math.min(Number(appliedGift.balance)||0,Math.round(total)||0)):0;
function giftFieldHTML(prefix){
 const code=appliedGift?appliedGift.code:"";
 return `<details class="couponBox giftBox" ${appliedGift?"open":""}><summary>هل لديك بطاقة هدية؟ اضغط هنا لاستعمال رصيدها</summary>
 <div class="toolbar"><input id="${prefix}GiftCode" placeholder="مثال: LIL-GIFT-XXXX-XXXX" dir="ltr" style="text-transform:uppercase;text-align:left" value="${esc(code)}">
 <button class="btn small ghost" type="button" id="${prefix}GiftApply">تحقق واستعمل</button>
 ${appliedGift?`<button class="btn small ghost" type="button" id="${prefix}GiftClear">إزالة</button>`:""}</div>
 <small id="${prefix}GiftMsg" aria-live="polite">${appliedGift?"بطاقة صالحة — الرصيد المتاح "+fmt(appliedGift.balance)+"، وسيُخصم من مجموع الطلب عند التأكيد.":""}</small></details>`;
}
function bindGiftField(prefix,onChange){
 const btn=document.getElementById(prefix+"GiftApply"); if(!btn)return;
 btn.onclick=async()=>{
  const code=giftNorm(document.getElementById(prefix+"GiftCode").value);
  const msg=document.getElementById(prefix+"GiftMsg");
  if(!code){msg.textContent="اكتب رمز بطاقة الهدية أولاً";return;}
  if(!sb){msg.textContent="تعذر التحقق الآن — أكمل الطلب دون البطاقة أو تواصل مع المتجر";return;}
  btn.disabled=true;msg.textContent="جاري التحقق من الرصيد…";
  const {data,error}=await sb.rpc("check_gift_card",{p_code:code});
  btn.disabled=false;
  const row=Array.isArray(data)?data[0]:data;
  if(error||!row||!row.ok){appliedGift=null;
   msg.textContent=error?"تعذر التحقق من البطاقة الآن — حاول مرة أخرى":(row&&row.message)||"رمز بطاقة الهدية غير صحيح";
   if(onChange)onChange();return;}
  appliedGift={code,balance:Number(row.balance)||0};
  msg.textContent="بطاقة صالحة ✓ الرصيد المتاح "+fmt(appliedGift.balance)+" — سيُخصم من مجموع الطلب.";
  if(onChange)onChange();
 };
 const clr=document.getElementById(prefix+"GiftClear");
 if(clr)clr.onclick=()=>{appliedGift=null;if(onChange)onChange(true);};
}
/* خصم فعلي قبل حفظ الطلب؛ يعيد {ok,amount,balance,message} */
async function redeemGift(total,orderRef){
 if(!appliedGift)return {ok:true,amount:0};
 const amount=giftAmountFor(total);
 if(amount<=0)return {ok:true,amount:0};
 if(!sb)return {ok:false,amount:0,message:"تعذر استعمال بطاقة الهدية الآن"};
 const {data,error}=await sb.rpc("redeem_gift_card",
  {p_code:appliedGift.code,p_amount:amount,p_order_ref:orderRef});
 const row=Array.isArray(data)?data[0]:data;
 if(error||!row||!row.ok)return {ok:false,amount:0,
  message:(row&&row.message)||"تعذر خصم بطاقة الهدية — تحقق من الرمز أو أكمل دونها"};
 appliedGift={code:appliedGift.code,balance:Number(row.balance)||0};
 return {ok:true,amount:Number(row.redeemed)||amount,balance:appliedGift.balance};
}
async function refundGift(code,amount,orderRef){
 if(!sb||!code||!(amount>0))return;
 try{await sb.rpc("refund_gift_card",{p_code:code,p_amount:amount,p_order_ref:orderRef});}catch(e){}
}
/* كتلة رمز التتبع: QR + الرقم مكتوباً (لمن لا يمسح) */
function trackQrHTML(code){
 if(!code)return "";
 if(!STORE_CFG.trackScan&&!STORE_CFG.trackUpload)
  return `<div class="trackQr"><div class="trackingText" dir="ltr">${esc(code)}</div>
  <small>احتفظ بهذا الرقم لتتبع طلبك من صفحة «تتبع طلبك» مع رقم هاتفك.</small></div>`;
 return `<div class="trackQr">${qrSVG(trackUrlFor(code),150)}
 <div class="trackingText" dir="ltr">${esc(code)}</div>
 <small>من صفحة «تتبع طلبك» لاحقاً: ${STORE_CFG.trackScan?"امسح الرمز بالكاميرا":""}${STORE_CFG.trackScan&&STORE_CFG.trackUpload?" أو ":""}${STORE_CFG.trackUpload?"ارفع صورة فيها الرمز":""}،
 أو اكتب الرقم يدوياً مع رقم هاتفك لمعرفة أين وصل طلبك.</small></div>`;
}
function scannedCode(text){
 const t=String(text||"").trim();
 try{const u=new URL(t);
  const h=u.hash.includes("?")?u.hash.slice(u.hash.indexOf("?")+1):"";
  const c=new URLSearchParams(h).get("code")||u.searchParams.get("code");
  if(c)return c.trim();
 }catch(e){}
 const m=t.match(/code=([A-Za-z0-9-]+)/);
 return (m?m[1]:t).replace(/\s+/g,"");
}
let zxingLoading=null;
function loadZxing(){
 if(window.ZXingBrowser)return Promise.resolve(true);
 if(zxingLoading)return zxingLoading;
 zxingLoading=new Promise(resolve=>{
  const s=document.createElement("script");
  s.src="https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/index.min.js";
  s.onload=()=>resolve(!!window.ZXingBrowser);
  s.onerror=()=>{zxingLoading=null;resolve(false);};
  document.head.appendChild(s);
 });
 return zxingLoading;
}

/* ===== v33: رفع صورة فيها كود التتبع (اختياري) =====
 تُقرأ الصورة محلياً في جهاز العميل فقط ولا تُرفع إلى المتجر أو أي خادم.
 المسارات: BarcodeDetector المدمج ثم ZXing عند الحاجة، مع نسخ محسّنة
 (تباين/تدوير/عكس) لصور الملصقات ولقطات الشاشة غير الواضحة. */
const TRACK_IMAGE_MAX_BYTES=12*1024*1024;
function trackImageError(file){
 if(!file)return "اختر صورة فيها رمز QR أو كود التتبع.";
 if(file.type&&!String(file.type).startsWith("image/"))
  return "هذا الملف ليس صورة — اختر صورة فيها رمز QR أو كود التتبع، أو اكتب الرقم يدوياً.";
 if(file.size>TRACK_IMAGE_MAX_BYTES)
  return "الصورة كبيرة جداً — اختر صورة أصغر من 12 ميغابايت، أو اكتب رقم التتبع يدوياً.";
 return "";
}
async function loadTrackImageSource(file){
 if(window.createImageBitmap){
  try{const bmp=await createImageBitmap(file,{imageOrientation:"from-image"});
   return {source:bmp,width:bmp.width,height:bmp.height,close:()=>{try{bmp.close();}catch(e){}}};}
  catch(e){}
  try{const bmp=await createImageBitmap(file);
   return {source:bmp,width:bmp.width,height:bmp.height,close:()=>{try{bmp.close();}catch(e){}}};}
  catch(e){}
 }
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});
  return {source:img,width:img.naturalWidth,height:img.naturalHeight,
   close:()=>URL.revokeObjectURL(url)};
 }catch(e){URL.revokeObjectURL(url);throw e;}
}
function trackImageCanvas(loaded,mode){
 const rotate=mode==="rotate";
 const maxDim=Math.max(loaded.width,loaded.height)||1;
 const scale=Math.min(2400/maxDim,maxDim<900?2:1);
 const w=Math.max(1,Math.round(loaded.width*scale)),
       h=Math.max(1,Math.round(loaded.height*scale));
 const canvas=document.createElement("canvas");
 canvas.width=rotate?h:w; canvas.height=rotate?w:h;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});
 ctx.fillStyle="#fff"; ctx.fillRect(0,0,canvas.width,canvas.height);
 if(rotate){ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(Math.PI/2);
  ctx.drawImage(loaded.source,-w/2,-h/2,w,h);}
 else ctx.drawImage(loaded.source,0,0,w,h);
 if(mode==="enhanced"||mode==="inverted"){
  try{
   const data=ctx.getImageData(0,0,canvas.width,canvas.height),px=data.data;
   for(let i=0;i<px.length;i+=4){
    let v=.299*px[i]+.587*px[i+1]+.114*px[i+2];
    v=Math.max(0,Math.min(255,(v-128)*1.7+128));
    if(mode==="inverted")v=255-v;
    px[i]=px[i+1]=px[i+2]=v; px[i+3]=255;
   }
   ctx.putImageData(data,0,0);
  }catch(e){}
 }
 return canvas;
}
async function decodeTrackCanvasNative(canvas){
 if(!("BarcodeDetector" in window))return "";
 try{
  let formats=["qr_code","code_128","code_39","ean_13","ean_8","upc_a","upc_e","itf","codabar"];
  if(window.BarcodeDetector.getSupportedFormats){
   const sup=await window.BarcodeDetector.getSupportedFormats();
   formats=formats.filter(f=>sup.includes(f));
  }
  if(!formats.length)return "";
  const found=await new window.BarcodeDetector({formats}).detect(canvas);
  return found&&found.length?String(found[0].rawValue||""):"";
 }catch(e){return "";}
}
async function decodeTrackCanvasZxing(canvas){
 if(!(await loadZxing()))return "";
 try{
  const reader=new window.ZXingBrowser.BrowserMultiFormatReader();
  let result=null;
  if(typeof reader.decodeFromCanvas==="function")result=reader.decodeFromCanvas(canvas);
  else result=await reader.decodeFromImageUrl(canvas.toDataURL("image/png"));
  return result?String(result.getText()||""):"";
 }catch(e){return "";}
}
async function decodeTrackImageFile(file){
 const invalid=trackImageError(file);
 if(invalid)throw new Error(invalid);
 let loaded=null;
 try{loaded=await loadTrackImageSource(file);}
 catch(e){throw new Error("تعذّرت قراءة هذه الصورة — جرّب صورة أخرى، أو اكتب رقم التتبع يدوياً.");}
 try{
  const modes=["original","enhanced","rotate","inverted"];
  const canvases=modes.map(mode=>trackImageCanvas(loaded,mode));
  for(const canvas of canvases){
   const text=await decodeTrackCanvasNative(canvas);
   if(text)return scannedCode(text);
  }
  for(const canvas of canvases){
   const text=await decodeTrackCanvasZxing(canvas);
   if(text)return scannedCode(text);
  }
  return "";
 }finally{loaded.close();}
}
function bindTrackImageUpload(form){
 const box=document.getElementById("trackUploadBox"),
 input=document.getElementById("trackImageInput"),
 preview=document.getElementById("trackUploadPreview"),
 previewImg=document.getElementById("trackUploadImg"),
 status=document.getElementById("trackUploadStatus"),
 removeBtn=document.getElementById("trackUploadRemove");
 if(!box||!input)return;
 let previewUrl="",run=0;
 const clearPreview=()=>{
  run++;
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl="";}
  previewImg.removeAttribute("src");preview.hidden=true;
  input.value="";status.textContent="";status.className="";
 };
 const handleFile=async file=>{
  const myRun=++run;
  const invalid=trackImageError(file);
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl="";}
  if(invalid){preview.hidden=true;status.textContent=invalid;status.className="err";input.value="";return;}
  previewUrl=URL.createObjectURL(file);
  previewImg.src=previewUrl;preview.hidden=false;
  status.textContent="جاري قراءة الكود من الصورة…";status.className="";
  input.disabled=true;
  try{
   const code=await decodeTrackImageFile(file);
   if(myRun!==run)return;
   if(!code){
    status.textContent="لم نجد رمزاً واضحاً في هذه الصورة — جرّب صورة أقرب وأوضح للرمز كاملاً، أو امسحه بالكاميرا، أو اكتب رقم التتبع يدوياً.";
    status.className="err";return;
   }
   form.querySelector('[name="code"]').value=code;
   status.textContent="تمت قراءة الكود من الصورة ✓";status.className="ok";
   const phone=form.querySelector('[name="phone"]');
   if(phone.value.trim())form.requestSubmit();
   else phone.focus();
  }catch(e){
   if(myRun!==run)return;
   status.textContent=(e&&e.message)||"تعذّرت قراءة الصورة — اكتب رقم التتبع يدوياً.";
   status.className="err";
  }finally{
   if(myRun===run)input.disabled=false;
   input.value="";
  }
 };
 input.onchange=()=>{if(input.files&&input.files[0])handleFile(input.files[0]);};
 removeBtn.onclick=clearPreview;
 ["dragenter","dragover"].forEach(ev=>box.addEventListener(ev,e=>{
  e.preventDefault();box.classList.add("dragOver");}));
 ["dragleave","drop"].forEach(ev=>box.addEventListener(ev,e=>{
  e.preventDefault();box.classList.remove("dragOver");}));
 box.addEventListener("drop",e=>{
  const file=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(file)handleFile(file);});
 const onPaste=e=>{
  const file=[...((e.clipboardData&&e.clipboardData.files)||[])]
   .find(f=>String(f.type).startsWith("image/"));
  if(file){e.preventDefault();handleFile(file);}
 };
 document.addEventListener("paste",onPaste);
 window.addEventListener("hashchange",()=>{
  document.removeEventListener("paste",onPaste);clearPreview();
 },{once:true});
}
/* ===== تتبع العميل لطلبه (#/track) ===== */
function viewTrack(){
 const params=new URLSearchParams((location.hash.split("?")[1]||""));
 let savedPhone="";
 try{savedPhone=(JSON.parse(localStorage.getItem("lil_customer")||"null")||{}).phone||"";}catch(e){}
 const scanOn=STORE_CFG.trackScan, uploadOn=STORE_CFG.trackUpload;
 const codeOptions=[scanOn?"مسح رمز QR أو الكود بالكاميرا":null,
  uploadOn?"رفع صورة فيها الرمز":null].filter(Boolean).join(" أو ");
 app.innerHTML = `<h1>تتبع طلبك</h1>
 <p>اكتب رقم الهاتف الذي طلبت به ورقم التتبع (أو رقم الطلب) لتعرف أين وصل طلبك دون الحاجة إلى الاتصال بنا.${codeOptions?` يمكنك أيضاً ${codeOptions} بدل كتابته.`:""}</p>
 <form id="trackForm">
 <div class="row"><label>${esc(EDITOR.checkoutLabels.phone)}</label>
 <input name="phone" required inputmode="tel" placeholder="مثال: 0550 12 34 56" dir="ltr" style="text-align:left" value="${esc(params.get("phone")||savedPhone)}"></div>
 <div class="row"><label>رقم التتبع (أو رقم الطلب)</label>
 <input name="code" required placeholder="مثال: DHD........ أو LIL-........" value="${esc(params.get("code")||"")}"></div>
 ${scanOn?`<div class="row"><button class="btn ghost" type="button" id="scanBtn" style="width:100%">📷 مسح الكود بالكاميرا (اختياري)</button>
 <div id="scanBox" hidden>
 <video id="scanVideo" playsinline muted></video>
 <p id="scanStatus">وجّه الكاميرا نحو رمز QR أو الكود على الملصق…</p>
 <button class="btn small danger" type="button" id="scanStop">إيقاف الكاميرا</button>
 </div></div>`:""}
 ${uploadOn?`<div class="row" id="trackUploadBox">
 <label class="btn ghost trackUploadBtn" for="trackImageInput" style="width:100%">🖼 رفع صورة فيها الكود (اختياري)</label>
 <input id="trackImageInput" type="file" accept="image/*" hidden>
 <div id="trackUploadPreview" hidden>
 <img id="trackUploadImg" alt="معاينة الصورة المختارة">
 <button class="btn small danger" type="button" id="trackUploadRemove">إزالة الصورة</button>
 </div>
 <p id="trackUploadStatus" aria-live="polite"></p>
 <small>اختر صورة أو لقطة شاشة يظهر فيها رمز QR أو كود التتبع كاملاً،
 أو اسحب الصورة إلى هنا أو الصقها. تُقرأ الصورة في جهازك فقط ولا تُرفع إلى المتجر.</small>
 </div>`:""}
 <p class="err" id="trackErr"></p>
 <button class="btn" type="submit" style="width:100%">عرض حالة طلبي</button>
 </form>
 <div id="trackResult"></div>
 <p><a href="#/">عد إلى المتجر</a></p>`;
 const form=document.getElementById("trackForm");
 if(scanOn)bindTrackScanner(form);
 if(uploadOn)bindTrackImageUpload(form);
 form.onsubmit=async e=>{
 e.preventDefault();
 const err=document.getElementById("trackErr"), box=document.getElementById("trackResult");
 err.textContent=""; box.innerHTML="<p>جاري البحث…</p>";
 const phone=form.querySelector('[name="phone"]').value.trim(), code=form.querySelector('[name="code"]').value.trim();
 if(!sb){ err.textContent="التتبع غير متوفر الآن، تواصل معنا عبر واتساب"; box.innerHTML=""; return; }
 let data,error;
 try{ ({data,error}=await sb.functions.invoke("track-order",{body:{phone,tracking:code}})); }
 catch(ex){ error=ex; }
 if(error||!data||data.ok===false){
 box.innerHTML="";
 err.textContent=(data&&data.error)||"لم نجد أي طلب بهذا الهاتف ورقم التتبع — تحقق منهم وحاول مرة أخرى";
 return;
 }
 const o=data.order;
 box.innerHTML=`<section class="infoBox"><h2>طلبك: ${esc(o.stage||"في التحضير")}</h2>
 ${stageProgress(o.stage)}
 <div class="summary">
 <div><span>المنتجات</span><b>${o.products.map(esc).join("<br>")}</b></div>
 <div><span>الوجهة</span><b>${o.wilaya_id} ${esc(o.wilaya_name||"")} — ${esc(o.commune||"")}</b></div>
 <div><span>طريقة التوصيل</span><b>${esc(o.delivery_label||"")}</b></div>
 <div><span>${esc(EDITOR.checkoutLabels.total)}</span><b>${fmt(o.total)}</b></div>
 ${o.tracking?`<div><span>رقم التتبع</span><b>${esc(o.tracking)}</b></div>`:""}
 <div><span>آخر تحديث</span><b>${o.updated_at?new Date(o.updated_at).toLocaleString("fr-DZ"):"—"}</b></div>
 </div>
 ${trackQrHTML(o.tracking||String(o.id||""))}
 <p>${o.delivery_type==="desk"
 ? "عند وصول الطلب إلى المكتب سنرسل رسالة عبر واتساب، ليُستلم من مكتب التوصيل ويُدفع ثمنه عند الاستلام."
 : "عند وصول الطلب إلى الولاية سنرسل رسالة عبر واتساب، فابق الهاتف قريباً — سيتصل عامل التوصيل ويُدفع الثمن عند الاستلام."}</p>
 </section>`;
 };
 if(params.get("code")&&(params.get("phone")||savedPhone))form.requestSubmit();
}
function bindTrackScanner(form){
 const btn=document.getElementById("scanBtn"),box=document.getElementById("scanBox"),
 video=document.getElementById("scanVideo"),status=document.getElementById("scanStatus"),
 stopBtn=document.getElementById("scanStop");
 if(!btn)return;
 let stream=null,controls=null,timer=null,stopped=true;
 const stop=()=>{
  stopped=true;
  if(timer){clearTimeout(timer);timer=null;}
  if(controls){try{controls.stop();}catch(e){}controls=null;}
  if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
  video.srcObject=null;box.hidden=true;btn.hidden=false;
 };
 const onCode=text=>{
  const code=scannedCode(text);
  if(!code)return;
  form.querySelector('[name="code"]').value=code;
  stop();
  const phone=form.querySelector('[name="phone"]');
  if(phone.value.trim())form.requestSubmit();
  else{phone.focus();status.textContent="تمت قراءة الكود ✓ اكتب رقم الهاتف ثم اضغط «عرض حالة طلبي».";}
 };
 stopBtn.onclick=stop;
 window.addEventListener("hashchange",stop,{once:true});
 btn.onclick=async()=>{
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
   status.textContent="الكاميرا غير متاحة في هذا المتصفح — اكتب رقم التتبع أو رقم الطلب يدوياً.";
   box.hidden=false;return;
  }
  btn.hidden=true;box.hidden=false;stopped=false;
  status.textContent="جاري فتح الكاميرا… اسمح باستعمالها عند ظهور طلب الإذن.";
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
  }catch(e){
   status.textContent=e&&e.name==="NotAllowedError"
    ?"لم يُسمح باستعمال الكاميرا — يمكنك كتابة رقم التتبع أو رقم الطلب يدوياً بدل المسح."
    :"تعذّر فتح الكاميرا — اكتب رقم التتبع أو رقم الطلب يدوياً بدل المسح.";
   btn.hidden=false;return;
  }
  if(stopped){stream.getTracks().forEach(t=>t.stop());stream=null;return;}
  video.srcObject=stream;
  try{await video.play();}catch(e){}
  status.textContent="وجّه الكاميرا نحو رمز QR أو الكود على الملصق…";
  /* المسار الأول: BarcodeDetector المدمج في المتصفح */
  if("BarcodeDetector" in window){
   try{
    let formats=["qr_code","code_128","code_39","ean_13","ean_8","upc_a","upc_e","itf","codabar"];
    if(window.BarcodeDetector.getSupportedFormats){
     const sup=await window.BarcodeDetector.getSupportedFormats();
     formats=formats.filter(f=>sup.includes(f));
    }
    if(formats.length){
     const detector=new window.BarcodeDetector({formats});
     const tick=async()=>{
      if(stopped)return;
      try{const found=await detector.detect(video);
       if(found&&found.length&&found[0].rawValue){onCode(found[0].rawValue);return;}
      }catch(e){}
      timer=setTimeout(tick,250);
     };
     tick();return;
    }
   }catch(e){}
  }
  /* المسار الثاني: مكتبة ZXing تُحمّل عند الحاجة فقط */
  status.textContent="جاري تجهيز قارئ الكود…";
  if(await loadZxing()&&!stopped){
   try{
    const reader=new window.ZXingBrowser.BrowserMultiFormatReader();
    controls=await reader.decodeFromVideoElement(video,result=>{
     if(result)onCode(result.getText());
    });
    status.textContent="وجّه الكاميرا نحو رمز QR أو الكود على الملصق…";
    return;
   }catch(e){}
  }
  if(!stopped){
   status.textContent="قارئ الكود غير متاح الآن — اكتب رقم التتبع أو رقم الطلب يدوياً بدل المسح.";
   stop();box.hidden=false;btn.hidden=false;
  }
 };
}

/* ===== لوحة التحكم (صاحب المتجر فقط) ===== */
const STATUS = {new:"جديد",confirmed:"مؤكد",shipped:"تم الشحن",delivered:"تم التوصيل",returned:"مرتجع",cancelled:"ملغي"};
/* مراحل DHD بنفس ترتيب منصة التوصيل (+ ملغية) — schema v6 */
const DHD_STAGES = ["جاهزة للإرسال","في انتظار الالتقاط","إلى المركز","في مركز الطرود",
 "إلى الولاية","قيد التحضير","التوصيلات الجارية","المعلقة","التوصيلات التامة",
 "الطرود المعادة","ملغية من DHD"];
const ARRIVAL_STAGES = ["إلى الولاية","قيد التحضير","التوصيلات الجارية"];
const stageOf = x => x.dhd_stage ||
 ({confirmed:"جاهزة للإرسال",shipped:"إلى المركز",delivered:"التوصيلات التامة",
 returned:"الطرود المعادة",cancelled:"ملغية من DHD"}[x.status] || null);
const arrivalPending = x => !!x.tracking && ARRIVAL_STAGES.includes(stageOf(x)) && !x.notified_at;
function stageProgress(stage){
 const main=DHD_STAGES.slice(0,7).concat(["التوصيلات التامة"]);
 if(stage==="المعلقة") return `<p><span class="badge riskMed">المعلقة عند DHD — تنتظر</span></p>`;
 if(stage==="الطرود المعادة"||stage==="ملغية من DHD")
 return `<p><span class="badge riskHigh">${esc(stage)}</span></p>`;
 const idx=main.indexOf(stage);
 return `<ol class="stageSteps">${main.map((st,i)=>
 `<li class="${i<idx?"done":i===idx?"now":""}"><span>${i<idx?"✓":i+1}</span>${esc(st)}</li>`).join("")}</ol>`;
}
const CALL_OUTCOMES = {"":"— نتيجة المكالمة —",answered:"ردّت",confirmed:"أكّدت الطلب",
 no_answer:"ما ردّتش",busy:"مشغول",wrong_number:"رقم خطأ",callback:"أعد الاتصال لاحقاً",refused:"رفضت"};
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
 account:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
 "settings-inventory":'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8h18M12 3v18"/>'};
const navIcon = k => `<svg class="navIco" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[k]||""}</svg>`;
/* شجرة الشريط الجانبي: أقسام رئيسية + قوائم فرعية قابلة للطي (تصميم أصلي) */
const NAV_TREE = [
 {key:"", label:"الرئيسية"},
 {key:"orders", label:"الطلبات", children:[["tracking","تتبع الطرود"],["drafts","مسودات الطلبات"],["abandoned","طلبات غير مكتملة"],["spam","سبام"]]},
 {key:"products", label:"المنتجات", children:[["categories","التصنيفات والأيقونات"],["collections","المجموعات"],["bulk-editor","محرر جماعي"],["bundles","الحزم المجمعة"],["offers","العروض"],["inventory","المخزون"],["transfers","تحويلات المخزون"],["reviews","آراء العملاء"]]},
 {key:"customers", label:"العملاء", children:[["segments","شرائح العملاء"],["leads","استمارات الاهتمام"]]},
 {key:"landings", label:"صفحات الهبوط", children:[["landing-stats","إحصائيات صفحات الهبوط"]]},
 {key:"appearance", label:"تخصيص المتجر", children:[["store-editor","محرر المتجر"],["content","المحتوى"],["pages","المدونة والصفحات"],["menus","القوائم"],["abtest","اختيار A/B"]]},
 {key:"marketing-hub", label:"التسويق", children:[["discounts","التخفيضات"],["gift-cards","بطاقات الهدايا"],["campaigns","روابط الحملات UTM"],["referral","الإحالة"],["automations","الأتمتة والتنبيهات"],["pixels","البكسلات والتتبع"]]},
 {key:"stats", label:"التحليلات", children:[["reports","التقارير"],["analytics-plus","التوصيل والمنتجات والمصادر"],["marketing","قمع التحويل"],["team-performance","أداء الفريق"]]},
 {key:"shipping", label:"التوصيل", children:[["delivery-companies","شركات التوصيل"],["shipping-zones","مناطق وأسعار الشحن"]]},
 {key:"finance", label:"المالية", children:[["pos","نقطة البيع POS"]]},
 {key:"addons", label:"الإضافات والتكاملات", children:[["apps","التكاملات"],["import","الاستيراد والتصدير"]]},
 {key:"team", label:"الفريق والصلاحيات"},
 {key:"settings", label:"الإعدادات", children:[["store-details","تفاصيل المتجر"],["payment-methods","طرق الدفع"],["account","حسابي"],["notifications","الإشعارات"],["domains","رابط المتجر والنطاق"],["referral","الإحالة"],["developers","المطورون وAPI"],["users","المستعملون والصلاحيات"],["locations","المواقع"],["taxes","الضرائب"],["checkout-settings","إعدادات الطلب"],["general","الإعدادات العامة"],["policies","السياسات"],["plan","الاشتراك والخطة"],["redirects","إعادة التوجيه SEO"],["statuses","تخصيص الحالات"],["settings-inventory","المخزون"],["spam-protection","الحماية من السبام"],["security","الأمان والتحقق"],["seo","SEO وخريطة الموقع"],["activity","سجل النشاط"]]}];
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
 const [orders, prods, vars, costs, expenses, blacklist, notes, events, settings, landings, discounts, pages, reviews, incomplete, activity, newsletter, callLog, teamMembers, giftCards, invLocations, stockTransfers, leads] = await Promise.all([
 sbAll("orders","created_at"), sbAll("products","created_at"), sbAll("variants"),
 sbAll("product_costs"), sbAll("expenses","spent_at"), sbAll("blacklist","created_at"),
 sbAll("customer_notes"), sbAll("events","created_at"), sbAll("settings"),
 sbAll("landings","created_at"), sbAll("discounts","created_at"), sbAll("pages","created_at"),
 sbAll("reviews","created_at"), sbAll("incomplete_orders","created_at"), sbAll("activity_log","created_at"), sbAll("newsletter_subscribers","created_at"),
 sbAll("call_log","created_at"), sbAll("team_members","created_at"), sbAll("gift_cards","created_at"),
 sbAll("inventory_locations","created_at"), sbAll("stock_transfers","created_at"), sbAll("leads","created_at")]);
 const settingsMap = Object.fromEntries(settings.map(s=>[s.key,s.value||""]));
 // مفتاح DHD: نترك فقط علم «محفوظ/لا» في الذاكرة، القيمة لا تبقى ولا تظهر في الصفحة
 const dhdTokenSaved = !!(settingsMap.dhd_api_token||"").trim();
 delete settingsMap.dhd_api_token;
 const autoValidateDhd = ["true","1","on","yes"].includes((settingsMap.auto_validate_dhd||"").trim().toLowerCase());
 const aiKeySaved = !!(settingsMap.ai_api_key||"").trim();
 const cfSaved = !!((settingsMap.cf_account_id||"").trim()&&(settingsMap.cf_api_token||"").trim());
 delete settingsMap.ai_api_key;
 const aiProvider = (settingsMap.ai_provider||"").trim() || (aiKeySaved ? "openai" : "gemini");
 const aiModel = (settingsMap.ai_model||"").trim() || (aiProvider==="gemini" ? "gemini-3.8-flash" : "gpt-4o-mini");
 const waApiTokenSaved = !!(settingsMap.wa_api_token||"").trim();
 delete settingsMap.wa_api_token;
 A = {orders, prods, vars, expenses, blacklist, notes, events, landings, reviews:reviews||[], discounts:discounts||[], pages:pages||[], incomplete:incomplete||[], activity:activity||[], newsletter:newsletter||[], callLog:callLog||[], teamMembers:teamMembers||[], giftCards:giftCards||[], invLocations:invLocations||[], stockTransfers:stockTransfers||[], leads:leads||[], dhdTokenSaved, aiKeySaved, aiProvider, aiModel, cfSaved, waApiTokenSaved, autoValidateDhd,
 costs:Object.fromEntries(costs.map(c=>[c.product_id,c.cost])),
 settings:settingsMap,
 v2: settings.length>0 || costs.length>0};
 return A;
}
/* سجل نشاط اللوحة (schema v13) — لا يعطّل شيئاً إذا الجدول غير موجود */
async function logActivity(action,details){
 try{await sb.from("activity_log").insert({action,details:details||null});}catch(e){}
}
/* درجة خطر الطلب الوهمية */
function riskOf(o){
 const reasons = []; let score = 0;
 const phone = normPhone(o.phone);
 if (!phoneOk(phone)){ score+=40; reasons.push("رقم هاتف غير صالح"); }
 else if (phoneFakeReason(phone)){ score+=50; reasons.push("هاتف بأرقام مكررة/متسلسلة"); }
 if (Number(o.risk_score)>score){ score=Number(o.risk_score);
 if(o.risk_reasons) reasons.push(String(o.risk_reasons)); }
 if (A.blacklist.some(b=>normPhone(b.phone)===phone)){ score+=100; reasons.push("الرقم في القائمة السوداء"); }
 const same = A.orders.filter(x=>normPhone(x.phone)===phone);
 if (same.length>1){ score+=Math.min(30,(same.length-1)*15); reasons.push(same.length+" طلبات بنفس الرقم"); }
 const bad = same.filter(x=>x.id!==o.id && ["cancelled","returned"].includes(x.status)).length;
 if (bad){ score+=Math.min(50,bad*25); reasons.push(bad+" إلغاء/إرجاع سابق بنفس الرقم"); }
 if ((o.customer_name||"").trim().length<3){ score+=10; reasons.push("اسم قصير كثير"); }
 return {score:Math.min(100,score), reasons};
}
const riskBadge = o => { const r=riskOf(o);
 const cls = r.score>=60?"riskHigh":r.score>=30?"riskMed":"riskLow";
 const lbl = r.score>=60?"خطر عالي":r.score>=30?"خطر متوسط":"عادي";
 return `<span class="badge ${cls}" title="${esc(r.reasons.join("، "))}">${lbl} ${r.score}</span>`; };

/* تنقيص/إرجاع المخزون عند التأكيد/الإلغاء — دون أن يصبح سالب */
async function adjustStock(order, dir){ // dir: -1 تنقيص، +1 إرجاع
 const warnings = [];
 for (const i of (order.items||[])){
 if (!i.variant_id) continue;
 const v = A.vars.find(x=>x.id===i.variant_id); if(!v) continue;
 let next = v.stock + dir*(i.qty||1);
 if (next<0){ warnings.push(v.name+": المخزون "+v.stock+" والطلب "+i.qty); next=0; }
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
 if (error && "stock_deducted" in patch){ // schema v2 لم يُنشأ بعد
 delete patch.stock_deducted;
 ({error} = await sb.from("orders").update(patch).eq("id",order.id));
 }
 if (!error){ order.status=status;
 if ("stock_deducted" in patch) order.stock_deducted=patch.stock_deducted;
 try{ const prefs=notifPrefs();
 if(prefs.status_change&&prefs.channels.browser&&!inQuietHours(prefs))
 browserNotify("تغيّرت حالة طلب",
 (order.customer_name||"")+" — "+(STATUS[status]||status)+" — "+fmt(order.total));
 }catch(e){} }
 if (warnings.length) alert("تنبيه مخزون:\n"+warnings.join("\n"));
 return !error;
}

/* حذف طلب من المنصة (بعد إلغائه في DHD إذا أُرسلت): يعود المخزون،
 يحذف سجل المكالمات، وبعد ذلك يحذف الطلب. الحذف هنا لا يلغي شيئاً عند DHD. */
async function deleteOrder(order){
 const warn = "تحذف هذا الطلب نهائياً من منصتك؟\n" +
 "إذا أرسلتها لـDHD، ألغِها أولاً في منصة DHD بعد ذلك احذفه هنا؛ الحذف هنا لا يلغيها عند DHD." +
 (order.tracking ? "\nرقم التتبع: " + order.tracking : "");
 if (!confirm(warn)) return false;
 if (order.stock_deducted) await adjustStock(order,+1);
 await sb.from("call_log").delete().eq("order_id",order.id);
 const {error} = await sb.from("orders").delete().eq("id",order.id);
 if (error){ alert("لم يُحذف الطلب: " + (error.message||"خطأ")); return false; }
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
 if (!confirm("هل تلغي هذا الطلب؟ سيعود المخزون إذا كان قد نُقص." +
 (o.tracking ? "\nإذا أرسلتها لـDHD، ألغِها أيضاً في منصة DHD." : ""))) return;
 await setOrderStatus(o,"cancelled"); await loadAdmin(); await loadData(); rerender(); });
}

/* إرسال لـDHD للموافقة عبر Edge Function: تُنشأ دون تأكيد شحن،
 وصاحب المتجر يوافق عليها بنفسو في منصة DHD (إلا إذا فعّل التأكيد التلقائي) */
async function shipOrderDhd(order, btn){
 if (order.tracking){ alert("هذا الطلب مبعوثة أصلاً — رقم التتبع: "+order.tracking); return false; }
 if (!confirm("ترسل هذا الطلب لـDHD؟\n"+order.customer_name+" — "+fmt(order.total)+" عند الاستلام\nيُنشأ الطلب في DHD دون تأكيد، توافق عليه بنفسك في منصة DHD قبل الشحن.")) return false;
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
 ? "دالة الإرسال لـDHD (dhd-ship) ما يزال لم تُنشر في Supabase — انشرها من Edge Functions مثل في README، وبعد ذلك أعد."
 : "لم تُرسل الطلب لـDHD: " + (msg || "خطأ غير معروف") +
 "\nتحقق أن مفتاح DHD محفوظ في الإعدادات وأن البلدية صحيحة، وبعد ذلك أعد.");
 if (btn){ btn.disabled = false; btn.textContent = "إرسال لـDHD للموافقة"; }
 return false;
 }
 // نجح الإرسال: الدالة ضعت tracking، والحالة confirmed (تنتظر موافقة صاحب
 // المتجر في DHD) — ولا shipped فقط إذا كان التأكيد التلقائي مفعّل وتأكدت صح
 order.tracking = data.tracking || order.tracking;
 order.status = data.validated ? "shipped" : "confirmed";
 if (!order.stock_deducted){
 const warnings = await adjustStock(order,-1);
 const {error:uerr} = await sb.from("orders").update({stock_deducted:true}).eq("id",order.id);
 if (!uerr) order.stock_deducted = true;
 if (warnings.length) alert("تنبيه مخزون:\n"+warnings.join("\n"));
 }
 alert(data.validated
 ? "أُرسلت وتأكدت الطلب عند DHD ✓\nرقم التتبع: " + (order.tracking || "—")
 : "تنشئت الطلب في DHD ✓\nرقم التتبع: " + (order.tracking || "—") +
 "\nما يزال لم تُشحن: ادخل لمنصة DHD ووافق عليها بنفسك قبل الشحن.");
 return true;
}

/* شارة حالة DHD في المنصة: جاهزة للإرسال (تنتظر موافقتك في DHD) /
 مقبولة — إلى المركز / ملغية من DHD (تبقى في السجل لكي تحذفه بنفسك) */
function dhdBadge(x){
 if (!x.tracking) return "";
 const stage=stageOf(x);
 if (!stage) return "";
 const cls = stage==="ملغية من DHD"||stage==="الطرود المعادة" ? "riskHigh"
 : stage==="جاهزة للإرسال"||stage==="المعلقة" ? "riskMed" : "riskLow";
 const extra = stage==="جاهزة للإرسال" ? " — ينتظر موافقتك" : "";
 return `<span class="badge ${cls}">${esc(stage)}${extra}</span>` +
 (arrivalPending(x) ? ` <span class="badge riskMed">إشعار الوصول ينتظر</span>` : "") +
 (x.notified_at ? ` <span class="badge">بُلّغ بالوصول ✓</span>` : "");
}

/* مزامنة حالة DHD: الدالة تقرا حالة كل طرد من DHD وتغيّر المنصة —
 وافقت في DHD تصبح «مقبولة — إلى المركز»، لغيتها/حذفتها تصبح «ملغية من DHD»
 والمخزون يعود مرة واحدة. silent=true للمزامنة التلقائية (دون رسائل). */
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
 ? "دالة مزامنة DHD (dhd-sync) ما يزال لم تُنشر في Supabase — انشرها من Edge Functions مثل في README، وبعد ذلك أعد."
 : "لم تتم مزامنة حالة DHD: " + (msg || "خطأ غير معروف"));
 }
 return null;
 }
 if (!silent){
 const c = data.counts || {};
 alert("تزامنت حالة DHD ✓\nتفحصت " + (data.checked||0) + " طلب، تغيّرت " + (data.updated||0) +
 "\n" + DHD_STAGES.filter(st=>(data.stage_counts||{})[st])
 .map(st=>st+": "+data.stage_counts[st]).join(" · ") +
 ((c.pending_notify) ? "\nإشعار وصول ينتظر الإرسال: " + c.pending_notify : "") +
 ((c.notified) ? "\nواتساب وصول ترسل وحده: " + c.notified : "") +
 ((c.unknown||c.errors) ? "\nلم تُعرف/خطأت: " + ((c.unknown||0)+(c.errors||0)) : ""));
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
 الافتراضي، أو تلقائياً بـWhatsApp Business API إذا مهيأ — مرة واحدة */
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
 ? "دالة إشعار الوصول (notify-arrival) ما يزال لم تُنشر في Supabase — انشرها مثل في README."
 : "لم يُرسل الإشعار: "+(msg||"خطأ غير معروف"));
 return false;
 }
 if (channel==="whatsapp" && data.wa_url){
 window.open(data.wa_url,"_blank");
 if (confirm("فتحنا واتساب برسالة الوصول جاهزة لرقم العميل.\nأرسله من واتساب المتجر، واضغط OK لكي نسجل أن بُلّغ وما يتكرر الإشعار.")){
 await sb.functions.invoke("notify-arrival",
 {body:{order_id:order.id, channel:"whatsapp", confirm:true,
 origin:location.origin+location.pathname}});
 order.notified_at=new Date().toISOString();
 }
 return true;
 }
 order.notified_at=new Date().toISOString();
 alert("ترسل واتساب الوصول للعميل ✓");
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
/* ===== تأكيد الطلب وتذكير العميل بواتساب (رسالة جاهزة، مرة واحدة) ===== */
const waPhone = p => normPhone(p).replace(/^0/, "213");
const orderItemsText = x => (x.items||[])
 .map(i=>i.product+(itemVariantText(i)?" ("+itemVariantText(i)+")":"")+" × "+(i.qty||1)).join(" + ");
const orderDestText = x => (x.wilaya_name||WILAYAS[x.wilaya_id-1]||"")+" — "+(x.commune||"")+
 (x.delivery_type==="desk" ? " (الاستلام من المكتب)" : " (التوصيل إلى المنزل)");
function waConfirmMsg(x){
 return "مرحباً "+(x.customer_name||"")+"، معك متجر LILMA 🌸\n"+
 "وصلنا طلبك: "+orderItemsText(x)+"\n"+
 "المجموع عند الاستلام: "+fmt(x.total)+" (شاملاً التوصيل)\n"+
 "الوجهة: "+orderDestText(x)+"\n"+
 "هل نؤكد الطلب ونرسله؟ أجب بنعم أو لا، ماكراً لك 🌸";
}
function waReminderMsg(x){
 return "مرحباً "+(x.customer_name||"")+"، معك متجر LILMA 🌸\n"+
 "طلبك "+orderItemsText(x)+" بمجموع "+fmt(x.total)+" عند الاستلام ما يزال بانتظار التأكيد.\n"+
 "هل نؤكده ونرسله إلى "+orderDestText(x)+"؟ أجب بنعم أو لا، ماكراً لك 🌸";
}
const waConfirmBtn = x => ["new","confirmed"].includes(x.status)
 ? `<button class="btn small" data-waconfirm="${x.id}">تأكيد بواتساب</button>` +
 (x.confirmation_sent_at ? ` <span class="badge">ترسل التأكيد ✓</span>` : "") + "<br>" : "";
const waReminderBtn = x =>
 `<button class="btn small ghost" data-waremind="${x.id}">تذكير بواتساب</button>` +
 (x.reminder_sent_at ? ` <span class="badge">ترسل التذكير ✓</span>` : "");
async function markOrderSent(order, col){
 const now = new Date().toISOString();
 const {error} = await sb.from("orders").update({[col]:now}).eq("id", order.id);
 if (error){ alert("أُرسلت الرسالة لكن لم يُسجل في المنصة — شغّل supabase-schema-v8.sql في Supabase."); return; }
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
/* طلبات جديدة فاتت 3 سوايع دون تأكيد — قائمة التذكير في الرئيسية */
const REMIND_AFTER_MS = 3*3600*1000;
const unconfirmedLate = () => A.orders.filter(x=>x.status==="new" &&
 (Date.now()-new Date(x.created_at)) > REMIND_AFTER_MS);

/* ===== ملصق الطرد للطباعة =====
 ملصق من المنصة بمعلومات الطلب ورقم التتبع. ملاحظة: DHD عندها
 ملصقها الرسمي (label API) — هذا للتنظيم واللصق على الطرد لديك،
 والملصق الرسمي يبقى الخاص بـ DHD عندما توافق على الطرد في منصتهم. */
function labelHTML(x){ return `<div class="parcelLabel">
 <div class="labelHead"><img src="assets/logo-lilma.png" alt=""><b>LILMA</b>
 <span>الدفع عند الاستلام</span></div>
 <div class="labelRow"><span>المستلم</span><b>${esc(x.customer_name)}</b></div>
 <div class="labelRow"><span>الهاتف</span><b dir="ltr">${esc(x.phone)}</b></div>
 <div class="labelRow"><span>الولاية / البلدية</span>
 <b>${x.wilaya_id} ${esc(x.wilaya_name||WILAYAS[x.wilaya_id-1]||"")} — ${esc(x.commune)}</b></div>
 <div class="labelRow"><span>نوع التوصيل</span>
 <b>${x.delivery_type==="desk"?"مكتب (Stop Desk)":"إلى المنزل"}${x.address?" — "+esc(x.address):""}</b></div>
 <div class="labelRow"><span>المنتج</span><b>${esc(orderItemsText(x))}</b></div>
 <div class="labelTotal">المجموع عند الاستلام: ${fmt(x.total)}</div>
 ${trackQrHTML(x.tracking||String(x.id))}
 ${x.tracking?"":`<div class="trackingText">رقم الطلب: ${esc(x.id)} — رقم التتبع يظهر بعد الإرسال لـDHD</div>`}
 <small>ملصق تنظيمي من منصة LILMA — الملصق الرسمي الخاص بـ DHD يخرج من منصتهم بعد الموافقة.</small>
 </div>`; }
function printLabel(x){ let box=document.getElementById("printLabel");
 if (!box){ box=document.createElement("div"); box.id="printLabel"; document.body.appendChild(box); }
 box.innerHTML=labelHTML(x); window.print(); }
const labelBtn = x => `<button class="btn small ghost" data-printlabel="${x.id}">طباعة الملصق</button>
 <button class="btn small ghost" data-printinvoice="${x.id}">طباعة الفاتورة</button><br>`;
function invoiceHTML(x){ const disc=Number(x.discount_amount)||0;
 return `<div class="invoice">
 <div class="labelHead"><img src="assets/logo-lilma.png" alt=""><b>LILMA</b>
 <span>فاتورة / وصل طلب</span></div>
 <div class="labelRow"><span>رقم الطلب</span><b>${esc(x.id)}</b></div>
 <div class="labelRow"><span>التاريخ</span><b>${x.created_at?new Date(x.created_at).toLocaleString("fr-DZ"):"—"}</b></div>
 <div class="labelRow"><span>العميل</span><b>${esc(x.customer_name)} — ${esc(x.phone)}</b></div>
 <div class="labelRow"><span>الوجهة</span><b>${x.wilaya_id?x.wilaya_id+" "+esc(x.wilaya_name||"")+" — "+esc(x.commune||""):"رقمي/خدمة — دون توصيل"}</b></div>
 <table class="invoiceTable"><tr><th>المنتج</th><th>الخيارات</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr>
 ${(x.items||[]).map(i=>`<tr><td>${esc(i.product)}</td><td>${esc(itemVariantText(i))}</td>
 <td>${i.qty||1}</td><td>${fmt(i.price)}</td><td>${fmt(i.price*(i.qty||1))}</td></tr>`).join("")}
 </table>
 ${(x.custom_fields||[]).map(c=>`<div class="labelRow"><span>${esc(c.label)}</span><b>${esc(c.value)}</b></div>`).join("")}
 <div class="labelRow"><span>المجموع الفرعي</span><b>${fmt(x.subtotal)}</b></div>
 ${disc?`<div class="labelRow"><span>التخفيض ${esc(x.discount_code||"")}</span><b>−${fmt(disc)}</b></div>`:""}
 <div class="labelRow"><span>التوصيل</span><b>${fmt(x.delivery_fee)}</b></div>
 <div class="labelTotal">المجموع عند الاستلام: ${fmt(x.total)}</div>
 ${trackQrHTML(x.tracking||String(x.id))}
 <small>الدفع عند الاستلام — شكراً لثقتك بـLILMA 🌸</small>
 </div>`; }
function printInvoice(x){ let box=document.getElementById("printLabel");
 if(!box){box=document.createElement("div");box.id="printLabel";document.body.appendChild(box);}
 box.innerHTML=invoiceHTML(x); window.print(); }
function printLabels(list){let box=document.getElementById("printLabel");
 if(!box){box=document.createElement("div");box.id="printLabel";document.body.appendChild(box);}
 box.innerHTML=list.map(x=>labelHTML(x)).join('<div style="page-break-after:always"></div>');window.print();}
function printInvoices(list){let box=document.getElementById("printLabel");
 if(!box){box=document.createElement("div");box.id="printLabel";document.body.appendChild(box);}
 box.innerHTML=list.map(x=>invoiceHTML(x)).join('<div style="page-break-after:always"></div>');window.print();}
function bindPrintLabel(){
 app.querySelectorAll("[data-printlabel]").forEach(b=>b.onclick=()=>{
 const o=A.orders.find(x=>String(x.id)===b.dataset.printlabel); if(o) printLabel(o); });
 app.querySelectorAll("[data-printinvoice]").forEach(b=>b.onclick=()=>{
 const o=A.orders.find(x=>String(x.id)===b.dataset.printinvoice);
 if(o){printInvoice(o);logActivity("invoice_print","طلب "+o.id);} });
}

/* ===== تنبيهات الطلبات الجديدة + PWA =====
 اللوحة مفتوحة: فحص كل 10 ثوانٍ، صوت + إشعار + شارة.
 بصراحة: الإشعار والمنصة مغلقة تماماً يحتاج Push من خادم (VAPID) —
 تثبيت التطبيق (PWA) يجعل اللوحة تفتح كتطبيق ويعمل الإشعار
 وهي في الخلفية، لكن ليس وهي مغلقة نهائياً. */
let knownOrderIds = null, newOrderTimer = null, deferredInstall = null;
function beep(){ /* v77: رنة تنبيه بنغمتين كرسائل المحادثة */
 try { const ctx=new (window.AudioContext||window.webkitAudioContext)();
 [1318.5,1760].forEach(function(f,i){
  const o=ctx.createOscillator(), g=ctx.createGain();
  const t=ctx.currentTime+i*0.16;
  o.type="sine"; o.frequency.value=f;
  o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(0.18,t+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,t+0.45);
  o.start(t); o.stop(t+0.5); });
 } catch(e){}
}
async function showNewOrderNotification(n, first){
 const title="طلب جديد في LILMA 🌸";
 const body=n+" طلب جديد تنتظر التأكيد"+(first?": "+first.customer_name+" — "+fmt(first.total):"");
 try {
 const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
 if (reg && Notification.permission==="granted"){
 await reg.showNotification(title, {body, icon:"assets/icon-lilma-192.png",
 badge:"assets/icon-lilma-192.png", tag:"lil-new-order",
 data:{url:location.origin+location.pathname+"#/admin/orders"}});
 return;
 }
 } catch(e){}
 if ("Notification" in window && Notification.permission==="granted")
 new Notification(title, {body, icon:"assets/icon-lilma-192.png"});
}

/* ===== إعدادات الإشعارات (settings.notification_prefs — للمالك فقط) =====
 القنوات الصادقة: المتصفح يعمل الآن؛ واتساب يدوي/قالب API إذا رُبط؛
 البريد وSMS غير مرتبطين بمزوّد بعد فلا يُرسل شيء عبرهم. */
const NOTIF_DEFAULTS={new_order:true,status_change:false,low_stock:true,
 visitors:false,abandoned:true,
 channels:{browser:true,email:false,sms:false,whatsapp:false},
 quiet_enabled:false,quiet_start:"23:00",quiet_end:"07:00"};
function notifPrefs(){
 let raw={};
 try{ raw=JSON.parse((A&&A.settings.notification_prefs)||"{}")||{}; }catch(e){}
 return {...NOTIF_DEFAULTS,...raw,
 channels:{...NOTIF_DEFAULTS.channels,...(raw.channels||{})}};
}
function inQuietHours(prefs,now){
 prefs=prefs||notifPrefs(); now=now||new Date();
 if(!prefs.quiet_enabled) return false;
 const mins=t=>{const[a,b]=String(t||"").split(":").map(Number);
 return Number.isFinite(a)&&Number.isFinite(b)?a*60+b:null;};
 const start=mins(prefs.quiet_start),end=mins(prefs.quiet_end);
 if(start===null||end===null||start===end) return false;
 const cur=now.getHours()*60+now.getMinutes();
 return start<end ? (cur>=start&&cur<end) : (cur>=start||cur<end);
}
async function browserNotify(title,body){
 try{
 const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
 if(reg&&"Notification" in window&&Notification.permission==="granted"){
 await reg.showNotification(title,{body,icon:"assets/icon-lilma-192.png",
 badge:"assets/icon-lilma-192.png",tag:"lil-notif",
 data:{url:location.origin+location.pathname+"#/admin"}}); return true; }
 }catch(e){}
 if("Notification" in window&&Notification.permission==="granted"){
 new Notification(title,{body,icon:"assets/icon-lilma-192.png"}); return true; }
 return false;
}
/* تنبيهات عند فتح اللوحة: مخزون قليل/غير مكتملة/زوار — مرة في اليوم لكل نوع */
let notifAlertsChecked=false;
async function checkNotificationAlerts(){
 if(notifAlertsChecked||!A) return; notifAlertsChecked=true;
 const prefs=notifPrefs();
 if(!prefs.channels.browser||inQuietHours(prefs)) return;
 const today=new Date().toDateString();
 const once=key=>{ try{
 if(localStorage.getItem("lil_notif_"+key)===today) return false;
 localStorage.setItem("lil_notif_"+key,today); return true; }catch(e){ return true; } };
 const low=A.vars.filter(v=>v.stock<=1);
 if(prefs.low_stock&&low.length&&once("low_stock"))
 await browserNotify("مخزون قليل في LILMA",
 low.length+" صنف مخزونه 1 أو نفد — راجع المخزون في اللوحة");
 const abandoned=(A.incomplete||[]).filter(x=>x.status==="abandoned");
 if(prefs.abandoned&&abandoned.length&&once("abandoned"))
 await browserNotify("طلبات غير مكتملة",
 abandoned.length+" طلب غير مكتمل ينتظر الاسترداد بواتساب");
 const visitsToday=A.events.filter(x=>x.type==="visit"&&
 new Date(x.created_at).toDateString()===today).length;
 if(prefs.visitors&&visitsToday&&once("visitors"))
 await browserNotify("زوار اليوم في LILMA",visitsToday+" زيارة مسجلة اليوم");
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
 if (!A.orders.some(y=>String(y.id)===String(x.id))) A.orders.unshift(x);
 syncSheets(x); });
 const prefs=notifPrefs();
 if(prefs.new_order&&prefs.channels.browser&&!inQuietHours(prefs)){
 beep(); showNewOrderNotification(fresh.length, fresh[0]); }
 const news=A.orders.filter(x=>x.status==="new").length;
 document.title="("+news+") طلبات جديدة — LILMA";
 } catch(e){}
 }, 10000);
}
function stopNewOrderPolling(){
 if (newOrderTimer){ clearInterval(newOrderTimer); newOrderTimer=null; }
 knownOrderIds=null; document.title="LILMA — الدفع عند الاستلام";
}
function notifCard(){
 const perm = "Notification" in window ? Notification.permission : "unsupported";
 return `<div class="opCard"><h2>تنبيهات الطلبات الجديدة</h2>
 <p>${perm==="granted" ? "الإشعارات مفعّلة ✓ — عندما يأتي طلب جديد واللوحة مفتوحة يصلك صوت وإشعار مباشرة."
 : perm==="denied" ? "الإشعارات مرفوضة في المتصفح — فعّلها من إعدادات الموقع في المتصفح."
 : "فعّل الإشعارات لكي يصلك طلب جديد بصوت وإشعار واللوحة مفتوحة (فحص كل 10 ثوانٍ)."}</p>
 ${perm==="default"?`<button class="btn small" id="enableNotif">تفعيل إشعارات الطلبات</button>`:""}
 <button class="btn small ghost" id="installAppAdmin" ${deferredInstall?"":"hidden"}>تثبيت تطبيق المنصة</button>
 <p><small>بصراحة: الإشعار والمنصة مغلقة تماماً يحتاج Push من خادم — تثبيت التطبيق
 ياترك اللوحة على شاشتك الرئيسية ويعمل الإشعار وهي في الخلفية.</small></p></div>`;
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
 const tabLabel=(NAV_TREE.flatMap(g=>[[g.key,g.label],...(g.children||[])]).find(([k])=>k===tab)||["","لوحة التحكم"])[1];
 app.innerHTML = `<div class="adminLayout" dir="rtl">
 <div class="adminNavOverlay" id="adminNavOverlay" hidden></div>
 <aside class="sideNav" id="sideNav" aria-label="قائمة لوحة التحكم">
 <button class="sideClose" id="sideClose" type="button" aria-label="إغلاق القائمة">×</button>
 <div class="sideBrand"><img src="${esc(EDITOR.identity.logo)}" alt=""><div><b>${esc(EDITOR.identity.name)}</b>
 <small>لوحة التحكم</small></div></div>
 <nav aria-label="أقسام لوحة التحكم">${navHtml}</nav>
 <div class="sideFoot">
 <a class="sideLink" href="#/">${navIcon("products")}<span>اعرض المتجر</span></a>
 <button class="sideLink" data-mode-toggle type="button"><span>الوضع: ${MODE_LABELS[MODE_PREF]}</span></button>
 <a class="sideLink ${tab==="account"?"on":""}" href="#/admin/account">${navIcon("account")}<span>حسابي</span></a>
 <button class="sideLink" id="reload">${navIcon("stats")}<span>تحديث البيانات</span></button>
 <button class="sideLink" id="logout">${navIcon("settings")}<span>تسجيل الخروج</span></button>
 </div>
 </aside>
 <section class="adminMain">
 <div class="adminMobileBar"><button class="btn small ghost navBurger" id="navBurger" type="button" aria-expanded="false"
 aria-controls="sideNav">☰ القائمة</button><b>${esc(tabLabel)}</b></div>
 ${A.v2?"":`<p class="err">تنبيه: جداول schema v2 لا تظهر — شغّل supabase-schema-v2.sql في Supabase لكي تعمل المصاريف/القائمة السوداء/الإحصائيات/الإعدادات.</p>`}
 ${body}
 </section></div>`;
 document.getElementById("logout").onclick = async ()=>{ await adminSignOut(); viewAdmin(""); };
 document.getElementById("reload").onclick = async ()=>{ await loadAdmin(); viewAdmin(tab); };
 const setNav=open=>{const nav=document.getElementById("sideNav"),
 ov=document.getElementById("adminNavOverlay"),bg=document.getElementById("navBurger");
 nav.classList.toggle("open",open);ov.hidden=!open;
 bg.setAttribute("aria-expanded",open);document.body.classList.toggle("adminNavOpen",open);};
 document.getElementById("navBurger").onclick=()=>setNav(true);
 document.getElementById("sideClose").onclick=()=>setNav(false);
 document.getElementById("adminNavOverlay").onclick=()=>setNav(false);
 app.querySelectorAll(".sideNav a").forEach(a=>a.addEventListener("click",()=>setNav(false)));
 const onKey=e=>{if(e.key==="Escape")setNav(false);};
 document.addEventListener("keydown",onKey,{once:true});
 const active=app.querySelector(".sideLink.on");
 if(active)active.scrollIntoView({block:"nearest"});
 app.querySelectorAll("[data-navtoggle]").forEach(b=>b.onclick=()=>{
 const key=b.dataset.navtoggle;
 if (navOpen===null) navOpen=new Set(NAV_TREE.filter(g=>g.children).map(g=>g.key));
 navOpen.has(key) ? navOpen.delete(key) : navOpen.add(key);
 const grp=b.closest(".navGroup"), open=navOpen.has(key);
 grp.classList.toggle("open", open);
 b.setAttribute("aria-expanded", open); });
}

let dashPeriod="30"; // today|7|30|90|all
let dashFilter={status:"",wilaya:"",source:""};
try{const _df=JSON.parse(localStorage.getItem("lil_dash_filter")||"{}");
 dashPeriod=_df.period||dashPeriod;dashFilter={...dashFilter,...(_df.filter||{})};}catch(e){}
const saveDashFilter=()=>{try{localStorage.setItem("lil_dash_filter",
 JSON.stringify({period:dashPeriod,filter:dashFilter}));}catch(e){}};
function tabToday(){
 const today = new Date().toDateString();
 const periodStart = dashPeriod==="today" ? new Date(new Date().setHours(0,0,0,0))
 : dashPeriod==="all" ? new Date(0)
 : new Date(Date.now()-(Number(dashPeriod)-1)*864e5);
 const inPeriod = x => new Date(x.created_at) >= periodStart;
 const srcOf=x=>String((x.utm&&(x.utm.utm_source||x.utm.source))||"مباشر");
 const matchDash=x=>(!dashFilter.status||x.status===dashFilter.status)&&
 (!dashFilter.wilaya||String(x.wilaya_id)===dashFilter.wilaya)&&
 (!dashFilter.source||srcOf(x)===dashFilter.source);
 const pOrders=A.orders.filter(x=>inPeriod(x)&&matchDash(x));
 const pVisits=A.events.filter(x=>x.type==="visit"&&inPeriod(x)&&
 (!dashFilter.source||srcOf(x)===dashFilter.source)).length;
 const pRevenue=pOrders.filter(x=>x.status==="delivered")
 .reduce((a,x)=>a+(Number(x.total)||0),0);
 const pConversion=pVisits?Math.round(pOrders.length/pVisits*100):0;
 const latestOrders=[...pOrders].sort((a,b)=>
 new Date(b.created_at)-new Date(a.created_at)).slice(0,5);
 const viewCounts={};
 A.events.filter(x=>x.type==="product_view"&&x.product_id)
 .forEach(x=>{viewCounts[x.product_id]=(viewCounts[x.product_id]||0)+1;});
 const mostViewed=Object.entries(viewCounts).sort((a,b)=>b[1]-a[1]).slice(0,5)
 .map(([id,n])=>({n,p:A.prods.find(x=>String(x.id)===String(id))}))
 .filter(x=>x.p);
 const lowStockList=A.vars.filter(v=>v.stock<=2)
 .sort((a,b)=>a.stock-b.stock).slice(0,6);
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
 A.dhdTokenSaved?"DHD مرتبطة بالمفتاح ✓":"ضع مفتاح DHD لكي ترسل الطلب لـDHD وتوافق عليه بنفسك"],
 [o.length>0,"جرّب طلباً من متجرك","","اعرض المتجر",
 o.length?o.length+" طلب وصلت للوحة ✓":"اطلب كعميل وانظر الطلب توصل هنا"],
 [confirmedAny,"أكّد طلبك التجريبي","orders","اذهب إلى الطلبات",
 confirmedAny?"تأكدت طلب على الأقل ✓":"اتصل بالعميل وأكّد، وبعد ذلك أرسله لـDHD"],
 [pixelsOnCount(A)>0,"اربط بكسل إعلانات","pixels","البكسلات",
 pixelsOnCount(A)>0?pixelsOnCount(A)+" من "+PIXEL_PLATFORMS.length+" بكسلات موضوعة ✓":"فيسبوك/تيك توك/قوقل/سناب لقياس الإعلانات"],
 ["Notification" in window&&Notification.permission==="granted",
 "فعّل تنبيهات الطلبات","notifications","إعدادات الإشعارات",
 "Notification" in window&&Notification.permission==="granted"
 ?"التنبيهات مفعلة في هذا الجهاز ✓":"صوت وإشعار عند كل طلب جديد"]];
 const doneCount=checks.filter(c=>c[0]).length;
 const days=[]; for(let i=29;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i);
 const list=pOrders.filter(x=>new Date(x.created_at).toDateString()===d.toDateString());
 days.push({label:d.toLocaleDateString("fr-DZ",{day:"2-digit",month:"2-digit"}),
 orders:list.length, revenue:list.filter(x=>x.status==="delivered").reduce((a,x)=>a+x.total,0)}); }
 const maxO=Math.max(1,...days.map(d=>d.orders));
 const chart = o.length ? `<svg class="homeChart" viewBox="0 0 560 180" role="img" aria-label="مبيعات آخر 30 يوم">
 ${days.map((d,i)=>{const h=Math.round(d.orders/maxO*120);
 return `<rect x="${8+i*18}" y="${140-h}" width="12" height="${h}" rx="3" class="chartBar">
 <title>${d.label}: ${d.orders} طلب — مداخيل مسلّمة ${fmt(d.revenue)}</title></rect>
 ${i%5===0||i===29?`<text x="${14+i*18}" y="160" text-anchor="middle" class="chartLbl">${d.label}</text>`:""}
 ${d.orders?`<text x="${14+i*18}" y="${132-h}" text-anchor="middle" class="chartVal">${d.orders}</text>`:""}`;}).join("")}
 </svg>` : `<p class="emptyState">لا توجد طلبات بعد — عندما تبدأ تبيع، أرقامك تظهر هنا يوم بيوم.</p>`;
 const lateConfirm=unconfirmedLate();
 const queue=[
 [news.length,"طلبات جديدة للاتصال والتأكيد","orders"],
 [lateConfirm.length,"طلبات فاتت 3 سوايع دون تأكيد — ذكّرهم بواتساب","orders"],
 [confirmedNotShipped.length,"مؤكدة ما يزال لم تُشحن لـDHD","orders"],
 [callbacks.length,"مكالمات مأعدة مبرمجة","orders"],
 [late.length,"طرود مشحونة من أكثر من 5 أيام (تحقق من التتبع)","tracking"],
 [low.length,"منتجات مخزونها قليل أو نفد","inventory"]];
 adminShell("", `
 <h1 class="adminH">الرئيسية</h1>
 <div class="toolbar" role="group" aria-label="فترة المؤشرات">
 ${[["today","اليوم"],["7","7 أيام"],["30","30 يوم"],["90","90 يوم"],["all","الكل"]]
 .map(([k,l])=>`<button class="chip ${dashPeriod===k?"on":""}" data-dashperiod="${k}">${l}</button>`).join("")}
 <select id="dashStatus" aria-label="فلتر حالة الطلب"><option value="">كل الحالات</option>
 ${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${dashFilter.status===k?"selected":""}>${v}</option>`).join("")}</select>
 <select id="dashWilaya" aria-label="فلتر الولاية"><option value="">كل الولايات</option>
 ${[...new Set(A.orders.map(x=>x.wilaya_id).filter(Boolean))].sort((a,b)=>a-b)
 .map(id=>`<option value="${id}" ${String(dashFilter.wilaya)===String(id)?"selected":""}>${id} ${esc(WILAYAS[id-1]||"")}</option>`).join("")}</select>
 <select id="dashSource" aria-label="فلتر المصدر"><option value="">كل المصادر</option>
 ${[...new Set(A.orders.map(srcOf))].map(v=>`<option value="${esc(v)}" ${dashFilter.source===v?"selected":""}>${esc(v)}</option>`).join("")}</select>
 ${(dashFilter.status||dashFilter.wilaya||dashFilter.source)?`<button class="btn small ghost" id="dashClear">مسح الفلاتر</button>`:""}
 <span class="dashQuick">
 <a class="btn small" href="#/admin/products">+ منتج</a>
 <a class="btn small ghost" href="#/admin/drafts">طلب يدوي</a>
 <a class="btn small ghost" href="#/admin/landings">صفحة هبوط</a>
 <a class="btn small ghost" href="#/admin/discounts">كود تخفيض</a>
 <a class="btn small ghost" href="#/admin/pos">نقطة البيع</a>
 <a class="btn small ghost" href="#/admin/import">نسخ احتياطي</a>
 </span>
 </div>
 <div class="stats">
 <div class="stat"><b>${pOrders.length}</b>طلب في الفترة المفلترة</div>
 <div class="stat"><b>${fmt(pRevenue)}</b>مداخيل مسلّمة في الفترة</div>
 <div class="stat"><b>${pVisits}</b>زائر في الفترة</div>
 <div class="stat"><b>${pConversion}%</b>نسبة التحويل (طلبات/زوار)</div>
 <div class="stat"><b>${news.length}</b>جديدة تنتظر التأكيد</div>
 <div class="stat"><b>${fmt(o.length?o.reduce((a,x)=>a+x.total,0)/o.length:0)}</b>متوسط قيمة الطلب</div>
 <div class="stat"><b>${shipped.length}</b>في الطريق</div>
 <div class="stat"><b>${low.length}</b>مخزون قليل/نافد</div></div>
 <div class="homeGrid">
 <div class="opCard"><h2>جهّز متجرك لأول طلب</h2>
 <p>${doneCount} من ${checks.length} كملت</p>
 <div class="bar"><i style="width:${Math.round(doneCount/checks.length*100)}%"></i></div>
 ${checks.map(([ok,label,tab,btn,note])=>`<div class="checkRow ${ok?"done":""}">
 <span class="checkMark">${ok?"✓":"○"}</span>
 <span class="checkText"><b>${label}</b><small>${note}</small></span>
 <a class="btn small ${ok?"ghost":""}" href="${tab?"#/admin/"+tab:"#/"}">${btn}</a></div>`).join("")}
 <p><a href="#/admin/pixels">بكسلات التتبع: ${pixelsOnCount(A)} من ${PIXEL_PLATFORMS.length} موضوعة — عدّلها ›</a></p>
 </div>
 <div class="opCard"><h2>ينتظرك الآن</h2>
 ${queue.every(q=>!q[0])?`<p class="ok">كل شيء مكتمل، لا توجد حاجة تنتظر ✓</p>`:
 queue.filter(q=>q[0]).map(([n,label,tab])=>`<a class="checkRow" href="#/admin/${tab}">
 <b class="queueNum">${n}</b><span>${label}</span><span class="checkGo">›</span></a>`).join("")}
 </div>
 <div class="opCard wide"><h2>المبيعات — طلبات آخر 30 يوم</h2>${chart}
 <p><a href="#/admin/stats">اعرض التحليلات كاملة ›</a></p></div>
 <div class="opCard"><h2>آخر الطلبات</h2>
 ${latestOrders.length?latestOrders.map(x=>`<a class="checkRow" href="#/admin/orders">
 <span class="checkText"><b>${esc(x.customer_name||"عميل")}</b>
 <small>${new Date(x.created_at).toLocaleString("fr-DZ")} · ${esc(orderItemsText(x))}</small></span>
 <span class="badge">${STATUS[x.status]||esc(x.status)}</span><b>${fmt(x.total)}</b></a>`).join("")
 :`<p class="emptyState">لا توجد طلبات بعد.</p>`}
 <p><a href="#/admin/orders">كل الطلبات ›</a></p></div>
 <div class="opCard"><h2>الأكثر مشاهدة</h2>
 ${mostViewed.length?mostViewed.map(({p,n})=>`<div class="checkRow">
 <span class="checkText"><b>${esc(p.name)}</b><small>${fmt(p.price)}</small></span>
 <b class="queueNum">${n} مشاهدة</b></div>`).join("")
 :`<p class="emptyState">لا توجد مشاهدات منتجات مسجلة بعد.</p>`}
 <h2 style="margin-top:16px">مخزون قليل</h2>
 ${lowStockList.length?lowStockList.map(v=>{const p=A.prods.find(x=>x.id===v.product_id);
 return `<a class="checkRow" href="#/admin/inventory">
 <span class="checkText"><b>${esc(p?p.name:"منتج")}</b>
 <small>${esc(v.name||"")}</small></span>
 <span class="badge ${v.stock<=0?"riskHigh":"riskMed"}">${v.stock<=0?"نفد":"بقي "+v.stock}</span></a>`;}).join("")
 :`<p class="ok">المخزون جيد ✓</p>`}
 </div>
 ${lateConfirm.length?`<div class="opCard wide"><h2>تذكير: طلبات دون تأكيد من أكثر من 3 سوايع (${lateConfirm.length})</h2>
 ${lateConfirm.map(x=>`<div class="checkRow"><span><b>${esc(x.customer_name)}</b> —
 ${esc(orderItemsText(x))} — ${fmt(x.total)} — ${esc(orderDestText(x))}
 <br><small>من ${new Date(x.created_at).toLocaleString("fr-DZ")}</small></span>
 <span>${waConfirmBtn(x)}${waReminderBtn(x)}</span></div>`).join("")}</div>`:""}
 ${notifCard()}
 </div>`);
 bindWaConfirm(tabToday);
 bindNotifCard(tabToday);
 app.querySelectorAll("[data-dashperiod]").forEach(b=>b.onclick=()=>{
 dashPeriod=b.dataset.dashperiod; saveDashFilter(); tabToday(); });
 [["dashStatus","status"],["dashWilaya","wilaya"],["dashSource","source"]].forEach(([id,k])=>{
 const el=document.getElementById(id); if(el)el.onchange=()=>{dashFilter[k]=el.value;saveDashFilter();tabToday();};});
 const dc=document.getElementById("dashClear");
 if(dc)dc.onclick=()=>{dashFilter={status:"",wilaya:"",source:""};saveDashFilter();tabToday();};
}

function orderRow(x){
 const sameCount = A.orders.filter(y=>normPhone(y.phone)===normPhone(x.phone)).length;
 return `<tr><td><input type="checkbox" data-check="${x.id}"></td>
 <td>${new Date(x.created_at).toLocaleString("fr-DZ")}</td>
 <td><button class="linkBtn" data-history="${esc(normPhone(x.phone))}">${esc(x.customer_name)}</button>
 ${sameCount>1?`<br><span class="badge riskMed">${sameCount} طلبات بنفس الرقم</span>`:""}<br>${riskBadge(x)}</td>
 <td><a href="https://wa.me/${esc(normPhone(x.phone).replace(/^0/,"213"))}" target="_blank">${esc(x.phone)}</a>
 <br><button class="btn small ghost" data-blacklist="${esc(normPhone(x.phone))}">قائمة سوداء</button></td>
 <td>${x.wilaya_id} ${esc(x.wilaya_name||"")} — ${esc(x.commune)} (${x.delivery_type==="desk"?"مكتب":"منزل"})${x.address?"<br>"+esc(x.address):""}</td>
 <td>${(x.items||[]).map(i=>esc(i.product)+" ("+esc(itemVariantText(i))+") × "+i.qty).join("<br>")}</td>
 <td>${fmt(x.total)}${x.discount_code?`<br><span class="badge">كود ${esc(x.discount_code)} −${fmt(x.discount_amount||0)}</span>`:""}${(x.gift_amount||(x.utm&&x.utm.gift_amount))?`<br><span class="badge riskLow">بطاقة هدية −${fmt(x.gift_amount||x.utm.gift_amount)}</span>`:""}<br><small>${new Date(x.created_at).toLocaleDateString("fr-DZ")} · ${STATUS[x.status]||x.status}${x.tracking?" · تتبع "+esc(x.tracking):""}</small></td>
 <td><select data-status="${x.id}">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${x.status===k?"selected":""}>${v}</option>`).join("")}</select>
 <select data-call="${x.id}">${Object.entries(CALL_OUTCOMES).map(([k,v])=>`<option value="${k}" ${x.call_outcome===k?"selected":""}>${v}</option>`).join("")}</select>
 <input type="datetime-local" data-callback="${x.id}" value="${x.callback_at?new Date(x.callback_at).toISOString().slice(0,16):""}">
 <input data-note="${x.id}" placeholder="ملاحظة…" value="${esc(x.notes||"")}">
 <button class="btn small" data-savecall="${x.id}">حفظ المكالمة</button></td>
 <td>${x.tracking
 ? `${dhdBadge(x)}${dhdBadge(x)?"<br>":""}<span class="badge">تتبع DHD: ${esc(x.tracking)}</span><br>`
 : (["new","confirmed"].includes(x.status)
 ? `<button class="btn small" data-shipdhd="${x.id}">إرسال لـDHD للموافقة</button><br>` : "")}
 ${waConfirmBtn(x)}<button class="btn small ghost" data-timeline="${x.id}">الخط الزمني</button>
 ${notifyBtns(x)}
 ${labelBtn(x)}
 ${x.status!=="cancelled"?`<button class="btn small ghost" data-cancelorder="${x.id}">إلغاء الطلب</button><br>`:""}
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
 <span>هل وافقت على طرد في DHD أو ألغيته؟ المزامنة تجلب الحالة الجديدة هنا.</span></div>
 <div class="toolbar">
 <input id="oq" type="search" placeholder="ابحث بالاسم/الهاتف/البلدية…" value="${esc(orderFilter.q)}">
 <select id="ostatus"><option value="">كل الحالات</option>
 ${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${orderFilter.status===k?"selected":""}>${v}</option>`).join("")}</select>
 <select id="owilaya"><option value="">كل الولايات</option>
 ${wilayas.map(w=>`<option value="${w}" ${orderFilter.wilaya===String(w)?"selected":""}>${w} ${WILAYAS[w-1]||""}</option>`).join("")}</select></div>
 <div class="toolbar"><span>إجراء جماعي على المحددة:</span>
 <select id="bulkStatus">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select>
 <button class="btn small" id="bulkApply">طبّق الحالة</button>
 <button class="btn small ghost" id="bulkLabels">طباعة ملصقات المحددة</button>
 <button class="btn small ghost" id="bulkInvoices">طباعة فواتير المحددة</button>
 <button class="btn small ghost" id="bulkCsv">تصدير المحددة CSV</button>
 <input id="bulkTag" placeholder="وسم جماعي" style="max-width:150px">
 <button class="btn small ghost" id="bulkTagApply">إضافة الوسم</button>
 <label><input type="checkbox" id="checkAll"> تحديد الكل</label></div>
 <div id="historyBox"></div>
 <div style="overflow-x:auto"><table><tr><th></th><th>التاريخ</th><th>العميل</th><th>الهاتف</th><th>العنوان</th><th>المنتجات</th><th>المجموع</th><th>الحالة والمكالمة</th><th></th></tr>
 ${list.map(orderRow).join("")||'<tr><td colspan="9">لا توجد طلبات بهذا الفلتر</td></tr>'}</table></div>`);
 const rerender=()=>tabOrders();
 document.getElementById("oq").oninput=e=>{orderFilter.q=e.target.value.trim();
 const pos=e.target.selectionStart; rerender();
 const q=document.getElementById("oq"); q.focus(); q.setSelectionRange(pos,pos);};
 document.getElementById("ostatus").onchange=e=>{orderFilter.status=e.target.value;rerender();};
 document.getElementById("owilaya").onchange=e=>{orderFilter.wilaya=e.target.value;rerender();};
 document.getElementById("bulkApply").onclick=async()=>{
 const ids=[...app.querySelectorAll("[data-check]:checked")].map(c=>c.dataset.check);
 if(!ids.length){alert("حدد طلب على الأقل");return;}
 const st=document.getElementById("bulkStatus").value;
 for(const id of ids){ const o=A.orders.find(x=>String(x.id)===id); if(o) await setOrderStatus(o,st); }
 await loadData(); rerender(); };
 const selectedOrders=()=>[...app.querySelectorAll("[data-check]:checked")]
 .map(c=>A.orders.find(x=>String(x.id)===c.dataset.check)).filter(Boolean);
 document.getElementById("checkAll").onchange=e=>app.querySelectorAll("[data-check]")
 .forEach(c=>c.checked=e.target.checked);
 document.getElementById("bulkLabels").onclick=()=>{const l=selectedOrders();
 if(!l.length){alert("حدد طلبًا على الأقل");return;}printLabels(l);};
 document.getElementById("bulkInvoices").onclick=()=>{const l=selectedOrders();
 if(!l.length){alert("حدد طلبًا على الأقل");return;}printInvoices(l);};
 document.getElementById("bulkCsv").onclick=()=>{const l=selectedOrders();
 if(!l.length){alert("حدد طلبًا على الأقل");return;}
 csvDownload("orders-selected.csv",[["id","name","phone","wilaya","commune","items","total","status","tracking"],
 ...l.map(o=>[o.id,o.customer_name,o.phone,o.wilaya_name,o.commune,
 (o.items||[]).map(i=>i.product+" ("+itemVariantText(i)+") x"+i.qty).join(" + "),o.total,o.status,o.tracking||""])]);};
 document.getElementById("bulkTagApply").onclick=async()=>{const l=selectedOrders();
 const tag=document.getElementById("bulkTag").value.trim();
 if(!l.length||!tag){alert("حدد طلبات واكتب الوسم");return;}
 for(const o of l){const tags=[...new Set([...(o.tags||[]),tag])];
 const {error}=await sb.from("orders").update({tags}).eq("id",o.id);if(!error)o.tags=tags;}
 alert("تمت إضافة الوسم ✓");rerender();};
 app.querySelectorAll("[data-timeline]").forEach(b=>b.onclick=()=>{
 const o=A.orders.find(x=>String(x.id)===b.dataset.timeline);
 document.getElementById("historyBox").innerHTML=orderTimelineHTML(o);bindPrintLabel();
 app.querySelectorAll("[data-printinvoice]").forEach(x=>x.onclick=()=>printInvoice(o));
 document.getElementById("historyBox").scrollIntoView({behavior:"smooth"});});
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
 if(!confirm("تضع الرقم "+phone+" في القائمة السوداء؟"))return;
 const {error}=await sb.from("blacklist").upsert({phone,reason:"طلب وهمي/مشبوه"});
 if(error) alert("لم يُنشأ — شغّل schema v2 أولاً");
 else { A.blacklist.push({phone}); rerender(); } });
 app.querySelectorAll("[data-savecall]").forEach(b=>b.onclick=async()=>{
 const id=b.dataset.savecall, o=A.orders.find(x=>String(x.id)===id);
 const outcome=app.querySelector(`[data-call="${id}"]`).value;
 const cb=app.querySelector(`[data-callback="${id}"]`).value;
 const note=app.querySelector(`[data-note="${id}"]`).value.trim();
 const patch={call_outcome:outcome||null, callback_at:cb?new Date(cb).toISOString():null, notes:note||null};
 const {error}=await sb.from("orders").update(patch).eq("id",id);
 if(error){ alert("لم يُحفظ — شغّل schema v2 أولاً"); return; }
 Object.assign(o,patch);
 await sb.from("call_log").insert({order_id:id,outcome:outcome||"note",note:note||null,callback_at:patch.callback_at});
 alert("تم الحفظ المكالمة"); rerender(); });
 app.querySelectorAll("[data-history]").forEach(b=>b.onclick=()=>{
 const ph=b.dataset.history;
 const hist=A.orders.filter(x=>normPhone(x.phone)===ph);
 document.getElementById("historyBox").innerHTML=`<div class="summary">
 <div><span><b>تاريخ العميل ${esc(ph)}</b></span><b>${hist.length} طلب</b></div>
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
 adminShell("customers", `<h1 class="adminH">العملاء (${list.length})</h1>
 <div style="overflow-x:auto"><table><tr><th>الاسم</th><th>الهاتف</th><th>طلبات</th><th>مسلّمة</th><th>مجموع المشتريات</th><th>آخر طلب</th><th>ملاحظة ووسوم</th></tr>
 ${list.map(c=>{const n=A.notes.find(x=>normPhone(x.phone)===c.phone);
 const bl=A.blacklist.some(x=>normPhone(x.phone)===c.phone);
 return `<tr><td>${esc(c.name)}${bl?' <span class="badge riskHigh">قائمة سوداء</span>':""}</td>
 <td><a href="https://wa.me/${esc(c.phone.replace(/^0/,"213"))}" target="_blank">${esc(c.phone)}</a></td>
 <td>${c.orders}</td><td>${c.delivered}</td><td>${fmt(c.spent)}</td>
 <td>${new Date(c.last).toLocaleDateString("fr-DZ")}</td>
 <td><input data-cnote="${esc(c.phone)}" value="${esc(n?n.note||"":"")}" placeholder="ملاحظة…">
 <input data-ctags="${esc(c.phone)}" value="${esc(n?n.tags||"":"")}" placeholder="وسوم: VIP، متكرر">
 <button class="btn small" data-savecnote="${esc(c.phone)}">حفظ</button></td></tr>`;}).join("")
 ||'<tr><td colspan="7">لا توجد عملاء بعد</td></tr>'}</table></div>
 <h2>القائمة السوداء (${A.blacklist.length})</h2>
 ${A.blacklist.map(b=>`<div class="summary"><div><span>${esc(b.phone)} ${b.reason?"— "+esc(b.reason):""}</span>
 <button class="btn small danger" data-unblack="${esc(b.phone)}">أزل</button></div></div>`).join("")||"<p>فارغة</p>"}`);
 app.querySelectorAll("[data-savecnote]").forEach(b=>b.onclick=async()=>{
 const phone=b.dataset.savecnote;
 const note=app.querySelector(`[data-cnote="${phone}"]`).value.trim();
 const tags=app.querySelector(`[data-ctags="${phone}"]`).value.trim();
 const {error}=await sb.from("customer_notes").upsert({phone,note,tags,updated_at:new Date().toISOString()});
 if(error) alert("لم يُحفظ — شغّل schema v2 أولاً"); else alert("تم الحفظ"); });
 app.querySelectorAll("[data-unblack]").forEach(b=>b.onclick=async()=>{
 await sb.from("blacklist").delete().eq("phone",b.dataset.unblack);
 A.blacklist=A.blacklist.filter(x=>x.phone!==b.dataset.unblack); tabCustomers(); });
}

let productEdit=null; // null=القائمة، {id?}=محرر منتج جديد/موجود
function blankVariant(options){ return {id:"",image_url:"",options:options||[],
 stock:0,price:"",sku:""}; }
const defaultOptionGroups=()=>[
 {key:"color",name:"اللون",type:"color",values:[""]},
 {key:"size",name:"المقاس",type:"size",values:[""]}];
function openProductEditor(p){
 if(!p){ productEdit={id:"",template:"",name:"",price:"",old_price:"",category:"",description:"",
 status:"active",active:true,product_type:"physical",cost:"",video_url:"",mainImage:"",gallery:[],
 sku:"",weight:"",dimL:"",dimW:"",dimH:"",brand:"",tags:"",
 seo_title:"",seo_description:"",features:[""],custom_fields:[],
 optionGroups:defaultOptionGroups(),variants:[],removed:[]}; }
 else{
 const rawVars=A.vars.filter(v=>v.product_id===p.id);
 const groups=normalizeOptionGroups(p.option_groups, rawVars);
 const vars=rawVars.map(v=>{
 const m=variantOptionsMap(v);
 const options=groups.length
 ? groups.map(g=>({key:g.key,name:g.name,value:m[g.key]||""})).filter(e=>e.value)
 : variantOptionEntries(v);
 return {id:v.id,image_url:v.image_url||"",options,
 stock:v.stock||0,price:Number(v.price)>0?v.price:"",sku:v.sku||""}; });
 const dims=(p.dimensions&&typeof p.dimensions==="object")?p.dimensions:{};
 productEdit={id:p.id,template:inferProductTemplate(p),name:p.name,price:p.price,
 old_price:Number(p.old_price)>0?p.old_price:"",
 category:p.category||"",description:p.description||"",
 status:p.status==="draft"||!p.active?"draft":"active",active:!!p.active,product_type:productType(p),
 cost:A.costs[p.id]??"",video_url:p.video_url||"",
 mainImage:(vars[0]||{}).image_url||"",gallery:productGallery(p),
 sku:p.sku||"",weight:p.weight??"",dimL:dims.l??"",dimW:dims.w??"",dimH:dims.h??"",
 brand:p.brand||"",tags:p.tags||"",
 seo_title:p.seo_title||"",seo_description:p.seo_description||"",
 features:productFeatures(p).length?productFeatures(p):[""],
 custom_fields:productCustomFields(p),
 optionGroups:groups.length?groups:defaultOptionGroups(),
 variants:vars,removed:[]};
 }
 tabProducts();
}
/* صف تركيبة واحدة في جدول التركيبات: صورة/مخزون/سعر/SKU لكل تركيبة */
function variantRowHTML(v,i){
 return `<div class="variantRow comboRow" data-vrow="${i}">
 <div class="vImgBox">
 ${v.image_url?`<img class="vThumb" src="${esc(v.image_url)}" alt="">`:`<div class="vThumb vThumbEmpty">دون صورة</div>`}
 <label class="uploadBtn small">⬆ رفع صورة<input type="file" accept="image/*" data-vfile="${i}" hidden></label>
 ${v.image_url?`<button type="button" class="btn small danger" data-vimgdel="${i}">أزل الصورة</button>`:""}
 </div>
 <div class="vFields">
 <div class="row comboName"><label>التركيبة</label>
 <div>${(v.options||[]).length?(v.options.map(e=>
 `<span class="badge">${esc(e.name)}: ${esc(e.value)}</span>`).join(""))
 :'<span class="badge">منتج دون خيارات</span>'}</div></div>
 <div class="row"><label>الكمية (المخزون)</label>
 <input data-vstock="${i}" type="number" min="0" value="${v.stock}"></div>
 <div class="row"><label>سعر هذه التركيبة (اختياري)</label>
 <input data-vprice="${i}" type="number" min="0" value="${v.price}" placeholder="فارغ = سعر المنتج"></div>
 <div class="row"><label>SKU التركيبة</label>
 <input data-vsku="${i}" value="${esc(v.sku||"")}" placeholder="مثال: ROB-RED-M"></div>
 </div>
 <button type="button" class="btn small danger" data-vdel="${i}">حذف التركيبة</button>
 </div>`;
}
/* مُنشئ مجموعات الخيارات: كل مجموعة على حدة بقيمها (chips)، ثم توليد التركيبات */
function optionBuilderHTML(e){
 const groups=e.optionGroups||[];
 const combos=generateCombinations(groups);
 const usedKeys=new Set(groups.map(g=>g.key));
 const tpl=productTemplate(e.template);
 return `<p>${tpl?`قالب <b>${tpl.icon} ${esc(tpl.name)}</b>: ${tpl.id==="handbag"
 ?"المخفٍ هو <b>اللون فقط</b> — دون مقاس."
 :"المتغيرات هي <b>اللون</b> و<b>المقاس</b> فقط، كل واحد على حدة."} `:""}
 اكتب قيم اللون${tpl&&tpl.id==="handbag"?"":" والمقاس"}، ثم اضغط
 «توليد التركيبات»: المنصة تنشئ كل التركيبات وحدها
 (مثال: لونان × 3 مقاسات = 6 تركيبات)، ولكل تركيبة صورتها ومخزونها وسعرها وSKU.
 العميل يختار اللون وحده${tpl&&tpl.id==="handbag"?"":" والمقاس وحده"} في صفحة المنتج،
 والطلب تصلك مكتوب فيه اللون${tpl&&tpl.id==="handbag"?"":" والمقاس"} لكي تعرف ما ترسل.
 الخامة والطول والقماش وغيرها ضعها في «حقول مخصصة» تحت — ليس متغيرات.</p>
 <div class="toolbar">${OPTION_PRESETS.filter(pr=>["color","size","custom"].includes(pr.key)).map(pr=>
 `<button type="button" class="btn small ghost" data-addgroup="${pr.key}"
 ${pr.key!=="custom"&&usedKeys.has(pr.key)?"disabled":""}>+ ${pr.name}</button>`).join("")}</div>
 <div id="optionGroups">${groups.map((g,gi)=>`
 <div class="optionGroupCard" data-group="${gi}">
 <div class="toolbar">
 <span style="flex:1;min-width:150px"><label>اسم الخيار</label>
 <input data-gname="${gi}" value="${esc(g.name)}" placeholder="مثال: اللون"></span>
 <span style="min-width:150px"><label>النوع</label>
 <select data-gtype="${gi}">${OPTION_PRESETS.map(pr=>
 `<option value="${pr.key}" ${g.type===pr.key||g.key===pr.key?"selected":""}>${pr.name}</option>`).join("")}</select></span>
 <button type="button" class="btn small danger" data-gdel="${gi}">حذف الخيار</button>
 </div>
 <label>القيم (كل قيمة في خانة)</label>
 <div class="valueChips">${(g.values.length?g.values:[""]).map((val,vi)=>`
 <span class="valueChip"><input data-gvalue="${gi}" data-vi="${vi}"
 value="${esc(val)}" placeholder="${g.key==="color"?"أحمر":g.key==="size"?"M":g.key==="volume"?"500 مل":g.key==="shape"?"شكل 1":"قيمة"}">
 <button type="button" class="btn small danger" data-gvaldel="${gi}" data-vi="${vi}" title="حذف القيمة">×</button></span>`).join("")}
 <button type="button" class="btn small ghost" data-gaddval="${gi}">+ قيمة</button>
 </div>
 ${(()=>{const sugg=[...new Set([...(g.suggestions||[]),
 ...(g.key==="size"?SIZES:[])])]
 .filter(z=>!g.values.map(x=>x.trim()).includes(z));
 return sugg.length?`<div class="toolbar suggestRow"><small>قيم مقترحة — اضغط للإضافة:</small>
 ${sugg.map(z=>`<button type="button" class="btn small ghost" data-gsize="${gi}" data-sizeval="${esc(z)}">+ ${esc(z)}</button>`).join("")}</div>`:"";})()}
 </div>`).join("")}</div>
 <div class="toolbar">
 <button type="button" class="btn" id="peGenerateCombos">توليد التركيبات${combos.length?" ("+combos.length+")":""}</button>
 <button type="button" class="btn ghost" id="peAddVariant">+ تركيبة يدوية</button>
 </div>
 <p><small>تعديل القيم لا يغيّر التركيبات حتى تضغط «توليد التركيبات» من جديد —
 التركيبات الباقية تحتفظ بصورتها ومخزونها وسعرها وSKU.</small></p>
 <h3>جدول التركيبات (${e.variants.length})</h3>
 <div id="variantRows">${e.variants.length?e.variants.map(variantRowHTML).join("")
 :'<p class="emptyState">لا توجد تركيبات بعد — اكتب قيم الخيارات واضغط «توليد التركيبات».</p>'}</div>`;
}
function collectProductEditor(){
 const e=productEdit; if(!e) return;
 const g=id=>document.getElementById(id);
 if(g("peName")){
 e.name=g("peName").value; e.price=g("pePrice").value;
 e.old_price=g("peOldPrice").value; e.category=g("peCat").value;
 e.description=g("peDesc").value; e.cost=g("peCost").value;
 e.status=g("peStatus").value; e.active=e.status==="active";
 e.product_type=g("peType")?g("peType").value:"physical";
 e.video_url=g("peVideoUrl").value.trim();
 e.sku=g("peSku").value; e.weight=g("peWeight").value;
 e.dimL=g("peDimL").value; e.dimW=g("peDimW").value; e.dimH=g("peDimH").value;
 e.brand=g("peBrand").value; e.tags=g("peTags").value;
 e.seo_title=g("peSeoTitle").value; e.seo_description=g("peSeoDesc").value;
 e.features=[...app.querySelectorAll("[data-feature]")].map(x=>x.value);
 e.custom_fields=[...app.querySelectorAll("[data-cfrow]")].map(r=>({
 label:r.querySelector("[data-cflabel]").value,
 value:r.querySelector("[data-cfvalue]").value}));
 if(g("peFeatured")){
  const tags=e.tags.split(/[،,]/).map(s=>s.trim()).filter(s=>s&&s!=="مميز");
  if(g("peFeatured").checked)tags.push("مميز");
  e.tags=tags.join("، ");}
 if(g("peFragile")){
  e.custom_fields=e.custom_fields.filter(f=>f.label!=="قابل للكسر");
  if(g("peFragile").checked)
   e.custom_fields.push({label:"قابل للكسر",value:"نعم — يُغلَّف بحذر"});}
 }
 if(app.querySelector("[data-group]")||document.getElementById("optionGroups")){
 e.optionGroups=(e.optionGroups||[]).map((g,gi)=>{
 const nameEl=app.querySelector(`[data-gname="${gi}"]`);
 const typeEl=app.querySelector(`[data-gtype="${gi}"]`);
 const values=[...app.querySelectorAll(`[data-gvalue="${gi}"]`)].map(x=>x.value);
 return {...g, name:nameEl?nameEl.value:g.name,
 type:typeEl?typeEl.value:g.type, values:values.length?values:g.values}; });
 }
 e.variants=e.variants.map((v,i)=>{
 const q=sel=>app.querySelector(`[data-${sel}="${i}"]`);
 return {...v,
 stock:q("vstock")?q("vstock").value:v.stock,
 price:q("vprice")?q("vprice").value:v.price,
 sku:q("vsku")?q("vsku").value:v.sku}; });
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
 — العميل توفّر ${fmt(e.old_price-e.price)}</p>`
 : `<p>لا يوجد عرض على هذا المنتج. إذا كان عندو سعر قديم حقيقي، ضعه في
 «التسعير» ويظهر للعميل دون تخفيض وهمي. أكواد الخصم تجدها في
 قسم «التخفيضات»، وصفحات الهبوط في قسمها.</p>`;
 return `<div class="peHead"><h1 class="adminH">${isNew?"إضافة منتج":"تعديل المنتج"}</h1>
 <div class="toolbar">
 <button class="btn ghost" id="peCancel">إلغاء</button>
 ${isNew?`<label class="checkLine"><input type="checkbox" id="peNotify" checked>
 إشعار المشتركين بالبريد عن هذا المنتج الجديد</label>`:""}
 <button class="btn" id="peSave">${isNew?"إنشاء منتج":"حفظ التعديلات"}</button>
 </div></div>
 ${peSection("الحالة", `
 <div class="row"><label>حالة المنتج</label>
 <select id="peStatus">
 <option value="active" ${e.status!=="draft"?"selected":""}>نشط — يظهر في المتجر</option>
 <option value="draft" ${e.status==="draft"?"selected":""}>مسودة — مخفي على العملاء</option>
 </select></div>
 <div class="row"><label>نوع المنتج</label>
 <select id="peType">
 <option value="physical" ${e.product_type==="physical"?"selected":""}>منتج مادي — يُشحن بـDHD</option>
 <option value="digital" ${e.product_type==="digital"?"selected":""}>منتج رقمي — دون توصيل (يُسلَّم بعد التأكيد)</option>
 <option value="service" ${e.product_type==="service"?"selected":""}>خدمة — دون توصيل (موعد/تنفيذ بعد التأكيد)</option>
 </select>
 <small>الرقمي والخدمة: لا ولاية ولا بلدية ولا رسم توصيل في الطلب إذا كانت السلة كلها غير مادية.</small></div>`)}
 ${peSection("نوع المنتج — قالب الفئة", `
 <p>اختر نوع المنتج أولاً: المتغيرات والحقول تتغير وحدها حسب النوع
 (حقيبة يد يختلف عن فستان يختلف عن حذاء)، وكل شيء يبقى قابل للتعديل
 في قسم «متغيرات المنتج» تحت.</p>
 <div class="templateGrid">${PRODUCT_TEMPLATES.map(t=>`
 <button type="button" class="templateCard ${e.template===t.id?"on":""}"
 data-template="${t.id}" aria-pressed="${e.template===t.id}">
 <span class="templateIcon">${t.icon}</span>
 <b>${esc(t.name)}</b><small>${esc(t.hint)}</small>
 ${e.template===t.id?'<span class="badge riskLow">القالب الحالي ✓</span>':""}
 </button>`).join("")}</div>
 ${e.template?"":'<p class="err">لم تختر قالب بعد — اختر النوع لكي تُنشأ الخيارات المناسبة.</p>'}`)}
 ${peSection("معلومات المنتج", `
 <div class="row"><label>العنوان *</label>
 <input id="peName" value="${esc(e.name)}" placeholder="${esc((productTemplate(e.template)||{}).namePlaceholder||"مثال: قميص بأكمام قصيرة")}"></div>
 <div class="row"><label>الوصف</label>
 <div class="richBar">
 <button type="button" class="btn small ghost" data-rich="bold" title="عريض"><b>B</b></button>
 <button type="button" class="btn small ghost" data-rich="italic" title="مائل"><i>I</i></button>
 <button type="button" class="btn small ghost" data-rich="heading" title="عنوان">عنوان</button>
 <button type="button" class="btn small ghost" data-rich="list" title="قائمة">• قائمة</button>
 </div>
 <button type="button" class="btn small ghost" id="peAiDesc">توليد الوصف بالذكاء الاصطناعي</button>
 <textarea id="peDesc" rows="5" placeholder="اكتب وصفًا تفصيليًا للمنتج…">${esc(e.description)}</textarea>
 <small>علّم على نص واضغط عريض/مائل، أو أضف سطر يبدأ بـ«- » للقائمة.</small></div>`)}
 ${peSection("الوسائط", `
 <label>صورة المنتج الرئيسية</label>
 <div class="mediaRow"><div class="vImgBox">
 ${e.mainImage?`<img class="vThumb big" src="${esc(e.mainImage)}" alt="">`
 :`<div class="vThumb big vThumbEmpty">+</div>`}
 <label class="uploadBtn">⬆ رفع صورة<input type="file" id="peMainFile" accept="image/*" hidden></label>
 ${e.mainImage?`<button type="button" class="btn small danger" id="peMainDel">أزل الصورة</button>`:""}
 <small>تتطبق على القطع دون صورة. صور JPG أو PNG أو WEBP، ويفضل مربعة وواضحة.</small>
 </div>
 <div class="vImgBox">
 ${e.video_url?videoEmbed(e.video_url)||`<p class="ok">فيديو محفوظ ✓</p>`
 :`<div class="vThumb big vThumbEmpty">فيديو</div>`}
 <label class="uploadBtn">⬆ رفع فيديو<input type="file" id="peVideoFile" accept="video/*" hidden></label>
 ${e.video_url?`<button type="button" class="btn small danger" id="peVideoDel">أزل الفيديو</button>`:""}
 <input id="peVideoUrl" value="${esc(e.video_url)}" placeholder="أو رابط فيديو MP4 / YouTube">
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
 <input id="peOldPrice" type="number" min="0" value="${e.old_price}" placeholder="فقط إذا كان حقيقيًا"></span>
 <span style="flex:1;min-width:150px"><label>التكلفة (خاصة، لا تظهر)</label>
 <input id="peCost" type="number" min="0" value="${e.cost}" placeholder="اختياري"></span>
 </div>
 <small>السعر القديم يظهر مشطّب فقط إذا كان أكبر من الحالي وكان سعر بيع حقيقي قبل — دون تخفيضات وهمية.</small>`)}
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
 ${peSection("متغيرات المنتج — مجموعات الخيارات والتركيبات", optionBuilderHTML(e))}
 ${peSection("العروض والباقات", offer+`
 <p>عروض الكمية مثل «اشتري 2 واحصل على خصم» تُضبط من قسم
 «الباقات» في لوحتك، وتظهر للعميل في صفحة المنتج.</p>`)}
 ${peSection("تنظيم المنتج", `
 <div class="row"><label>الماركة</label>
 <input id="peBrand" value="${esc(e.brand)}" placeholder="اختر ماركة أو أنشئ واحدة"></div>
 <div class="row"><label>التصنيفات</label>
 <input id="peCat" value="${esc(e.category)}" placeholder="يوضع وحده من قالب النوع — يمكنك تغييره"></div>
 <div class="row"><label>الوسوم</label>
 <input id="peTags" value="${esc(e.tags)}" placeholder="أضف وسوماً مفصولة بفاصلة"></div>`)}
 ${peSection("إعدادات المنتج", `
 <p>يتبع إعدادات متجرك في التوصيل والمخزون والكمية: الدفع عند الاستلام،
 التأكيد بالهاتف قبل الإرسال، والتوصيل DHD إلى المكتب أو إلى المنزل حسب اختيار العميل.
 الظهور في المتجر يتحكم فيه قسم «الحالة» (نشط/مسودة).</p>
 <div class="row"><label><input type="checkbox" id="peFeatured"
 ${(e.tags||"").includes("مميز")?"checked":""}> منتج مميز — يظهر في قسم «المنتجات المميزة» في الصفحة الرئيسية</label></div>
 <div class="row"><label><input type="checkbox" id="peFragile"
 ${e.custom_fields.some(f=>f.label==="قابل للكسر")?"checked":""}> منتج قابل للكسر — يُنبَّه عند إرساله لشركة التوصيل</label></div>`)}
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
 <small>تظهر للعميل في صفحة المنتج كجدول معلومات.</small>`)}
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
 <input id="peSeoTitle" value="${esc(e.seo_title)}" placeholder="اتركه فارغ = عنوان المنتج"></div>
 <div class="row"><label>وصف البحث (SEO)</label>
 <textarea id="peSeoDesc" rows="2" placeholder="اتركه فارغ = وصف المنتج">${esc(e.seo_description)}</textarea></div>
 <div class="seoPreview">
 <small>lil-shopping-two.vercel.app › product</small>
 <div class="seoTitle" id="seoTitlePrev">${esc(seoTitle)} — LILMA</div>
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
 msg.textContent="يترفع… استنى قليلاً"; msg.className="";
 try{ const url=await uploadMedia(file,kind); collectProductEditor(); apply(url); tabProducts(); }
 catch(err){ msg.textContent=err.message||"لم يُرفع الملف"; msg.className="err"; } };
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
 app.querySelectorAll("[data-vdel]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 const [gone]=e.variants.splice(Number(b.dataset.vdel),1);
 if(gone&&gone.id) e.removed.push(gone.id);
 tabProducts(); });
 /* v19: قوالب فئات المنتجات */
 app.querySelectorAll("[data-template]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 const tpl=productTemplate(b.dataset.template);
 if(!tpl) return;
 /* نفس القالب لكن بخيارات زايدة من قبل (حجم/خامة/…)؟ إعادة الضغط
 عليه تبسّطها للون فقط أو لون+مقاس. */
 if(e.template===tpl.id &&
 JSON.stringify((e.optionGroups||[]).map(g=>g.key))===
 JSON.stringify(tpl.groups.map(g=>g.key))) return;
 const dirty=e.variants.length||e.custom_fields.some(f=>f.label.trim()&&f.value.trim());
 if(dirty && !confirm("تبديل القالب إلى «"+tpl.name+"» يغيّر مجموعات الخيارات والحقول المقترحة ويحذف التركيبات الحالية عند الحفظ. هل تريد المتابعة؟")) return;
 applyProductTemplate(e,tpl);
 tabProducts();
 const el=document.querySelector("[data-template=\""+tpl.id+"\"]");
 if(el&&el.scrollIntoView) el.scrollIntoView({block:"center"});
 });
 /* v12: مُنشئ مجموعات الخيارات */
 app.querySelectorAll("[data-addgroup]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 const pr=OPTION_PRESETS.find(x=>x.key===b.dataset.addgroup);
 const key=pr.key==="custom"
 ? "custom-"+Date.now().toString(36) : pr.key;
 e.optionGroups.push({key,name:pr.name,type:pr.key,values:[""]});
 tabProducts(); });
 app.querySelectorAll("[data-gdel]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 e.optionGroups.splice(Number(b.dataset.gdel),1);
 tabProducts(); });
 app.querySelectorAll("[data-gaddval]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 e.optionGroups[Number(b.dataset.gaddval)].values.push("");
 tabProducts(); });
 app.querySelectorAll("[data-gvaldel]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 const g=e.optionGroups[Number(b.dataset.gvaldel)];
 g.values.splice(Number(b.dataset.vi),1);
 if(!g.values.length) g.values=[""];
 tabProducts(); });
 app.querySelectorAll("[data-gsize]").forEach(b=>b.onclick=()=>{
 collectProductEditor();
 const g=e.optionGroups[Number(b.dataset.gsize)];
 const vals=g.values.map(x=>x.trim()).filter(Boolean);
 if(!vals.includes(b.dataset.sizeval)) vals.push(b.dataset.sizeval);
 g.values=vals; tabProducts(); });
 const genBtn=document.getElementById("peGenerateCombos");
 if(genBtn) genBtn.onclick=()=>{
 collectProductEditor();
 const combos=generateCombinations(e.optionGroups);
 if(!combos.length){ msg.textContent="اكتب قيمة واحدة على الأقل في كل خيار، ثم ولّد التركيبات"; msg.className="err"; return; }
 if(combos.length>200){ msg.textContent="التركيبات كثيرة ("+combos.length+") — نقص القيم (الحد 200)"; msg.className="err"; return; }
 const existing=new Map(e.variants.map(v=>[comboKey(v.options),v]));
 const kept=new Set();
 e.variants=combos.map(options=>{
 const old=existing.get(comboKey(options));
 if(old){ kept.add(old.id); return {...old,options}; }
 return blankVariant(options); });
 e.variants.forEach(v=>{ if(v.id) kept.add(v.id); });
 existing.forEach(v=>{ if(v.id&&!kept.has(v.id)) e.removed.push(v.id); });
 tabProducts(); };
 document.getElementById("peAddVariant").onclick=()=>{
 collectProductEditor();
 const options=(e.optionGroups||[]).map(g=>({key:g.key,name:g.name,
 value:(g.values.map(x=>x.trim()).filter(Boolean)[0]||"")})).filter(x=>x.value);
 e.variants.push(blankVariant(options)); tabProducts(); };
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
 catch(err){ msg.textContent=err.message||"لم تُرفع صورة"; msg.className="err"; } }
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
 if(tp) tp.textContent=((t&&t.value.trim())||(name&&name.value.trim())||"عنوان المنتج")+" — "+EDITOR.identity.name;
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
 if(!name||!price){ msg.textContent="العنوان والسعر الحالي مطلوبان"; return; }
 if(Number(e.old_price)>0 && Number(e.old_price)<=price){
 msg.textContent="السعر القديم يجب أن يكون أكبر من الحالي (أو اتركه فارغاً) — دون تخفيض وهمي"; return; }
 const cleanGroups=normalizeOptionGroups(
 (e.optionGroups||[]).map(g=>({...g,
 name:(g.name||"").trim()||optionPresetName(g.key),
 values:(g.values||[]).map(x=>String(x||"").trim()).filter(Boolean)})),[]);
 if(cleanGroups.length && !e.variants.length){
 msg.textContent="اضغط «توليد التركيبات» أولاً لكي تُنشأ التركيبات، ثم احفظ"; return; }
 const seenCombos=new Set();
 for(const v of e.variants){
 const k=comboKey(v.options);
 if(seenCombos.has(k)){ msg.textContent="تركيبة مكررة: "+optionsName(v.options)+" — احذف التكرار"; return; }
 seenCombos.add(k); }
 const vars=e.variants.map(v=>{
 const options=(v.options||[]).filter(x=>x.value);
 const m=Object.fromEntries(options.map(x=>[x.key,x.value]));
 return {id:v.id,options,color:m.color||"",size:m.size||"",
 stock:Math.max(0,Number(v.stock)||0),
 price:Number(v.price)>0?Number(v.price):null,
 sku:(v.sku||"").trim()||null,
 image_url:v.image_url||e.mainImage||"assets/logo-lilma.png"}; });
 if(!vars.length) vars.push({id:"",options:[],color:"",size:"",stock:0,price:null,sku:null,
 image_url:e.mainImage||"assets/logo-lilma.png"});
 const btn=document.getElementById("peSave"); btn.disabled=true; btn.textContent="يُحفظ…";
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
 const full12={...full11, option_groups:cleanGroups};
 const full13={...full12, product_type:e.product_type||"physical"};
 const full19={...full13, template:e.template||null};
 let error;
 const attempt=async payload=> e.id
 ? (await sb.from("products").update(payload).eq("id",id)).error
 : (await sb.from("products").insert(payload)).error;
 error=await attempt(full19); // schema v19 (قالب الفئة)
 if(error) error=await attempt(full13); // schema v13 (نوع المنتج)
 if(error) error=await attempt(full12); // schema v12 (مجموعات الخيارات)
 if(error) error=await attempt(full11); // schema v11
 if(error) error=await attempt(full); // قبل v11
 if(error) error=await attempt(row); // الأساسي فقط
 if(error){ msg.textContent="لم يُحفظ المنتج: "+(error.message||""); btn.disabled=false; return; }
 if(e.cost!=="") await sb.from("product_costs").upsert({product_id:id,cost:Number(e.cost)||0});
 for(const rid of e.removed) await sb.from("variants").delete().eq("id",rid);
 for(const v of vars){
 const vrow={id:v.id||(id+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5)),
 product_id:id,name:optionsName(v.options),stock:v.stock,image_url:v.image_url};
 const vfull={...vrow,color:v.color||null,size:v.size||null,price:v.price};
 const v12={...vfull,options:v.options,sku:v.sku};
 let r=await sb.from("variants").upsert(v12); // schema v12
 if(r.error) r=await sb.from("variants").upsert(vfull); // قبل v12
 if(r.error) r=await sb.from("variants").upsert(vrow); // قبل schema v10
 if(r.error){ msg.textContent="المنتج تم حفظ لكن قطعة لم يُحفظ: "+(r.error.message||"");
 btn.disabled=false; return; }
 }
 if(!e.id&&e.status==="active"&&document.getElementById("peNotify")?.checked){
  try{
   const {data:subs}=await sb.from("newsletter_subscribers").select("email");
   const emails=(subs||[]).map(r=>r.email);
   if(emails.length) await sb.functions.invoke("send-email",
    {body:{action:"announce",emails,
     subject:"منتج جديد: "+name+" — LILMA",
     text:"وصل منتج جديد إلى LILMA: "+name+" بسعر "+price+
      " دج، الدفع عند الاستلام. اطلبه من المتجر الآن."}});
  }catch(err){}
 }
 logActivity(e.id?"product_update":"product_create",name);
 productEdit=null; await loadAdmin(); await loadData(); tabProducts();
 alert("تم حفظ المنتج ✓"); };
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
 src="${esc((vs[0]||{}).image_url||"assets/logo-lilma.png")}" alt="">
 <b>${esc(p.name)}</b> — ${fmt(p.price)}
 <span class="badge">${esc(p.category||"أخرى")}</span>
 ${p.active?"":'<span class="badge riskMed">مسودة/مخفي</span>'}
 ${Number(p.old_price)>p.price?`<span class="badge riskLow">عرض: بدل ${fmt(p.old_price)}</span>`:""}
 ${p.sku?`<span class="badge">SKU: ${esc(p.sku)}</span>`:""}
 <span class="badge">${vs.length} تركيبة — المخزون ${totalStock}</span></span>
 <span><button class="btn small" data-editp="${p.id}">تعديل (خيارات/تركيبات/صور)</button>
 <button class="btn small danger" data-delp="${p.id}">حذف</button></span></div>
 ${vs.map(v=>`<div>
 <span>${esc(variantLabel(v))}${v.sku?" — SKU: "+esc(v.sku):""}${Number(v.price)>0?" — "+fmt(v.price):""}</span>
 <b>${v.stock} قطعة</b></div>`).join("")}
 </div>`; }).join("")||"<p>لا توجد منتجات بعد — أضف أول منتج.</p>"}`);
 document.getElementById("newProductBtn").onclick=()=>openProductEditor(null);
 app.querySelectorAll("[data-editp]").forEach(b=>b.onclick=()=>
 openProductEditor(A.prods.find(p=>p.id===b.dataset.editp)));
 app.querySelectorAll("[data-delp]").forEach(b=>b.onclick=async()=>{
 if(confirm("تحذف هذا المنتج وقطعه نهائياً؟")){
 await sb.from("products").delete().eq("id",b.dataset.delp);
 await loadAdmin(); await loadData(); tabProducts(); } });
}

/* آراء العملاء: الموافقة بيد صاحب المتجر — غير الموافق عليها لا تظهر */
function tabReviews(){
 const pending=A.reviews.filter(r=>!r.approved);
 const approved=A.reviews.filter(r=>r.approved);
 const row=r=>{ const p=A.prods.find(x=>x.id===r.product_id);
 return `<div class="summary"><div><span><b>${esc(r.name)}</b>
 <span class="stars">${stars(r.rating)}</span> — ${esc(p?p.name:r.product_id)}
 <small>${new Date(r.created_at).toLocaleDateString("fr-DZ")}</small>
 ${r.approved?'<span class="badge riskLow">منشور ✓</span>':'<span class="badge riskMed">ينتظر الموافقة</span>'}
 ${r.text?`<br>${esc(r.text)}`:""}</span>
 <span>${r.approved?"":`<button class="btn small" data-approvereview="${r.id}">وافق وانشر</button>`}
 <button class="btn small danger" data-delreview="${r.id}">حذف</button></span></div></div>`; };
 adminShell("reviews", `<h1 class="adminH">آراء العملاء</h1>
 <p>الآراء حقيقية من العملاء ولا تظهر في المتجر حتى توافق عليها بنفسك — لا توجد آراء وهمية.</p>
 <h2>تنتظر الموافقة (${pending.length})</h2>
 ${pending.map(row).join("")||"<p>لا توجد آراء تنتظر</p>"}
 <h2>المنشورة (${approved.length})</h2>
 ${approved.map(row).join("")||"<p>لا توجد آراء منشورة بعد</p>"}`);
 app.querySelectorAll("[data-approvereview]").forEach(b=>b.onclick=async()=>{
 const {error}=await sb.from("reviews").update({approved:true}).eq("id",b.dataset.approvereview);
 if(error){alert("لم تتم الموافقة — شغّل supabase-schema-v8.sql أولاً");return;}
 await loadAdmin(); tabReviews(); });
 app.querySelectorAll("[data-delreview]").forEach(b=>b.onclick=async()=>{
 if(!confirm("تحذف هذا الرأي؟"))return;
 await sb.from("reviews").delete().eq("id",b.dataset.delreview);
 A.reviews=A.reviews.filter(r=>String(r.id)!==b.dataset.delreview); tabReviews(); });
}
/* تقرير الربح اليومي: مبيعات مسلّمة − توصيل − سلعة − إرجاع − مصاريف − إعلانات.
 الإعلانات مصاريف بتصنيف ads. الإرجاع يتحسب بيوم الطلب (لا توجد تاريخ إرجاع). */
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
 <div class="stat"><b>${fmt(revenueGoods)}</b>مبيعات مسلّمة (دون توصيل)</div>
 <div class="stat"><b>${fmt(deliveryCollected)}</b>توصيل محصّل (يذهب لشركة التوصيل)</div>
 <div class="stat"><b>${fmt(cogs)}</b>تكلفة المنتج المسلّمة</div>
 <div class="stat"><b>${fmt(returnFees)}</b>رسوم إرجاع (${returned.length} × ${RETURN_FEE})</div>
 <div class="stat"><b>${fmt(expensesTotal)}</b>مصاريف</div>
 <div class="stat"><b>${fmt(profit)}</b>ربح تقديري</div></div>
 ${missingCost?`<p class="err">تنبيه: ${missingCost} صنف مسلّم دون تكلفة مدخلة — الربح التقديري ناقص. أدخل التكاليف في «المنتجات والمخزون».</p>`:""}
 <p>الربح التقديري = المبيعات المسلّمة − تكلفة المنتج − رسوم الإرجاع − المصاريف. سعر التوصيل لا يدخل لأنه يذهب لشركة التوصيل.</p>
 <h2>الربح اليومي — آخر 14 يوم</h2>
 <div class="summary"><div class="toolbar">
 <span><b>مصروف إعلانات اليوم:</b></span>
 <input id="adsDate" type="date" style="max-width:170px">
 <input id="adsAmount" type="number" min="0" placeholder="كم المشتريات في الإعلان؟" style="max-width:200px">
 <button class="btn small" id="addAds">+ سجّل إعلانات اليوم</button></div>
 <p><small>الصافي اليومي = مبيعات مسلّمة (بالتوصيل) − التوصيل − تكلفة المنتج
 − رسوم الإرجاع − المصاريف − الإعلانات. الإرجاع يتحسب بيوم الطلب.</small></p></div>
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
 <input id="expLabel" placeholder="ما صرفت؟ (إعلان، تغليف…)">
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
 if(!amount){alert("أدخل مبلغ الإعلانات");return;}
 const row={label:"إعلانات",amount,category:"ads"};
 const d=document.getElementById("adsDate").value; if(d) row.spent_at=d;
 const {error}=await sb.from("expenses").insert(row);
 if(error) alert("لم يُسجل — شغّل schema v2 أولاً");
 else { await loadAdmin(); tabFinance(); } };
 document.getElementById("addExp").onclick=async()=>{
 const label=document.getElementById("expLabel").value.trim();
 const amount=Number(document.getElementById("expAmount").value)||0;
 if(!label||!amount){alert("الوصف والمبلغ مطلوبان");return;}
 const row={label,amount,category:document.getElementById("expCat").value.trim()||null};
 const d=document.getElementById("expDate").value; if(d) row.spent_at=d;
 const {error}=await sb.from("expenses").insert(row);
 if(error) alert("لم يُضف — شغّل schema v2 أولاً");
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
 ["بدء الطلب",ev("checkout_start")],["طلبات مكتملة",ev("order")],["ضغط واتساب",ev("whatsapp_click")]];
 const delivered=A.orders.filter(x=>x.status==="delivered").length;
 const decided=A.orders.filter(x=>["delivered","returned","cancelled"].includes(x.status)).length;
 adminShell("stats", `<h1 class="adminH">التحليلات</h1>
 <div class="stats">
 <div class="stat"><b>${A.orders.length}</b>مجموع الطلبات</div>
 <div class="stat"><b>${decided?Math.round(delivered/decided*100):0}%</b>نسبة التوصيل الناجح</div>
 <div class="stat"><b>${fmt(A.orders.length?A.orders.reduce((a,x)=>a+x.total,0)/A.orders.length:0)}</b>متوسط قيمة الطلب</div></div>
 <h3>الطلبات حسب الحالة</h3>${barRows(byStatus)}
 <h3>آخر 14 يوم</h3>${barRows(days)}
 <h3>أكثر الولايات طلباً</h3>${topWil.length?barRows(topWil):"<p>لا توجد طلبات بعد</p>"}
 <h3>قمع التحويل (من أحداث المتجر)</h3>
 ${A.events.length?barRows(funnel):"<p>لا توجد أحداث بعد — تبدأ تُسجل بعد تشغيل schema v2 وزيارة العملاء للمتجر.</p>"}`);
}

function dhdTokenCard(){
 return `<div class="summary"><h3>التوصيل DHD — الإرسال للموافقة</h3>
 <p>ضع مفتاح DHD API الخاص بك هنا مرة واحدة، وبعد ذلك زر «إرسال لـDHD للموافقة» في الطلبات
 ينشئ الطلب في DHD ويعود رقم التتبع للوحة. <b>يُنشأ الطلب في DHD دون تأكيد،
 توافق عليه بنفسك في منصة DHD قبل الشحن</b> — لا يُشحن تلقائيًا.</p>
 <div class="row"><label><input type="checkbox" id="autoValidateDhd" ${A.autoValidateDhd?"checked":""}>
 تأكيد تلقائي عند DHD (auto_validate_dhd) — معطّل افتراضياً؛ فعّله فقط إذا أردت
 يُؤكد الطلب ويُشحن تلقائيًا دون موافقتك في DHD</label></div>
 <div class="row"><label>مفتاح DHD API</label>
 <input id="setDhdToken" type="password" autocomplete="off"
 placeholder="${A.dhdTokenSaved?"•••••••• (محفوظ — اكتب مفتاح جديد للتبديل)":"الصق المفتاح هنا"}"></div>
 <p id="dhdTokenState" class="${A.dhdTokenSaved?"ok":"err"}">${A.dhdTokenSaved?"المفتاح محفوظ ✓":"المفتاح فقط محفوظ بعد"}</p>
 <button class="btn" id="saveDhdToken">حفظ مفتاح DHD</button>
 ${A.dhdTokenSaved?`<button class="btn small danger" id="clearDhdToken">مسح المفتاح</button>`:""}
 <p>المفتاح يُحفظ في قاعدة بياناتك الخاصة (Supabase) ولا يظهر للعملاء ولا في كود الموقع،
 والإرسال يقوم به خادم Supabase (Edge Function) ليس المتصفح. لا ترسل المفتاح لأي شخص في المحادثة.</p></div>`;
}
function bindDhdTokenForm(rerender){
 const toggle=document.getElementById("autoValidateDhd");
 if(toggle) toggle.onchange=async()=>{
 const value=toggle.checked?"true":"false";
 const {error}=await sb.from("settings").upsert({key:"auto_validate_dhd",value});
 if(error){ toggle.checked=!toggle.checked; alert("لم يُحفظ الإعداد — شغّل schema v2 أولاً"); return; }
 A.autoValidateDhd=toggle.checked;
 alert(toggle.checked
 ? "تفعّل التأكيد التلقائي: الطلب المرسل لـDHD يُؤكد ويُشحن تلقائيًا."
 : "تطفى التأكيد التلقائي: يُنشأ الطلب في DHD وتوافق عليه بنفسك قبل الشحن.");
 rerender(); };
 const save=document.getElementById("saveDhdToken"); if(!save) return;
 save.onclick=async()=>{
 const input=document.getElementById("setDhdToken");
 const value=input.value.trim();
 if(!value){ alert("الصق مفتاح DHD أولاً"); return; }
 save.disabled=true; save.textContent="جاري الحفظ…";
 const {error}=await sb.from("settings").upsert({key:"dhd_api_token",value});
 input.value="";
 if(error){ alert("لم يُحفظ المفتاح — شغّل schema v2 أولاً"); save.disabled=false; save.textContent="حفظ مفتاح DHD"; return; }
 A.dhdTokenSaved=true; alert("تم حفظ مفتاح DHD ✓"); rerender(); };
 const clear=document.getElementById("clearDhdToken");
 if(clear) clear.onclick=async()=>{
 if(!confirm("هل تحذف مفتاح DHD؟ الإرسال المباشر يوقف حتى تضع مفتاح جديد.")) return;
 const {error}=await sb.from("settings").delete().eq("key","dhd_api_token");
 if(error){ alert("لم يُحذف"); return; }
 A.dhdTokenSaved=false; alert("تمسح المفتاح"); rerender(); };
}

function whatsappCard(){
 const st=A.settings;
 return `<div class="summary"><h3>إشعار الوصول للعميل بواتساب</h3>
 <p>عندما يصل الطلب لولاية العميل (إلى الولاية/قيد التحضير/التوصيلات الجارية)
 يظهر زر <b>«إرسال إشعار وصول (واتساب)»</b> في التتبع: يفتح واتساب برسالة عربية
 جاهزة لرقم العميل، وترسلها بنفسك من رقم متجرك — <b>مجاني، وهذا هو الافتراضي</b>.</p>
 <p>الإرسال التلقائي اختياري عبر <b>WhatsApp Business API</b> (Meta): يحتاج
 token وphone_number_id وقالب رسالة <b>معتمد من Meta</b> (يجب خارج نافذة
 24 ساعة)، بمعاملات القالب: {{1}} الوجهة، {{2}} المجموع، {{3}} رقم التتبع،
 {{4}} رابط التتبع. دون هؤلاء، لا يُرسل شيئاً وحده واليدوي يعمل بصورة طبيعية.</p>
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
 <p class="${A.waApiTokenSaved?"ok":""}">${A.waApiTokenSaved?"واتساب التلقائي مهيأ ✓":"واتساب التلقائي فقط مهيأ — الإشعار يدوي مجاني"}</p>
 <button class="btn" id="saveWhatsapp">حفظ إعدادات واتساب</button>
 <p>التوكن يُحفظ في قاعدة بياناتك ولا يظهر للعملاء. لا ترسله في المحادثة.</p></div>`;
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
 if(error){alert("لم يُحفظ — شغّل schema v6 أولاً");return;}
 rows.forEach(r=>{ if(r.key!=="wa_api_token") A.settings[r.key]=r.value; });
 if(tok) A.waApiTokenSaved=true;
 alert("تم الحفظ إعدادات واتساب ✓"); rerender(); };
}

/* ===== تتبع الطلبات: تبويبات + بحث + فلاتر مثل منصات التوصيل =====
 النشطة = بانتظار التأكيد + في الطريق، والكل = كل الطرود (بما فيها
 المسلّمة والمعادة والملغية) + المؤكدة الذي تنتظر الإرسال لـDHD. */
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
/* لا توجد عمود shipped_at: تاريخ الشحن = آخر تحديث مرحلة، أو تاريخ الطلب */
const shipDateOf = x => String(x.dhd_stage_at || x.created_at || "").slice(0,10);
function trackingCsv(list){
 const head=["id","customer_name","phone","tracking","stage","status","wilaya_id",
 "wilaya_name","commune","delivery_type","total","ship_date"];
 const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const rows=list.map(x=>head.map(k=>q(k==="stage" ? (stageOf(x)||"مؤكدة تنتظر الإرسال")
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
 — ${x.wilaya_id} ${esc(x.wilaya_name||"")} ${esc(x.commune)} (${x.delivery_type==="desk"?"مكتب":"منزل"})
 — ${fmt(x.total)}${x.dhd_stage_at?`<br><small>آخر تحديث مرحلة: ${new Date(x.dhd_stage_at).toLocaleString("fr-DZ")}</small>`:""}</span>
 ${dhdBadge(x)}${notifyBtns(x)}${labelBtn(x)}
 ${x.status!=="cancelled"?`<button class="btn small ghost" data-cancelorder="${x.id}">إلغاء الطلب</button>`:""}
 <button class="btn small danger" data-delorder="${x.id}">حذف</button></div>
 ${stageProgress(stageOf(x))}`;
 const parcelCard=x=>`<article class="parcelCard">
 <div class="parcelHead"><div><b>${esc(x.customer_name)}</b>
 <span class="badge">طلب #${esc(x.id)}</span> ${dhdBadge(x)}
 ${!x.tracking?`<span class="badge riskMed">مؤكدة — تنتظر الإرسال لـDHD</span>`:""}</div>
 <b class="parcelTotal">${fmt(x.total)}</b></div>
 <div class="parcelMeta">
 ${x.tracking?`رقم التتبع: <b dir="ltr">${esc(x.tracking)}</b> · شركة التوصيل: DHD`
 :`شركة التوصيل: ما يزال لم تُرسل`} ·
 الهاتف: <b dir="ltr">${esc(x.phone)}</b> ·
 ${x.wilaya_id} ${esc(x.wilaya_name||WILAYAS[x.wilaya_id-1]||"")} — ${esc(x.commune)}
 (${x.delivery_type==="desk"?"الاستلام من المكتب":"التوصيل إلى المنزل"}) ·
 الدفع عند الاستلام (COD) ·
 تاريخ الشحن: ${esc(shipDateOf(x)||"—")}
 ${x.dhd_stage_at?`<br><small>آخر تحديث مرحلة: ${new Date(x.dhd_stage_at).toLocaleString("fr-DZ")}</small>`:""}</div>
 ${x.tracking?stageProgress(stageOf(x))
 :`<p class="emptyState">أرسله لـDHD للموافقة لكي تبدأ مراحل التتبع.</p>`}
 <div class="parcelActions">
 ${!x.tracking?`<button class="btn small" data-shipdhd="${x.id}">إرسال لـDHD للموافقة</button>`:""}
 ${notifyBtns(x)}${labelBtn(x)}
 ${x.status!=="cancelled"?`<button class="btn small ghost" data-cancelorder="${x.id}">إلغاء الطلب</button>`:""}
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
 <option value="waiting" ${f.stage==="waiting"?"selected":""}>مؤكدة تنتظر الإرسال</option>
 ${DHD_STAGES.map(st=>`<option value="${esc(st)}" ${f.stage===st?"selected":""}>${esc(st)}</option>`).join("")}
 </select></label>
 <label class="filterChip">الشركة +
 <select id="tcompany" aria-label="فلتر شركة التوصيل"><option value="">الكل</option>
 <option value="dhd" ${f.company==="dhd"?"selected":""}>DHD</option>
 <option value="none" ${f.company==="none"?"selected":""}>ما يزال لم تُرسل</option>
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
 <p>«حدّث الآن» يزامن مرحلة كل طرد من DHD بنفس خطوات منصتهم، دون أن تدخل ليها كل مرة.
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
 :"عندلا ترسل طلب لـDHD وتوافق عليه، تظهر هنا بمراحلها."}</span></div>`}
 <p>يمكن للعميل تتبع طلبه بنفسه من <b>#/track</b> برقم هاتفه ورقم التتبع.</p></div>
 <div class="stats">
 ${DHD_STAGES.map(st=>`<div class="stat"><b>${stageCount(st)}</b>${esc(st)}</div>`).join("")}
 <div class="stat"><b>${pendingNotify.length}</b>إشعار وصول ينتظر</div>
 <div class="stat"><b>${waiting.length}</b>مؤكدة تنتظر الإرسال</div></div>
 ${pendingNotify.length?`<div class="opCard"><h2>إشعار الوصول ينتظر الإرسال</h2>
 <p>هذه الطرود وصلو لولاية العميل (إلى الولاية/قيد التحضير/التوصيلات الجارية).
 أرسل إشعار الوصول بواتساب مجاناً من رقم متجرك، أو تلقائياًاً إذا هيأت WhatsApp Business API في التوصيل والشحن.</p>
 ${pendingNotify.map(orderCard).join("")}</div>`:""}
 ${awaitingApproval.length?`<div class="opCard"><h2>جاهزة للإرسال — ينتظر موافقتك</h2>
 <p>هذه تنشئو في DHD دون تأكيد. وافق عليهم بنفسك في DHD، وبعد ذلك زامن
 ويتحركون في المراحل هنا. إذا لغيتهم في DHD يصبحون «ملغية من DHD» والمخزون يعود.</p>
 ${awaitingApproval.map(orderCard).join("")}</div>`:""}
 ${cancelledDhd.length?`<div class="opCard"><h2>ملغية من DHD</h2>
 <p>أُلغيت/حُذفت في DHD والمخزون عاد. السجل بقي — احذفه بنفسك عندما تكمل.</p>
 ${cancelledDhd.map(orderCard).join("")}</div>`:""}
 ${waiting.length?`<div class="opCard"><h2>مؤكدة ما يزال لم تُرسل لـDHD</h2>
 ${waiting.map(x=>`<div class="checkRow"><span>${esc(x.customer_name)} — ${x.wilaya_id} ${esc(x.wilaya_name||"")} ${esc(x.commune)}</span>
 <button class="btn small" data-shipdhd="${x.id}">إرسال لـDHD للموافقة</button></div>`).join("")}</div>`:""}
 <div class="opCard"><h2>الطرود في الطريق والمنتهية</h2>
 ${inTransit.length?inTransit.map(orderCard).join("")
 :`<p class="emptyState">لا توجد طرود تحركت بعد — الطلب تبقى «جاهزة للإرسال» حتى توافق عليه في DHD وتتزامن.</p>`}
 <p>يمكن للعميل تتبع طلبه بنفسه من <b>#/track</b> برقم هاتفه ورقم التتبع.</p></div>`);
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
 <b style="color:var(--pink-d)">LILMA</b>
 <small>ملابس — الدفع عند الاستلام</small></div>
 <div class="tpCard" style="background:var(--surface);border-radius:var(--radius)">
 <span>باك الشتاء<br><span class="tpPrice" style="color:var(--pink-d)">3 000 دج</span></span>
 <button class="tpBtn" style="background:var(--pink);border-radius:var(--btn-radius)" tabindex="-1">اطلب الآن</button>
 </div></div>`;
}
/* ===== محرر المتجر (v17): تعديل كل الواجهة + معاينة حية ===== */
let editorDraft=null;
const SE_PRODUCT_LABEL_NAMES={buyNow:"زر الشراء الرئيسي",buyNowShort:"زر الشراء اللاصق",
 addCart:"زر السلة",chooseOptions:"قبل اختيار الخيارات",quantity:"الكمية",
 deliveryTitle:"عنوان حساب التوصيل",related:"المنتجات المقترحة",description:"تبويب الوصف",
 info:"تبويب المعلومات",shipping:"تبويب التوصيل",reviews:"تبويب الآراء",
 available:"متوفر",soldOut:"نفد المخزون",orderNow:"زر بطاقة المنتج",details:"عرض التفاصيل"};
const SE_CHECKOUT_LABEL_NAMES={title:"عنوان إتمام الطلب",name:"الاسم",phone:"الهاتف",
 email:"البريد",wilaya:"الولاية",deliveryType:"طريقة التوصيل",desk:"المكتب",home:"المنزل",
 commune:"البلدية",address:"العنوان",coupon:"كود التخفيض",summary:"ملخص الطلب",
 submit:"زر تأكيد الطلب",total:"المجموع",delivery:"سطر التوصيل"};
function seField(label,path,value,opts){
 const o=opts||{};
 const input=o.textarea
 ?`<textarea data-se="${path}" rows="${o.rows||3}" ${o.placeholder?`placeholder="${esc(o.placeholder)}"`:""}>${esc(value||"")}</textarea>`
 :`<input data-se="${path}" type="${o.type||"text"}" value="${esc(value||"")}"
 ${o.placeholder?`placeholder="${esc(o.placeholder)}"`:""} ${o.dir?`dir="${o.dir}"`:""}>`;
 return `<div class="row"><label>${esc(label)}</label>${input}
 ${o.hint?`<small>${esc(o.hint)}</small>`:""}</div>`;
}
function seImageField(label,path,value){
 const id="seImg"+path.replace(/[^a-z0-9]/gi,"");
 return `<div class="row"><label>${esc(label)}</label>
 <div class="seImageRow"><img id="${id}Preview" src="${esc(value||EDITOR.identity.logo)}" alt="">
 <input id="${id}" data-se="${path}" value="${esc(value||"")}" dir="ltr"
 placeholder="رابط صورة أو ارفع من الجهاز">
 <label class="btn small ghost seUpload">رفع صورة
 <input type="file" accept="image/*" data-se-upload="${id}" hidden></label></div></div>`;
}
function seBannerRow(src,i,total){
 return `<div class="seBannerRow" data-banner-row>
 <img src="${esc(src||EDITOR.identity.logo)}" alt="" data-banner-preview>
 <input data-banner-url value="${esc(src||"")}" dir="ltr" placeholder="رابط صورة البانر">
 <label class="btn small ghost seUpload">رفع<input type="file" accept="image/*" data-banner-upload hidden></label>
 <button type="button" class="btn small ghost" data-banner-move="-1" ${i===0?"disabled":""} aria-label="تقديم الصورة">↑</button>
 <button type="button" class="btn small ghost" data-banner-move="1" ${i===total-1?"disabled":""} aria-label="تأخير الصورة">↓</button>
 <button type="button" class="btn small ghost danger" data-banner-remove aria-label="حذف الصورة">حذف</button>
 </div>`;
}
function seLines(a,fn){ return (a||[]).map(fn).join("\n"); }
function storeEditorPreviewHTML(cfg){
 const c=normalizeStoreEditor(cfg);
 const theme=THEMES.find(t=>t.id===(c.appearance.theme||STORE_THEME))||THEMES[0];
 const primary=c.appearance.primary||theme.vars["--pink"];
 const accent=c.appearance.accent||theme.vars["--gold"];
 const bg=c.appearance.bg||theme.vars["--cream"];
 const font=c.appearance.font?EDITOR_FONTS[c.appearance.font]:theme.vars["--font"]||"inherit";
 const money=n=>Number(n||0).toLocaleString("fr-DZ")+" "+c.currency;
 const sample=(A&&A.prods?A.prods:products).slice(0,3);
 const cats=["الكل",...new Set((A&&A.prods?A.prods:products).map(p=>p.category||"أخرى"))];
 const sectionSample={
 hero:`<div class="sePrevHero sePrevBanner"><div class="sePrevCollage" aria-hidden="true">${c.hero.bannerImages.map(src=>`<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`).join("")}</div><div class="sePrevShade"></div>
 ${c.hero.showLogo?`<img class="sePrevHeroLogo" src="${esc(c.identity.logo)}" alt="">`:""}
 ${c.hero.showBadge&&c.hero.badge?`<span class="heroKicker">${esc(c.hero.badge)}</span>`:""}
 ${c.hero.showTitle?`<h3>${esc(c.hero.title||c.identity.name)}</h3>`:""}
 ${c.hero.showSubtitle&&c.hero.subtitle?`<p class="heroSubtitle">${esc(c.hero.subtitle)}</p>`:""}
 ${c.hero.buttonText?`<span class="sePrevBtn">${esc(c.hero.buttonText)}</span>`:""}
 ${c.hero.bannerImages.length>1?`<div class="heroDots sePrevDots" dir="ltr">${c.hero.bannerImages.map((_,i)=>`<span class="heroDot${i===0?" on":""}"></span>`).join("")}</div>`:""}
 <div>${c.hero.badges.map(b=>`<span class="badge">${esc(b)}</span>`).join("")}</div></div>`,
 categories:`<div class="chips">${cats.map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div>`,
 featured:`<div class="sePrevGrid">${sample.map(p=>`<div class="sePrevCard">
 <b>${esc(p.name)}</b><span>${money(p.price)}</span>
 <small>${esc(c.productLabels.orderNow)}</small></div>`).join("")||"<p>لا منتجات بعد</p>"}</div>`,
 offers:`<div class="sePrevGrid">${sample.map(p=>`<div class="sePrevCard">
 <b>${esc(p.name)}</b><span>${money(p.price)}</span></div>`).join("")}</div>`,
 reviews:`<p>${REVIEWS.length?REVIEWS.length+" رأي منشور — آخرها: "+esc(REVIEWS[0].name)
 :"لا آراء منشورة بعد"}</p>`,
 blog:`<p>${PAGES.filter(pg=>(pg.kind||"page")==="blog").slice(0,3)
 .map(pg=>esc(pg.title)).join(" · ")||"لا مقالات منشورة بعد"}</p>`,
 faq:`<p>${c.faq.slice(0,3).map(f=>esc(f.q)).join(" · ")}</p>`,
 newsletter:`<p>${esc(c.newsletter.text)}</p><div class="toolbar">
 <input disabled placeholder="${esc(c.newsletter.placeholder)}">
 <span class="sePrevBtn">${esc(c.newsletter.button)}</span></div>`};
 return `<div class="sePreview" style="--pink:${esc(primary)};--gold:${esc(accent)};
 --cream:${esc(bg)};font-family:${esc(font)}">
 ${c.announcement.visible?`<div class="sePrevAnnounce">${esc(c.announcement.text)}
 ${c.preparationTime?" • ⏳ "+esc(c.preparationTime):""}</div>`:""}
 <div class="sePrevHeader"><span><img src="${esc(c.identity.logo)}" alt="">
 <b>${esc(c.identity.name)}</b></span><small>${Object.values(c.nav).map(esc).join(" · ")}</small></div>
 ${c.sections.filter(s=>s.visible).map(s=>`<section class="sePrevSection">
 ${s.title?`<h4>${esc(s.title)}</h4>`:""}${sectionSample[s.id]||""}</section>`).join("")}
 <section class="sePrevSection"><h4>صفحة المنتج وإتمام الطلب</h4>
 <div class="pdTrust">${c.trust.map(t=>`<div><span>${esc(t.icon)}</span>
 <b>${esc(t.title)}</b><small>${esc(t.subtitle)}</small></div>`).join("")}</div>
 <p><span class="sePrevBtn">${esc(c.productLabels.buyNow)}</span>
 <span class="badge">${esc(c.productLabels.addCart)}</span>
 <span class="badge">${esc(c.productLabels.quantity)}</span></p>
 <p class="sePrevCheckout"><b>${esc(c.checkoutLabels.title)}</b><br>
 ${[c.checkoutLabels.name,c.checkoutLabels.phone,c.checkoutLabels.wilaya,
 c.checkoutLabels.deliveryType,c.checkoutLabels.commune,c.checkoutLabels.address]
 .map(esc).join(" · ")}<br><span class="sePrevBtn">${esc(c.checkoutLabels.submit)}</span></p>
 </section>
 <footer class="sePrevFooter"><b>${esc(c.identity.name)}</b>
 <p>${esc(c.footer.text)}</p>
 <p>${[c.contact.phone,c.contact.email,c.contact.address].filter(Boolean).map(esc).join(" · ")}</p>
 <p>${c.footer.links.concat(c.footer.social).map(x=>esc(x.label)).join(" · ")}</p>
 <small>${esc(c.footer.copyright.replace(/\{year\}/g,new Date().getFullYear())
 .replace(/\{store\}/g,c.identity.name))}</small></footer>
 </div>`;
}
function collectStoreEditorDraft(){
 const form=document.getElementById("storeEditorForm");
 if(!form)return editorDraft||normalizeStoreEditor(EDITOR);
 const draft=editorClone(editorDraft||EDITOR);
 form.querySelectorAll("[data-se]").forEach(el=>{
 const parts=el.dataset.se.split("."); let obj=draft;
 parts.slice(0,-1).forEach(k=>obj=obj[k]);
 obj[parts[parts.length-1]]=el.type==="checkbox"?el.checked:el.value.trim();
 });
 const lines=id=>String((document.getElementById(id)||{}).value||"")
 .split(/\n/).map(x=>x.trim()).filter(Boolean);
 draft.hero.badges=lines("seHeroBadges");
 draft.hero.bannerImages=[...form.querySelectorAll("[data-banner-url]")]
 .map(el=>el.value.trim()).filter(Boolean);
 const parseLinks=id=>lines(id).map(line=>{
 const i=line.indexOf("|"); return i<0?null:
 {label:line.slice(0,i).trim(),url:line.slice(i+1).trim()};}).filter(Boolean);
 draft.footer.links=parseLinks("seFooterLinks");
 draft.footer.social=parseLinks("seFooterSocial");
 draft.faq=lines("seFaq").map(line=>{const i=line.indexOf("|");
 return i<0?null:{q:line.slice(0,i).trim(),a:line.slice(i+1).trim()};}).filter(Boolean);
 draft.trust=lines("seTrust").map(line=>{const a=line.split("|").map(x=>x.trim());
 return {icon:a[0]||"",title:a[1]||"",subtitle:a[2]||""};}).filter(x=>x.title);
 draft.sections=[...form.querySelectorAll("[data-se-section]")].map((row,i)=>({
 id:row.dataset.seSection,
 title:row.querySelector("[data-se-section-title]").value.trim(),
 visible:row.querySelector("[data-se-section-visible]").checked,order:i}));
 const custom=document.getElementById("seCustomColors");
 if(custom&&!custom.checked){
 draft.appearance.primary=draft.appearance.accent=draft.appearance.bg="";
 }
 editorDraft=normalizeStoreEditor(draft);
 return editorDraft;
}
function tabStoreEditor(draftIn){
 const cfg=normalizeStoreEditor(draftIn||
 editorFromSettingsMap(A.settings));
 editorDraft=cfg;
 const themeId=cfg.appearance.theme||A.settings.store_theme||STORE_THEME;
 const theme=THEMES.find(t=>t.id===themeId)||THEMES[0];
 const customOn=!!(cfg.appearance.primary||cfg.appearance.accent||cfg.appearance.bg);
 const subs=A.newsletter||[];
 adminShell("store-editor",`<h1 class="adminH">محرر المتجر</h1>
 <p>بدّل أي حاجة هنا وتظهر في المتجر بعد الحفظ: الهوية، الواجهة، ترتيب الأقسام،
 التذييل، السياسات، الأسئلة، الثقة، تسميات المنتج والطلب، الألوان والخطوط.</p>
 <div class="seLayout"><form id="storeEditorForm" class="seForm">
 <div class="opCard"><h2>الهوية والتنقل</h2>
 ${seField("اسم المتجر","identity.name",cfg.identity.name)}
 ${seImageField("الشعار","identity.logo",cfg.identity.logo)}
 ${seImageField("أيقونة المتصفح (favicon)","identity.favicon",cfg.identity.favicon)}
 <div class="seGrid2">
 ${seField("رابط المتجر","nav.shop",cfg.nav.shop)}
 ${seField("رابط المفضلة","nav.favorites",cfg.nav.favorites)}
 ${seField("رابط المدونة","nav.blog",cfg.nav.blog)}
 ${seField("رابط التتبع","nav.track",cfg.nav.track)}
 ${seField("رابط السلة","nav.cart",cfg.nav.cart)}
 ${seField("مدة التحضير قبل الإرسال","preparationTime",cfg.preparationTime,
 {placeholder:"مثال: 24–48 ساعة",hint:"تظهر في الشريط العلوي وصفحة المنتج والطلب."})}
 </div></div>
 <div class="opCard"><h2>شريط الإعلان الواجهة الرئيسية</h2>
 <label class="checkRow"><input type="checkbox" data-se="announcement.visible"
 ${cfg.announcement.visible?"checked":""}> إظهار شريط الإعلان</label>
 ${seField("نص الإعلان","announcement.text",cfg.announcement.text,{textarea:true,rows:2})}
 ${seField("عنوان الواجهة","hero.title",cfg.hero.title)}
 ${seField("النص تحت العنوان","hero.subtitle",cfg.hero.subtitle,{textarea:true,rows:2})}
 ${seField("شارة الواجهة فوق العنوان","hero.badge",cfg.hero.badge)}
 <div class="seToggleGrid">
 <label class="checkRow"><input type="checkbox" data-se="hero.showLogo" ${cfg.hero.showLogo?"checked":""}> إظهار الشعار</label>
 <label class="checkRow"><input type="checkbox" data-se="hero.showTitle" ${cfg.hero.showTitle?"checked":""}> إظهار العنوان</label>
 <label class="checkRow"><input type="checkbox" data-se="hero.showSubtitle" ${cfg.hero.showSubtitle?"checked":""}> إظهار النص تحت العنوان</label>
 <label class="checkRow"><input type="checkbox" data-se="hero.showBadge" ${cfg.hero.showBadge?"checked":""}> إظهار الشارة</label>
 </div>
 <div class="seBannerEditor">
 <h3>صور بانر الواجهة</h3>
 <p><small>رتّب الصور بالأسهم، أو ارفع صورًا جديدة، أو ضع رابطًا لكل صورة. الحد الأقصى 12 صورة.</small></p>
 <div id="seBannerRows">${cfg.hero.bannerImages.map((src,i)=>seBannerRow(src,i,cfg.hero.bannerImages.length)).join("")}</div>
 <div class="toolbar">
 <button type="button" class="btn small ghost" id="seBannerAddUrl">+ إضافة رابط صورة</button>
 <label class="btn small ghost seUpload">رفع صور جديدة<input type="file" id="seBannerAddFiles" accept="image/*" multiple hidden></label>
 </div>
 <div class="seGrid2">
 <label class="checkRow"><input type="checkbox" data-se="hero.bannerAutoplay" ${cfg.hero.bannerAutoplay?"checked":""}> تشغيل انزلاق الصور تلقائيًا</label>
 <div class="row"><label>سرعة الانزلاق (ثوانٍ بين كل صورة)</label>
 <input data-se="hero.bannerSpeed" type="number" min="1.5" max="10" step="0.1" value="${esc(cfg.hero.bannerSpeed)}" dir="ltr">
 <small>من 1.5 إلى 10 ثوانٍ. يتوقف الانزلاق عند لمس البانر أو تمرير المؤشر فوقه.</small></div>
 </div></div>
 <div class="seGrid2">
 ${seField("نص زر الواجهة","hero.buttonText",cfg.hero.buttonText)}
 ${seField("رابط زر الواجهة","hero.buttonLink",cfg.hero.buttonLink,
 {dir:"ltr",hint:"مثال: #/featured أو #/offers أو رابط منتج #/product/…"})}
 </div>
 <div class="row"><label>شارات الواجهة (سطر لكل شارة)</label>
 <textarea id="seHeroBadges" rows="4">${esc(cfg.hero.badges.join("\n"))}</textarea></div>
 </div>
 <div class="opCard"><h2>الكوبون الترحيبي</h2>
 <label class="checkRow"><input type="checkbox" data-se="welcomeCoupon.visible" ${cfg.welcomeCoupon.visible?"checked":""}> إظهار الكوبون الترحيبي في المتجر</label>
 ${seField("نص الكوبون","welcomeCoupon.text",cfg.welcomeCoupon.text)}
 ${seField("كود الكوبون","welcomeCoupon.code",cfg.welcomeCoupon.code,{dir:"ltr",hint:"أنشئ نفس الكود في قسم التخفيضات وحدد قيمة الخصم والحد الأدنى."})}
 </div>
 <div class="opCard"><h2>صور شاشة الدخول الثلاث</h2>
 <p><small>هذه الصور تظهر عند فتح المتجر. ارفع صورة وبدّل اسمها، ثم احفظ للنشر.</small></p>
 ${cfg.splash.cards.map((card,i)=>`
 ${seImageField("صورة الدخول "+(i+1),"splash.cards."+i+".image",card.image)}
 ${seField("اسم صورة الدخول "+(i+1),"splash.cards."+i+".label",card.label)}`).join("")}
 </div>
 <div class="opCard"><h2>أقسام الصفحة الرئيسية: العنوان والظهور والترتيب</h2>
 ${cfg.sections.map((sec,i)=>`<div class="seSectionRow" data-se-section="${sec.id}">
 <b>${esc((EDITOR_SECTION_DEFS.find(([id])=>id===sec.id)||[])[1]||sec.id)}</b>
 <input data-se-section-title value="${esc(sec.title)}" placeholder="عنوان القسم">
 <label><input type="checkbox" data-se-section-visible ${sec.visible?"checked":""}> ظاهر</label>
 <button type="button" class="btn small ghost" data-se-move="-1" ${i===0?"disabled":""}>↑</button>
 <button type="button" class="btn small ghost" data-se-move="1"
 ${i===cfg.sections.length-1?"disabled":""}>↓</button></div>`).join("")}
 <small>قسم العروض يعرض المنتجات المخفضة بسعر قديم حقيقي إن وُجدت، وإلا المتوفرة.
 الأقسام الجديدة (${EDITOR_SECTION_DEFS.length} قسماً) مخفية افتراضياً حتى تفعّلها، فلا يتغير شكل متجرك الحالي.</small>
 </div>
 <div class="opCard"><h2>محتوى الأقسام الجديدة</h2>
 ${seField("عنوان النص التعريفي","extra.textTitle",cfg.extra.textTitle)}
 ${seField("النص التعريفي","extra.textBody",cfg.extra.textBody,{textarea:true,rows:3})}
 ${seField("رابط الفيديو التعريفي (MP4 أو YouTube)","extra.videoUrl",cfg.extra.videoUrl,{dir:"ltr"})}
 ${seField("نص معلومات التوصيل والدفع (فارغ = سياسة التوصيل)","extra.deliveryText",cfg.extra.deliveryText,{textarea:true,rows:3})}
 <p><small>أيقونات التصنيفات تُعدّل من <a href="#/admin/categories">التصنيفات</a>،
 وروابط التواصل من بطاقة التواصل والتذييل في الأسفل.</small></p></div>
 <div class="opCard"><h2>المظهر: قالب وألوان وخطوط</h2>
 <div class="row"><label>قالب المتجر</label><select data-se="appearance.theme">
 ${THEMES.map(t=>`<option value="${t.id}" ${t.id===themeId?"selected":""}>${esc(t.name)}</option>`).join("")}
 </select></div>
 <label class="checkRow"><input type="checkbox" id="seCustomColors" ${customOn?"checked":""}>
 استعمال ألوان مخصصة فوق القالب</label>
 <div class="colorPickRow">
 ${seField("اللون الأساسي","appearance.primary",cfg.appearance.primary||theme.vars["--pink"],{type:"color"})}
 ${seField("اللون المميز","appearance.accent",cfg.appearance.accent||theme.vars["--gold"],{type:"color"})}
 ${seField("لون الخلفية","appearance.bg",cfg.appearance.bg||theme.vars["--cream"],{type:"color"})}
 </div>
 <div class="seGrid2">
 <div class="row"><label>خط النصوص</label><select data-se="appearance.font">
 ${Object.keys(EDITOR_FONTS).map(k=>`<option value="${k}"
 ${cfg.appearance.font===k?"selected":""}>${esc(k?k:EDITOR_FONTS[k])}</option>`).join("")}
 </select></div>
 <div class="row"><label>خط العناوين</label><select data-se="appearance.headingFont">
 ${Object.keys(EDITOR_FONTS).map(k=>`<option value="${k}"
 ${cfg.appearance.headingFont===k?"selected":""}>${esc(k?k:EDITOR_FONTS[k])}</option>`).join("")}
 </select></div></div>
 </div>
 <div class="opCard"><h2>التواصل والتذييل</h2>
 <p><small>بيانات التواصل هنا عامة وتظهر للعملاء في التذييل — لا تكتب أي مفتاح سري.</small></p>
 <div class="seGrid2">
 ${seField("الهاتف","contact.phone",cfg.contact.phone,{dir:"ltr"})}
 ${seField("البريد","contact.email",cfg.contact.email,{type:"email",dir:"ltr"})}
 ${seField("العنوان / المدينة","contact.address",cfg.contact.address)}
 ${seField("واتساب (دولي دون +)","contact.whatsapp",cfg.contact.whatsapp||WA,{dir:"ltr"})}
 ${seField("نص رابط واتساب","contact.whatsappLabel",cfg.contact.whatsappLabel)}
 </div>
 ${seField("نص التذييل","footer.text",cfg.footer.text,{textarea:true,rows:2})}
 <div class="row"><label>روابط التذييل (الاسم | الرابط — سطر لكل رابط)</label>
 <textarea id="seFooterLinks" rows="4" dir="ltr">${esc(seLines(cfg.footer.links,
 x=>x.label+" | "+x.url))}</textarea></div>
 <div class="row"><label>روابط التواصل الاجتماعي (الاسم | الرابط)</label>
 <textarea id="seFooterSocial" rows="3" dir="ltr" placeholder="Facebook | https://facebook.com/…">${esc(
 seLines(cfg.footer.social,x=>x.label+" | "+x.url))}</textarea></div>
 ${seField("حقوق النشر","footer.copyright",cfg.footer.copyright,
 {hint:"{year} = السنة، {store} = اسم المتجر"})}
 </div>
 <div class="opCard"><h2>السياسات والأسئلة ماارات الثقة</h2>
 ${seField("سياسة التوصيل","policies.delivery",cfg.policies.delivery,{textarea:true,rows:4})}
 ${seField("سياسة التبديل/الاسترجاع","policies.returns",cfg.policies.returns,{textarea:true,rows:3})}
 ${seField("سياسة الخصوصية","policies.privacy",cfg.policies.privacy,{textarea:true,rows:3})}
 <div class="row"><label>الأسئلة الشائعة (السؤال | الجواب — سطر لكل سؤال)</label>
 <textarea id="seFaq" rows="7">${esc(seLines(cfg.faq,x=>x.q+" | "+x.a))}</textarea></div>
 <div class="row"><label>شارات الثقة (الأيقونة | العنوان | النص الصغير)</label>
 <textarea id="seTrust" rows="5">${esc(seLines(cfg.trust,
 x=>[x.icon,x.title,x.subtitle].join(" | ")))}</textarea></div>
 </div>
 <div class="opCard"><h2>تسميات صفحة المنتج</h2><div class="seGrid2">
 ${Object.keys(SE_PRODUCT_LABEL_NAMES).map(k=>
 seField(SE_PRODUCT_LABEL_NAMES[k],"productLabels."+k,cfg.productLabels[k])).join("")}
 </div></div>
 <div class="opCard"><h2>تسميات إتمام الطلب والطلب السريع والهبوط</h2><div class="seGrid2">
 ${Object.keys(SE_CHECKOUT_LABEL_NAMES).map(k=>
 seField(SE_CHECKOUT_LABEL_NAMES[k],"checkoutLabels."+k,cfg.checkoutLabels[k])).join("")}
 </div></div>
 <div class="opCard"><h2>النشرة البريدية</h2>
 ${seField("العنوان","newsletter.title",cfg.newsletter.title)}
 ${seField("النص","newsletter.text",cfg.newsletter.text,{textarea:true,rows:2})}
 <div class="seGrid2">
 ${seField("نص حقل البريد","newsletter.placeholder",cfg.newsletter.placeholder)}
 ${seField("نص زر الاشتراك","newsletter.button",cfg.newsletter.button)}
 </div>
 <p>المشتركون المسجلات: <b>${subs.length}</b>
 ${subs.length?`<br><small>${subs.slice(0,10).map(x=>esc(x.email)).join(" · ")}</small>`:""}</p>
 </div>
 <div class="seSaveBar">
 <button class="btn" type="submit" id="seSave">حفظ ونشر في المتجر</button>
 <a class="btn ghost" href="#/" target="_blank" rel="noopener">فتح المتجر</a>
 <button class="btn ghost" type="button" id="seReset">رجوع للافتراضي</button>
 <span id="seMsg" role="status"></span>
 </div>
 </form>
 <aside class="sePreviewWrap"><h2>معاينة حية</h2>
 <div id="sePreview">${storeEditorPreviewHTML(cfg)}</div>
 <small>المعاينة تتحدث أثناء الكتابة؛ الحفظ ينشرها للعملاء.</small>
 </aside></div>`);
 const form=document.getElementById("storeEditorForm");
 const refreshPreview=()=>{
 const draft=collectStoreEditorDraft();
 document.getElementById("sePreview").innerHTML=storeEditorPreviewHTML(draft);
 form.querySelectorAll("[data-se-upload]").forEach(inp=>{
 const target=document.getElementById(inp.dataset.seUpload);
 const img=document.getElementById(inp.dataset.seUpload+"Preview");
 if(target&&img&&target.value)img.src=target.value; });
 form.querySelectorAll("[data-banner-row]").forEach(row=>{
 const input=row.querySelector("[data-banner-url]");
 const img=row.querySelector("[data-banner-preview]");
 if(input&&img&&input.value.trim())img.src=input.value.trim(); });
 };
 const bindBannerControls=()=>{
  const allRows=[...form.querySelectorAll("[data-banner-row]")];
  allRows.forEach((row,rowIndex)=>{
   row.querySelectorAll("[data-banner-move]").forEach(btn=>{
    btn.disabled=Number(btn.dataset.bannerMove)<0?rowIndex===0:rowIndex===allRows.length-1;
   });
   row.querySelectorAll("[data-banner-move]").forEach(btn=>btn.onclick=()=>{
    const draft=collectStoreEditorDraft();
    const rows=[...form.querySelectorAll("[data-banner-row]")];
    const i=rows.slice(0,rows.indexOf(row)+1)
     .filter(r=>r.querySelector("[data-banner-url]").value.trim()).length-1;
    const j=i+Number(btn.dataset.bannerMove);
    if(i<0||j<0||j>=draft.hero.bannerImages.length)return;
    [draft.hero.bannerImages[i],draft.hero.bannerImages[j]]=
     [draft.hero.bannerImages[j],draft.hero.bannerImages[i]];
    tabStoreEditor(draft);
   });
   const remove=row.querySelector("[data-banner-remove]");
   if(remove)remove.onclick=()=>{
    const draft=collectStoreEditorDraft();
    const rows=[...form.querySelectorAll("[data-banner-row]")];
    const i=rows.slice(0,rows.indexOf(row)+1)
     .filter(r=>r.querySelector("[data-banner-url]").value.trim()).length-1;
    if(i>=0)draft.hero.bannerImages.splice(i,1);
    tabStoreEditor(draft);
   };
   const upload=row.querySelector("[data-banner-upload]");
   if(upload)upload.onchange=async()=>{
    const file=upload.files&&upload.files[0];if(!file)return;
    const msg=document.getElementById("seMsg");msg.textContent="جاري رفع صورة البانر…";
    try{
     row.querySelector("[data-banner-url]").value=await uploadMedia(file,"image");
     msg.textContent="ترفعت صورة البانر ✓ احفظ للنشر";refreshPreview();
    }catch(e){msg.textContent=e.message||"لم تُرفع صورة البانر";}
   };
  });
 };
 bindBannerControls();
 const bannerAddUrl=document.getElementById("seBannerAddUrl");
 if(bannerAddUrl)bannerAddUrl.onclick=()=>{
  const rows=document.getElementById("seBannerRows");
  if(!rows||rows.children.length>=12)return;
  rows.insertAdjacentHTML("beforeend",seBannerRow("",rows.children.length,rows.children.length+1));
  bindBannerControls();
  const input=rows.lastElementChild.querySelector("[data-banner-url]");
  if(input)input.focus();
 };
 const bannerAddFiles=document.getElementById("seBannerAddFiles");
 if(bannerAddFiles)bannerAddFiles.onchange=async()=>{
  const files=[...(bannerAddFiles.files||[])];if(!files.length)return;
  const draft=collectStoreEditorDraft();
  const msg=document.getElementById("seMsg");msg.textContent="جاري رفع صور البانر…";
  try{
   for(const file of files.slice(0,Math.max(0,12-draft.hero.bannerImages.length)))
    draft.hero.bannerImages.push(await uploadMedia(file,"image"));
   tabStoreEditor(draft);
   const nextMsg=document.getElementById("seMsg");
   if(nextMsg)nextMsg.textContent="ترفعت صور البانر ✓ احفظ للنشر";
  }catch(e){msg.textContent=e.message||"لم تُرفع صور البانر";}
 };
 form.addEventListener("input",refreshPreview);
 form.addEventListener("change",refreshPreview);
 form.querySelectorAll("[data-se-move]").forEach(btn=>btn.onclick=()=>{
 const draft=collectStoreEditorDraft();
 const row=btn.closest("[data-se-section]");
 const i=draft.sections.findIndex(x=>x.id===row.dataset.seSection);
 const j=i+Number(btn.dataset.seMove);
 if(j<0||j>=draft.sections.length)return;
 [draft.sections[i],draft.sections[j]]=[draft.sections[j],draft.sections[i]];
 draft.sections.forEach((x,n)=>x.order=n);
 tabStoreEditor(draft); });
 form.querySelectorAll("[data-se-upload]").forEach(inp=>inp.onchange=async()=>{
 const file=inp.files&&inp.files[0]; if(!file)return;
 const target=document.getElementById(inp.dataset.seUpload);
 const msg=document.getElementById("seMsg"); msg.textContent="جاري رفع الصورة…";
 try{ target.value=await uploadMedia(file,"image");
 msg.textContent="ترفعت الصورة ✓ احفظ للنشر"; refreshPreview();
 }catch(e){ msg.textContent=e.message||"لم تُرفع الصورة"; } });
 document.getElementById("seReset").onclick=()=>{
 if(confirm("تعود كل نصوص محرر المتجر للافتراضي؟ لا يُحفظ إلا بعد ضغط الحفظ."))
 tabStoreEditor(normalizeStoreEditor(null)); };
 form.onsubmit=async e=>{ e.preventDefault();
 const draft=collectStoreEditorDraft();
 const btn=document.getElementById("seSave"), msg=document.getElementById("seMsg");
 btn.disabled=true; msg.textContent="جاري الحفظ…";
 const rows=[
 {key:"store_editor",value:JSON.stringify(draft)},
 {key:"store_name",value:draft.identity.name},
 {key:"announcement",value:draft.announcement.text},
 {key:"preparation_time",value:draft.preparationTime},
 {key:"whatsapp",value:draft.contact.whatsapp||WA},
 {key:"store_theme",value:draft.appearance.theme||themeId},
 {key:"theme_primary",value:draft.appearance.primary},
 {key:"theme_accent",value:draft.appearance.accent},
 {key:"theme_bg",value:draft.appearance.bg}];
 let {error}=await sb.from("settings").upsert(rows);
 if(error){
 // قبل v17 قد يفشل مفتاح/صف جديد: نحفظ المرآة وننبه بصراحة
 const retry=await sb.from("settings").upsert(rows.slice(1));
 btn.disabled=false;
 if(retry.error){ msg.textContent="لم يُحفظ — شغّل supabase-schema-v17.sql أولاً"; return; }
 msg.textContent="حُفظت الإعدادات الأساسية فقط — شغّل schema v17 لنشر المحرر كاملاً";
 return;
 }
 rows.forEach(r=>A.settings[r.key]=r.value);
 editorDraft=draft;
 applyStoreEditor(draft);
 btn.disabled=false;
 msg.className="ok"; msg.textContent="تم حفظ وتنشر في المتجر ✓";
 refreshPreview();
 };
}

function tabAppearance(){
 const current = THEME_IDS.includes(A.settings.store_theme) ? A.settings.store_theme : STORE_THEME;
 const custom = {primary:A.settings.theme_primary||"", accent:A.settings.theme_accent||"",
 bg:A.settings.theme_bg||""};
 const base = THEMES.find(t=>t.id===current) || THEMES[0];
 adminShell("appearance", `<h1 class="adminH">السمات والمظهر</h1>
 <div class="opCard"><h2>قوالب المتجر</h2>
 <p>اختر قالباً لمتجرك — يتغير الشكل في المتجر وصفحات الهبوط عند العملاء
 (الألوان والخط والأزرار والبطاقات الواجهة). القالب الحالي:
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
 <p>بدّل ألوان القالب الحالي بنفسك — تُحفظ وتتطبق في المتجر وصفحات الهبوط.</p>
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
 <input id="setStoreName" value="${esc(A.settings.store_name||"LILMA")}"></div>
 <button class="btn" id="saveStoreName">حفظ الاسم</button>
 <p>تبديل الشعار يحتاج ملف صورة جديد في مجلد assets.</p></div>
 <div class="opCard"><h2>صورة الروب</h2>
 <p class="err">صورة الروب الحالية placeholder (صورة الباك). أرسل صورة الروب الحقيقية
 لكي توضع في assets وتتغير في المنتج.</p>
 <p><a class="btn small" href="#/admin/products">روح للمنتجات ›</a></p></div>
 <div class="opCard"><h2>اختيار A/B</h2>
 <p>جرّب نسختين من صفحة هبوط وقارن أيهما يجلب طلبات أكثر.</p>
 <p><a class="btn small" href="#/admin/abtest">روح لاختيار A/B ›</a></p></div>`);
 app.querySelectorAll("[data-apply-theme]").forEach(b=>b.onclick=async()=>{
 const id=b.dataset.applyTheme;
 if(!THEME_IDS.includes(id)) return;
 b.disabled=true;
 const {error}=await sb.from("settings").upsert([
 {key:"store_theme",value:id},
 {key:"theme_primary",value:""},{key:"theme_accent",value:""},{key:"theme_bg",value:""}]);
 if(error){ b.disabled=false;
 alert("لم يُحفظ القالب — شغّل schema v9 أولاً"); return; }
 A.settings.store_theme=id;
 A.settings.theme_primary=A.settings.theme_accent=A.settings.theme_bg="";
 applyTheme(id,{});
 alert("تطبّق قالب «"+(THEMES.find(t=>t.id===id)||{}).name+"» ✓ — العملاء يرونه في المتجر وصفحات الهبوط");
 tabAppearance(); });
 document.getElementById("saveCustomColors").onclick=async()=>{
 const rows=[
 {key:"theme_primary",value:document.getElementById("themePrimary").value},
 {key:"theme_accent",value:document.getElementById("themeAccent").value},
 {key:"theme_bg",value:document.getElementById("themeBg").value}];
 const {error}=await sb.from("settings").upsert(rows);
 if(error){alert("لم تُحفظ الألوان — شغّل schema v9 أولاً");return;}
 rows.forEach(r=>{ A.settings[r.key]=r.value; });
 applyTheme(current,{primary:rows[0].value,accent:rows[1].value,bg:rows[2].value});
 alert("تم حفظو الألوان المخصصة ✓"); tabAppearance(); };
 const reset=document.getElementById("resetCustomColors");
 if(reset) reset.onclick=async()=>{
 const {error}=await sb.from("settings").upsert([
 {key:"theme_primary",value:""},{key:"theme_accent",value:""},{key:"theme_bg",value:""}]);
 if(error){alert("لم يُحفظ — شغّل schema v9 أولاً");return;}
 A.settings.theme_primary=A.settings.theme_accent=A.settings.theme_bg="";
 applyTheme(current,{});
 alert("عادنا لألوان القالب ✓"); tabAppearance(); };
 document.getElementById("saveStoreName").onclick=async()=>{
 const value=document.getElementById("setStoreName").value.trim();
 if(!value){alert("اكتب اسم المتجر");return;}
 const {error}=await sb.from("settings").upsert({key:"store_name",value});
 if(error){alert("لم يُحفظ — شغّل schema v2 أولاً");return;}
 A.settings.store_name=value; alert("تم حفظ اسم المتجر ✓"); tabAppearance(); };
}

function tabInventory(tab){
 const lowThreshold=Number(A.settings.low_stock_threshold)||2;
 const lowVars=A.vars.filter(v=>v.stock<=lowThreshold);
 adminShell(tab||"inventory", `<h1 class="adminH">المخزون</h1>
 <div class="stats"><div class="stat"><b>${A.vars.reduce((a,v)=>a+(v.stock||0),0)}</b>مجموع القطع</div>
 <div class="stat"><b>${lowVars.length}</b>صنف عند حد التنبيه أو أقل</div>
 <div class="stat"><b>${A.vars.filter(v=>v.stock<=0).length}</b>صنف نافد</div></div>
 <div class="opCard"><div class="toolbar"><label>حد تنبيه المخزون المنخفض</label>
 <input id="lowThreshold" type="number" min="0" value="${lowThreshold}" style="max-width:110px">
 <button class="btn small" id="saveLowThreshold">حفظ الحد</button>
 <button class="btn small ghost" id="exportInventory">تصدير المخزون CSV</button>
 <button class="btn small ghost" id="exportReorder">قائمة إعادة الطلب CSV</button>
 <a class="btn small ghost" href="#/admin/transfers">المواقع والتحويلات ›</a></div>
 ${lowVars.length?`<p class="err">تنبيه: ${lowVars.length} صنف يحتاج إعادة طلب.</p>`:`<p class="ok">لا توجد تنبيهات مخزون منخفض.</p>`}</div>
 <div class="opCard">
 ${A.vars.length?`<div style="overflow-x:auto"><table><tr><th>المنتج</th><th>اللون/القياس</th><th>المخزون</th><th>الحالة</th><th></th></tr>
 ${A.vars.map(v=>{const p=A.prods.find(x=>x.id===v.product_id);
 return `<tr><td>${esc(p?p.name:"")}</td><td>${esc(v.name)}</td>
 <td><input type="number" min="0" value="${v.stock}" data-invstock="${v.id}" style="width:90px"></td>
 <td>${v.stock<=0?'<span class="badge riskHigh">نفد</span>':v.stock<=lowThreshold?'<span class="badge riskMed">قليل</span>':'<span class="badge riskLow">متوفر</span>'}</td>
 <td><button class="btn small" data-saveinv="${v.id}">حفظ</button></td></tr>`;}).join("")}</table></div>`
 :`<p class="emptyState">لا توجد ألوان/قياسات بعد — أضف منتج من قسم المنتجات.</p>`}
 <p>المخزون ينقص وحده عندما تأكد طلب أو ترسله لـDHD، ويعود عندما تلغي أو يعود.</p></div>`);
 document.getElementById("saveLowThreshold").onclick=async()=>{
 try{await saveSetting("low_stock_threshold",String(Math.max(0,Number(document.getElementById("lowThreshold").value)||0)));
 alert("تم حفظ حد التنبيه ✓");tabInventory(tab);}
 catch(e){alert("لم يُحفظ — شغّل supabase-schema-v20.sql أولاً");}};
 document.getElementById("exportInventory").onclick=()=>csvDownload("inventory.csv",
 [["product","variant","sku","stock"],...A.vars.map(v=>{const pr=A.prods.find(x=>x.id===v.product_id);
 return [pr?pr.name:"",v.name,v.sku||"",v.stock];})]);
 document.getElementById("exportReorder").onclick=()=>csvDownload("reorder.csv",
 [["product","variant","sku","stock","suggested_qty"],...lowVars.map(v=>{
 const pr=A.prods.find(x=>x.id===v.product_id);
 return [pr?pr.name:"",v.name,v.sku||"",v.stock,Math.max(5,lowThreshold*3-v.stock)];})]);
 app.querySelectorAll("[data-saveinv]").forEach(b=>b.onclick=async()=>{
 const id=b.dataset.saveinv;
 const stock=Math.max(0,Number(app.querySelector(`[data-invstock="${id}"]`).value)||0);
 const {error}=await sb.from("variants").update({stock}).eq("id",id);
 if(error){alert("لم يُحفظ المخزون");return;}
 const v=A.vars.find(x=>x.id===id); if(v)v.stock=stock;
 alert("تم حفظ المخزون ✓"); tabInventory(tab); });
}

function tabTeam(){
 const roles=[["المالك","كل شيء: الطلبات، المالية، الإعدادات، المفاتيح"],
 ["معاون","الطلبات والمنتجات والتتبع، دون مفاتيح سرية"],
 ["تأكيد الطلبات","الاتصال بالعملاء وتأكيد/إلغاء الطلبات فقط"],
 ["مالية","المالية والتقارير فقط، دون تعديل منتجات"],
 ["مشاهدة","عرض الطلبات والتتبع دون تعديل"]];
 const members=A.teamMembers||[];
 adminShell("team", `<h1 class="adminH">الفريق والصلاحيات</h1>
 <div class="opCard"><h2>أعضاء الفريق</h2>
 <div class="checkRow"><span class="checkMark">✓</span><span class="checkText">
 <b>صاحب المتجر (المالك)</b><small>الدخول الوحيد المفعّل حاليًا؛ أي حساب آخر يُرفض.</small></span>
 <span class="badge riskLow">مفعّل</span></div>
 ${members.map(m=>`<div class="checkRow"><span class="checkText"><b>${esc(m.email)}</b>
 <small>${esc(m.role)} · ${esc(m.status||"pending")}</small></span>
 <button class="btn small danger" data-teamdel="${m.id}">حذف الدعوة</button></div>`).join("")}
 <div class="toolbar"><input id="teamEmail" type="email" placeholder="بريد عضو جديد" style="max-width:280px">
 <select id="teamRole">${roles.slice(1).map(r=>`<option>${r[0]}</option>`).join("")}</select>
 <button class="btn small" id="teamInvite">حفظ دعوة معلّقة</button></div>
 <p class="emptyState">الدعوة تُحفظ هنا كطلب معلّق. تفعيل دخول العضو يحتاج إنشاء حسابه في Supabase Auth وتوسيع سياسات الصلاحيات لكل دور؛ حتى ذلك الحين لا يستطيع الدخول إلى اللوحة.</p></div>
 <div class="opCard"><h2>مصفوفة الأدوار</h2><div style="overflow-x:auto"><table>
 <tr><th>الدور</th><th>الصلاحيات</th></tr>
 ${roles.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join("")}</table></div></div>`);
 document.getElementById("teamInvite").onclick=async()=>{
 const email=document.getElementById("teamEmail").value.trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){alert("اكتب بريدًا صحيحًا");return;}
 const {error}=await sb.from("team_members").insert({email,role:document.getElementById("teamRole").value,status:"pending"});
 if(error){alert("لم تُحفظ — شغّل supabase-schema-v20.sql أولاً");return;}
 await loadAdmin();tabTeam();};
 app.querySelectorAll("[data-teamdel]").forEach(b=>b.onclick=async()=>{
 await sb.from("team_members").delete().eq("id",b.dataset.teamdel);await loadAdmin();tabTeam();});
}
/* بطاقة مفتاح الذكاء الاصطناعي لصفحات الهبوط: Gemini أو OpenAI، يضعه صاحب المتجر بنفسه */
function aiKeyCard(){
 const provider = A.aiProvider || "gemini";
 const model = A.aiModel || (provider==="gemini" ? "gemini-3.8-flash" : "gpt-4o-mini");
 return `<div class="summary"><h3>مفتاح الذكاء الاصطناعي لصفحات الهبوط</h3>
 <p>اختر الخدمة، ثم الصق المفتاح هنا واضغط الحفظ. بعد ذلك اذهب إلى «صفحات الهبوط»،
 اختر المنتج والصورة، واضغط «ولّد صفحة الهبوط». دون مفتاح، التوليد يكون بقالب ذكي من بيانات المنتج ودون تكلفة.</p>
 <div class="row"><label>خدمة الذكاء الاصطناعي</label>
 <select id="setAiProvider">
 <option value="gemini"${provider==="gemini"?" selected":""}>Gemini — Google AI Studio</option>
 <option value="openai"${provider==="openai"?" selected":""}>OpenAI</option>
 </select></div>
 <div class="row"><label>النموذج</label>
 <input id="setAiModel" value="${esc(model)}" dir="ltr" autocomplete="off"></div>
 <div class="row"><label>مفتاح API</label>
 <input id="setAiKey" type="password" dir="ltr" autocomplete="off"
 placeholder="${A.aiKeySaved?"•••••••• (محفوظ — اكتب مفتاحاً جديداً للتبديل)":"الصق المفتاح هنا"}"></div>
 <p class="${A.aiKeySaved?"ok":""}">${A.aiKeySaved?"المفتاح محفوظ ✓ — التوليد بالذكاء الاصطناعي مفعّل":"لا يوجد مفتاح محفوظ بعد — التوليد بالقالب الذكي"}</p>
 <button class="btn" id="saveAiKey">حفظ مفتاح الذكاء الاصطناعي</button>
 ${A.aiKeySaved?`<button class="btn small ghost" id="testAiKey">اختبار المفتاح</button>
 <button class="btn small danger" id="clearAiKey">مسح المفتاح</button>`:""}
 <p id="aiTestMsg"></p>
 <p>المفتاح يُحفظ في قاعدة بياناتك ولا يظهر للعملاء. لا ترسله في المحادثة.
 مفتاح Gemini يُنشأ من <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>.</p>
 <h3>صور إضافية مجانية — Cloudflare Workers AI</h3>
 <p>من صورة منتج واحدة تُولَّد صور إضافية لصفحة الهبوط (استعمال، تفاصيل،
 عرض أنيق، ألوان) مجاناً بحصة يومية. أنشئ حساباً مجانياً في
 <a href="https://dash.cloudflare.com" target="_blank" rel="noopener">Cloudflare</a>،
 ثم AI ← Workers AI ← Use REST API ← Create a Workers AI API Token،
 والصق Account ID والتوكن هنا. لا ترسلهما في المحادثة.</p>
 <div class="row"><label>Cloudflare Account ID</label>
 <input id="setCfAccount" dir="ltr" autocomplete="off"
 placeholder="${A.cfSaved?"•••••••• (محفوظ — اكتب جديداً للتبديل)":"الصق Account ID هنا"}"></div>
 <div class="row"><label>Cloudflare API Token</label>
 <input id="setCfToken" type="password" dir="ltr" autocomplete="off"
 placeholder="${A.cfSaved?"•••••••• (محفوظ — اكتب جديداً للتبديل)":"الصق التوكن هنا"}"></div>
 <p class="${A.cfSaved?"ok":""}">${A.cfSaved?"Cloudflare محفوظ ✓ — توليد الصور الإضافية مفعّل":"لا يوجد Cloudflare محفوظ بعد — الصور الإضافية معطّلة"}</p>
 <button class="btn" id="saveCfKey">حفظ Cloudflare</button>
 ${A.cfSaved?`<button class="btn small ghost" id="testCfKey">اختبار Cloudflare</button>`:""}
 <p id="cfTestMsg"></p>
 ${A.cfSaved?`<button class="btn small danger" id="clearCfKey">مسح Cloudflare</button>`:""}
 </div>`;
}
async function aiTestKey(){
 const {data:rows}=await sb.from("settings").select("key,value")
  .in("key",["ai_api_key","ai_provider","ai_model"]);
 const cfg=Object.fromEntries((rows||[]).map(r=>[r.key,(r.value||"").trim()]));
 const key=cfg.ai_api_key||"";
 if(!key) throw new Error("لا يوجد مفتاح محفوظ");
 const provider=cfg.ai_provider||(/^(AIza|AQ\.)/.test(key)?"gemini":"openai");
 const model=cfg.ai_model||(provider==="gemini"?"gemini-3.8-flash":"gpt-4o-mini");
 if(provider==="gemini"){
  const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+
   encodeURIComponent(model)+":generateContent",{method:"POST",
   headers:{"Content-Type":"application/json","x-goog-api-key":key},
   body:JSON.stringify({contents:[{parts:[{text:"Reply with exactly: OK"}]}]})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error("Gemini HTTP "+res.status+
   (data.error&&data.error.message?": "+String(data.error.message).slice(0,220):""));
  return "Gemini ("+model+")";
 }
 const res=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",
  headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},
  body:JSON.stringify({model,messages:[{role:"user",content:"Reply with exactly: OK"}]})});
 const data=await res.json().catch(()=>({}));
 if(!res.ok) throw new Error("OpenAI HTTP "+res.status+
  (data.error&&data.error.message?": "+String(data.error.message).slice(0,220):""));
 return "OpenAI ("+model+")";
}
function bindAiKeyForm(rerender){
 const providerEl=document.getElementById("setAiProvider");
 const modelEl=document.getElementById("setAiModel");
 if(providerEl&&modelEl) providerEl.onchange=()=>{
  const defaults={gemini:"gemini-3.8-flash",openai:"gpt-4o-mini"};
  if(!modelEl.value.trim()||Object.values(defaults).includes(modelEl.value.trim()))
   modelEl.value=defaults[providerEl.value]||defaults.gemini;
 };
 const save=document.getElementById("saveAiKey");
 if(save) save.onclick=async()=>{
  const input=document.getElementById("setAiKey"), value=input.value.trim();
  const provider=providerEl?providerEl.value:"gemini";
  const model=(modelEl?modelEl.value.trim():"")||(provider==="gemini"?"gemini-3.8-flash":"gpt-4o-mini");
  if(!value&&!A.aiKeySaved){alert("الصق مفتاح API أولاً");return;}
  const rows=[{key:"ai_provider",value:provider},{key:"ai_model",value:model}];
  if(value) rows.push({key:"ai_api_key",value});
  const {error}=await sb.from("settings").upsert(rows);
  input.value="";
  if(error){alert("لم يُحفظ المفتاح: "+error.message);return;}
  A.aiKeySaved=true; A.aiProvider=provider; A.aiModel=model;
  A.settings.ai_provider=provider; A.settings.ai_model=model;
  alert("تم حفظ مفتاح الذكاء الاصطناعي ✓\nالآن اذهب إلى صفحات الهبوط وولّد صفحة من صورة المنتج.");
  rerender(); };
 const test=document.getElementById("testAiKey");
 if(test) test.onclick=async()=>{
  const msg=document.getElementById("aiTestMsg");
  test.disabled=true; if(msg){msg.textContent="جاري اختبار المفتاح…";msg.className="";}
  try{ const who=await aiTestKey();
   if(msg){msg.textContent="المفتاح يعمل ✓ — "+who;msg.className="ok";}
  }catch(e){ if(msg){msg.textContent="المفتاح لم يعمل: "+e.message;msg.className="err";} }
  test.disabled=false; };
 const saveCf=document.getElementById("saveCfKey");
 if(saveCf) saveCf.onclick=async()=>{
  const acc=document.getElementById("setCfAccount").value.trim();
  const tok=document.getElementById("setCfToken").value.trim();
  if(!acc||!tok){alert("الصق Account ID والتوكن معاً أولاً");return;}
  const {error}=await sb.from("settings").upsert([
   {key:"cf_account_id",value:acc},{key:"cf_api_token",value:tok}]);
  if(error){alert("لم يُحفظ Cloudflare: "+error.message);return;}
  A.cfSaved=true;
  alert("تم حفظ Cloudflare ✓\nالآن ولّد صفحة هبوط وستخرج صور إضافية من صورة المنتج.");
  rerender(); };
 const testCf=document.getElementById("testCfKey");
 if(testCf) testCf.onclick=async()=>{
  const msg=document.getElementById("cfTestMsg");
  testCf.disabled=true; if(msg){msg.textContent="جاري اختبار Cloudflare…";msg.className="";}
  try{
   const {data,error}=await sb.functions.invoke("ai-images",{body:{action:"test"}});
   if(error||!data||!data.ok){
    let detail=(data&&data.error)||"";
    if(!detail&&error&&error.context){
     try{ detail=(await error.context.clone().json()).error||""; }catch(_){}
    }
    throw new Error(detail||(error&&error.message)||"فشل الاختبار");
   }
   if(msg){msg.textContent="Cloudflare يعمل ✓ — توليد الصور جاهز";msg.className="ok";}
  }catch(e){ if(msg){msg.textContent="Cloudflare لم يعمل: "+e.message;msg.className="err";} }
  testCf.disabled=false; };
 const clearCf=document.getElementById("clearCfKey");
 if(clearCf) clearCf.onclick=async()=>{
  if(!confirm("هل تحذف مفاتيح Cloudflare؟ تتوقف الصور الإضافية."))return;
  const {error}=await sb.from("settings").delete()
   .in("key",["cf_account_id","cf_api_token"]);
  if(error){alert("لم يُحذف: "+error.message);return;}
  A.cfSaved=false; rerender(); };
 const clear=document.getElementById("clearAiKey");
 if(clear) clear.onclick=async()=>{
  if(!confirm("هل تحذف مفتاح الذكاء الاصطناعي؟ يعود التوليد إلى القالب الذكي."))return;
  const {error}=await sb.from("settings").delete().eq("key","ai_api_key");
  if(error){alert("لم يُحذف المفتاح: "+error.message);return;}
  A.aiKeySaved=false; rerender(); };
}
function tabShipping(){
 const shipped=A.orders.filter(x=>x.tracking).length;
 adminShell("shipping", `<h1 class="adminH">التوصيل والشحن</h1>
 <div class="stats">
 <div class="stat"><b>${A.dhdTokenSaved?"مرتبطة ✓":"غير مرتبطة"}</b>شركة DHD</div>
 <div class="stat"><b>${shipped}</b>طرد ترسل بـDHD</div>
 <div class="stat"><b>55</b>ولاية بأسعار حية</div>
 <div class="stat"><b>${fmt(RETURN_FEE)}</b>رسم الإرجاع للطرد</div></div>
 ${dhdTokenCard()}
 ${whatsappCard()}
 ${aiKeyCard()}
 <div class="opCard"><h2>كيف يعمل الإرسال</h2>
 <p>1) أكّد الطلب مع العميل بالهاتف. 2) اضغط «إرسال لـDHD للموافقة» في الطلبات:
 يُنشأ الطلب في DHD دون تأكيد ويعود رقم التتبع، والحالة تبقى «مؤكد» والمخزون ينقص.
 3) ادخل لمنصة DHD ووافق عليها بنفسك قبل الشحن، وبعد ذلك بدّل حالتها لـ«تم الشحن» هنا.
 التأكيد التلقائي معطّل افتراضياً ولا يعمل إلا إذا فعّلته بنفسك في الأعلى.
 الولايات 50/54/56 توصيلها يدوي، والمكتب غير متوفر في بني عباس والمغير.</p></div>`);
 bindDhdTokenForm(tabShipping);
 bindWhatsappForm(tabShipping);
 bindAiKeyForm(tabShipping);
}

function ordersCsv(){
 const head=["id","created_at","customer_name","phone","wilaya_id","wilaya_name","commune","delivery_type","address","items","subtotal","delivery_fee","total","status","tracking"];
 const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const rows=A.orders.map(o=>head.map(k=>q(k==="items"
 ? (o.items||[]).map(i=>`${i.product} (${itemVariantText(i)}) x${i.qty}`).join(" + ") : o[k])).join(","));
 return "\ufeff"+head.join(",")+"\n"+rows.join("\n");
}
function tabApps(){
 const row=(ok,title,desc,href,label)=>`<article class="addonCard">
 <div class="addonTop"><b>${title}</b>
 <span class="badge ${ok?"riskLow":"riskMed"}">${ok?"مفعّل ✓":"جاهز للربط"}</span></div>
 <p>${desc}</p>
 ${href?`<a class="btn addonBtn" href="${href}">${label||"إعداد"}</a>`:""}</article>`;
 const px=k=>!!(A.settings[k]||"").trim();
 adminShell("apps", `<h1 class="adminH">الإضافات والتكاملات</h1><p>وسّع إمكانيات متجرك بربطه مع أدوات وخدمات احترافية.</p>
 <div class="opCard"><h2>التوصيل والطلبات</h2>
 ${row(A.dhdTokenSaved,"شركة التوصيل DHD",
 A.dhdTokenSaved?"إرسال مباشر للموافقة + مزامنة مراحل التتبع":"ضع مفتاح DHD API لكي ترسل الطلبات مباشرة",
 "#/admin/shipping","التوصيل والشحن")}
 ${row(true,"واتساب المتجر (يدوي)","+"+esc(A.settings.whatsapp||WA)+" — تأكيد وإشعار وصول برسائل جاهزة ترسلها بنفسك","#/admin/settings","الإعدادات")}
 ${row(A.waApiTokenSaved,"WhatsApp Business API (تلقائي)",
 A.waApiTokenSaved?"إشعار الوصول التلقائي مهيأ":"اختياري — يحتاج حساب Meta وقالباً معتمداً","#/admin/shipping","الإعداد")}
 </div>
 <div class="opCard"><h2>الإعلانات والتتبع</h2>
 ${row(px("meta_pixel_id"),"Meta Pixel (فيسبوك/إنستغرام)","قياس المشاهدة والطلب من إعلانات فيسبوك","#/admin/pixels","البكسلات")}
 ${row(px("tiktok_pixel_id"),"TikTok Pixel","قياس تحويل إعلانات تيك توك","#/admin/pixels","البكسلات")}
 ${row(px("google_measurement_id"),"Google (GA4 / Ads)","قياس الزيارات والتحويل من قوقل","#/admin/pixels","البكسلات")}
 ${row(px("snapchat_pixel_id"),"Snapchat Pixel","قياس تحويل إعلانات سناب","#/admin/pixels","البكسلات")}
 ${row(px("pinterest_pixel_id"),"Pinterest Tag","قياس تحويل إعلانات Pinterest","#/admin/pixels","البكسلات")}
 ${row(px("x_pixel_id"),"X Pixel","قياس تحويل إعلانات X","#/admin/pixels","البكسلات")}
 ${row(px("linkedin_partner_id"),"LinkedIn Insight Tag","قياس تحويل إعلانات LinkedIn","#/admin/pixels","البكسلات")}
 ${row(px("gtm_id"),"Google Tag Manager","حاوية وسوم GTM لأحداث المتجر","#/admin/pixels","البكسلات")}
 ${row(px("turnstile_site_key"),"Cloudflare Turnstile","تحقق أقوى ضد الروبوتات (اختياري، فوق السؤال الحسابي)","#/admin/spam-protection","الحماية")}
 </div>
 <div class="opCard"><h2>المنصة والبيانات</h2>
 ${row(true,"Supabase","قاعدة بياناتك: طلبات، منتجات، إعدادات، صور وفيديو","#/admin/import","نسخ احتياطي")}
 ${row(true,"Vercel + GitHub","نشر المتجر — كل تحديث في الكود ينشر وحده","#/admin/domains","رابط المتجر")}
 ${row(A.aiKeySaved,"الذكاء الاصطناعي (صفحات الهبوط)",
 A.aiKeySaved?"التوليد بنموذج لغوي من صورة المنتج":"دون مفتاح: توليد ذكي بقالب من بيانات المنتج","#/admin/settings","الإعدادات")}
 </div>
 <div class="opCard"><h2>الدفع والعملات والتوصيل اليدوي</h2>
 ${row(paymentMethodsCfg().cod,"الدفع عند الاستلام","مفعّل في صفحة الطلب","#/admin/payment-methods","طرق الدفع")}
 ${row(paymentMethodsCfg().bank,"تحويل بنكي / CCP","يظهر للعميل ويُؤكد عبر واتساب","#/admin/payment-methods","الإعداد")}
 ${row((parseJsonSetting("delivery_companies",[])).length>0,"شركات توصيل يدوية",
 (parseJsonSetting("delivery_companies",[])).length+" شركة مسجلة دون API","#/admin/delivery-companies","الشركات")}
 ${row((parseJsonSetting("seo_redirects",[])).length>0,"إعادة توجيه SEO","روابط قديمة إلى روابط جديدة","#/admin/redirects","الإعداد")}
 </div>
 <div class="opCard"><h2>إشعارات البريد للزبائن</h2>
 <p>عند كل طلب يصلك إشعار في بريدك، ويصل الزبون تأكيد إن ترك بريده.
 المشتركون بموافقتهم يصلهم إعلان المنتجات الجديدة من هنا.</p>
 <div class="row"><label>نص إعلان منتج جديد</label>
 <textarea id="announceText" rows="3" placeholder="مثال: وصلت تشكيلة جديدة…"></textarea></div>
 <button type="button" class="btn" id="announceSend">إرسال للمشتركين</button>
 <p id="announceMsg" role="status"></p></div>
 <div class="opCard"><h2>Webhooks ومفاتيح API</h2>
 <p class="emptyState">قريباً — غير مفعّل بعد بصراحة. لا توجد مفاتيح API للمنصة
 ولا توجد Webhooks خارجية الآن، أي لا نعطيك مفتاحاً وهمياً لا يعمل.</p>
 <p>ما يعمل الآن: تصدير CSV/Google Sheets من <a href="#/admin/import">الاستيراد والتصدير</a>،
 وربط DHD والبكسلات وواتساب من الأعلى. عند الحاجة الحقيقية (محاسبة/CRM)،
 تُبنى Webhooks كدالة خادم موقعة بمفتاح سري لديك في Supabase.</p></div>
 <div class="opCard"><h2>تكاملات أخرى</h2>
 <p class="emptyState">قريباً — غير مفعّل بعد: شركات توصيل أخرى فقط DHD،
 الدفع الإلكتروني، وربط المحاسبة. لا توجد اشتراكات مخفية هنا.</p></div>`);
}
/* نسخ احتياطي كامل (دون أسرار) + استرجاع */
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
 customers:customerAgg(), expenses:A.expenses, discounts:A.discounts, teamMembers:A.teamMembers||[], giftCards:A.giftCards||[], inventoryLocations:A.invLocations||[], stockTransfers:A.stockTransfers||[],
 landings:A.landings, reviews:A.reviews, settings}, null, 2);
}
function productsCsv(){
 const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const head=["id","name","price","category","active","video_url"];
 return "\ufeff"+head.join(",")+"\n"+
 A.prods.map(p=>head.map(k=>q(p[k])).join(",")).join("\n");
}
async function restoreBackup(data){
 if (!data || data.app!=="lil-shopping") throw new Error("ملف ليس نسخة LILMA");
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
 if (error) throw new Error("الطلبات: "+error.message);
 done.push(rows.length+" طلب");
 }
 return done;
}
function tabImport(){
 adminShell("import", `<h1 class="adminH">الاستيراد والتصدير</h1>
 <div class="opCard"><h2>نسخ احتياطي كامل</h2>
 <p>نزّل نسخة من طلباتك ومنتجاتك وعملاءك وإعداداتك (دون مفاتيح سرية —
 مفتاح DHD وAI وواتساب لا يدخلان في النسخة أبداً). اتركها لديك،
 وإذا حدث مشكلة استعودها من هنا.</p>
 <div class="toolbar">
 <button class="btn" id="backupJson">تنزيل نسخة JSON كاملة</button>
 <button class="btn ghost" id="backupOrdersCsv">طلبات CSV</button>
 <button class="btn ghost" id="backupProductsCsv">منتجات CSV</button>
 <button class="btn ghost" id="sheetsCsv">Google Sheets CSV</button>
 <button class="btn ghost" id="customersCsv">عملاء CSV</button></div>
 <p><small>Google Sheets: نزّل الملف ثم في Sheets اختر File ← Import ← Upload.
 الملف مهيأ بأعمدة واضحة وتواريخ قابلة للفرز.</small></p>
 <h3>استرجاع من نسخة JSON</h3>
 <p>يعود المنتجات والألوان والطلبات (يغيّر الموجود بنفس الرقم، ما يحذف شيئاً).</p>
 <input type="file" id="restoreFile" accept=".json,application/json">
 <p id="restoreMsg"></p></div>
 <div class="opCard"><h2>تصدير الطلبات (CSV)</h2>
 <p>نزّل كل الطلبات في ملف يفتح في Excel.</p>
 <button class="btn" id="exportCsv">تنزيل CSV (${A.orders.length} طلب)</button></div>
 <div class="opCard"><h2>استيراد طلبات (CSV)</h2>
 <p>الأعمدة المطلوبة: customer_name, phone, wilaya_id, commune, delivery_type (desk/home), total.
 اختيارية: wilaya_name, address, subtotal, delivery_fee, items. الطلبات المستوردة تدخل بحالة «جديد».</p>
 <input type="file" id="importFile" accept=".csv,text/csv">
 <p id="importMsg"></p></div>
 <div class="opCard"><h2>مزامنة تلقائية مع Google Sheets</h2>
 <p>كل طلبية جديدة تدخل جدولك وحدها. الخطوات مرة واحدة:
 1) افتح جدول Google Sheets ← Extensions ← Apps Script.
 2) الصق الكود تحت واحفظ، ثم Deploy ← Web app ← Anyone.
 3) انسخ رابط النشر والصقه هنا واحفظ.</p>
 <textarea id="sheetsCode" rows="6" readonly dir="ltr">function doPost(e){var d=JSON.parse(e.postData.contents);var s=SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();s.appendRow([d.date,d.name,d.phone,d.wilaya,d.commune,d.delivery,d.address,d.items,d.subtotal,d.fee,d.total,d.status]);return ContentService.createTextOutput("ok");}</textarea>
 <div class="row"><label>رابط Apps Script (Web app URL)</label>
 <input id="sheetsWebhook" dir="ltr" value="${esc(A.settings.sheets_webhook||"")}"
 placeholder="https://script.google.com/macros/s/.../exec"></div>
 <div class="toolbar"><button class="btn" id="saveSheets">حفظ الرابط</button>
 <button class="btn ghost" id="testSheets">إرسال سطر تجريبي</button></div>
 <p id="sheetsMsg"></p></div>
 <div class="opCard"><h2>ملاحظة</h2>
 <p>الاستيراد يضيف طلبات جديدة فقط، لا يغيّر الطلبات الموجودة وما يحذف شيئاً.</p></div>`);
 document.getElementById("backupJson").onclick=()=>
 downloadFile("lil-shopping-backup-"+new Date().toISOString().slice(0,10)+".json", backupJSON());
 document.getElementById("backupOrdersCsv").onclick=()=>
 downloadFile("lil-shopping-orders.csv", ordersCsv(), "text/csv;charset=utf-8");
 document.getElementById("backupProductsCsv").onclick=()=>
 downloadFile("lil-shopping-products.csv", productsCsv(), "text/csv;charset=utf-8");
 document.getElementById("sheetsCsv").onclick=()=>
 downloadFile("lil-shopping-google-sheets.csv", ordersCsv(), "text/csv;charset=utf-8");
 document.getElementById("saveSheets").onclick=async()=>{
  const v=document.getElementById("sheetsWebhook").value.trim();
  const {error}=await sb.from("settings").upsert({key:"sheets_webhook",value:v});
  document.getElementById("sheetsMsg").textContent=
   error?"حدث خطأ في الحفظ":"تم حفظ رابط المزامنة ✓";
  if(!error)A.settings.sheets_webhook=v;};
 document.getElementById("testSheets").onclick=async()=>{
  await syncSheets({customer_name:"تجربة",phone:"0000000000",
   wilaya_name:"المسيلة",commune:"المسيلة",delivery_type:"home",
   address:"",items:[{product:"منتج تجريبي",qty:1}],
   subtotal:1000,delivery_fee:500,total:1500,status:"new"});
  document.getElementById("sheetsMsg").textContent=
   "أُرسل السطر التجريبي — تحقق من جدولك";};
 document.getElementById("customersCsv").onclick=()=>{
 const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const rows=customerAgg().map(c=>[c.name,c.phone,c.orders,c.delivered,c.spent,c.wilaya].map(q).join(","));
 downloadFile("lil-shopping-customers.csv",
 "\ufeffname,phone,orders,delivered,spent,wilaya\n"+rows.join("\n"),
 "text/csv;charset=utf-8");};
 document.getElementById("restoreFile").onchange=async e=>{
 const file=e.target.files[0]; if(!file) return;
 const msg=document.getElementById("restoreMsg");
 try {
 const data=JSON.parse(await file.text());
 const n=(data.orders||[]).length, p=(data.products||[]).length;
 if(!confirm("هل تستعود النسخة؟ "+p+" منتج و"+n+" طلب (الموجود بنفس الرقم يتغير)."))return;
 const done=await restoreBackup(data);
 await loadAdmin(); await loadData();
 msg.textContent="استُعادت النسخة ✓ "+done.join("، ");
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
 if(lines.length<2){msg.textContent="الملف فارغ أو دون صفوف.";return;}
 const split=l=>l.split(",").map(c=>c.trim().replace(/^"|"$/g,"").replace(/""/g,'"'));
 const head=split(lines[0]);
 const need=["customer_name","phone","wilaya_id","commune","delivery_type","total"];
 if(need.some(k=>!head.includes(k))){msg.textContent="أعمدة ناقصة: يجب "+need.join(", ");return;}
 const rows=lines.slice(1).map(l=>{const c=split(l),r={};
 head.forEach((h,i)=>r[h]=c[i]??"");
 return {customer_name:r.customer_name,phone:r.phone,wilaya_id:Number(r.wilaya_id)||0,
 wilaya_name:r.wilaya_name||WILAYAS[(Number(r.wilaya_id)||1)-1]||"",commune:r.commune,
 delivery_type:r.delivery_type==="desk"?"desk":"home",address:r.address||null,
 items:r.items?[{product:r.items,variant:"",qty:1,price:Number(r.subtotal)||Number(r.total)||0}]:[],
 subtotal:Number(r.subtotal)||Number(r.total)||0,delivery_fee:Number(r.delivery_fee)||0,
 total:Number(r.total)||0,status:"new"};})
 .filter(r=>r.customer_name&&r.phone&&r.wilaya_id&&r.commune&&r.total);
 if(!rows.length){msg.textContent="ما لقينا أي صف صالح للاستيراد.";return;}
 if(!confirm("تستورد "+rows.length+" طلب بحالة «جديد»؟"))return;
 const {error}=await sb.from("orders").insert(rows);
 if(error){msg.textContent="فشل الاستيراد: "+error.message;return;}
 await loadAdmin(); msg.textContent="تستوردت "+rows.length+" طلب ✓ اعرضها في الطلبات."; };
}


/* ===== صفحات الهبوط ===== */
const slugify = t => String(t||"").toLowerCase().trim()
 .replace(/[^a-z0-9\u0600-\u06FF]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60) || ("lp-"+Date.now().toString(36));
const landingUrl = slug => location.origin + location.pathname + "#/lp/" + slug;
const DEFAULT_LP_FAQ = [
 {q:"كيف أدفع؟", a:"الدفع عند الاستلام: تدفع عند وصول الطلب إليك."},
 {q:"كم تبلغ رسوم التوصيل؟", a:"تظهر رسوم التوصيل في استمارة الطلب بحسب ولايتك، إلى المكتب أو إلى المنزل."},
 {q:"متى تؤكدون الطلب؟", a:"سنتصل بك عبر الهاتف للتأكيد قبل إرسال الطلب."},
 {q:"هل يمكن الاستبدال إذا كان بالمنتج عيب أو وصل بلون خاطئ؟", a:"نعم، تواصل معنا عبر واتساب خلال 24 ساعة مع إرفاق صورة."}];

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
 const images = [...new Set([...(Array.isArray(lp.images)?lp.images:[]),
 ...variants.map(v=>v.image_url),...(prod?productGallery(prod):[])].filter(Boolean))];
 const groups=prod?normalizeOptionGroups(prod.option_groups,variants):[];
 const noShip=!!prod&&!isShippable(prod);
 /* اختيار صريح لكل مجموعة على حدة: لا اختيار مسبق */
 let sel={}, qty = 1, lpAB = null, lpGallerySel="", lpFormState={};
 const lpOptLine=prefix=>{ const line=(lp.benefits||[]).find(b=>String(b).startsWith(prefix));
 return line?String(line).slice(prefix.length).split(/[،,]/).map(x=>x.trim()).filter(Boolean):[]; };
 const lpColors=variants.length?[]:lpOptLine("الألوان المتوفرة:");
 const lpSizes=variants.length?[]:lpOptLine("المقاسات المتوفرة:");
 let selColor="", selSize="";
 const captureLpForm=()=>{ const f=document.getElementById("lpForm"); if(!f) return;
 lpFormState={}; f.querySelectorAll("input,select,textarea").forEach(el=>{
 if(!el.name) return;
 if(el.type==="radio"){ if(el.checked) lpFormState[el.name]=el.value; }
 else if(el.type==="checkbox") lpFormState[el.name]=el.checked;
 else lpFormState[el.name]=el.value; }); };
 const restoreLpForm=f=>{ Object.entries(lpFormState).forEach(([name,val])=>{
 f.querySelectorAll(`[name="${name}"]`).forEach(el=>{
 if(el.type==="radio") el.checked=el.value===val;
 else if(el.type==="checkbox") el.checked=!!val;
 else el.value=val; }); }); };
 const lpPick=()=>pickVariantByOptions(groups,variants,sel);
 pixel("ViewContent", {content_name:lp.title, value:price, currency:"DZD"});
 trackEvent("product_view", lp.product_id);
 const render = () => {
 const v = lpPick(); const chosen=!!(groups.every(g=>sel[g.key])&&v.id);
 if(chosen) qty=Math.max(1,Math.min(qty,Math.max(1,v.stock||1)));
 else qty=Math.max(1,Math.min(qty,10));
 const unitPrice=chosen&&Number(v.price)>0?Number(v.price):price;
 const hero = (lpGallerySel&&images.includes(lpGallerySel)?lpGallerySel:"")
 || (chosen&&v.image_url) || images[0] || EDITOR.identity.logo;
 const lpDesign=lpDesignOf(lp);
 const lpFeatureList=(lp.benefits||[]).filter(b=>
 !/^(الألوان المتوفرة|المقاسات المتوفرة):/.test(String(b))&&!String(b).startsWith("__design__:"));
 app.innerHTML = `<div class="lpWrap" style="${lpDesignStyle(lp)}">
 <div class="lpTopBar">🚚 توصيل إلى <span>58 ولاية</span> | 🤝 الدفع نقداً عند الاستلام</div>
 <section class="lpHero">
 <div class="lpImgBox"><span class="lpBadge">${esc(lpDesign.badge||"الدفع عند الاستلام ✨")}</span>
 ${galleryHTML(images,hero,lp.title)}</div>
 <div class="lpHeroInfo">
 <h1>${esc(lp.title)}</h1>
 ${lp.subtitle?`<p class="lpSub">${esc(lp.subtitle)}</p>`:""}
 <div class="lpPriceBox"><span class="lpPriceNow">${fmt(unitPrice)}</span>
 ${lp.old_price && lp.old_price>unitPrice?`<span class="oldPrice">${fmt(lp.old_price)}</span>
 <span class="lpDiscountTag">تخفيض -${Math.round((1-unitPrice/lp.old_price)*100)}%</span>`:""}</div>
 ${lpFeatureList.length?`<ul class="lpFeatures">${lpFeatureList.slice(0,5).map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}
 <button type="button" class="btn lpCta" id="lpHeroCta">اطلب الآن — الدفع عند الاستلام 🛍️</button>
 ${trustBadgesHTML()}
 </div></section>
 ${(lpDesign.problem||lpDesign.solution)?`<div class="lpCards" style="grid-template-columns:1fr 1fr">
 ${lpDesign.problem?`<div class="lpCard"><div class="lpCardIcon">😟</div><h3>المشكلة</h3><p>${esc(lpDesign.problem)}</p></div>`:""}
 ${lpDesign.solution?`<div class="lpCard"><div class="lpCardIcon">✅</div><h3>الحل</h3><p>${esc(lpDesign.solution)}</p></div>`:""}
 </div>`:""}
 ${(lpDesign.cards.length||lpFeatureList.length)?`<h2 class="lpSectionTitle">${esc(lpDesign.why_title||"لماذا هذا المنتج؟")}</h2>
 <div class="lpCards">${lpDesign.cards.length?lpDesign.cards.map(c=>`<div class="lpCard">
 <div class="lpCardIcon">${esc(c.icon)}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join("")
 :lpFeatureList.slice(0,3).map((b,i)=>`<div class="lpCard">
 <div class="lpCardIcon">${["✨","🛍️","📦"][i]||"✓"}</div><p>${esc(b)}</p></div>`).join("")}</div>`:""}
 ${lpLongSectionsHTML(lp,images,lpDesign,lpFeatureList)}
 ${variants.length?`${optionSelectorHTML(groups,variants,sel,"data-lpoptgroup")}
 ${chosen?`<p class="pdChosen ok">اخترت: ${esc(variantLabel(v))} — متوفر: ${v.stock} قطعة</p>`
 :`<p class="pdChosen">اختر ${groups.filter(g=>!sel[g.key]).map(g=>esc(g.name)).join(" ثم ")} قبل إتمام الطلب.</p>`}
 <div class="pdBuyBox">
 ${qtyStepperHTML(qty,chosen?v.stock:0,{minus:"lpMinus",plus:"lpPlus",input:"lpQty"})}
 <div class="pdTotals">
 <div><span>سعر القطعة</span><b>${fmt(unitPrice)}</b></div>
 <div><span>${esc(EDITOR.productLabels.quantity)}</span><b>× ${qty}</b></div>
 <div class="pdTotalLine"><span>المجموع دون التوصيل</span><b>${fmt(unitPrice*qty)}</b></div>
 </div>
 </div>`:`${(lpColors.length||lpSizes.length)?`<div class="pdOptions">
 ${lpColors.length?`<div class="optionGroup pdOptGroup"><div class="pdOptHead"><span>اختر اللون</span>
 ${selColor?`<b class="pdOptChosen">✓ ${esc(selColor)}</b>`:`<small class="pdOptPending">لم يتم الاختيار بعد</small>`}</div>
 <div class="pdPills">${lpColors.map(c=>`<button type="button" class="variantBtn ${selColor===c?"on":""}" data-lpcolor="${esc(c)}" aria-pressed="${selColor===c}">${colorDotHTML(c)}${esc(c)}</button>`).join("")}</div></div>`:""}
 ${lpSizes.length?`<div class="optionGroup pdOptGroup"><div class="pdOptHead"><span>اختر المقاس</span>
 ${selSize?`<b class="pdOptChosen">✓ ${esc(selSize)}</b>`:`<small class="pdOptPending">لم يتم الاختيار بعد</small>`}</div>
 ${lpColors.length&&!selColor?`<p class="err">اختر اللون أولاً، ثم اختر المقاس.</p>`:""}
 <div class="pdPills">${lpSizes.map(z=>`<button type="button" class="variantBtn ${selSize===z?"on":""}" data-lpsize="${esc(z)}" aria-pressed="${selSize===z}" ${lpColors.length&&!selColor?"disabled":""}>${esc(z)}</button>`).join("")}</div></div>`:""}
 ${(selColor||selSize)?`<p class="pdChosen ok">اخترت: ${esc([selColor?("اللون: "+selColor):"",selSize?("المقاس: "+selSize):""].filter(Boolean).join("، "))}</p>`:""}
 </div>`:""}<div class="pdBuyBox">
 ${qtyStepperHTML(qty,10,{minus:"lpMinus",plus:"lpPlus",input:"lpQty"})}
 <div class="pdTotals">
 <div><span>سعر القطعة</span><b>${fmt(unitPrice)}</b></div>
 <div><span>${esc(EDITOR.productLabels.quantity)}</span><b>× ${qty}</b></div>
 <div class="pdTotalLine"><span>المجموع دون التوصيل</span><b>${fmt(unitPrice*qty)}</b></div>
 </div>
 </div>`}
 ${lpDesign.how.length?`<h2 class="lpSectionTitle">كيف <span>يطلب؟</span></h2>
 <div class="lpCards">${lpDesign.how.map((h,i)=>`<div class="lpCard">
 <div class="lpCardIcon">${["1️⃣","2️⃣","3️⃣"][i]||"•"}</div><p>${esc(h)}</p></div>`).join("")}</div>`:""}
 <form id="lpForm" class="infoBox lpOrderSection"><div class="lpOrderHead">
 <h2>استمارة الطلب السريع</h2>
 <p>املأ معلوماتك وسيتم الاتصال بك لتأكيد الطلب قبل الإرسال</p></div>
 ${(variants.length||lpColors.length||lpSizes.length)?"":`<div class="row"><label>اللون والمقاس المطلوب (إن وجد)</label>
 <input name="lpOption" placeholder="مثال: أحمر، مقاس 40"></div>`}
 <div class="row"><label>${esc(EDITOR.checkoutLabels.name)}</label><input name="name" required></div>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.phone)}</label><input name="phone" required inputmode="tel" placeholder="مثال: 0550 12 34 56" dir="ltr" style="text-align:left"></div>
 ${emailFieldHTML()}
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.wilaya)}</label><select name="wilaya">
 <option value="">— اختر الولاية —</option>
 ${WILAYAS.map((w,i)=>`<option value="${i+1}">${i+1} — ${w}</option>`).join("")}</select></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.deliveryType)}</label><div class="radioRow">
 <label id="lpLblDesk"><input type="radio" name="dtype" value="desk">${esc(EDITOR.checkoutLabels.desk)} <span id="lpFeeDesk"></span></label>
 <label id="lpLblHome"><input type="radio" name="dtype" value="home">${esc(EDITOR.checkoutLabels.home)} <span id="lpFeeHome"></span></label></div></div>
 <div class="row" ${noShip?'style="display:none"':""}><label>${esc(EDITOR.checkoutLabels.commune)}</label>
 <select name="commune" disabled><option value="">اختر الولاية وطريقة التوصيل أولاً</option></select>
 <small id="lpHint"></small></div>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.address)}</label><input name="address"></div>
 ${checkoutFieldsHTML()}
 ${giftFieldHTML("lp")}
 <h3 class="sumTitle">${esc(EDITOR.checkoutLabels.summary)}</h3>
 <div class="summary liveSummary" id="lpSum" aria-live="polite"></div>
 ${inspectLineHTML()}
 ${antiBotHTML()}
 <p class="err" id="lpErr"></p>
 <button class="btn lpCta" type="submit" style="width:100%">${esc(EDITOR.checkoutLabels.submit)} ✔</button>
 <div class="lpTrustStrip"><span>🔒 بياناتك محمية</span><span>📦 الدفع عند الاستلام</span>
 <span>📞 تأكيد بالهاتف قبل الإرسال</span></div>
 <p style="text-align:center"><a target="_blank" rel="noopener"
 href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent("مرحباً، أود الاستفسار عن: "+lp.title)}">استفسر عبر واتساب</a></p>
 </form>
 ${(lp.faq||[]).length?`<div class="infoBox"><h2>أسئلة شائعة</h2>
 ${lp.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>`:""}
 <a class="btn lpSticky" href="#lpForm" id="lpStickyBtn">اطلب الآن — ${fmt(unitPrice*qty)}${qty>1?" ("+qty+" قطع)":""}${chosen?" — "+esc(variantLabel(v)):""}</a>
 </div>`;
 bindGallery(app,images,u=>{captureLpForm();lpGallerySel=u;render();});
 app.querySelectorAll("[data-lpoptgroup]").forEach(b=>b.onclick=()=>{
 captureLpForm();
 const key=b.dataset.lpoptgroup, gi=groups.findIndex(g=>g.key===key);
 sel[key]=b.dataset.optvalue;
 groups.slice(gi+1).forEach(g=>delete sel[g.key]);
 qty=1; lpGallerySel=""; render(); });
 app.querySelectorAll("[data-lpcolor]").forEach(b=>b.onclick=()=>{
 captureLpForm(); selColor=b.dataset.lpcolor; selSize=""; render(); });
 app.querySelectorAll("[data-lpsize]").forEach(b=>b.onclick=()=>{
 captureLpForm(); selSize=b.dataset.lpsize; render(); });
 const minus=document.getElementById("lpMinus"), plus=document.getElementById("lpPlus"),
 qtyIn=document.getElementById("lpQty"), lpMax=chosen?v.stock:10;
 if(minus) minus.onclick=()=>{captureLpForm();qty=Math.max(1,qty-1);render();};
 if(plus) plus.onclick=()=>{captureLpForm();qty=Math.min(lpMax,qty+1);render();};
 if(qtyIn) qtyIn.onchange=()=>{captureLpForm();
 qty=Math.max(1,Math.min(lpMax,parseInt(qtyIn.value,10)||1));render();};
 const scrollToLpForm=e=>{e.preventDefault();
 document.getElementById("lpForm").scrollIntoView({behavior:"smooth"});};
 document.getElementById("lpStickyBtn").onclick=scrollToLpForm;
 const heroCta=document.getElementById("lpHeroCta");
 if(heroCta) heroCta.onclick=scrollToLpForm;
 const f=document.getElementById("lpForm"), err=document.getElementById("lpErr");
 lpAB=initAntiBot(f, lpAB);
 let lpCheckoutFired=false;
 f.addEventListener("focusin",()=>{ if(lpCheckoutFired) return; lpCheckoutFired=true;
 pixel("InitiateCheckout",{content_name:lp.title, value:unitPrice*qty, currency:"DZD"});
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
 selC.innerHTML=`<option value="">${!wid?"اختر الولاية أولاً":!dtype2?"اختر طريقة التوصيل":"— اختر البلدية —"}</option>`+
 communeNames.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("");
 if(communeNames.includes(prev)) selC.value=prev;
 document.getElementById("lpHint").textContent=wid&&dtype2&&all.length
 ?(dtype2==="desk"?communeNames.length+" بلدية يتوفر فيها مكتب توصيل في هذه الولاية"
 :communeNames.length+" بلدية في هذه الولاية")
 :(wid&&!fees?"التوصيل إلى هذه الولاية يتم يدوياً، وسيُؤكد السعر معك عبر واتساب":"");
 const sub=unitPrice*qty;
 const feeCalc=deliveryFeeCalc(noShip?0:(fees&&dtype2?(dtype2==="desk"?fees[1]:fees[0]):null),
 sub,(Number(prod&&prod.weight)||0)*qty);
 const fee=feeCalc.fee;
 document.getElementById("lpSum").innerHTML=
 `<div><span>${esc(lp.title)}${chosen?" — "+esc(variantLabel(v)):(selColor||selSize)?" — "+esc([selColor?("اللون: "+selColor):"",selSize?("المقاس: "+selSize):""].filter(Boolean).join("، ")):(variants.length||lpColors.length||lpSizes.length)?" — لم يتم اختيار كل الخيارات بعد":""} × ${qty}</span><b>${fmt(sub)}</b></div>
 <div><span>${esc(EDITOR.checkoutLabels.delivery)}${feeCalc.weightExtra?` (منه رسم وزن ${fmt(feeCalc.weightExtra)})`:""}</span><b>${fee===null?"يُؤكد عبر واتساب":feeCalc.free?"مجاني 🎉":fmt(fee)}</b></div>`+
 (giftAmountFor(sub+(fee||0))?`<div><span>بطاقة هدية ${esc(appliedGift.code)}</span><b>−${fmt(giftAmountFor(sub+(fee||0)))}</b></div>`:"")+
 `<div class="total"><span>${esc(EDITOR.checkoutLabels.total)}${giftAmountFor(sub+(fee||0))?" بعد بطاقة الهدية":""}</span><b>${fee===null?fmt(Math.max(0,sub-giftAmountFor(sub)))+" + التوصيل":fmt(sub+fee-giftAmountFor(sub+fee))}</b></div>`;
 return {wid,dtype:dtype2,fee,sub};
 }
 const captureLp=()=>saveIncomplete(el("name").value,el("phone").value,
 [{product:lp.title,variant:chosen?variantLabel(v):"",qty,price:unitPrice}],
 unitPrice*qty,"landing:"+slug);
 el("phone").addEventListener("change",captureLp);
 el("name").addEventListener("change",captureLp);
 el("wilaya").onchange=()=>{el("commune").value="";refresh();};
 f.querySelectorAll('input[name="dtype"]').forEach(r=>r.onchange=()=>{el("commune").value="";refresh();});
 restoreLpForm(f);
 bindGiftField("lp",rerender=>{captureLpForm();render();});
 refresh();
 if(lpFormState.commune){ el("commune").value=lpFormState.commune; refresh(); }
 f.onsubmit=async e=>{
 e.preventDefault(); err.textContent="";
 const {wid,dtype,fee,sub}=refresh();
 const name=el("name").value.trim(), phone=el("phone").value.replace(/[\s-]/g,""),
 commune=el("commune").value;
 const vErr=validateCustomer(name,phone,el("address").value,noShip?"digital":dtype);
 if(vErr){err.textContent=vErr;return;}
 if(!noShip&&(!wid||!dtype)){err.textContent="اختر الولاية وطريقة التوصيل";return;}
 if(!noShip&&(!commune||(communeNames.length&&!communeNames.includes(commune)))){
 err.textContent="اختر بلدية من القائمة";return;}
 const custom=collectCustomFields(f);
 if(custom.missing){err.textContent="املأ حقل: "+custom.missing;return;}
 const email=el("email").value.trim();
 if(!emailOk(email)){err.textContent="البريد الإلكتروني غير صحيح — صححه أو اتركه فارغاً";return;}
 if(variants.length&&!chosen){err.textContent="اختر كل الخيارات أولاً قبل إتمام الطلب";
 const h=document.getElementById("variantHint"); if(h)h.scrollIntoView({behavior:"smooth",block:"center"}); return;}
 if(variants.length&&v.stock<qty){err.textContent="نفد مخزون هذه التركيبة";return;}
 if(lpColors.length&&!selColor){err.textContent="اختر اللون أولاً قبل إتمام الطلب";return;}
 if(lpSizes.length&&!selSize){err.textContent="اختر المقاس أولاً قبل إتمام الطلب";return;}
 if(!await verifyAntiBot(f,err,phone+"|"+(sub+(fee||0))))return;
 const guard=await orderGuard(f,err,{name,phone,address:el("address").value.trim(),
 delivery_type:noShip?productType(prod):dtype,total:sub+(fee||0),source:"landing:"+slug});
 if(!guard.ok)return;
 const lpBtn=f.querySelector('button[type="submit"]');
 if(lpBtn){if(lpBtn.dataset.submitting)return;lpBtn.dataset.submitting="1";
 lpBtn.disabled=true;lpBtn.textContent="جاري إرسال الطلب…";}
 const grossTotal=sub+(fee||0);
 const orderRef=makeOrderRef();
 const giftRes=await redeemGift(grossTotal,orderRef);
 if(!giftRes.ok){err.textContent=giftRes.message;
  if(lpBtn){delete lpBtn.dataset.submitting;lpBtn.disabled=false;
   lpBtn.textContent=EDITOR.checkoutLabels.submit;}return;}
 const giftAmt=giftRes.amount||0,total=grossTotal-giftAmt;
 const order={customer_name:name,phone,customer_email:email||null,wilaya_id:noShip?null:wid,
 wilaya_name:noShip?null:WILAYAS[wid-1],commune:noShip?null:commune,
 delivery_type:noShip?productType(prod):dtype,address:el("address").value.trim()||null,
 custom_fields:custom.fields, payment_method:(f.querySelector('input[name="paymethod"]:checked')||{}).value||"cod",
 items:[{product:prod?prod.name:lp.title,product_type:prod?productType(prod):"physical",variant:chosen?optionsName(v.options):lpOption,options:chosen?v.options:[],color:chosen?v.color:selColor,size:chosen?v.size:selSize,variant_id:v.id||null,qty,price:unitPrice}],
 subtotal:sub,delivery_fee:fee||0,total,gift_code:giftAmt?appliedGift.code:null,
 gift_amount:giftAmt,status:"new",
 risk_score:Math.max(clientRisk(name,phone,el("address").value,dtype).score,Number(guard.risk)||0),
 risk_reasons:[...clientRisk(name,phone,el("address").value,dtype).reasons,...(guard.reasons||[])].join("، ")||null,
 utm:{...utmParams(),landing:slug,ref:orderRef,...(giftAmt?{gift_code:appliedGift.code,gift_amount:giftAmt}:{})}};
 let saved=false;
 if(sb){let {error}=await sb.from("orders").insert(order);
 if(error){const o2={...order};delete o2.custom_fields;delete o2.risk_score;delete o2.risk_reasons;delete o2.customer_email; delete o2.payment_method;
 delete o2.gift_code;delete o2.gift_amount;
 if(noShip){o2.wilaya_id=28;o2.wilaya_name=WILAYAS[27];o2.commune="رقمي/خدمة";o2.delivery_type="desk";}
 ({error}=await sb.from("orders").insert(o2));}
 saved=!error; if(error)console.error(error);}
 if(!saved&&giftAmt)await refundGift(appliedGift.code,giftAmt,orderRef);
 abMarkOrdered(phone+"|"+total); syncSheets(order); notifyEmail(order);
 pixel("Purchase",{value:total,currency:"DZD"}); trackEvent("order",lp.product_id);
 const msg=["طلب جديد — LILMA (صفحة هبوط)",
 `• ${lp.title}${chosen?" ("+variantLabel(v)+")":lpOption?" ("+lpOption+")":""} × ${qty} — ${fmt(sub)}`,
 `الاسم: ${name}`,`الهاتف: ${phone}`,`الولاية: ${wid} ${order.wilaya_name}`,
 `البلدية: ${commune}`,
 `التوصيل: ${dtype==="desk"?"إلى المكتب":"إلى المنزل"}${fee===null?" (سيُؤكد السعر)":" — "+fmt(fee)}`,
 order.address?`العنوان: ${order.address}`:"",
 giftAmt?`بطاقة هدية: −${fmt(giftAmt)} (المتبقي في البطاقة ${fmt(appliedGift.balance)})`:"",
 `المجموع عند الاستلام: ${fee===null?fmt(Math.max(0,sub-giftAmt))+" + التوصيل":fmt(total)}`,
 `رمز تتبع الطلب: ${orderRef}`].filter(Boolean).join("\n");
 app.innerHTML=`<h1>وصلنا طلبك، شكراً لك ${esc(name)} 🌸</h1>
 ${(chosen||lpOption)?`<div class="summary"><div><span>${esc(lp.title)} — ${esc(chosen?variantLabel(v):lpOption)} × ${qty}</span><b>${fmt(sub)}</b></div></div>`:""}
 <p>${saved?"تم تسجيل طلبك في منصتنا.":""} سنتصل بك للتأكيد قبل الإرسال، والدفع عند الاستلام.</p>
 ${saved?trackQrHTML(orderRef):""}
 <p><a class="btn" target="_blank" rel="noopener"
 href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent(msg)}">أكد أيضاً عبر واتساب</a></p>
 <p><a href="#/track">تتبع طلبك من هنا</a> · <a href="#/">عد إلى المتجر</a></p>`;
 window.scrollTo(0,0);
 };
 };
 render();
}

/* توليد ذكي بقالب من بيانات المنتج (دون مفتاح AI) */
function sanitizeLpDesign(d){
 const hex=v=>/^#[0-9a-fA-F]{6}$/.test(String(v||""))?String(v):"";
 const txt=(v,n)=>String(v||"").trim().slice(0,n);
 const cards=Array.isArray(d&&d.cards)?d.cards.slice(0,6).map(c=>({
  icon:txt(c&&c.icon,4)||"✨",title:txt(c&&c.title,60),text:txt(c&&c.text,220)
 })).filter(c=>c.title||c.text):[];
 return {primary:hex(d&&d.primary)||"#8D4325",accent:hex(d&&d.accent)||"#C69C46",
  badge:txt(d&&d.badge,40),why_title:txt(d&&d.why_title,80),cards,
  problem:txt(d&&d.problem,300),solution:txt(d&&d.solution,300),
  story:txt(d&&d.story,600),
  how:Array.isArray(d&&d.how)?d.how.slice(0,3).map(x=>txt(x,160)).filter(Boolean):[]};
}
function lpDesignOf(lp){
 const line=(lp.benefits||[]).find(b=>String(b).startsWith("__design__:"));
 if(line){ try{ return sanitizeLpDesign(JSON.parse(String(line).slice(11))); }catch(e){} }
 return sanitizeLpDesign(null);
}
function lpDesignStyle(lp){
 const d=lpDesignOf(lp);
 return `--lp-primary:${d.primary};--lp-accent:${d.accent}`;
}
function generateLandingDraft(prod, imageUrl){
 const cat=prod.category||"";
 const benefits=[];
 if(prod.description) benefits.push(prod.description);
 benefits.push("الدفع عند الاستلام — لا تدفع إلا عند وصول الطلب إليك");
 benefits.push("التوصيل إلى المكتب أو إلى المنزل، ويظهر السعر الإجمالي قبل التأكيد");
 benefits.push("سنؤكد معك عبر الهاتف قبل الإرسال");
 if(cat) benefits.push("من تشكيلة "+cat+" في LILMA");
 const inStockVars=(prod.variants||[]).filter(v=>v.stock>0);
 if(inStockVars.length) benefits.push("متوفر الآن: "+inStockVars.map(v=>v.name).join("، "));
 return {id:slugify((prod._free?prod.name:prod.id)+"-"+Date.now().toString(36)),
 product_id:prod._free?null:prod.id,
 title:prod.name, subtitle:(prod.description||"")+" الدفع عند الاستلام والتوصيل إلى جميع الولايات.",
 price:prod.price, old_price:null, benefits,
 images:[imageUrl||((prod.variants||[])[0]||{}).image_url||prod.image_url||"assets/logo-lilma.png"].filter(Boolean),
 faq:DEFAULT_LP_FAQ, whatsapp:WA, published:false};
}
/* توليد صفحة هبوط بالذكاء الاصطناعي: Gemini أو OpenAI بمفتاح صاحب المتجر المحفوظ في الإعدادات */
function parseAiJson(text){
 const clean=String(text||"").replace(/```(?:json)?/gi,"").trim();
 const start=clean.indexOf("{"), end=clean.lastIndexOf("}");
 if(start<0||end<=start) throw new Error("رد الذكاء الاصطناعي ليس JSON صالحاً");
 return JSON.parse(clean.slice(start,end+1));
}
async function imagePartForGemini(imageUrl){
 if(!imageUrl) return null;
 const dataMatch=String(imageUrl).match(/^data:([^;]+);base64,(.+)$/s);
 if(dataMatch) return {inlineData:{mimeType:dataMatch[1],data:dataMatch[2]}};
 try{
  const res=await fetch(imageUrl);
  if(!res.ok) return null;
  const blob=await res.blob();
  if(!/^image\//.test(blob.type||"")) return null;
  const dataUrl=await new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result); reader.onerror=reject;
   reader.readAsDataURL(blob); });
  const m=String(dataUrl).match(/^data:([^;]+);base64,(.+)$/s);
  return m?{inlineData:{mimeType:m[1],data:m[2]}}:null;
 }catch(e){ return null; }
}
async function aiGenerateLanding(prod, imageUrl){
 const {data:rows}=await sb.from("settings").select("key,value")
  .in("key",["ai_api_key","ai_provider","ai_model"]);
 const cfg=Object.fromEntries((rows||[]).map(r=>[r.key,(r.value||"").trim()]));
 const key=cfg.ai_api_key||"";
 if(!key) throw new Error("مفتاح الذكاء الاصطناعي غير موجود في الإعدادات");
 const provider=cfg.ai_provider||(/^(AIza|AQ\.)/.test(key)?"gemini":"openai");
 const model=cfg.ai_model||(provider==="gemini"?"gemini-3.8-flash":"gpt-4o-mini");
 const variants=(prod.variants||[]).map(v=>v.name).filter(Boolean).join("، ");
 const fw={PAS:"استعمل إطار PAS: حدّد المشكلة، ضخّم ألمها، ثم قدّم المنتج كحل.",
  AIDA:"استعمل إطار AIDA: انتباه، اهتمام، رغبة، ثم دعوة للطلب.",
  BAB:"استعمل إطار BAB: حالة العميل قبل المنتج، حالته بعده، والجسر بينهما."}[prod._framework]||"";
 const len={long:"صفحة طويلة ومفصلة بست بطاقات وفقرة غنية وست فوائد وخمسة أسئلة.",
  medium:"صفحة متوسطة بأربع بطاقات وأربع فوائد وثلاثة أسئلة.",
  short:"صفحة قصيرة بثلاث بطاقات وثلاث فوائد وسؤالين."}[prod._length]||"";
 const prompt=fw+" "+len+" "+(prod._notes?"مواصفات صاحب المتجر: "+prod._notes+". ":"")+
  "اكتب صفحة هبوط بالعربية الفصحى وبصيغة أمر محايدة دون تمييز بين الجنسين لمنتج: "+prod.name+
 (prod.price>0?"، السعر "+prod.price+" دج":"، السعر غير محدد: اقترح سعر بيع مناسباً في الجزائر في suggested_price")+
 "، الوصف: "+(prod.description||"")+
 (variants?"، الخيارات المتوفرة: "+variants:"")+
 ". صمّم صفحة هبوط طويلة واحترافية بنفسك حسب صورة المنتج: اختر لوناً رئيسياً مطابقاً للمنتج ولوناً مميزاً مكملاً، وشارة قصيرة، وعنوان قسم، وست بطاقات مميزات، وفقرة تعريفية غنية، وست فوائد، وخمسة أسئلة شائعة. أعد JSON فقط دون شرح: {\"title\":\"...\",\"subtitle\":\"...\",\"suggested_price\":2900,\"design\":{\"primary\":\"#8D4325\",\"accent\":\"#C69C46\",\"badge\":\"...\",\"why_title\":\"...\",\"story\":\"...\",\"cards\":[{\"icon\":\"👜\",\"title\":\"...\",\"text\":\"...\"}],\"problem\":\"...\",\"solution\":\"...\",\"how\":[\"...\",\"...\",\"...\"]},\"benefits\":[\"...\",\"...\",\"...\",\"...\",\"...\",\"...\"],\"faq\":[{\"q\":\"...\",\"a\":\"...\"}]}"+
 " دون خصومات وهمية ودون وعود كاذبة، والدفع عند الاستلام، والتوصيل إلى المكتب أو المنزل."+
 " اذكر اختيار اللون، والمقاس إن كان للمنتج مقاس. لا تخترع مواصفات غير موجودة في الوصف أو الصورة.";
 let text="";
 if(provider==="gemini"){
  const parts=[{text:prompt}];
  const imagePart=await imagePartForGemini(imageUrl);
  if(imagePart) parts.push(imagePart);
  // النموذج الأساسي حصته المجانية صغيرة (نحو 20/يوم)؛ عند 429/503
  // ننتقل لنماذج Flash-Lite المجانية بحصة أكبر بكثير (نحو 500/يوم)
  const models=[...new Set([model.replace(/-lite$/,""),
   "gemini-3.5-flash-lite","gemini-3.1-flash-lite"])];
  let res=null,data={},lastStatus=0;
  for(const m of models){
   for(let attempt=0;attempt<2;attempt++){
    res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+
     encodeURIComponent(m)+":generateContent",{method:"POST",
     headers:{"Content-Type":"application/json","x-goog-api-key":key},
     body:JSON.stringify({contents:[{parts}],
      generationConfig:{responseMimeType:"application/json",temperature:0.7}})});
    data=await res.json().catch(()=>({}));
    if(res.ok) break;
    lastStatus=res.status;
    if(![429,500,503].includes(res.status)) break;
    await new Promise(r=>setTimeout(r,2000*(attempt+1)));
   }
   if(res&&res.ok) break;
   if(![429,500,503].includes(lastStatus)) break;
  }
  if(!res||!res.ok){
   if([429,503].includes(lastStatus))
    throw new Error("نموذج Gemini مشغول حالياً (HTTP "+lastStatus+") — أعد التوليد بعد دقيقة");
   throw new Error("Gemini HTTP "+lastStatus+
    (data.error&&data.error.message?": "+String(data.error.message).slice(0,180):""));
  }
  text=(((data.candidates||[])[0]||{}).content||{}).parts
   ? data.candidates[0].content.parts.map(p=>p.text||"").join("") : "";
 }else{
  const content=[{type:"text",text:prompt}];
  if(imageUrl) content.push({type:"image_url",image_url:{url:imageUrl}});
  const res=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",
   headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},
   body:JSON.stringify({model,messages:[{role:"user",content}],
    response_format:{type:"json_object"}})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error("OpenAI HTTP "+res.status+
   (data.error&&data.error.message?": "+String(data.error.message).slice(0,180):""));
  text=((data.choices||[])[0]||{}).message?data.choices[0].message.content:"";
 }
 const parsed=parseAiJson(text);
 const draft=generateLandingDraft(prod,imageUrl);
 const suggested=Math.round(Number(parsed.suggested_price)||0);
 return {...draft,price:prod.price>0?prod.price:(suggested>0?suggested:draft.price),
 _priceSuggested:!(prod.price>0)&&suggested>0,
 title:parsed.title||draft.title,subtitle:parsed.subtitle||draft.subtitle,
 benefits:["__design__:"+JSON.stringify(sanitizeLpDesign(parsed.design)),
 ...(Array.isArray(parsed.benefits)&&parsed.benefits.length?parsed.benefits:draft.benefits)],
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
 img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("تعذّرت قراءة الصورة — جرّب صورة JPG أو PNG"));}; img.src=url; });
}

let landingEdit=null; // مسودة/صفحة قيد التحرير
let landingAiError=""; // سبب فشل توليد الذكاء الاصطناعي إن حدث
let landingImgError=""; // سبب فشل الصور الإضافية إن حدث
function tabLandings(){
 if(landingEdit) return landingEditor();
 const list=A.landings||[];
 adminShell("landings", `<h1 class="adminH">صفحات الهبوط</h1>
 <div class="homeGrid">
 <div class="opCard"><h2>إنشاء بذكاء اصطناعي من منتج جديد</h2>
 <p>اكتب اسم المنتج وسعره وألوانه ومقاساته وارفع صورته فقط، والمنصة تولّد صفحة هبوط جاهزة بالعنوان والمزايا والأسئلة واستمارة الطلب.
 لا حاجة لإضافة المنتج إلى المتجر أولاً، والطلبات من الصفحة تدخل لوحتك.
 ${A.aiKeySaved?"مفتاح الذكاء الاصطناعي محفوظ ✓ ("+(A.aiProvider==="openai"?"OpenAI":"Gemini")+")."
 :"لا يوجد مفتاح ذكاء اصطناعي بعد: التوليد الحالي بقالب ذكي. أضف مفتاح Gemini من الإعدادات لتوليد أقوى من الصورة."}</p>
 ${A.aiKeySaved?"":`<p><a class="btn small" href="#/admin/settings">إضافة مفتاح Gemini من الإعدادات</a></p>`}
 <div class="row"><label>اسم المنتج</label>
 <input id="aiName" placeholder="مثال: طقم صلاة نسائي بالدانتيل"></div>
 <div class="row"><label>السعر (دج)</label>
 <input id="aiPrice" type="number" min="0" inputmode="numeric" placeholder="مثال: 2900"></div>
 <div class="row"><label>وصف قصير (اختياري)</label>
 <textarea id="aiDesc" rows="2" placeholder="القماش، الطول، ما يميز المنتج…"></textarea></div>
 <div class="row"><label>الألوان المتوفرة</label>
 <input id="aiColors" placeholder="مثال: بني، عنابي، أخضر"></div>
 <div class="row"><label>المقاسات المتوفرة</label>
 <input id="aiSizes" placeholder="مثال: 38، 40، 42 — أو مقاس موحد"></div>
 <div class="row"><label>صور المنتج</label>
 <input type="file" id="aiImage" accept="image/*" multiple>
 <div id="aiImagePreview" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div></div>
 <div class="row"><label>أو رابط صورة</label><input id="aiImageUrl" placeholder="https://..."></div>
 <div class="row"><label>أسلوب الإقناع</label><select id="aiFramework">
  <option value="PAS">PAS — المشكلة ثم الحل (الأقوى للبيع)</option>
  <option value="AIDA">AIDA — انتباه، اهتمام، رغبة، طلب</option>
  <option value="BAB">BAB — قبل المنتج وبعده</option></select></div>
 <div class="row"><label>طول الصفحة</label><select id="aiLength">
  <option value="long">طويلة ومفصلة (احترافية)</option>
  <option value="medium">متوسطة</option>
  <option value="short">قصيرة وسريعة</option></select></div>
 <div class="row"><label>مواصفات إضافية (اختياري)</label>
 <textarea id="aiNotes" rows="2" placeholder="مثال: ركّز على الراحة، التوصيل 58 ولاية، الدفع عند الاستلام"></textarea></div>
 <label style="display:flex;gap:8px;align-items:center;margin:10px 0">
 <input type="checkbox" id="aiGenImages" ${A.cfSaved?"checked":"disabled"}>
 ولّد صوراً إضافية من صورة المنتج (Cloudflare مجاناً)${A.cfSaved?"":" — أضف مفاتيح Cloudflare من الإعدادات أولاً"}</label>
 <button class="btn" id="aiGenerate">ولّد صفحة الهبوط</button>
 <p class="err" id="aiMsg"></p>
 <details style="margin-top:14px"><summary>أو ولّد من منتج موجود في المتجر</summary>
 <div class="row"><label>المنتج</label><select id="aiProduct">
 ${A.prods.map(p=>`<option value="${p.id}">${esc(p.name)} — ${fmt(p.price)}</option>`).join("")}</select></div>
 <button class="btn ghost" id="aiGenerateExisting">ولّد من هذا المنتج</button>
 </details></div>
 <div class="opCard"><h2>صفحة هبوط يدوية</h2>
 <p>اكتب كل شيء بنفسك: العنوان، السعر، المزايا، الصور، الأسئلة، والنشر.</p>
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
 :`<p class="emptyState">لا توجد صفحات هبوط بعد — ولّد واحدة من صورة منتجك ولا أنشئها يدوياً،
 وبعد ذلك ضع رابطها في إعلان فيسبوك.</p>`}
 </div>`);
 document.getElementById("manualLanding").onclick=()=>{
 landingAiError="";
 landingEdit={id:"",product_id:(A.prods[0]||{}).id||null,title:"",subtitle:"",
 price:(A.prods[0]||{}).price||0,old_price:null,benefits:[],images:[],
 faq:DEFAULT_LP_FAQ,whatsapp:WA,published:false,_new:true};
 tabLandings(); };
async function shrinkImageDataUrl(dataUrl,max=500){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{ const scale=Math.min(1,max/Math.max(img.width,img.height));
   const c=document.createElement("canvas");
   c.width=Math.max(1,Math.round(img.width*scale));
   c.height=Math.max(1,Math.round(img.height*scale));
   c.getContext("2d").drawImage(img,0,0,c.width,c.height);
   resolve(c.toDataURL("image/jpeg",0.85)); };
  img.onerror=()=>reject(new Error("تعذّرت قراءة الصورة"));
  img.src=dataUrl; });
}
async function generateExtraImages(prod,imageUrl,msg){
 const small=await shrinkImageDataUrl(imageUrl,500);
 const colors=(prod._colors||"").split(/[،,]/).map(x=>x.trim()).filter(Boolean);
 const scenes=[
  "Professional e-commerce lifestyle photo of exactly this product in real use, elegant bright setting, keep the product identical in shape, colour and details, no text, no watermark, no brand logos",
  "Close-up detail photo of exactly this product showing its material, stitching and finishing quality, soft studio light, keep the product identical, no text, no watermark, no brand logos",
  "Elegant flat-lay advertising photo of exactly this product on a warm cream background with soft shadows and minimal props, keep the product identical, no text, no watermark, no brand logos",
  colors.length>1
   ? "Professional product photo of exactly this product in the colour "+colors[1]+", clean studio background, keep the same shape and details, only change the colour, no text, no watermark, no brand logos"
   : "Professional product photo of exactly this product from a different angle on a clean studio background, keep the product identical, no text, no watermark, no brand logos",
 ];
 const out=[]; let lastErr="";
 for(let i=0;i<scenes.length;i++){
  if(msg) msg.textContent="جارٍ توليد الصور الإضافية… "+(i+1)+" من "+scenes.length;
  let done=false;
  for(let attempt=0;attempt<3&&!done;attempt++){
   const {data,error}=await sb.functions.invoke("ai-images",
    {body:{prompt:scenes[i],image:small}});
   if(!error&&data&&data.ok){
    out.push("data:image/jpeg;base64,"+data.image); done=true; break;
   }
   let detail=(data&&data.error)||"";
   if(!detail&&error&&error.context){
    try{ const body=await error.context.clone().json();
     detail=body.error||""; }catch(_){}
   }
   lastErr=detail||(error&&error.message)||"فشل توليد الصور";
   // رفض مؤقت من مرشح المحتوى (3030) أو خطأ خادم: إعادة المحاولة تنجح غالباً
   if(!/3030|HTTP 5\d\d/.test(lastErr)) break;
   if(msg) msg.textContent="جارٍ توليد الصور الإضافية… "+(i+1)+" من "+scenes.length+" (إعادة محاولة)";
  }
 }
 if(!out.length) throw new Error(lastErr||"فشل توليد الصور");
 return out;
}
 const runAiGenerate=async(prod,btn,msg)=>{
 btn.disabled=true; const oldText=btn.textContent;
 btn.textContent="جاري التوليد…"; msg.textContent="";
 try{
 let imageUrl=document.getElementById("aiImageUrl").value.trim();
 const files=[...document.getElementById("aiImage").files].slice(0,6);
 let uploadedImages=[];
 if(files.length){ uploadedImages=await Promise.all(files.map(f=>readImageFile(f)));
 imageUrl=uploadedImages[0]; }
 let draft=null; landingAiError=""; landingImgError="";
 if(A.aiKeySaved){
 try{ draft=await aiGenerateLanding(prod,imageUrl); }
 catch(e){ landingAiError=e.message; }
 }
 landingEdit={...(draft||generateLandingDraft(prod,imageUrl)),_new:true};
 if(prod._colors&&prod._sizes) landingEdit.benefits=[
 "الألوان المتوفرة: "+prod._colors,"المقاسات المتوفرة: "+prod._sizes,
 ...(landingEdit.benefits||[]).filter(b=>!/^(الألوان المتوفرة|المقاسات المتوفرة):/.test(b))];
 if(uploadedImages.length) landingEdit.images=[...uploadedImages,
 ...(landingEdit.images||[]).filter(i=>!uploadedImages.includes(i))];
 const genImagesEl=document.getElementById("aiGenImages");
 if(genImagesEl&&genImagesEl.checked&&imageUrl){
  try{
   const extra=await generateExtraImages(prod,imageUrl,msg);
   landingEdit.images=[...(landingEdit.images||[]),...extra];
  }catch(e){
   landingImgError=e.message;
  }
 }
 tabLandings();
 }catch(e){ msg.textContent="فشل التوليد: "+e.message;
 btn.disabled=false; btn.textContent=oldText; } };
 document.getElementById("aiGenerate").onclick=()=>{
 const msg=document.getElementById("aiMsg");
 const name=document.getElementById("aiName").value.trim();
 const price=Number(document.getElementById("aiPrice").value)||0;
 if(!name){msg.textContent="اكتب اسم المنتج أولاً.";return;}
 if(!price){msg.textContent="اكتب سعر المنتج أولاً.";return;}
 if(!document.getElementById("aiImage").files.length&&
 !document.getElementById("aiImageUrl").value.trim()){
 msg.textContent="ارفع صورة المنتج أولاً.";return;}
 const desc=document.getElementById("aiDesc").value.trim();
 const colors=document.getElementById("aiColors").value.trim();
 const sizes=document.getElementById("aiSizes").value.trim();
 if(!colors){msg.textContent="اكتب الألوان المتوفرة أولاً.";return;}
 if(!sizes){msg.textContent="اكتب المقاسات المتوفرة أولاً (أو مقاس موحد).";return;}
 const options="الألوان: "+colors+" — المقاسات: "+sizes;
 const prod={_free:true,id:"",name,price,category:"",variants:[],
 _colors:colors,_sizes:sizes,
 _framework:document.getElementById("aiFramework").value,
 _length:document.getElementById("aiLength").value,
 _notes:document.getElementById("aiNotes").value.trim(),
 description:[desc,options?"الخيارات المتوفرة: "+options:""].filter(Boolean).join("\n")};
 runAiGenerate(prod,document.getElementById("aiGenerate"),msg); };
 const existingBtn=document.getElementById("aiGenerateExisting");
 if(existingBtn) existingBtn.onclick=()=>{
 const msg=document.getElementById("aiMsg");
 const prod=A.prods.find(x=>x.id===document.getElementById("aiProduct").value);
 if(!prod){msg.textContent="أضف منتجاً إلى المتجر أولاً، أو اكتب منتجاً جديداً في الأعلى.";return;}
 runAiGenerate(prod,existingBtn,msg); };
 const aiImageInput=document.getElementById("aiImage");
 if(aiImageInput) aiImageInput.onchange=()=>{
 const box=document.getElementById("aiImagePreview"); if(!box)return;
 box.innerHTML=[...aiImageInput.files].slice(0,6).map(f=>
 `<img src="${URL.createObjectURL(f)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:10px">`).join(""); };
 app.querySelectorAll("[data-lpedit]").forEach(b=>b.onclick=()=>{
 landingEdit={...A.landings.find(x=>x.id===b.dataset.lpedit)}; tabLandings(); });
 app.querySelectorAll("[data-lppub]").forEach(b=>b.onclick=async()=>{
 const lp=A.landings.find(x=>x.id===b.dataset.lppub);
 const {error}=await sb.from("landings").update({published:!lp.published,
 updated_at:new Date().toISOString()}).eq("id",lp.id);
 if(error){alert("لم يتغير — شغّل schema v3 أولاً");return;}
 lp.published=!lp.published; tabLandings(); });
 app.querySelectorAll("[data-lpcopy]").forEach(b=>b.onclick=async()=>{
 const url=landingUrl(b.dataset.lpcopy);
 try{ await navigator.clipboard.writeText(url); alert("تنسخ الرابط ✓\n"+url); }
 catch(e){ prompt("انسخ الرابط:",url); } });
 app.querySelectorAll("[data-lpdel]").forEach(b=>b.onclick=async()=>{
 if(!confirm("تحذف صفحة الهبوط هذه نهائياً؟"))return;
 const {error}=await sb.from("landings").delete().eq("id",b.dataset.lpdel);
 if(error){alert("لم يُحذف");return;}
 A.landings=A.landings.filter(x=>x.id!==b.dataset.lpdel); tabLandings(); });
}
function lpLongSectionsHTML(lp,images,design,feats){
 const imgs=(images||[]).filter(Boolean);
 const caps=["المنتج أثناء الاستعمال","تفاصيل قريبة","عرض أنيق","لون آخر متوفر","زاوية أخرى"];
 const imgBlock=(src,i)=>src?`<section class="infoBox" style="padding:0;overflow:hidden">
  <img src="${esc(src)}" alt="" style="width:100%;display:block;aspect-ratio:4/5;object-fit:cover">
  <div style="padding:16px"><h3 class="lpSectionTitle" style="margin:0 0 8px">${esc(caps[i-1]||"المنتج")}</h3>
  ${feats[i]?`<p style="line-height:2;margin:0">✔ ${esc(feats[i])}</p>`:""}</div></section>`:"";
 return `
 ${design.story?`<section class="infoBox"><h2 class="lpSectionTitle">عن <span>المنتج</span></h2>
  <p style="line-height:2">${esc(design.story)}</p></section>`:""}
 ${imgBlock(imgs[1],1)}
 ${feats.length>5?`<section class="infoBox"><h2 class="lpSectionTitle">كل <span>المميزات</span></h2>
  <ul class="lpFeatures">${feats.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></section>`:""}
 ${imgBlock(imgs[2],2)}
 ${imgBlock(imgs[3],3)}
 ${imgBlock(imgs[4],4)}
 ${imgBlock(imgs[5],5)}
 <section class="infoBox"><h2 class="lpSectionTitle">لماذا <span>الطلب الآن؟</span></h2>
  <div class="lpCards">
   <div class="lpCard"><div class="lpCardIcon">📦</div><h3>الدفع عند الاستلام</h3><p>لا دفع مسبق — الدفع يكون عند وصول الطلب.</p></div>
   <div class="lpCard"><div class="lpCardIcon">🚚</div><h3>توصيل سريع</h3><p>التوصيل إلى المكتب أو إلى المنزل في جميع الولايات.</p></div>
   <div class="lpCard"><div class="lpCardIcon">📞</div><h3>تأكيد قبل الإرسال</h3><p>اتصال للتأكيد قبل إرسال الطلب، حتى يصل الطلب الصحيح.</p></div>
  </div></section>`;
}
function landingPreviewHTML(lp){
 const imgs=(lp.images||[]).filter(Boolean);
 const design=lpDesignOf(lp);
 const feats=(lp.benefits||[]).filter(b=>
 !/^(الألوان المتوفرة|المقاسات المتوفرة):/.test(String(b))&&!String(b).startsWith("__design__:"));
 return `<div class="opCard"><h2>معاينة الصفحة الواجدة</h2>
 <div class="lpWrap lpPreviewWrap" style="${lpDesignStyle(lp)}">
 <div class="lpTopBar">🚚 توصيل إلى <span>58 ولاية</span> | 🤝 الدفع نقداً عند الاستلام</div>
 <section class="lpHero">
 <div class="lpImgBox"><span class="lpBadge">${esc(design.badge||"الدفع عند الاستلام ✨")}</span>
 ${imgs.length?`<img src="${esc(imgs[0])}" alt="" style="width:100%;display:block">`:""}
 </div>${imgs.length>1?`<p style="text-align:center"><small>صور الصفحة: ${imgs.length} (الأصلية + ${imgs.length-1} مولّدة) — تظهر كاملة في أقسام الصفحة الطويلة بالأسفل</small></p>`:""}</div>
 <div class="lpHeroInfo">
 <h1>${esc(lp.title||"")}</h1>
 ${lp.subtitle?`<p class="lpSub">${esc(lp.subtitle)}</p>`:""}
 <div class="lpPriceBox"><span class="lpPriceNow">${lp.price?fmt(lp.price):"السعر يُحدد قبل النشر"}</span>
 ${lp.old_price&&lp.old_price>lp.price?`<span class="oldPrice">${fmt(lp.old_price)}</span>
 <span class="lpDiscountTag">تخفيض -${Math.round((1-lp.price/lp.old_price)*100)}%</span>`:""}</div>
 ${feats.length?`<ul class="lpFeatures">${feats.slice(0,5).map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}
 <button class="btn lpCta" type="button">اطلب الآن — الدفع عند الاستلام 🛍️</button>
 </div></section>
 ${(design.problem||design.solution)?`<div class="lpCards" style="grid-template-columns:1fr 1fr">
 ${design.problem?`<div class="lpCard"><div class="lpCardIcon">😟</div><h3>المشكلة</h3><p>${esc(design.problem)}</p></div>`:""}
 ${design.solution?`<div class="lpCard"><div class="lpCardIcon">✅</div><h3>الحل</h3><p>${esc(design.solution)}</p></div>`:""}
 </div>`:""}
 ${(design.cards.length||feats.length)?`<h2 class="lpSectionTitle">${esc(design.why_title||"لماذا هذا المنتج؟")}</h2>
 <div class="lpCards">${design.cards.length?design.cards.map(c=>`<div class="lpCard">
 <div class="lpCardIcon">${esc(c.icon)}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join("")
 :feats.slice(0,3).map((b,i)=>`<div class="lpCard">
 <div class="lpCardIcon">${["✨","🛍️","📦"][i]||"✓"}</div><p>${esc(b)}</p></div>`).join("")}</div>`:""}
 ${lpLongSectionsHTML(lp,imgs,design,feats)}
 ${(lp.faq||[]).length?`<div class="infoBox"><h2>أسئلة شائعة</h2>
 ${lp.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>`:""}
 <p style="text-align:center"><small>هذه معاينة فقط. عدّل في الأسفل، فعّل «منشورة» ثم احفظ ليظهر الرابط للعملاء.</small></p>
 </div></div>`;
}
function landingEditor(){
 const lp=landingEdit;
 adminShell("landings", `<h1 class="adminH">${lp._new?"صفحة هبوط جديدة":"تعديل صفحة الهبوط"}</h1>
 ${landingAiError?`<div class="summary"><p class="err">توليد الذكاء الاصطناعي لم يعمل: ${esc(landingAiError)}<br>هذه المسودة وُلّدت بالقالب الذكي بدلاً منه. تحقق من المفتاح والنموذج في الإعدادات، ثم أعد التوليد.</p></div>`:""}
 ${landingImgError?`<div class="summary"><p class="err">الصفحة تولّدت بالذكاء الاصطناعي ✓، لكن الصور الإضافية لم تتولد: ${esc(landingImgError)}<br>تحقق من مفاتيح Cloudflare في الإعدادات واضغط «اختبار Cloudflare»، ثم أعد التوليد.</p></div>`:""}
 ${lp._priceSuggested?`<div class="summary"><p>السعر في المعاينة مقترح من الذكاء الاصطناعي — تحقق منه وعدّله في الأسفل قبل النشر.</p></div>`:""}
 ${landingPreviewHTML(lp)}
 <div class="opCard">
 <div class="row"><label>المنتج المرتبط (الألوان والمخزون يأتيو منه)</label>
 <select id="lpProduct"><option value="">— دون منتج —</option>
 ${A.prods.map(p=>`<option value="${p.id}" ${lp.product_id===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select></div>
 <div class="row"><label>رابط الصفحة (slug بالإنجليزية)</label>
 <input id="lpSlug" value="${esc(lp.id)}" placeholder="winter-pack" dir="ltr"></div>
 <div class="row"><label>العنوان</label><input id="lpTitle" value="${esc(lp.title)}"></div>
 <div class="row"><label>العنوان الفرعي</label><textarea id="lpSubtitle" rows="2">${esc(lp.subtitle||"")}</textarea></div>
 <div class="toolbar">
 <span>السعر <input id="lpPrice" type="number" min="0" value="${lp.price||0}" style="width:130px;display:inline-block"></span>
 <span>السعر القديم (فقط إذا كان حقيقيًا) <input id="lpOldPrice" type="number" min="0"
 value="${lp.old_price||""}" style="width:130px;display:inline-block"></span></div>
 <div class="row"><label>المزايا (كل ميزة في سطر)</label>
 <textarea id="lpBenefits" rows="5">${esc((lp.benefits||[]).filter(b=>!String(b).startsWith("__design__:")).join("\n"))}</textarea></div>
 <div class="row"><label>الصور (كل رابط في سطر)</label>
 <textarea id="lpImages" rows="3" dir="ltr">${esc((lp.images||[]).filter(i=>!String(i).startsWith("data:")).join("\n"))}</textarea>
 ${(lp.images||[]).some(i=>String(i).startsWith("data:"))?`<p>صور محفوظة مع الصفحة: ${(lp.images||[]).length} ✓</p>`:""}
 <input type="file" id="lpImageFile" accept="image/*"></div>
 <div class="row"><label>الأسئلة الشائعة (كل سطر: السؤال | الجواب)</label>
 <textarea id="lpFaq" rows="5">${esc((lp.faq||[]).map(f=>f.q+" | "+f.a).join("\n"))}</textarea></div>
 <div class="row"><label>رقم واتساب الصفحة</label>
 <input id="lpWhatsapp" value="${esc(lp.whatsapp||WA)}"></div>
 <label style="display:block;margin:12px 0"><input type="checkbox" id="lpPublished"
 ${lp.published?"checked":""} style="width:auto"> منشورة (العملاء يمكنهم عرضها والطلب منها)</label>
 <p class="err" id="lpMsg"></p>
 <button class="btn" id="lpSave">حفظ الصفحة</button>
 <button class="btn ghost" id="lpBack">رجوع للقائمة</button>
 ${lp.id?`<a class="btn ghost" href="#/lp/${esc(lp.id)}" target="_blank">معاينة</a>`:""}
 </div>`);
 let uploaded=(lp.images||[]).filter(i=>String(i).startsWith("data:"));
 document.getElementById("lpImageFile").onchange=async e=>{
 const file=e.target.files[0]; if(!file)return;
 uploaded=[await readImageFile(file)];
 document.getElementById("lpMsg").textContent="الصورة جاهزة، تُحفظ مع الصفحة عندما تضغط حفظ ✓"; };
 document.getElementById("lpBack").onclick=()=>{landingEdit=null;tabLandings();};
 document.getElementById("lpSave").onclick=async()=>{
 const msg=document.getElementById("lpMsg");
 const title=document.getElementById("lpTitle").value.trim();
 const slug=slugify(document.getElementById("lpSlug").value||title);
 const price=Number(document.getElementById("lpPrice").value)||0;
 if(!title||!price){msg.textContent="العنوان والسعر مطلوبان.";return;}
 const row={id:slug,product_id:document.getElementById("lpProduct").value||null,
 title,subtitle:document.getElementById("lpSubtitle").value.trim()||null,price,
 old_price:Number(document.getElementById("lpOldPrice").value)||null,
 benefits:[...((lp.benefits||[]).filter(b=>String(b).startsWith("__design__:"))),
 ...document.getElementById("lpBenefits").value.split("\n").map(x=>x.trim()).filter(Boolean)],
 images:[...uploaded,...document.getElementById("lpImages").value.split("\n").map(x=>x.trim()).filter(Boolean)],
 faq:document.getElementById("lpFaq").value.split("\n").map(l=>{
 const [q,...rest]=l.split("|"); return {q:(q||"").trim(),a:rest.join("|").trim()};})
 .filter(f=>f.q&&f.a),
 whatsapp:document.getElementById("lpWhatsapp").value.replace(/\D/g,"")||null,
 published:document.getElementById("lpPublished").checked,
 updated_at:new Date().toISOString()};
 const {error}=await sb.from("landings").upsert(row);
 if(error){msg.textContent="لم يُحفظ — شغّل schema v3 أولاً ("+error.message+")";return;}
 await loadAdmin(); landingEdit=null;
 alert("تم الحفظ صفحة الهبوط ✓\nرابطها: "+landingUrl(slug));
 tabLandings(); };
}

/* ===== أقسام فرعية: سبام / تصنيفات / عروض / A-B / تسويق / إعدادات ===== */
function tabSpam(){
 const list=A.orders.map(o=>({o,r:riskOf(o)}))
 .filter(x=>x.r.score>=60 || A.blacklist.some(b=>normPhone(b.phone)===normPhone(x.o.phone)))
 .sort((a,b)=>b.r.score-a.r.score);
 adminShell("spam", `<h1 class="adminH">سبام — طلبات مشبوهة (${list.length})</h1>
 <p>هنا الطلبات ذات الخطر العالي (60+) أو أرقام في القائمة السوداء. راجعها قبل أن ترسل أي طرد.</p>
 ${list.length?`<div style="overflow-x:auto"><table><tr><th>التاريخ</th><th>العميل</th><th>الهاتف</th><th>الخطر والأسباب</th><th>المجموع</th><th>الحالة</th><th></th></tr>
 ${list.map(({o,r})=>`<tr><td>${new Date(o.created_at).toLocaleString("fr-DZ")}</td>
 <td>${esc(o.customer_name)}</td>
 <td><a href="https://wa.me/${esc(normPhone(o.phone).replace(/^0/,"213"))}" target="_blank">${esc(o.phone)}</a></td>
 <td>${riskBadge(o)}<br><small>${esc(r.reasons.join("، "))}</small></td>
 <td>${fmt(o.total)}</td><td>${STATUS[o.status]||o.status}</td>
 <td>${A.blacklist.some(b=>normPhone(b.phone)===normPhone(o.phone))
 ?`<button class="btn small ghost" data-unblack="${esc(normPhone(o.phone))}">أزل من القائمة السوداء</button>`
 :`<button class="btn small" data-blacklist="${esc(normPhone(o.phone))}">قائمة سوداء</button>`}
 ${o.status!=="cancelled"?`<button class="btn small danger" data-cancelspam="${o.id}">إلغاء الطلب</button>`:""}</td></tr>`).join("")}
 </table></div>`
 :`<div class="opCard"><p class="ok">لا توجد طلبات مشبوهة الآن ✓</p>
 <p>يظهر الطلب هنا إذا كان الرقم غير صالح، أو في القائمة السوداء، أو تكرر مع إلغاءات/إرجاعات سابقة.</p></div>`}
 <p><a href="#/admin/spam-protection">الحماية من السبام والقائمة السوداء ›</a></p>`);
 app.querySelectorAll("[data-blacklist]").forEach(b=>b.onclick=async()=>{
 const phone=b.dataset.blacklist;
 if(!confirm("تضع الرقم "+phone+" في القائمة السوداء؟"))return;
 const {error}=await sb.from("blacklist").upsert({phone,reason:"طلب وهمي/مشبوه"});
 if(error) alert("لم يُنشأ — شغّل schema v2 أولاً");
 else { A.blacklist.push({phone}); tabSpam(); } });
 app.querySelectorAll("[data-unblack]").forEach(b=>b.onclick=async()=>{
 await sb.from("blacklist").delete().eq("phone",b.dataset.unblack);
 A.blacklist=A.blacklist.filter(x=>normPhone(x.phone)!==b.dataset.unblack); tabSpam(); });
 app.querySelectorAll("[data-cancelspam]").forEach(b=>b.onclick=async()=>{
 const o=A.orders.find(x=>String(x.id)===b.dataset.cancelspam);
 if(o && confirm("هل تلغي هذا الطلب المشبوهة؟")){ await setOrderStatus(o,"cancelled"); tabSpam(); } });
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
 <button class="btn small" data-savecat="${esc(c.name)}">بدّل اسم التصنيف</button>
 <input data-caticon="${esc(c.name)}" value="${esc((STORE_CFG.categoryIcons||{})[c.name]||"")}"
 placeholder="أيقونة: 👗 👜 👠" style="max-width:150px" aria-label="أيقونة التصنيف">
 <button class="btn small ghost" data-savecaticon="${esc(c.name)}">حفظ الأيقونة</button></div>
 <p><small>الأيقونة تظهر بجانب اسم التصنيف في فلاتر المتجر وقسم التصنيفات (إن فعّلته في محرر المتجر).</small></p>
 </div>`).join("")
 :`<div class="opCard"><p class="emptyState">لا توجد منتجات بعد — أضف منتج أولاً.</p></div>`}
 <div class="opCard"><h2>تصنيف جديد</h2>
 <p>يُنشأ التصنيف عندما تضعه في خانة «التصنيف» عند منتج جديد أو تعديل منتج موجود في
 <a href="#/admin/products">المنتجات</a>، ويظهر وحده هنا وفي فلاتر المتجر.</p></div>`);
 app.querySelectorAll("[data-savecat]").forEach(b=>b.onclick=async()=>{
 const old=b.dataset.savecat;
 const name=app.querySelector(`[data-catrename="${CSS.escape(old)}"]`).value.trim();
 if(!name||name===old){alert("اكتب اسم جديد مختلف");return;}
 const targets=A.prods.filter(p=>((p.category||"أخرى").trim()||"أخرى")===old);
 for(const p of targets){
 const {error}=await sb.from("products").update({category:name}).eq("id",p.id);
 if(error){alert("لم يتغير — شغّل schema v2 أولاً");return;}
 p.category=name; }
 alert("تغيّر اسم التصنيف ✓"); await loadData(); tabCategories(); });
 app.querySelectorAll("[data-savecaticon]").forEach(b=>b.onclick=async()=>{
 const name=b.dataset.savecaticon;
 const icon=app.querySelector(`[data-caticon="${CSS.escape(name)}"]`).value.trim().slice(0,8);
 const icons={...(STORE_CFG.categoryIcons||{})};
 if(icon)icons[name]=icon; else delete icons[name];
 try{await saveSetting("category_icons_v34",icons);STORE_CFG.categoryIcons=icons;
 alert("حُفظت أيقونة التصنيف ✓ تظهر في المتجر من الزيارة القادمة");tabCategories();}
 catch(e){alert("لم تُحفظ — شغّل supabase-schema-v34.sql أولاً");} });
}

function tabOffers(){
 const lpOffers=(A.landings||[]).filter(l=>l.old_price && l.old_price>l.price);
 const prodOffers=A.prods.filter(p=>p.old_price && p.old_price>p.price);
 adminShell("offers", `<h1 class="adminH">العروض</h1>
 <p>العرض يظهر هنا فقط إذا كان السعر القديم حقيقي وأعلى من سعر البيع — دون تخفيضات وهمية.</p>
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
 <p>لإنشاء عرض: في <a href="#/admin/landings">صفحة هبوط</a> ضع «السعر القديم» الحقيقي
 (السعر الذي كنت تبيع بيه قبل) أعلى من سعر البيع، ويظهر العرض للعملاء وهنا.</p></div>`:""}`);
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
 <p>اختبار A/B التلقائي (تقسيم الزوار) <b>قريباً — غير مفعّل بعد</b>. الذي يعمل الآن:
 اجعل زوج صفحات هبوط لنفس المنتج (عنوان/صورة/سعر مختلف) في
 <a href="#/admin/landings">صفحات الهبوط</a>، أرسل إعلان لكل واحدة، وقارن الطلبات هنا —
 كل طلب تُسجل باسم الصفحة الذي جات منها.</p></div>
 <div class="opCard"><h2>طلبات كل صفحة هبوط</h2>
 ${rows.length?`<div style="overflow-x:auto"><table><tr><th>الصفحة</th><th>طلبات</th><th>مسلّمة</th><th>مداخيل المسلّمة</th></tr>
 ${rows.map(r=>`<tr><td>${esc(r.slug)}</td><td>${r.orders}</td><td>${r.delivered}</td><td>${fmt(r.revenue)}</td></tr>`).join("")}
 </table></div>`
 :`<p class="emptyState">ما وصلت أي طلب من صفحة هبوط بعد — عندما تصل، المقارنة تظهر هنا.</p>`}</div>`);
}

function tabTeamPerformance(){
 const outcomes={};
 A.orders.forEach(o=>{ if(o.call_outcome) outcomes[o.call_outcome]=(outcomes[o.call_outcome]||0)+1; });
 const rows=Object.entries(outcomes).map(([k,v])=>[CALL_OUTCOMES[k]||k,v]).sort((a,b)=>b[1]-a[1]);
 adminShell("team-performance", `<h1 class="adminH">أداء الفريق</h1>
 <div class="opCard"><h2>نتائج مكالمات التأكيد</h2>
 <p>الآن تعمل وحدك في اللوحة، فهذه أرقام مكالماتك أنت. عندما يتفعل
 <a href="#/admin/team">الفريق</a>، الأداء يتغير لكل عضو وحده.</p>
 ${rows.length?barRows(rows)
 :`<p class="emptyState">لم تُسجل أي نتيجة مكالمة بعد — سجلها من الطلبات عند كل تأكيد.</p>`}
 </div>
 <div class="stats">
 <div class="stat"><b>${A.orders.filter(x=>x.status==="confirmed").length}</b>مؤكدة تنتظر الشحن</div>
 <div class="stat"><b>${A.orders.filter(x=>x.status==="delivered").length}</b>مسلّمة</div>
 <div class="stat"><b>${A.orders.filter(x=>x.callback_at&&!["delivered","cancelled","returned"].includes(x.status)).length}</b>مأعدة اتصال مبرمجة</div>
 </div>`);
}

function tabMarketing(){
 const ev=t=>A.events.filter(x=>x.type===t).length;
 const funnel=[["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],
 ["بدء الطلب",ev("checkout_start")],["طلبات مكتملة",ev("order")],["ضغط واتساب",ev("whatsapp_click")]];
 const src={};
 A.orders.forEach(o=>{ const u=o.utm||{};
 const k=[u.utm_source,u.utm_medium,u.utm_campaign].filter(Boolean).join(" / ") ||
 (u.landing?"صفحة هبوط: "+u.landing:"دون مصدر (مباشر/واتساب)");
 (src[k]=src[k]||{orders:0,delivered:0}); src[k].orders++;
 if(o.status==="delivered")src[k].delivered++; });
 const rows=Object.entries(src).sort((a,b)=>b[1].orders-a[1].orders);
 const pixelOn=pixelsOnCount(A)>0;
 adminShell("marketing", `<h1 class="adminH">التسويق</h1>
 <div class="opCard"><h2>قمع التحويل</h2>
 ${A.events.length?barRows(funnel)
 :`<p class="emptyState">لا توجد أحداث بعد — تبدأ التسجيل عندما يزور العملاء المتجر.</p>`}
 <p>بكسلات التتبع: ${pixelOn?'<span class="ok">'+pixelsOnCount(A)+' من "+PIXEL_PLATFORMS.length+" موضوعة ✓</span>':'<span class="err">لا توجد أي واحدة موضوعة</span> — <a href="#/admin/pixels">ضعها من البكسلات والتتبع</a>'}</p></div>
 <div class="opCard"><h2>الطلبات حسب مصدر الإعلان (UTM)</h2>
 ${rows.length?`<div style="overflow-x:auto"><table><tr><th>المصدر</th><th>طلبات</th><th>مسلّمة</th></tr>
 ${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.orders}</td><td>${v.delivered}</td></tr>`).join("")}</table></div>`
 :`<p class="emptyState">لا توجد طلبات بعد.</p>`}
 <p>أضف في رابط الإعلان: <code>?utm_source=facebook&amp;utm_medium=cpc&amp;utm_campaign=pack</code>
 لكي تعرف كل إعلان كم جلب طلبات مسلّمة، ليس فقط رسائل.</p></div>`);
}

const PIXEL_PLATFORMS=[
 {key:"meta_pixel_id", field:"setPixelMeta", label:"Facebook / Meta Pixel ID",
 hint:"من Meta Events Manager ← Data Sources ← اختر الـPixel ← الـID يظهر في الأعلى (أرقام)."},
 {key:"tiktok_pixel_id", field:"setPixelTikTok", label:"TikTok Pixel ID",
 hint:"من TikTok Ads Manager ← Tools ← Events ← Web Events ← Create Pixel، انسخ الـPixel ID."},
 {key:"google_measurement_id", field:"setPixelGoogle", label:"Google Measurement ID (GA4 / Google Ads)",
 hint:"GA4: Admin ← Data Streams ← Measurement ID يبدأ بـG-. Google Ads: يبدأ بـAW-. يمكنك وضع الزوج مفصولين بفاصلة."},
 {key:"snapchat_pixel_id", field:"setPixelSnap", label:"Snapchat Pixel ID",
 hint:"من Snap Ads Manager ← Events Manager ← Create Pixel، انسخ الـPixel ID."},
 {key:"pinterest_pixel_id", field:"setPixelPinterest", label:"Pinterest Tag ID",
 hint:"من Pinterest Ads ← Conversions ← Tag، انسخ الـTag ID (أرقام)."},
 {key:"x_pixel_id", field:"setPixelX", label:"X (Twitter) Pixel ID",
 hint:"من X Ads ← Tools ← Conversion Tracking، انسخ الـPixel ID."},
 {key:"linkedin_partner_id", field:"setPixelLinkedIn", label:"LinkedIn Partner ID",
 hint:"من LinkedIn Campaign Manager ← Analyze ← Insight Tag، انسخ Partner ID."},
 {key:"gtm_id", field:"setPixelGtm", label:"Google Tag Manager (GTM-…)",
 hint:"من tagmanager.google.com انسخ معرّف الحاوية الذي يبدأ بـGTM-."}];
const pixelValue=(A,key)=> (A.settings[key]||(key==="meta_pixel_id"?PIXEL_ID:"")||"").trim();
const pixelsOnCount=A=>PIXEL_PLATFORMS.filter(p=>pixelValue(A,p.key)).length;

function tabPixels(){
 const ev=t=>A.events.filter(x=>x.type===t).length;
 const activePx=PIXEL_PLATFORMS.filter(p=>pixelValue(A,p.key)).length;
 adminShell("pixels", `<h1 class="adminH">إعدادات البكسل والتتبع</h1>
 <p>البكسل كود صغير من Meta أو TikTok أو Google يخبر المنصة بمن زار متجرك
 ومن طلب، فتصل إعلاناتك إلى المشترين المناسبين.</p>
 <div class="pixelStats">
  <div class="pixelStat"><b>${activePx}</b><span>البكسلات المفعّلة</span>
  <small>عدد البكسلات التي تعمل حاليًا على متجرك</small></div>
  <div class="pixelStat"><b>${activePx}</b><span>المنصات المستخدمة</span>
  <small>عدد منصات الإعلانات التي قمت بربطها</small></div>
  <div class="pixelStat"><b>${PIXEL_PLATFORMS.length}</b><span>منصات متاحة</span>
  <small>كلها مجانية ودون حدود في منصتك</small></div>
 </div>
 <div class="summary">
 <p>ضع الـID الخاص بكل منصة إعلانات تستعملها، واترك فارغ التي لا تستعملها —
 البكسل يتحمّل في المتجر وصفحات الهبوط فقط إذا كان الـID موضوع، ولا يوجد أي ID مكتوب في الكود.
 الأحداث التي تُرسل: زيارة الصفحة، مشاهدة منتج، إضافة إلى السلة، بدء الطلب، وطلبات مكتملة
 (Purchase / CompletePayment) بالقيمة بالدينار.</p>
 <div class="pixelGrid">${PIXEL_PLATFORMS.map(p=>`<article class="addonCard">
 <div class="addonTop"><b>${p.label}</b>
 <span class="badge ${pixelValue(A,p.key)?"riskLow":"riskMed"}">${pixelValue(A,p.key)?"مفعّل ✓":"جاهز"}</span></div>
 <input id="${p.field}" value="${esc(pixelValue(A,p.key))}" autocomplete="off" dir="ltr"
 placeholder="اتركه فارغًا إذا لم يكن لديك">
 <small>${p.hint}</small>
 <button type="button" class="btn small ghost" data-pixel-test="${p.key}">اختبار الإرسال</button>
 <span data-pixel-test-msg="${p.key}" role="status"></span></article>`).join("")}</div>
 <button class="btn" id="savePixels">حفظ البكسلات</button>
 <p>تبدأ العمل من الزيارة القادمة للمتجر بعد الحفظ. الـIDs عامة بطبيعتها
 (تظهر في صفحة المتجر مثل أي بكسل)، لكن مفاتيح DHD وAI تبقى خاصة بك ولا تظهر للعملاء.</p></div>
 <div class="opCard"><h2>أحداث مسجلة في منصتك</h2>
 ${barRows([["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],
 ["بدء الطلب",ev("checkout_start")],["طلبات مكتملة",ev("order")],["ضغط واتساب",ev("whatsapp_click")]])}
 <p><a href="#/admin/marketing">عرض التسويق وقمع التحويل ›</a></p></div>`);
 app.querySelectorAll("[data-pixel-test]").forEach(b=>b.onclick=()=>{
 const msg=app.querySelector(`[data-pixel-test-msg="${b.dataset.pixelTest}"]`);
 const plat=PIXEL_PLATFORMS.find(x=>x.key===b.dataset.pixelTest);
 const val=document.getElementById(plat.field).value.trim();
 if(!val){msg.textContent="ضع الـID واحفظه أولاً، ثم اختبر.";msg.className="err";return;}
 if(pixelValue(A,plat.key)!==val){msg.textContent="احفظ البكسلات أولاً لكي يعمل الاختبار بالـID الجديد.";msg.className="err";return;}
 pixel("PageView",{content_name:"pixel_test"});
 msg.textContent="أُرسل حدث اختبار PageView ✓ تحقق منه في أداة اختبار أحداث المنصة (قد يستغرق دقائق).";
 msg.className="ok"; });
 document.getElementById("savePixels").onclick=async()=>{
 const rows=PIXEL_PLATFORMS.map(p=>({key:p.key,
 value:document.getElementById(p.field).value.trim()}));
 const gtm=rows.find(r=>r.key==="gtm_id").value;
 if(gtm&&!/^GTM-[A-Z0-9]+$/i.test(gtm)){alert("معرّف GTM يجب أن يبدأ بـGTM-");return;}
 const google=rows.find(r=>r.key==="google_measurement_id").value;
 if(google && google.split(/[\s,;]+/).filter(Boolean)
 .some(id=>!/^(G|AW)-[A-Za-z0-9-]+$/.test(id))){
 alert("Google Measurement ID يجب أن يبدأ بـG- (GA4) أو AW- (Google Ads)"); return; }
 if(rows.some(r=>r.value && /[<>"'\s]/.test(r.value.replace(/[\s,;]+/g,"")))){
 alert("الـID فيه رموز غير صالحة — انسخه كما هو من المنصة"); return; }
 const {error}=await sb.from("settings").upsert(rows);
 if(error){alert("لم يُحفظ — شغّل schema v4 أولاً");return;}
 rows.forEach(r=>{ A.settings[r.key]=r.value; });
 PIXEL_ID=rows[0].value; TRACK.meta=PIXEL_ID;
 TRACK.tiktok=rows[1].value; TRACK.google=rows[2].value; TRACK.snap=rows[3].value;
 TRACK.pinterest=rows[4].value; TRACK.x=rows[5].value;
 TRACK.linkedin=rows[6].value; TRACK.gtm=rows[7].value;
 alert("تم الحفظ البكسلات ✓ ("+pixelsOnCount(A)+" من "+PIXEL_PLATFORMS.length+" موضوعة) — تبدأ من الزيارة القادمة"); tabPixels(); };
}

function tabDomains(){
 const storeUrl=location.origin+location.pathname;
 const custom=(A.settings.custom_domain||"").trim();
 adminShell("domains", `<h1 class="adminH">رابط المتجر والنطاق</h1>
 <div class="opCard"><h2>رابط متجرك الحالي</h2>
 <p><b dir="ltr">${esc(storeUrl)}</b></p>
 <p>هذا رابط Vercel المجاني المنشور عليه متجرك الآن، ويصلح للإعلانات.</p>
 <div class="toolbar">
 <button class="btn small" id="copyStoreUrl">انسخ رابط المتجر</button>
 <a class="btn small ghost" href="${esc(storeUrl)}" target="_blank" rel="noopener">افتح المتجر</a>
 <button class="btn small ghost" id="copyTrackUrl">انسخ رابط تتبع الطلب</button>
 </div><p id="copyMsg"></p>
 <p><small>رابط تتبع العميل: <span dir="ltr">${esc(storeUrl)}#/track</span> —
 صفحات الهبوط روابطها في <a href="#/admin/landings">صفحات الهبوط</a>.</small></p></div>
 <div class="opCard"><h2>نطاق خاص بك (مثلاً lil-shopping.dz)</h2>
 <p>الحالة: <b>${custom?esc(custom)+" — محفوظ هنا، لكن الربط الفعلي يتم في Vercel":"لا يوجد نطاق خاص مرتبط بعد"}</b></p>
 <div class="row"><label>النطاق الذي اشتريته أو تنوي شراءه</label>
 <input id="customDomain" dir="ltr" value="${esc(custom)}" placeholder="lil-shopping.dz"></div>
 <button class="btn small" id="saveDomain">حفظ النطاق</button><p id="domainMsg"></p>
 <ol class="lpBenefits">
 <li>اشترِ النطاق من مسجّل نطاقات باسمك.</li>
 <li>في Vercel ← مشروعك ← Settings ← Domains أضف النطاق.</li>
 <li>انسخ سجلات DNS التي يعطيك إياها Vercel (A / CNAME) وضعها عند مسجّل النطاق.</li>
 <li>بعد انتشار DNS يصبح متجرك على نطاقك، دون تغيير في الطلبات أو اللوحة.</li>
 </ol>
 <p><small>لا تحتاج نطاقاً خاصاً لتبدأ البيع — اتركه حتى تكبر المبيعات.</small></p></div>`);
 const copy=async(txt,msg)=>{ try{ await navigator.clipboard.writeText(txt);
 document.getElementById("copyMsg").textContent=msg; }
 catch(e){ document.getElementById("copyMsg").textContent="انسخه يدويًا: "+txt; } };
 document.getElementById("copyStoreUrl").onclick=()=>copy(storeUrl,"تم نسخ رابط المتجر ✓");
 document.getElementById("copyTrackUrl").onclick=()=>copy(storeUrl+"#/track","تم نسخ رابط التتبع ✓");
 document.getElementById("saveDomain").onclick=async()=>{
 const value=document.getElementById("customDomain").value.trim().toLowerCase()
 .replace(/^https?:\/\//,"").replace(/\/$/,"");
 const msg=document.getElementById("domainMsg");
 if(value && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(value)){
 msg.textContent="اكتب نطاقاً صحيحاً مثل lil-shopping.dz"; msg.className="err"; return; }
 const {error}=await sb.from("settings").upsert({key:"custom_domain",value});
 if(error){ msg.textContent="لم يُحفظ — شغّل supabase-schema-v12.sql أولاً"; msg.className="err"; return; }
 A.settings.custom_domain=value; msg.textContent="تم حفظ النطاق ✓ الربط الفعلي من Vercel ← Domains"; msg.className="ok"; };
}
function tabPlan(){
 const monthOrders=A.orders.filter(o=>{
 const d=new Date(o.created_at), now=new Date();
 return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear(); }).length;
 adminShell("plan", `<h1 class="adminH">الاشتراك والخطة</h1>
 <div class="opCard"><h2>خطتك الحالية: منصتك الخاصة — مجاناً</h2>
 <p>لا يوجد اشتراك شهري ولا فوترة ولا تجديد: المتجر منشور على Vercel (خطة مجانية)،
 وقاعدة البيانات لديك في Supabase (خطة مجانية)، والكود لديك في GitHub.
 على عكس منصات الاشتراك، لا تدفع مقابل كل طلب ولا تتوقف منصتك بانتهاء تجربة.</p>
 <div class="stats">
 <div class="stat"><b>${A.orders.length}</b>طلب إجمالاً</div>
 <div class="stat"><b>${monthOrders}</b>طلب هذا الشهر</div>
 <div class="stat"><b>${A.prods.length}</b>منتج</div>
 <div class="stat"><b>${(A.landings||[]).length}</b>صفحة هبوط</div>
 </div>
 <div class="checkRow"><span class="checkMark">✓</span><span class="checkText">
 <b>طلبات ومنتجات وصفحات هبوط</b><small>دون حد شهري من المنصة نفسها</small></span></div>
 <div class="checkRow"><span class="checkMark">✓</span><span class="checkText">
 <b>إرسال مباشر لـDHD + تتبع المراحل</b><small>بمفتاحك أنت، دون وسيط ولا عمولة</small></span></div>
 <div class="checkRow"><span class="checkMark">✓</span><span class="checkText">
 <b>بياناتك لديك</b><small>نسخ احتياطي كامل من <a href="#/admin/import">الاستيراد والنسخ</a> في أي وقت</small></span></div>
 <div class="checkRow"><span class="checkMark">○</span><span class="checkText">
 <b>حدود الخطط المجانية عند المزودين</b><small>إذا كبرت الزيارات أو التخزين كثيراً،
 Vercel/Supabase قد يطلبان ترقية مدفوعة عندهم هم — ليس اشتراكاً في منصتك</small></span></div>
 </div>
 <div class="opCard"><h2>ماذا لو كبر المتجر؟</h2>
 <p>الترقية تكون عند المزود فقط (Vercel/Supabase) أو بشراء نطاق خاص —
 راجع <a href="#/admin/domains">رابط المتجر والنطاق</a>. لا توجد خطة مدفوعة
 مخفية ولا مزايا مقفلة لكي تشترك في هذه المنصة.</p></div>`);
}
function tabStatuses(){
 adminShell("statuses", `<h1 class="adminH">تخصيص الحالات</h1>
 <p>حالات الطلب الحالية وعدد الطلبات في كل واحدة. اضغط على حالة لكي تعرض طلباتها.</p>
 ${Object.entries(STATUS).map(([k,v])=>{
 const n=A.orders.filter(x=>x.status===k).length;
 return `<div class="checkRow"><span class="checkText"><b>${v}</b>
 <small>${n} طلب</small></span>
 <button class="btn small ghost" data-gostatus="${k}">اعرض الطلبات</button></div>`;}).join("")}
 <div class="opCard"><h2>تبديل أسماء الحالات</h2>
 <p class="emptyState">قريباً — غير مفعّل بعد. الأسماء ثابتة الآن حتى يعمل المخزون والإرسال لـDHD
 يعملون دون أخطاء (التأكيد ينقّص المخزون، الإلغاء/الإرجاع يعودون).</p></div>`);
 app.querySelectorAll("[data-gostatus]").forEach(b=>b.onclick=()=>{
 orderFilter={q:"",status:b.dataset.gostatus,wilaya:""};
 location.hash="#/admin/orders"; });
}

function tabSecurity(){
 let checks={}; try{checks=JSON.parse(A.settings.security_checklist||"{}");}catch(e){}
 const item=(key,title,desc,done)=>`<div class="checkRow"><span class="checkText">
 <b>${done?"✓ ":""}${title}</b><small>${desc}</small></span>
 <label><input type="checkbox" data-sec="${key}" ${checks[key]||done?"checked":""} ${done?"disabled":""}> تم</label></div>`;
 adminShell("security",`<h1 class="adminH">الأمان والتحقق</h1>
 <div class="opCard"><h2>قائمة تقوية الحساب والمنصة</h2>
 ${item("twofa","التحقق بخطوتين 2FA في Supabase","Authentication ← MFA: فعّل TOTP بتطبيق مصادقة، واحفظ رموز الاسترجاع بعيداً عن الهاتف.")}
 ${item("password","كلمة سر قوية وفريدة","12 حرفاً على الأقل، لا تستعملها في أي موقع آخر، أو ترسله لأي شخص.")}
 ${item("signups","إغلاق التسجيلات الجديدة","Supabase ← Authentication ← Providers ← Email: Allow new users = OFF. اللوحة تقبل بريد المالك فقط أصلاً.")}
 ${item("session","مهلة الجلسة 30 دقيقة","مفعّلة في المنصة: خروج تلقائي بعد 30 دقيقة دون نشاط.",true)}
 ${item("owner","بريد مالك واحد للوحة","أي حساب آخر يُرفض ويُسجَّل خروجه فوراً، أو رابط للوحة في المتجر.",true)}
 ${item("turnstile","Cloudflare Turnstile","اختياري أقوى ضد الروبوتات: site key في الحماية من السبام، والسر في Edge Function فقط.",!!A.settings.turnstile_site_key)}
 ${item("backup","نسخة احتياطية دورية","نزّل نسخة JSON من الاستيراد أسبوعياً واحفظها في مكان آمن.")}
 <p><button class="btn small" id="saveSec">حفظ القائمة</button></p></div>
 <div class="opCard"><h2>التحقق من العملاء — دون OTP وهمي</h2>
 <p>لا نرسل رمز SMS ولا ندّعي ذلك. التحقق الحقيقي: سؤال ضد الروبوتات +
 حارس خادمي (حد محاأصبحت، قائمة سوداء، منع تكرار) + <b>تأكيد واتساب/هاتف
 قبل الإرسال</b> — لا يُشحن أي طرد قبل أن يرد العميل ويؤكد.</p>
 <p>تحقق الأمان: سحب قطعة إلى علامة ثم اختيار صورة، ويتغير التحدي تلقائياً عند الخطأ. البديل الصوتي يقرأ سؤالاً لمن يصعب عليه التحقق المرئي.</p>
 <p>درجة الخطر ظاهرة على كل طلب في الطلبات وسبام، والأرقام الوهمية
 (مكررة/متسلسلة) تُرفض في الاستمارة.</p></div>
 <div class="opCard"><h2>الجلسات والأجهزة</h2>
 <p>جلستك الحالية محمية بخروج تلقائي بعد 30 دقيقة دون نشاط. إذا دخلت من جهاز آخر أو شككت في دخول غريب:
 من <a href="#/admin/account">حسابي</a> يمكنك تسجيل خروج كل الجلسات الأخرى دفعة واحدة، ثم غيّر كلمة السر وفعّل 2FA.</p>
 <ol class="lpBenefits"><li>Supabase ← Authentication ← MFA: أضف عامل TOTP بتطبيق مصادقة.</li>
 <li>احفظ رموز الاسترجاع في مكان آمن بعيد عن الهاتف.</li>
 <li>لا تشارك كلمة السر ولا رموز التحقق مع أي شخص، ولا في المحادثة.</li></ol></div>
 <div class="opCard"><h2>الأسرار</h2>
 <p>مفتاح DHD: ${A.dhdTokenSaved?"محفوظ ✓ (لا يظهر)":"فقط محفوظ"} ·
 مفتاح AI: ${A.aiKeySaved?"محفوظ ✓":"فقط محفوظ"} ·
 توكن واتساب API: ${A.waApiTokenSaved?"محفوظ ✓":"فقط محفوظ"}.
 الأسرار للمالك فقط في قاعدة البيانات ولا تصل للعملاء (schema v14).</p></div>`);
 document.getElementById("saveSec").onclick=async()=>{
 const out={}; app.querySelectorAll("[data-sec]").forEach(c=>out[c.dataset.sec]=c.checked);
 const {error}=await sb.from("settings").upsert({key:"security_checklist",value:JSON.stringify(out)});
 if(error){alert("لم يُحفظ — شغّل schema v14 أولاً");return;}
 A.settings.security_checklist=JSON.stringify(out); alert("تم الحفظ قائمة الأمان ✓"); };
}

function tabSpamProtection(){
 const high=A.orders.filter(o=>riskOf(o).score>=60).length;
 adminShell("spam-protection", `<h1 class="adminH">الحماية من السبام</h1>
 <div class="stats">
 <div class="stat"><b>${high}</b>طلب بخطر عالي</div>
 <div class="stat"><b>${A.blacklist.length}</b>رقم في القائمة السوداء</div></div>
 <div class="opCard"><h2>كيف تُحسب درجة الخطر</h2>
 <p>رقم في القائمة السوداء +100 · هاتف وهمي مكرر/متسلسل +50 · رقم هاتف غير صالح +40 · إلغاء/إرجاع سابق بنفس الرقم +25 لكل واحدة ·
 طلبات مكررة بنفس الرقم أي +30 · اسم قصير كثير +10.
 من 60 وطلع تصبح «خطر عالي» وتظهر في <a href="#/admin/spam">سبام</a> قبل أن ترسل الطرد.</p></div>
 <div class="opCard"><h2>تحقق ضد البوتات في الطلب</h2>
 <p>يعمل الآن: حقل مخفي، وقت أدنى للتعمير، <b>تحقق قوي بخطوتين</b>
 (سحب قطعة إلى علامة + اختيار صورة صحيحة)، بديل صوتي، وحارس خادمي.
 عند الخطأ يتغير التحدي تلقائياً، وبعد 3 أخطاء يُقفل 30 ثانية.</p>
 <div class="row"><label><input type="checkbox" id="hvEnabled" ${STORE_CFG.humanVerify.enabled?"checked":""}> تفعيل تحقق الأمان</label>
 <label>النوع <select id="hvMode">
  <option value="both" ${STORE_CFG.humanVerify.mode==="both"?"selected":""}>سحب + صورة (الأقوى)</option>
  <option value="slider" ${STORE_CFG.humanVerify.mode==="slider"?"selected":""}>سحب فقط</option>
  <option value="image" ${STORE_CFG.humanVerify.mode==="image"?"selected":""}>صورة فقط</option></select></label>
 <label>هامش السحب <input id="hvTol" type="number" min="4" max="12" value="${STORE_CFG.humanVerify.tolerance}" style="max-width:90px"></label>
 <button class="btn small" id="saveHv">حفظ تحقق الأمان</button></div>
 <p><b>Cloudflare Turnstile (اختياري، أقوى):</b> إذا حبيت تحقق إضافي،
 اخلق widget في حسابك في Cloudflare (Turnstile) وضع الـ<b>site key</b> هنا.
 الـ<b>secret key</b> ما يوضعش هنا أبداً — يوضع في Supabase ← Edge Functions ←
 <b>verify-captcha</b> كمخفٍ <b>TURNSTILE_SECRET_KEY</b>، وهو الذي يتحقق في الخادم.
 دون site key، تحقق السحب والصورة يبقى هو التحقق.</p>
 <div class="row"><label>Turnstile site key ${A.settings.turnstile_site_key?'<span class="ok">— موضوع ✓</span>':"— غير موضوع (السؤال الحسابي فقط)"}</label>
 <input id="setTurnstile" value="${esc(A.settings.turnstile_site_key||"")}"
 autocomplete="off" placeholder="اتركه فارغاً إذا لم يكن لديك"></div>
 <button class="btn small" id="saveTurnstile">حفظ مفتاح Turnstile</button></div>
 <div class="opCard"><h2>القائمة السوداء</h2>
 <div class="toolbar"><input id="blPhone" placeholder="رقم الهاتف (05/06/07…)" style="max-width:240px">
 <input id="blReason" placeholder="السبب" style="max-width:240px">
 <button class="btn small" id="addBlacklist">+ أضف رقم</button></div>
 ${A.blacklist.length?A.blacklist.map(b=>`<div class="checkRow">
 <span class="checkText"><b>${esc(b.phone)}</b><small>${esc(b.reason||"")}</small></span>
 <button class="btn small danger" data-unblack="${esc(b.phone)}">أزل</button></div>`).join("")
 :`<p class="emptyState">القائمة فارغة — أضف أرقام الطلبات الوهمية لكي تتعرف وحدها المرة القادمة.</p>`}
 </div>`);
 document.getElementById("saveHv").onclick=async()=>{
 const hv={enabled:document.getElementById("hvEnabled").checked,mode:document.getElementById("hvMode").value,
 tolerance:Math.min(12,Math.max(4,Number(document.getElementById("hvTol").value)||7))};
 const {error}=await sb.from("settings").upsert({key:"human_verify_v37",value:JSON.stringify(hv)});
 if(error){alert("لم يُحفظ — شغّل supabase-schema-v37.sql أولاً");return;}
 STORE_CFG.humanVerify=hv; alert("حُفظ تحقق الأمان ✓ يظهر في استمارات الطلب من الزيارة القادمة"); tabSpamProtection(); };
 document.getElementById("saveTurnstile").onclick=async()=>{
 const value=document.getElementById("setTurnstile").value.trim();
 if(value && /[<>"'\s]/.test(value)){alert("المفتاح فيه رموز غير صالحة — انسخه كما هو من Cloudflare");return;}
 const {error}=await sb.from("settings").upsert({key:"turnstile_site_key",value});
 if(error){alert("لم يُحفظ — شغّل schema v7 أولاً");return;}
 A.settings.turnstile_site_key=value; TURNSTILE_SITE_KEY=value;
 alert(value?"حُفظ Turnstile ✓ — يبدأ في الظهور في استمارات الطلب من الزيارة القادمة، ولا تنسَ الـsecret في دالة verify-captcha"
 :"تنحّى Turnstile — بقي تحقق السحب والصورة فقط");
 tabSpamProtection(); };
 document.getElementById("addBlacklist").onclick=async()=>{
 const phone=normPhone(document.getElementById("blPhone").value);
 if(!phoneOk(phone)){alert("اكتب رقم هاتف جزائري صحيح");return;}
 const reason=document.getElementById("blReason").value.trim()||"طلب وهمي/مشبوه";
 const {error}=await sb.from("blacklist").upsert({phone,reason});
 if(error){alert("لم يُضف — شغّل schema v2 أولاً");return;}
 A.blacklist.push({phone,reason}); tabSpamProtection(); };
 app.querySelectorAll("[data-unblack]").forEach(b=>b.onclick=async()=>{
 await sb.from("blacklist").delete().eq("phone",b.dataset.unblack);
 A.blacklist=A.blacklist.filter(x=>normPhone(x.phone)!==normPhone(b.dataset.unblack));
 tabSpamProtection(); });
}


/* ===== أقسام احترافية إضافية (تصميم أصلي) ===== */
const placeholderCard=(t,txt)=>`<div class="opCard"><h2>${t}</h2><p>${txt}</p><p class="emptyState">قريباً — غير مفعّل بعد، دون وعود وهمية.</p></div>`;
function tabDrafts(){
 const drafts=A.orders.filter(o=>o.status==="draft");
 adminShell("drafts",`<h1 class="adminH">مسودات الطلبات (${drafts.length})</h1>
 <div class="opCard"><h2>طلب يدوية جديدة (من الهاتف/واتساب)</h2>
 <div class="row"><label>اسم العميل</label><input id="drName"></div>
 <div class="row"><label>الهاتف</label><input id="drPhone" inputmode="tel"></div>
 <div class="row"><label>المنتج</label><select id="drProd">${A.prods.map(p=>`<option value="${p.id}">${esc(p.name)} — ${fmt(p.price)}</option>`).join("")}</select></div>
 <div class="row"><label>التركيبة (اللون/المقاس/كل الخيارات)</label><select id="drVariant"></select></div>
 <div class="row"><label>الولاية (رقم)</label><input id="drWilaya" type="number" min="1" max="58" value="28"></div>
 <div class="row"><label>${esc(EDITOR.checkoutLabels.commune)}</label><input id="drCommune"></div>
 <div class="row"><label>وسوم (tags، مفصولة بفاصلة)</label><input id="drTags" placeholder="واتساب، عميل سابق"></div>
 <button class="btn" id="drSave">حفظ كمسودة</button> <button class="btn ghost" id="drSaveNew">حفظ كطلب جديد</button>
 <p id="drMsg"></p></div>
 ${drafts.length?drafts.map(o=>`<div class="opCard"><b>${esc(o.customer_name)}</b> ${esc(o.phone)} — ${fmt(o.total)}
 <br><small>${esc((o.items||[]).map(i=>i.product).join("، "))} · ${esc(o.notes||"")}</small>
 <br><button class="btn small" data-draftconfirm="${o.id}">حوّلها لطلب جديد</button></div>`).join("")
 :`<div class="opCard"><p class="emptyState">لا توجد مسودات بعد.</p></div>`}`);
 const fillVariants=()=>{ const pid=document.getElementById("drProd").value;
 document.getElementById("drVariant").innerHTML=(A.vars||[]).filter(v=>v.product_id===pid)
 .map(v=>`<option value="${v.id}" ${v.stock<=0?"disabled":""}>${esc(variantLabel(v))} — متوفر: ${v.stock}</option>`).join("")
 ||`<option value="">لا توجد تركيبات لهذا المنتج</option>`; };
 document.getElementById("drProd").onchange=fillVariants; fillVariants();
 const save=async status=>{
 const p=A.prods.find(x=>x.id===document.getElementById("drProd").value);
 const dv=(A.vars||[]).find(v=>v.id===document.getElementById("drVariant").value);
 const dx=dv?parseVariant(dv):null;
 if(p&&!dv){document.getElementById("drMsg").textContent="اختر التركيبة أولاً";return;}
 const wid=Number(document.getElementById("drWilaya").value)||28;
 const fee=(FEES[wid]||[700,400])[1]||700;
 const row={customer_name:document.getElementById("drName").value.trim(),
 phone:document.getElementById("drPhone").value.trim(),wilaya_id:wid,wilaya_name:WILAYAS[wid-1]||"",
 commune:document.getElementById("drCommune").value.trim(),delivery_type:"desk",
 items:p?[{product:p.name,variant:optionsName(dx.options),options:dx.options,color:dx.color,size:dx.size,
 variant_id:dv.id,qty:1,price:variantPrice(p,dv)}]:[],
 subtotal:p?variantPrice(p,dv):0,delivery_fee:fee,total:(p?variantPrice(p,dv):0)+fee,status,
 notes:document.getElementById("drTags").value.trim()||null,utm:{source:"manual"}};
 if(!row.customer_name||!phoneOk(row.phone)){document.getElementById("drMsg").textContent="الاسم ورقم هاتف صحيح مطلوبان";return;}
 const {error}=await sb.from("orders").insert(row);
 if(error){document.getElementById("drMsg").textContent="لم يُحفظ: "+error.message;return;}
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
 const list=(A.incomplete||[]).filter(x=>x.status!=="recovered");
 const recovered=(A.incomplete||[]).filter(x=>x.status==="recovered").length;
 adminShell("abandoned",`<h1 class="adminH">طلبات غير مكتملة</h1>
 <div class="stats"><div class="stat"><b>${starts}</b>بدء طلب</div>
 <div class="stat"><b>${done}</b>طلبات مكتملة</div>
 <div class="stat"><b>${list.length}</b>غير مكتملة ببيانات اتصال</div>
 <div class="stat"><b>${recovered}</b>تم استردادها</div></div>
 <div class="opCard"><h2>عملاء بدؤوا الطلب ولم يكملوه</h2>
 <p><small>تُحفظ فقط بعد كتابة الاسم ورقم هاتف صحيح في استمارة الطلب — لاستردادها برسالة واتساب مهذبة.</small></p>
 ${list.length?list.map(x=>{
 const ageH=x.created_at?(Date.now()-new Date(x.created_at))/3600000:0;
 const stageMsg=ageH<3?"لاحظنا أنك بدأت طلباً ولم تكمله. هل نساعدك في إتمامه؟"
 :ageH<24?"ما زال طلبك محفوظاً عندنا. هل نكمله معاً؟ الدفع عند الاستلام."
 :"آخر تذكير: هل ما زلت مهتماً بطلبك؟ أخبرنا وسنحجزه لك.";
 const msg="مرحباً "+(x.customer_name||"")+"، معك متجر LILMA 🌸 "+stageMsg;
 return `<div class="checkRow"><span class="checkText">
 <b>${esc(x.customer_name||"—")} — ${esc(x.phone||"")}</b>
 <small>${esc((x.items||[]).map(i=>i.product+(i.variant?" ("+i.variant+")":"")+" × "+(i.qty||1)).join(" + "))}
 · ${fmt(x.total)} · ${x.created_at?new Date(x.created_at).toLocaleString("fr-DZ"):""}
 ${x.status==="contacted"?"· تم الاتصال ✓":""} · مرحلة الاسترداد: ${ageH<3?"تذكير أول":ageH<24?"تذكير ثانٍ":"تذكير أخير"}</small></span>
 <a class="btn small" target="_blank" rel="noopener"
 href="https://wa.me/${esc(waPhone(x.phone||""))}?text=${encodeURIComponent(msg)}">استرداد بواتساب</a>
 <button class="btn small ghost" data-inccontacted="${x.id}">تم الاتصال</button>
 <button class="btn small ghost" data-increcovered="${x.id}">استُردت</button>
 <button class="btn small danger" data-incdel="${x.id}">حذف</button></div>`;}).join("")
 :`<p class="emptyState">لا توجد طلبات غير مكتملة ببيانات اتصال بعد — شغّل schema v13 لتفعيل الحفظ.</p>`}
 </div>
 <div class="opCard"><p>تقدير الأحداث: ${Math.max(0,starts-done)} بدء طلب دون إكمال.
 قلّلها بـ: السعر الكلي واضح، التوصيل إلى المكتب أرخص، وزر واتساب يظهر.</p>
 <p><a href="#/admin/reports">اعرض قمع التحويل في التقارير ›</a></p></div>`);
 const setStatus=async(id,status)=>{
 const {error}=await sb.from("incomplete_orders").update({status}).eq("id",id);
 if(error){alert("لم يتغير — شغّل schema v13 أولاً");return;}
 await loadAdmin();tabAbandoned();};
 app.querySelectorAll("[data-inccontacted]").forEach(btn=>btn.onclick=()=>setStatus(btn.dataset.inccontacted,"contacted"));
 app.querySelectorAll("[data-increcovered]").forEach(btn=>btn.onclick=()=>setStatus(btn.dataset.increcovered,"recovered"));
 app.querySelectorAll("[data-incdel]").forEach(btn=>btn.onclick=async()=>{
 if(!confirm("تحذف هذا الطلب فقط المكتمل؟"))return;
 await sb.from("incomplete_orders").delete().eq("id",btn.dataset.incdel);
 await loadAdmin();tabAbandoned();});
}
function customerAgg(){
 const m={}; A.orders.forEach(o=>{const k=normPhone(o.phone);
 (m[k]=m[k]||{phone:o.phone,name:o.customer_name,orders:0,spent:0,delivered:0,wilaya:o.wilaya_name||o.wilaya_id});
 m[k].orders++; if(o.status==="delivered"){m[k].delivered++;m[k].spent+=o.total;}});
 return Object.values(m);
}
function tabSegments(){
 const cs=customerAgg();
 const seg=[["عملاء جدد (طلب واحدة)",cs.filter(c=>c.orders===1)],
 ["عملاء متكررون (2+)",cs.filter(c=>c.orders>=2)],
 ["أفضل العملاء (مسلّمة وصرف 6000+)",cs.filter(c=>c.spent>=6000)],
 ["طلب دون استلام",cs.filter(c=>c.orders>0&&c.delivered===0)]];
 const wil={}; cs.forEach(c=>{wil[c.wilaya]=(wil[c.wilaya]||0)+1;});
 adminShell("segments",`<h1 class="adminH">شرائح العملاء</h1>
 ${seg.map(([t,list])=>`<div class="opCard"><h2>${t} (${list.length})</h2>
 ${list.length?list.slice(0,20).map(c=>`<div class="checkRow"><span class="checkText"><b>${esc(c.name)}</b>
 <small>${esc(c.phone)} · ${c.orders} طلب · المشتريات ${fmt(c.spent)} · ${esc(String(c.wilaya))}</small></span>
 <a class="btn small ghost" target="_blank" href="https://wa.me/${esc(normPhone(c.phone).replace(/^0/,"213"))}">واتساب</a></div>`).join("")
 :`<p class="emptyState">لا توجد في هذه الشريحة بعد.</p>`}</div>`).join("")}
 <div class="opCard"><h2>العملاء حسب الولاية</h2>${Object.keys(wil).length?barRows(Object.entries(wil).sort((a,b)=>b[1]-a[1])):`<p class="emptyState">لا توجد عملاء بعد.</p>`}</div>`);
}
function tabCollections(){ tabCategories(); }
function tabTransfers(){
 const locs=A.invLocations||[], transfers=A.stockTransfers||[];
 adminShell("transfers",`<h1 class="adminH">تحويلات المخزون</h1>
 <div class="opCard"><h2>مواقع المخزون</h2>
 ${locs.length?locs.map(l=>`<div class="checkRow"><span class="checkText"><b>${esc(l.name)}</b>
 <small>${esc(l.address||"")}</small></span></div>`).join(""):`<p class="emptyState">الموقع الرئيسي فقط حتى الآن.</p>`}
 <div class="toolbar"><input id="locName" placeholder="اسم موقع جديد: مخزن / محل">
 <input id="locAddress" placeholder="العنوان (اختياري)">
 <button class="btn small" id="locAdd">+ موقع</button></div></div>
 <div class="opCard"><h2>تسجيل تحويل</h2>
 <div class="toolbar"><select id="trVariant">${A.vars.map(v=>{const pr=A.prods.find(x=>x.id===v.product_id);
 return `<option value="${v.id}">${esc(pr?pr.name:"")} — ${esc(v.name)} (المخزون ${v.stock})</option>`;}).join("")}</select>
 <input id="trQty" type="number" min="1" value="1" style="max-width:110px">
 <input id="trFrom" placeholder="من موقع" value="الموقع الرئيسي">
 <input id="trTo" placeholder="إلى موقع">
 <button class="btn small" id="trSave">سجّل التحويل</button></div>
 <p><small>التحويل سجل تنظيمي بين المواقع ولا يغيّر مجموع مخزون المتجر المعروض للعملاء.</small></p>
 ${transfers.length?`<div style="overflow-x:auto"><table><tr><th>التاريخ</th><th>الصنف</th><th>الكمية</th><th>من</th><th>إلى</th></tr>
 ${transfers.map(t=>{const v=A.vars.find(x=>String(x.id)===String(t.variant_id));
 return `<tr><td>${new Date(t.created_at).toLocaleDateString("fr-DZ")}</td><td>${esc(v?v.name:t.variant_id)}</td>
 <td>${t.qty}</td><td>${esc(t.from_location||"")}</td><td>${esc(t.to_location||"")}</td></tr>`;}).join("")}</table></div>`
 :`<p class="emptyState">لا توجد تحويلات مسجلة بعد.</p>`}</div>`);
 document.getElementById("locAdd").onclick=async()=>{
 const name=document.getElementById("locName").value.trim();if(!name){alert("اكتب اسم الموقع");return;}
 const {error}=await sb.from("inventory_locations").insert({name,address:document.getElementById("locAddress").value.trim()||null});
 if(error){alert("لم يُحفظ — شغّل supabase-schema-v20.sql أولاً");return;}await loadAdmin();tabTransfers();};
 document.getElementById("trSave").onclick=async()=>{
 const to=document.getElementById("trTo").value.trim();if(!to){alert("اكتب موقع الوصول");return;}
 const {error}=await sb.from("stock_transfers").insert({variant_id:document.getElementById("trVariant").value,
 qty:Math.max(1,Number(document.getElementById("trQty").value)||1),
 from_location:document.getElementById("trFrom").value.trim(),to_location:to});
 if(error){alert("لم يُسجل — شغّل supabase-schema-v20.sql أولاً");return;}await loadAdmin();tabTransfers();};
}
function tabGiftCards(){
 const cards=[...(A.giftCards||[])].sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")));
 const totalBalance=cards.filter(c=>c.active).reduce((a,c)=>a+(Number(c.balance)||0),0);
 adminShell("gift-cards",`<h1 class="adminH">بطاقات الهدايا</h1>
 <div class="opCard"><h2>إصدار بطاقة هدية لعميل</h2>
 <p>يُولّد الرمز تلقائياً — لا تكتب رقم هاتف مكانه. أعطِ الرمز للعميل، وسيكتبه في «هل لديك بطاقة هدية؟» عند إتمام الطلب، فيُخصم من المجموع ويبقى له الرصيد المتبقي لطلب آخر.</p>
 <div class="toolbar">
 <label>رمز البطاقة <input id="gcCode" dir="ltr" style="text-transform:uppercase;text-align:left" value="${makeGiftCode()}"></label>
 <button class="btn small ghost" type="button" id="gcRegen">رمز جديد</button>
 <label>الرصيد دج <input id="gcAmount" type="number" min="100" step="100" value="4000"></label></div>
 <div class="toolbar">
 <input id="gcName" placeholder="اسم العميل (اختياري)">
 <input id="gcPhone" placeholder="هاتف العميل (اختياري)" inputmode="tel" dir="ltr" style="text-align:left">
 <label>تنتهي في <input id="gcExpiry" type="date"></label>
 <input id="gcNote" placeholder="ملاحظة (اختياري)"></div>
 <div class="toolbar"><button class="btn" id="gcCreate">إصدار البطاقة</button></div>
 <p id="gcMsg" aria-live="polite"></p></div>
 <div class="opCard"><h2>البطاقات المصدرة (${cards.length}) — مجموع الرصيد المفعّل: ${fmt(totalBalance)}</h2>
 <div class="toolbar"><input id="gcSearch" placeholder="ابحث بالرمز أو الاسم أو الهاتف"></div>
 <div id="gcList"></div></div>`);
 const renderList=()=>{
  const q=(document.getElementById("gcSearch").value||"").trim().toLowerCase();
  const list=cards.filter(c=>!q||[c.code,c.customer_name,c.customer_phone]
   .some(x=>String(x||"").toLowerCase().includes(q)));
  document.getElementById("gcList").innerHTML=list.length?list.map(c=>{
   const used=Math.max(0,(Number(c.initial_amount)||0)-(Number(c.balance)||0));
   const expired=c.expires_at&&c.expires_at<new Date().toISOString().slice(0,10);
   return `<div class="summary"><div><span><b dir="ltr">${esc(c.code)}</b>
   ${c.customer_name?" — "+esc(c.customer_name):""}${c.customer_phone?' <span dir="ltr">'+esc(c.customer_phone)+"</span>":""}
   <br><small>الرصيد الحالي <b>${fmt(c.balance)}</b> من ${fmt(c.initial_amount)} · المستعمل ${fmt(used)}
   · ${expired?"منتهية الصلاحية":c.active?"مفعّلة":"موقوفة"}${c.expires_at?" · تنتهي "+esc(c.expires_at):""}
   ${c.note?" · "+esc(c.note):""}</small></span></div>
   <div class="toolbar">
   <button class="btn small ghost" data-gccopy="${esc(c.code)}">نسخ الرمز</button>
   ${c.customer_phone?`<a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(String(c.customer_phone).replace(/\D/g,"").replace(/^0/,"213"))}?text=${encodeURIComponent("بطاقة هدية من LILMA 🎁\nالرمز: "+c.code+"\nالرصيد: "+fmt(c.balance)+"\nاكتب الرمز في «هل لديك بطاقة هدية؟» عند إتمام الطلب في المتجر.")}">إرسال واتساب</a>`:""}
   <button class="btn small ghost" data-gctopup="${c.id}">شحن رصيد</button>
   <button class="btn small ghost" data-gctoggle="${c.id}" data-on="${c.active?0:1}">${c.active?"أوقف":"فعّل"}</button>
   <button class="btn small danger" data-gcdel="${c.id}">حذف</button></div></div>`;}).join("")
  :`<p class="emptyState">لا توجد بطاقات مطابقة.</p>`;
  app.querySelectorAll("[data-gccopy]").forEach(b=>b.onclick=async()=>{
   try{await navigator.clipboard.writeText(b.dataset.gccopy);b.textContent="تم النسخ ✓";}
   catch(e){prompt("انسخ رمز البطاقة:",b.dataset.gccopy);}});
  app.querySelectorAll("[data-gctoggle]").forEach(b=>b.onclick=async()=>{
   const {error}=await sb.from("gift_cards").update({active:b.dataset.on==="1"}).eq("id",b.dataset.gctoggle);
   if(error){alert("لم يتغير حال البطاقة — شغّل supabase-schema-v36.sql أولاً");return;}
   await loadAdmin();tabGiftCards();});
  app.querySelectorAll("[data-gctopup]").forEach(b=>b.onclick=async()=>{
   const card=cards.find(c=>String(c.id)===String(b.dataset.gctopup));if(!card)return;
   const amt=Number(prompt("مبلغ الشحن بالدينار لبطاقة "+card.code,"1000"))||0;
   if(amt<100){alert("اكتب مبلغاً من 100 دج على الأقل");return;}
   const {error}=await sb.from("gift_cards").update({
    balance:(Number(card.balance)||0)+amt,
    initial_amount:(Number(card.initial_amount)||0)+amt,active:true}).eq("id",card.id);
   if(error){alert("لم يُشحن الرصيد — شغّل supabase-schema-v36.sql أولاً");return;}
   await loadAdmin();tabGiftCards();});
  app.querySelectorAll("[data-gcdel]").forEach(b=>b.onclick=async()=>{
   if(!confirm("حذف بطاقة الهدية نهائياً؟ سيضيع رصيدها المتبقي."))return;
   const {error}=await sb.from("gift_cards").delete().eq("id",b.dataset.gcdel);
   if(error){alert("لم تُحذف البطاقة");return;}
   await loadAdmin();tabGiftCards();});
 };
 renderList();
 document.getElementById("gcSearch").oninput=renderList;
 document.getElementById("gcRegen").onclick=()=>{
  document.getElementById("gcCode").value=makeGiftCode();};
 document.getElementById("gcCreate").onclick=async()=>{
  const msg=document.getElementById("gcMsg");
  const code=giftNorm(document.getElementById("gcCode").value);
  const amount=Math.round(Number(document.getElementById("gcAmount").value)||0);
  if(!/^LIL-GIFT-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)&&code.length<8){
   msg.textContent="الرمز قصير — اضغط «رمز جديد» لتوليد رمز آمن";return;}
  if(amount<100){msg.textContent="اكتب رصيداً من 100 دج على الأقل";return;}
  const row={code,balance:amount,initial_amount:amount,active:true,
   customer_name:document.getElementById("gcName").value.trim()||null,
   customer_phone:document.getElementById("gcPhone").value.trim()||null,
   expires_at:document.getElementById("gcExpiry").value||null,
   note:document.getElementById("gcNote").value.trim()||null};
  let {error}=await sb.from("gift_cards").insert(row);
  if(error&&/customer_name|customer_phone|expires_at|note/.test(error.message||"")){
   // قبل v36: الأعمدة الإضافية غير موجودة — أصدر بالأساسيات
   ({error}=await sb.from("gift_cards").insert(
    {code,balance:amount,initial_amount:amount,active:true}));}
  if(error){
   msg.textContent=/duplicate|unique/i.test(error.message||"")
    ?"هذا الرمز مستعمل من قبل — اضغط «رمز جديد» وحاول مرة أخرى"
    :"لم تُصدر البطاقة — شغّل supabase-schema-v36.sql في Supabase مرة واحدة ثم حاول";
   return;}
  await loadAdmin();tabGiftCards();
  const m2=document.getElementById("gcMsg");
  if(m2)m2.innerHTML="تم إصدار البطاقة ✓ الرمز: <b dir=\"ltr\">"+esc(code)+"</b> — الرصيد "+fmt(amount)+
   ". انسخه من القائمة في الأسفل وأعطِه للعميل.";
 };
}
function tabContent(){
 adminShell("content",`<h1 class="adminH">المحتوى</h1>
 <div class="opCard"><h2>صفحات المتجر</h2><p>الأسئلة الشائعة والسياسات وصفحات تعريفية تعدّلها من هنا.</p>
 <a class="btn small" href="#/admin/pages">الصفحات والأسئلة ›</a></div>
 <div class="opCard"><h2>القوائم</h2><p>روابط التنقل في المتجر.</p>
 <a class="btn small ghost" href="#/admin/menus">القوائم ›</a></div>`);
}
let pageEditId=null;
function tabPages(){
 const editing=(A.pages||[]).find(pg=>String(pg.id)===String(pageEditId));
 adminShell("pages",`<h1 class="adminH">المدونة والصفحات</h1>
 <div class="opCard"><h2>${editing?"تعديل: "+esc(editing.title):"مقال/صفحة جديدة"}</h2>
 <div class="toolbar">
 <span style="flex:1;min-width:180px"><label>العنوان</label>
 <input id="pgTitle" value="${esc(editing?editing.title:"")}"></span>
 <span><label>النوع</label><select id="pgKind">
 <option value="blog" ${editing&&(editing.kind||"page")==="blog"?"selected":""}>مقال مدونة</option>
 <option value="page" ${editing&&(editing.kind||"page")==="page"?"selected":""}>صفحة ثابتة</option>
 <option value="faq" ${editing&&editing.kind==="faq"?"selected":""}>أسئلة شائعة</option></select></span>
 <span style="flex:1;min-width:160px"><label>الرابط (slug، اختياري)</label>
 <input id="pgSlug" dir="ltr" value="${esc(editing?editing.slug||"":"")}" placeholder="winter-tips"></span>
 </div>
 <div class="row"><label>المحتوى (يدعم **عريض** و## عنوان و- قائمة)</label>
 <textarea id="pgBody" rows="8">${esc(editing?editing.body||"":"")}</textarea></div>
 <label><input type="checkbox" id="pgPub" ${!editing||editing.published?"checked":""}> منشورة</label><br>
 <button class="btn" id="pgSave">${editing?"حفظ التعديل":"نشر/حفظ"}</button>
 ${editing?`<button class="btn ghost" id="pgCancel">إلغاء التعديل</button>`:""}
 <p id="pgMsg"></p>
 <p><small>المقالات المنشورة تظهر في <a href="#/blog" target="_blank">المدونة</a> وفي أسفل الصفحة الرئيسية.</small></p></div>
 ${(A.pages||[]).length?A.pages.map(pg=>`<div class="opCard">
 <b>${esc(pg.title)}</b> <span class="badge">${{blog:"مدونة",faq:"أسئلة"}[pg.kind]||"صفحة"}</span>
 <small>${pg.published?"منشورة":"مسودة"} · #/page/${esc(pg.slug||pg.id)}</small>
 <p>${esc(String(pg.body||"").slice(0,160))}</p>
 <button class="btn small" data-editpage="${pg.id}">تعديل</button>
 <button class="btn small ghost" data-copypage="${esc(pg.slug||pg.id)}">نسخ الرابط</button>
 <button class="btn small danger" data-delpage="${pg.id}">حذف</button></div>`).join("")
 :`<div class="opCard"><p class="emptyState">لا توجد صفحات محفوظة بعد — شغّل schema v13 أولاً.</p></div>`}`);
 document.getElementById("pgSave").onclick=async()=>{
 const title=document.getElementById("pgTitle").value.trim();
 const msg=document.getElementById("pgMsg");
 if(!title){msg.textContent="اكتب العنوان أولاً";return;}
 const row={title,body:document.getElementById("pgBody").value,
 kind:document.getElementById("pgKind").value,
 slug:slugify(document.getElementById("pgSlug").value.trim()||title),
 published:document.getElementById("pgPub").checked};
 let {error}=editing
 ? await sb.from("pages").update(row).eq("id",editing.id)
 : await sb.from("pages").insert(row);
 if(error){ // قبل v13: دون kind/slug
 const basic={title:row.title,body:row.body,published:row.published};
 ({error}=editing?await sb.from("pages").update(basic).eq("id",editing.id)
 :await sb.from("pages").insert(basic));}
 if(error){msg.textContent="لم يُحفظ — شغّل schema v13 أولاً";return;}
 logActivity(editing?"page_update":"page_create",title);
 pageEditId=null;await loadAdmin();await loadData();tabPages();};
 const cancel=document.getElementById("pgCancel");
 if(cancel)cancel.onclick=()=>{pageEditId=null;tabPages();};
 app.querySelectorAll("[data-editpage]").forEach(btn=>btn.onclick=()=>{
 pageEditId=btn.dataset.editpage;tabPages();window.scrollTo(0,0);});
 app.querySelectorAll("[data-copypage]").forEach(btn=>btn.onclick=async()=>{
 try{await navigator.clipboard.writeText(
 location.origin+location.pathname+"#/page/"+btn.dataset.copypage);
 alert("تنسخ رابط الصفحة ✓");}catch(e){}});
 app.querySelectorAll("[data-delpage]").forEach(btn=>btn.onclick=async()=>{
 if(!confirm("تحذف هذه الصفحة/المقال؟"))return;
 await sb.from("pages").delete().eq("id",btn.dataset.delpage);
 if(String(pageEditId)===btn.dataset.delpage)pageEditId=null;
 await loadAdmin();await loadData();tabPages();});
}
function tabMenus(){
 const nav=EDITOR.nav||{};
 adminShell("menus",`<h1 class="adminH">القوائم</h1>
 <div class="opCard"><h2>قائمة المتجر الرئيسية</h2>
 ${[["shop","المتجر"],["favorites","المفضلة"],["blog","المدونة"],["track","تتبع الطلب"],["cart","السلة"]]
 .map(([k,l])=>`<div class="row"><label>${l}</label><input data-menu="${k}" value="${esc(nav[k]||l)}"></div>`).join("")}
 <button class="btn" id="menuSave">حفظ القائمة</button><p id="menuMsg"></p>
 <p>روابط التذييل والتواصل الاجتماعي تُعدّل من <a href="#/admin/store-editor">محرر المتجر ›</a></p></div>`);
 document.getElementById("menuSave").onclick=async()=>{
 const cfg=editorClone(EDITOR);
 app.querySelectorAll("[data-menu]").forEach(i=>cfg.nav[i.dataset.menu]=i.value.trim());
 try{await saveSetting("store_editor",cfg);applyStoreEditor(cfg);
 document.getElementById("menuMsg").textContent="تم حفظ القائمة ✓";}
 catch(e){document.getElementById("menuMsg").textContent="لم يُحفظ — شغّل supabase-schema-v17.sql أولاً";}};
}
function tabReports(){
 const byDay={}; A.orders.forEach(o=>{const d=new Date(o.created_at).toLocaleDateString("fr-DZ");
 (byDay[d]=byDay[d]||{n:0,rev:0}); byDay[d].n++; if(o.status==="delivered")byDay[d].rev+=o.total;});
 const prod={}; A.orders.forEach(o=>(o.items||[]).forEach(i=>{prod[i.product]=(prod[i.product]||0)+(i.qty||1);}));
 const src={}; A.orders.forEach(o=>{const u=o.utm||{};const k=u.utm_source||(u.landing?"صفحة هبوط":"مباشر");
 src[k]=(src[k]||0)+1;});
 const ev=t=>A.events.filter(x=>x.type===t).length;
 adminShell("reports",`<h1 class="adminH">التقارير</h1>
 <div class="toolbar"><button class="btn small" id="repOrdersCsv">تصدير الطلبات CSV</button>
 <button class="btn small ghost" id="repCustomersCsv">تصدير العملاء CSV</button>
 <button class="btn small ghost" id="repInventoryCsv">تصدير المخزون CSV</button>
 <button class="btn small ghost" id="repUtmCsv">تصدير UTM CSV</button>
 <button class="btn small ghost" id="repFinanceCsv">تصدير المالية CSV</button></div>
 <div class="opCard"><h2>المبيعات عبر الوقت</h2>
 ${Object.keys(byDay).length?`<div style="overflow-x:auto"><table><tr><th>اليوم</th><th>طلبات</th><th>مداخيل مسلّمة</th></tr>
 ${Object.entries(byDay).slice(-14).map(([d,v])=>`<tr><td>${d}</td><td>${v.n}</td><td>${fmt(v.rev)}</td></tr>`).join("")}</table></div>`
 :`<p class="emptyState">لا توجد مبيعات بعد.</p>`}</div>
 <div class="opCard"><h2>أفضل المنتجات</h2>${Object.keys(prod).length?barRows(Object.entries(prod).sort((a,b)=>b[1]-a[1])):`<p class="emptyState">لا توجد بعد.</p>`}</div>
 <div class="opCard"><h2>الجلسات/الطلبات حسب المصدر</h2>${barRows([["زيارات",ev("visit")],...Object.entries(src)])}</div>
 <div class="opCard"><h2>قمع التحويل</h2>${barRows([["زيارات",ev("visit")],["مشاهدة منتج",ev("product_view")],["بدء الطلب",ev("checkout_start")],["طلب",ev("order")]])}</div>
 <div class="opCard"><h2>UTM: الطلبات والمداخيل</h2>${barRows(Object.entries(src))}</div>`);
 bindReportExports();
}
function bindReportExports(){
 const on=(id,fn)=>{const b=document.getElementById(id);if(b)b.onclick=fn;};
 on("repOrdersCsv",()=>downloadFile("orders.csv",ordersCsv(),"text/csv;charset=utf-8"));
 on("repCustomersCsv",()=>csvDownload("customers.csv",[["name","phone","orders","delivered","spent","wilaya"],
 ...customerAgg().map(c=>[c.name,c.phone,c.orders,c.delivered,c.spent,c.wilaya])]));
 on("repInventoryCsv",()=>csvDownload("inventory.csv",[["product","variant","sku","stock"],
 ...A.vars.map(v=>{const pr=A.prods.find(x=>x.id===v.product_id);return [pr?pr.name:"",v.name,v.sku||"",v.stock];})]));
 on("repUtmCsv",()=>{const m={};A.orders.forEach(o=>{const u=o.utm||{};
 const k=[u.utm_source,u.utm_medium,u.utm_campaign].filter(Boolean).join(" / ")||"مباشر";
 (m[k]=m[k]||{orders:0,delivered:0,revenue:0});m[k].orders++;
 if(o.status==="delivered"){m[k].delivered++;m[k].revenue+=o.total;}});
 csvDownload("utm.csv",[["source","orders","delivered","revenue"],
 ...Object.entries(m).map(([k,v])=>[k,v.orders,v.delivered,v.revenue])]);});
 on("repFinanceCsv",()=>csvDownload("finance.csv",[["day","delivered","revenue","delivery","cogs","returns","expenses","ads","net"],
 ...dailyProfitRows(30).map(r=>[r.label,r.orders,r.revenue,r.delivery,r.cogs,r.returns,r.expenses,r.ads,r.net])]));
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
 <div class="row"><label>الرابط الجاهز للإعلان</label><input id="utOut" readonly></div>
 <button class="btn small ghost" id="utCopy">انسخ الرابط</button><p id="utMsg"></p></div>`);
 const build=()=>{const q=new URLSearchParams({utm_source:document.getElementById("utSrc").value.trim(),
 utm_medium:document.getElementById("utMed").value.trim(),utm_campaign:document.getElementById("utCamp").value.trim()});
 document.getElementById("utOut").value=base+"?"+q+document.getElementById("utPage").value;};
 document.getElementById("utBuild").onclick=build; build();
 document.getElementById("utCopy").onclick=async()=>{build();
 try{await navigator.clipboard.writeText(document.getElementById("utOut").value);
 document.getElementById("utMsg").textContent="تنسخ ✓ ضعه في إعلانك";}catch(e){}};
}
function tabAutomations(){
 const rules=parseJsonSetting("automation_rules",{});
 const templates=[
 ["تأكيد الطلب","مرحباً {name}، معك متجر LILMA. طلبك: {items}، المجموع {total}. هل تؤكد الطلب؟"],
 ["تذكير غير مؤكد","مرحباً {name}، ما زال طلبك بانتظار التأكيد. هل نرسله إليك؟ الدفع عند الاستلام."],
 ["استرداد طلب غير مكتمل","مرحباً {name}، بدأت طلبًا ولم تكمله. هل نساعدك في إتمامه؟"],
 ["وصول إلى الولاية","مرحباً {name}، وصل طلبك إلى ولايتك. رقم التتبع: {tracking}."],
 ["طلب تقييم بعد التسليم","شكرًا لثقتك {name}. كيف كانت الجودة والتوصيل؟ رأيك يساعدنا على التحسن."]];
 adminShell("automations",`<h1 class="adminH">الأتمتة وقوالب الرسائل</h1>
 <div class="opCard"><h2>قواعد تذكير داخلية</h2>
 ${[["remindUnconfirmed","تنبيه الطلبات غير المؤكدة بعد 3 ساعات"],
 ["abandonedRecovery","قائمة استرداد الطلبات غير المكتملة"],
 ["arrivalNotice","تنبيه إشعار الوصول عند بلوغ الولاية"],
 ["lowStock","تنبيه المخزون المنخفض"]]
 .map(([k,l])=>`<label class="checkRow"><input type="checkbox" data-autorule="${k}" ${rules[k]!==false?"checked":""}>
 <span class="checkText"><b>${l}</b></span></label>`).join("")}
 <div class="toolbar">
 <span><label>حد المخزون المنخفض</label><input id="autoLowTh" type="number" min="0" value="${Number(rules.lowStockThreshold??2)}" style="max-width:110px"></span>
 <span><label>تنبيه غير المؤكد بعد (ساعات)</label><input id="autoHours" type="number" min="1" value="${Number(rules.unconfirmedHours??3)}" style="max-width:110px"></span>
 <span><label>أدنى نسبة تسليم %</label><input id="autoMinRate" type="number" min="0" max="100" value="${Number(rules.minDeliveryRate??50)}" style="max-width:110px"></span></div>
 <h3>وسوم تلقائية للطلبات</h3>
 ${[["tagRepeat","عميل متكرر (طلبان فأكثر بنفس الرقم)"],["tagVip","VIP (مشتريات مسلّمة 6000 دج فأكثر)"],
 ["tagRisky","يحتاج تحققاً (خطر طلب وهمي مرتفع)"],["tagSource","وسم مصدر الإعلان UTM"],
 ["tagBundle","وسم طلبات الحزم"]]
 .map(([k,l])=>`<label class="checkRow"><input type="checkbox" data-autorule="${k}" ${rules[k]!==false?"checked":""}>
 <span class="checkText"><b>${l}</b></span></label>`).join("")}
 <button class="btn" id="autoSave">حفظ القواعد</button>
 <button class="btn ghost" id="autoApplyTags">طبّق الوسوم على الطلبات الآن</button><p id="autoMsg"></p>
 <h3>تنبيهات الآن (${automationAlerts(rules).length})</h3>
 ${automationAlerts(rules).length?automationAlerts(rules).map(a=>
 `<div class="checkRow"><span class="checkText"><b>${esc(a.kind)}</b><small>${esc(a.text)}</small></span>
 <a class="btn small ghost" href="${a.href}">افتح ›</a></div>`).join("")
 :`<p class="emptyState">لا تنبيهات — كل شيء تحت السيطرة ✓</p>`}
 <p class="emptyState">الإرسال التلقائي للعملاء يحتاج WhatsApp Business API وقالبًا معتمدًا؛ القوالب أدناه تعمل الآن بالنسخ أو روابط واتساب الجاهزة.</p></div>
 ${templates.map(([t,txt],i)=>`<div class="opCard"><h2>${t}</h2><p>${esc(txt)}</p>
 <button class="btn small ghost" data-copytpl="${i}">نسخ القالب</button></div>`).join("")}`);
 document.getElementById("autoSave").onclick=async()=>{
 const cfg={lowStockThreshold:Number(document.getElementById("autoLowTh").value)||0,
 unconfirmedHours:Math.max(1,Number(document.getElementById("autoHours").value)||3),
 minDeliveryRate:Number(document.getElementById("autoMinRate").value)||0};
 app.querySelectorAll("[data-autorule]").forEach(c=>cfg[c.dataset.autorule]=c.checked);
 try{await saveSetting("automation_rules",cfg);
 document.getElementById("autoMsg").textContent="تم حفظ القواعد ✓";}
 catch(e){document.getElementById("autoMsg").textContent="لم يُحفظ — شغّل supabase-schema-v20.sql أولاً";}};
 document.getElementById("autoApplyTags").onclick=async()=>{
 const msg=document.getElementById("autoMsg");let changed=0,failed=0;
 for(const o of A.orders){const tags=autoTagsFor(o,rules);
 if(JSON.stringify(tags)!==JSON.stringify(o.tags||[])){
 const {error}=await sb.from("orders").update({tags}).eq("id",o.id);
 if(error)failed++;else{o.tags=tags;changed++;}}}
 msg.textContent=failed?("وُسم "+changed+" طلباً وتعذّر "+failed+" — شغّل supabase-schema-v31.sql")
 :("تم وسم "+changed+" طلباً ✓");msg.className=failed?"err":"ok";};
 app.querySelectorAll("[data-copytpl]").forEach(b=>b.onclick=async()=>{
 try{await navigator.clipboard.writeText(templates[Number(b.dataset.copytpl)][1]);b.textContent="تم النسخ ✓";}catch(e){}});
}
function tabDiscounts(){
 adminShell("discounts",`<h1 class="adminH">التخفيضات</h1>
 <div class="opCard"><h2>كود تخفيض جديد</h2>
 <div class="row"><label>الكود</label><input id="dcCode" placeholder="LIL10" style="text-transform:uppercase"></div>
 <div class="row"><label>النوع</label><select id="dcKind"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت دج</option><option value="bogo">اشترِ واحدًا واحصل على الثاني مجانًا</option><option value="free_shipping">توصيل مجاني</option></select></div>
 <div class="row"><label>القيمة</label><input id="dcVal" type="number" value="10"></div>
 <div class="row"><label>أدنى مجموع (اختياري)</label><input id="dcMin" type="number" value="0"></div>
 <button class="btn" id="dcSave">إنشاء الكود</button><p id="dcMsg"></p>
 <p><small>يضع العميل الكود في صفحة الطلب. «الثاني مجانًا» يخصم أرخص وحدة من كل قطعتين، و«توصيل مجاني» يلغي رسم التوصيل.</small></p></div>
 ${(A.discounts||[]).length?A.discounts.map(d=>`<div class="opCard"><b>${esc(d.code)}</b>
 — ${d.kind==="percent"?d.value+"%":d.kind==="bogo"?"الثاني مجانًا":d.kind==="free_shipping"?"توصيل مجاني":fmt(d.value)} ${d.min_subtotal?"· من "+fmt(d.min_subtotal):""}
 · ${d.active?"يعمل ✓":"موقف"}
 <button class="btn small ghost" data-dctoggle="${d.id}" data-on="${d.active?0:1}">${d.active?"أوقف":"فعّل"}</button>
 <button class="btn small danger" data-dcdel="${d.id}">حذف</button></div>`).join("")
 :`<div class="opCard"><p class="emptyState">لا توجد أكواد بعد — شغّل schema v5 أولاً.</p></div>`}`);
 document.getElementById("dcSave").onclick=async()=>{
 const code=document.getElementById("dcCode").value.trim().toUpperCase();
 const value=Number(document.getElementById("dcVal").value)||0;
 const kind=document.getElementById("dcKind").value;
 if(!code||(!value&&!["bogo","free_shipping"].includes(kind))){document.getElementById("dcMsg").textContent="الكود والقيمة مطلوبان";return;}
 const {error}=await sb.from("discounts").upsert({code,kind:document.getElementById("dcKind").value,
 value:["bogo","free_shipping"].includes(kind)?0:value,min_subtotal:Number(document.getElementById("dcMin").value)||0,active:true},{onConflict:"code"});
 if(error){document.getElementById("dcMsg").textContent="لم يُنشأ — شغّل schema v5 أولاً";return;}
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
 <div class="row"><label>اسم المتجر</label><input id="sdName" value="${esc(A.settings.store_name||"LILMA")}"></div>
 <div class="row"><label>واتساب المتجر (بصيغة دولية دون +)</label><input id="sdWa" value="${esc(A.settings.whatsapp||WA)}"></div>
 <div class="row"><label>بريد المتجر (خاص — لا يظهر للعملاء)</label>
 <input id="sdEmail" type="email" value="${esc(A.settings.store_email||"")}" placeholder="store@example.com"></div>
 <div class="row"><label>عنوان/مدينة المتجر (خاص)</label>
 <input id="sdAddress" value="${esc(A.settings.store_address||"")}" placeholder="المسيلة، الجزائر"></div>
 <div class="row"><label>شريط الإعلان أعلى المتجر</label>
 <input id="sdAnnounce" value="${esc(A.settings.announcement||"")}"
 placeholder="الدفع عند الاستلام — التوصيل متوفر، ويظهر السعر الإجمالي قبل الطلب"></div>
 <div class="row"><label>رابط المتجر</label>
 <input value="${esc(location.origin+location.pathname)}" disabled dir="ltr"></div>
 <div class="row"><label>العملة / المنطقة / اللغة</label>
 <input value="DZD — الجزائر (Africa/Algiers) — العربية" disabled></div>
 <button class="btn" id="sdSave">حفظ</button><p id="sdMsg"></p>
 <p><small>النطاق الخاص والاشتراك: <a href="#/admin/domains">رابط المتجر والنطاق</a> ·
 <a href="#/admin/plan">الاشتراك والخطة</a></small></p></div>`);
 document.getElementById("sdSave").onclick=async()=>{
 const rows=[
 {key:"store_name",value:document.getElementById("sdName").value.trim()},
 {key:"whatsapp",value:document.getElementById("sdWa").value.replace(/\D/g,"")},
 {key:"store_email",value:document.getElementById("sdEmail").value.trim()},
 {key:"store_address",value:document.getElementById("sdAddress").value.trim()},
 {key:"announcement",value:document.getElementById("sdAnnounce").value.trim()}];
 let {error}=await sb.from("settings").upsert(rows);
 if(error) ({error}=await sb.from("settings").upsert(rows.slice(0,2))); // قبل v12
 const msg=document.getElementById("sdMsg");
 if(error){ msg.textContent="لم يُحفظ"; msg.className="err"; return; }
 rows.forEach(r=>A.settings[r.key]=r.value);
 WA=rows[1].value||WA; applyWa();
 msg.textContent="تم حفظ ✓ (شريط الإعلان يتغير من الزيارة القادمة للمتجر)"; msg.className="ok"; };
}
/* الإعدادات العامة: مدخل واحد لكل إعدادات المتجر الأساسية */
function tabGeneral(){
 settingsCard("general","الإعدادات العامة",`
 <div class="opCard"><h2>المتجر</h2>
 ${[["store-details","تفاصيل المتجر","الاسم، واتساب، البريد، شريط الإعلان"],
 ["domains","رابط المتجر والنطاق","رابطك الحالي ونطاقك الخاص"],
 ["plan","الاشتراك والخطة","منصتك الخاصة مجاناً — دون فوترة"],
 ["appearance","السمات والقوالب","شكل المتجر وألوانه"]].map(x=>
 `<a class="checkRow" href="#/admin/${x[0]}"><span class="checkText"><b>${x[1]}</b>
 <small>${x[2]}</small></span><span class="checkGo">›</span></a>`).join("")}
 </div>
 <div class="opCard"><h2>البيع والتوصيل</h2>
 ${[["shipping","التوصيل والشحن","ربط DHD وإشعار الوصول واتساب"],
 ["shipping-zones","مناطق وأسعار الشحن","أسعار DHD لكل ولاية"],
 ["checkout-settings","إعدادات الطلب","استمارة الطلب والدفع عند الاستلام"],
 ["taxes","الضرائب","الأسعار نهائية للعميل"],
 ["locations","المواقع","موقع المخزون الرئيسي"]].map(x=>
 `<a class="checkRow" href="#/admin/${x[0]}"><span class="checkText"><b>${x[1]}</b>
 <small>${x[2]}</small></span><span class="checkGo">›</span></a>`).join("")}
 </div>
 <div class="opCard"><h2>الحساب والأمان</h2>
 ${[["team","الفريق والصلاحيات","المالك الآن، وأدوار الفريق قريباً"],
 ["users","المستعملون والصلاحيات","حساب الدخول الوحيد"],
 ["apps","التكاملات والتطبيقات","DHD، البكسلات، واتساب، Supabase"],
 ["pixels","البكسلات والتتبع","فيسبوك، تيك توك، قوقل، سناب"],
 ["spam-protection","الحماية من السبام","درجة الخطر، القائمة السوداء، Turnstile"],
 ["notifications","الإشعارات","قوالب واتساب وتنبيهات الطلبات"],
 ["account","حسابي","الملف، كلمة السر، الجلسات، منطقة الخطر"],
 ["policies","السياسات","التوصيل والتبديل"]].map(x=>
 `<a class="checkRow" href="#/admin/${x[0]}"><span class="checkText"><b>${x[1]}</b>
 <small>${x[2]}</small></span><span class="checkGo">›</span></a>`).join("")}
 </div>`);
}
function tabLocations(){
 const stock=A.vars.reduce((a,v)=>a+(v.stock||0),0);
 settingsCard("locations","المواقع",`<div class="opCard"><h2>الموقع الرئيسي</h2>
 <p>مخزون المتجر المعروض للعملاء: ${A.vars.length} صنف، مجموع المخزون ${stock}.</p>
 <p><a href="#/admin/inventory">إدارة المخزون ›</a></p></div>
 <div class="opCard"><h2>مواقع إضافية</h2>
 ${(A.invLocations||[]).length?A.invLocations.map(l=>`<div class="checkRow"><span class="checkText">
 <b>${esc(l.name)}</b><small>${esc(l.address||"")}</small></span></div>`).join("")
 :`<p class="emptyState">لا توجد مواقع إضافية بعد.</p>`}
 <p><a class="btn small" href="#/admin/transfers">إضافة موقع وتسجيل تحويل ›</a></p></div>`);
}
function tabShippingZones(){
 const rows=Object.entries(FEES).map(([id,f])=>`<tr><td>${id} ${WILAYAS[id-1]||""}</td><td>${fmt(f[0])}</td><td>${f[1]?fmt(f[1]):"غير متوفر"}</td></tr>`).join("");
 settingsCard("shipping-zones","مناطق وأسعار الشحن",`<div class="opCard">
 <p>أسعار DHD الحية لكل ولاية (منزل / مكتب). الولايات الغائبة (50، 54، 56) توصيلها يدوي يتأكد في واتساب.
 رسم الإرجاع ${fmt(RETURN_FEE)} للطرد.</p>
 <div style="overflow-x:auto"><table><tr><th>الولاية</th><th>إلى المنزل</th><th>إلى المكتب</th></tr>${rows}</table></div></div>`);
}
function tabTaxes(){
 settingsCard("taxes","الضرائب",`<div class="opCard"><h2>الدفع عند الاستلام</h2>
 <p>الأسعار في المتجر نهائية للعميل (منتج + توصيل)، ولا توجد ضريبة مضافة في صفحة الطلب.
 الالتزامات الجبائية الخاصة بنشاطك (تصريح/بطاقة مقاول ذاتي إذا قمت بها) تُحسب خارج المنصة — استشر محاسب عندما تكبر المبيعات.</p></div>`);
}
function tabCheckoutSettings(){
 const fields=parseCheckoutFields(A.settings.checkout_fields||"[]");
 settingsCard("checkout-settings","إعدادات الطلب والتوصيل",`
 <div class="opCard"><h2>التوصيل المجاني ورسم الوزن</h2>
 <div class="toolbar">
 <span style="flex:1;min-width:180px"><label>توصيل مجاني ابتداءً من (دج، 0 = معطّل)</label>
 <input id="csFree" type="number" min="0" value="${Number(A.settings.free_delivery_threshold)||0}"></span>
 <span style="flex:1;min-width:180px"><label>رسم كل كغ إضافي فوق 1كغ (دج، 0 = معطّل)</label>
 <input id="csWeight" type="number" min="0" value="${Number(A.settings.weight_fee_per_kg)||0}"></span>
 </div>
 <div class="row"><label>مدة تحضير الطلب قبل الإرسال (اختياري)</label>
 <input id="csPrep" value="${esc(A.settings.preparation_time||"")}"
 placeholder="مثال: 24–48 ساعة">
 <small>تظهر في شريط الإعلان وصفحة المنتج واستمارة الطلب السريع وتبويب التوصيل — اكتب مدة حقيقية فقط، واتركها فارغة لإخفائها.</small></div>
 <label class="checkRow"><input type="checkbox" id="csInspect"
 ${["1","true","on","yes"].includes(String(A.settings.inspect_before_pay||"").toLowerCase())?"checked":""}>
 <span class="checkText"><b>المعاينة قبل الدفع</b>
 <small>فعّلها فقط إذا كنت تسمح فعلاً للعميل بفحص المنتج عند الاستلام قبل الدفع — تظهر في صفحة المنتج وإتمام الطلب وصفحات الهبوط.</small></span></label>
 <p><small>يُحسب الوزن من وزن المنتج في محرر المنتج × الكمية، ويظهر للعميل في ملخص الطلب.
 التوصيل المجاني يلغي رسم DHD ورسم الوزن معاً فوق العتبة.</small></p></div>
 <div class="opCard"><h2>تتبع الطلب بالكود (QR)</h2>
 <label class="checkRow"><input type="checkbox" id="csTrackScan"
 ${!["0","false","off","no"].includes(String(A.settings.track_scan_enabled??"1").toLowerCase())?"checked":""}>
 <span class="checkText"><b>مسح الكود بالكاميرا في صفحة التتبع</b>
 <small>اختياري للعميل دائماً: يمسح رمز QR أو الكود بدل كتابة رقم التتبع أو رقم الطلب.
 إيقافه يخفي زر الكاميرا وتبقى الكتابة اليدوية ورفع الصورة إن كان مفعّلاً.</small></span></label>
 <label class="checkRow"><input type="checkbox" id="csTrackUpload"
 ${!["0","false","off","no"].includes(String(A.settings.track_upload_enabled??"1").toLowerCase())?"checked":""}>
 <span class="checkText"><b>رفع صورة فيها الكود في صفحة التتبع</b>
 <small>يختار العميل صورة أو لقطة شاشة فيها رمز QR أو كود التتبع، فتُقرأ في جهازه فقط
 ولا تُرفع إلى المتجر. إيقافه يخفي زر رفع الصورة وتبقى الكتابة اليدوية والكاميرا إن كانت مفعّلة.
 يظهر رمز QR في تأكيد الطلب والملصق والفاتورة ما دام أحد الخيارين مفعّلاً.</small></span></label></div>
 <div class="opCard"><h2>حقول مخصصة في استمارة الطلب</h2>
 <p>تظهر في إتمام الطلب وصفحات الهبوط وتُحفظ مع الطلب (مثال: وقت الاتصال المفضل، ملاحظة الهدية).</p>
 <div id="csFields">${fields.map((f,i)=>`<div class="toolbar" data-csfield="${i}">
 <span style="flex:1;min-width:150px"><label>اسم الحقل</label>
 <input data-cslabel value="${esc(f.label)}"></span>
 <span><label>النوع</label><select data-cstype>
 ${[["text","نص"],["tel","هاتف"],["textarea","نص طويل"],["select","قائمة اختيار"]]
 .map(([v,t])=>`<option value="${v}" ${f.type===v?"selected":""}>${t}</option>`).join("")}</select></span>
 <span style="flex:1;min-width:150px"><label>خيارات القائمة (بفاصلة)</label>
 <input data-csoptions value="${esc(f.options.join(", "))}"></span>
 <label><input type="checkbox" data-csrequired ${f.required?"checked":""}> إجباري</label>
 <button type="button" class="btn small danger" data-csdel="${i}">حذف</button>
 </div>`).join("")}</div>
 <button type="button" class="btn small ghost" id="csAddField">+ حقل مخصص</button></div>
 <div class="opCard"><h2>نافذة عرض (Popup) صادقة</h2>
 <label><input type="checkbox" id="csPopupOn"
 ${["1","true","on","yes"].includes(String(A.settings.popup_enabled||"").toLowerCase())?"checked":""}>
 إظهار نافذة العرض مرة واحدة في الجلسة</label>
 <div class="row"><label>العنوان</label><input id="csPopupTitle"
 value="${esc(A.settings.popup_title||"")}" placeholder="مثال: توصيل مجاني هذا الأسبوع"></div>
 <div class="row"><label>النص</label><textarea id="csPopupText" rows="2"
 placeholder="اكتب عرضاً حقيقياً فقط — دون عدّاد وهمي ولا خصم غير موجود">${esc(A.settings.popup_text||"")}</textarea></div>
 <div class="row"><label>كود تخفيض حقيقي (اختياري، أنشئه في التخفيضات أولاً)</label>
 <input id="csPopupCode" value="${esc(A.settings.popup_code||"")}" placeholder="LIL10"></div></div>
 <div class="opCard"><h2>العروض السريعة</h2>
 <div class="row"><label>تاريخ ووقت انتهاء العرض الحقيقي (اتركه فارغًا لإخفاء العدّاد)</label>
 <input id="csFlashEnd" type="datetime-local" value="${esc(String(A.settings.flash_sale_end||"").slice(0,16))}">
 <small>يظهر العدّاد فقط إذا كان التاريخ في المستقبل وكانت هناك أسعار قديمة حقيقية.</small></div></div>
 <button class="btn" id="csSave">حفظ إعدادات الطلب</button><p id="csMsg"></p>
 <p><a href="#/admin/discounts">أكواد التخفيض ›</a> · <a href="#/admin/spam-protection">الحماية من السبام ›</a> ·
 <a href="#/admin/shipping-zones">أسعار الشحن ›</a></p>`);
 const collect=()=>[...app.querySelectorAll("[data-csfield]")].map(r=>({
 label:r.querySelector("[data-cslabel]").value.trim(),
 type:r.querySelector("[data-cstype]").value,
 options:r.querySelector("[data-csoptions]").value.split(",").map(x=>x.trim()).filter(Boolean),
 required:r.querySelector("[data-csrequired]").checked})).filter(f=>f.label);
 document.getElementById("csAddField").onclick=()=>{
 A.settings.checkout_fields=JSON.stringify([...collect(),
 {label:"",type:"text",options:[],required:false}]); tabCheckoutSettings(); };
 app.querySelectorAll("[data-csdel]").forEach(btn=>btn.onclick=()=>{
 const list=collect(); list.splice(Number(btn.dataset.csdel),1);
 A.settings.checkout_fields=JSON.stringify(list); tabCheckoutSettings(); });
 document.getElementById("csSave").onclick=async()=>{
 const rows=[
 {key:"free_delivery_threshold",value:String(Math.max(0,Number(document.getElementById("csFree").value)||0))},
 {key:"weight_fee_per_kg",value:String(Math.max(0,Number(document.getElementById("csWeight").value)||0))},
 {key:"checkout_fields",value:JSON.stringify(collect())},
 {key:"popup_enabled",value:document.getElementById("csPopupOn").checked?"1":"0"},
 {key:"popup_title",value:document.getElementById("csPopupTitle").value.trim()},
 {key:"popup_text",value:document.getElementById("csPopupText").value.trim()},
 {key:"popup_code",value:document.getElementById("csPopupCode").value.trim().toUpperCase()},
 {key:"inspect_before_pay",value:document.getElementById("csInspect").checked?"1":"0"},
 {key:"preparation_time",value:document.getElementById("csPrep").value.trim().slice(0,60)},
 {key:"flash_sale_end",value:document.getElementById("csFlashEnd").value?new Date(document.getElementById("csFlashEnd").value).toISOString():""},
 {key:"track_scan_enabled",value:document.getElementById("csTrackScan").checked?"1":"0"},
 {key:"track_upload_enabled",value:document.getElementById("csTrackUpload").checked?"1":"0"}];
 const {error}=await sb.from("settings").upsert(rows);
 const msg=document.getElementById("csMsg");
 if(error){msg.textContent="لم يُحفظ — شغّل supabase-schema-v33.sql أولاً";msg.className="err";return;}
 rows.forEach(r=>A.settings[r.key]=r.value);
 STORE_CFG.freeThreshold=Number(rows[0].value);STORE_CFG.weightFeePerKg=Number(rows[1].value);
 STORE_CFG.checkoutFields=parseCheckoutFields(rows[2].value);
 STORE_CFG.inspectBeforePay=rows[7].value==="1";
 STORE_CFG.preparationTime=rows[8].value; EDITOR.preparationTime=rows[8].value; updateAnnouncementBar();
 STORE_CFG.trackScan=rows[10].value==="1";STORE_CFG.trackUpload=rows[11].value==="1";
 msg.textContent="تم الحفظ إعدادات الطلب ✓";msg.className="ok"; };
}
function tabNotifications(){
 const prefs=notifPrefs();
 const perm="Notification" in window?Notification.permission:"unsupported";
 const evRow=(key,label,note)=>`<label class="checkRow notifRow">
 <input type="checkbox" data-notifev="${key}" ${prefs[key]?"checked":""}>
 <span class="checkText"><b>${label}</b><small>${note}</small></span></label>`;
 const chRow=(key,label,note,disabled)=>`<label class="checkRow notifRow">
 <input type="checkbox" data-notifch="${key}" ${prefs.channels[key]?"checked":""} ${disabled?"disabled":""}>
 <span class="checkText"><b>${label}</b><small>${note}</small></span></label>`;
 const tpls=[["تأكيد الطلب","مرحباً {الاسم}، معك متجر LILMA 🌸 وصلنا طلبك {المنتج} بمجموع {المجموع} دج شاملاً التوصيل. هل نؤكده الآن؟"],
 ["تم الشحن","مرحباً {الاسم}، تم شحن طلبك مع DHD، ورقم التتبع {التتبع}. المبلغ عند الاستلام {المجموع} دج."],
 ["إعادة الاتصال","مرحباً {الاسم}، حاولنا الاتصال بك لتأكيد طلبك في LILMA. متى يناسبك أن نتصل بك مرة أخرى؟"]];
 settingsCard("notifications","الإشعارات",`
 <div class="opCard"><h2>متى ننبهك؟</h2>
 ${evRow("new_order","طلب جديد","صوت وإشعار في المتصفح واللوحة مفتوحة (فحص كل 10 ثوانٍ)")}
 ${evRow("status_change","تغيّر حالة طلب","عند تبديل حالة طلب من اللوحة")}
 ${evRow("low_stock","مخزون قليل","عند فتح اللوحة، مرة في اليوم، إذا بقي صنف واحد أو نفد")}
 ${evRow("abandoned","طلبات غير مكتملة","عند فتح اللوحة، مرة في اليوم، لاستردادها بواتساب")}
 ${evRow("visitors","زوار اليوم","ملخص زيارات اليوم عند فتح اللوحة، مرة في اليوم")}
 </div>
 <div class="opCard"><h2>قنوات الإشعار</h2>
 ${chRow("browser","إشعارات المتصفح",
 perm==="granted"?"مفعلة في هذا الجهاز ✓"
 :perm==="denied"?"مرفوضة في المتصفح — فعّلها من إعدادات الموقع"
 :"تحتاج إذن المتصفح — اضغط «إشعار تجريبي» للسماح")}
 ${chRow("whatsapp","واتساب",
 A.waApiTokenSaved?"مفتاح WhatsApp API محفوظ — القوالب المعتمدة ترسل من التوصيل والشحن"
 :"يدوي الآن: رسائل جاهزة ترسلها بنفسك؛ التلقائي يحتاج WhatsApp Business API وقالباً معتمداً")}
 ${chRow("email","البريد الإلكتروني","غير مرتبط بمزوّد بريد بعد — لا يُرسل شيء عبره الآن",true)}
 ${chRow("sms","SMS","غير مرتبط بمزوّد SMS بعد — لا يُرسل شيء عبره الآن",true)}
 <p><small>بصراحة: الإشعار والمنصة مغلقة تماماً يحتاج Push من خادم (VAPID) —
 تثبيت التطبيق (PWA) يجعل الإشعار يعمل واللوحة في الخلفية.</small></p>
 </div>
 <div class="opCard"><h2>ساعات الهدوء</h2>
 <label class="checkRow notifRow"><input type="checkbox" id="quietOn"
 ${prefs.quiet_enabled?"checked":""}>
 <span class="checkText"><b>إسكات التنبيهات في ساعات الهدوء</b>
 <small>الطلبات تصل وتُسجل بصورة طبيعية، دون صوت ولا إشعار في هذه الساعات</small></span></label>
 <div class="toolbar">
 <span style="flex:1;min-width:140px"><label>من</label>
 <input type="time" id="quietStart" value="${esc(prefs.quiet_start)}"></span>
 <span style="flex:1;min-width:140px"><label>إلى</label>
 <input type="time" id="quietEnd" value="${esc(prefs.quiet_end)}"></span>
 </div>
 <p id="quietNow">${inQuietHours(prefs)?"أنت الآن داخل ساعات الهدوء — التنبيهات صامتة.":""}</p>
 </div>
 <div class="toolbar">
 <button class="btn" id="notifSave">حفظ إعدادات الإشعارات</button>
 <button class="btn ghost" id="notifTest">إشعار تجريبي</button>
 </div><p id="notifMsg"></p>
 <div class="opCard"><h2>قوالب واتساب (انسخها وأرسله بنفسك)</h2>
 ${tpls.map(([t,b],i)=>`<div class="row"><label>${t}</label><textarea id="tpl${i}" rows="3">${esc(b)}</textarea>
 <button class="btn small ghost" data-copytpl="${i}">نسخ القالب</button></div>`).join("")}
 <p id="tplMsg"></p></div>`);
 const collect=()=>{
 const out={...notifPrefs(),channels:{...notifPrefs().channels}};
 app.querySelectorAll("[data-notifev]").forEach(c=>out[c.dataset.notifev]=c.checked);
 app.querySelectorAll("[data-notifch]").forEach(c=>out.channels[c.dataset.notifch]=c.checked);
 out.quiet_enabled=document.getElementById("quietOn").checked;
 out.quiet_start=document.getElementById("quietStart").value||"23:00";
 out.quiet_end=document.getElementById("quietEnd").value||"07:00";
 return out; };
 document.getElementById("notifSave").onclick=async()=>{
 const value=JSON.stringify(collect());
 const {error}=await sb.from("settings")
 .upsert({key:"notification_prefs",value});
 const msg=document.getElementById("notifMsg");
 if(error){msg.textContent="لم تُحفظ — شغّل supabase-schema-v15.sql أولاً";msg.className="err";return;}
 A.settings.notification_prefs=value;
 msg.textContent="حُفظت إعدادات الإشعارات ✓";msg.className="ok";
 logActivity("notification_prefs","تحديث إعدادات الإشعارات"); };
 document.getElementById("notifTest").onclick=async()=>{
 const msg=document.getElementById("notifMsg");
 if(!("Notification" in window)){
 msg.textContent="هذا المتصفح لا يدعم الإشعارات.";msg.className="err";return; }
 if(Notification.permission==="default") await Notification.requestPermission();
 if(Notification.permission!=="granted"){
 msg.textContent="الإشعارات فقط مسموحة في المتصفح — فعّلها من إعدادات الموقع.";
 msg.className="err";return; }
 beep();
 const ok=await browserNotify("إشعار تجريبي — LILMA 🌸",
 "هكذا يصلك تنبيه الطلب الجديدة واللوحة مفتوحة.");
 msg.textContent=ok?"أُرسل الإشعار التجريبي ✓ (قد يظهر في شريط إشعارات الجهاز)"
 :"تعذّر إظهار الإشعار في هذا الجهاز.";
 msg.className=ok?"ok":"err"; };
 app.querySelectorAll("[data-copytpl]").forEach(b=>b.onclick=async()=>{
 try{await navigator.clipboard.writeText(document.getElementById("tpl"+b.dataset.copytpl).value);
 document.getElementById("tplMsg").textContent="تم نسخ القالب ✓";}catch(e){}});
}

/* ===== حسابي: ملف المالك، كلمة السر، الجلسات، منطقة الخطر =====
 منطقة الخطر للمالك وحده: نسخة احتياطية أولاً، كتابة عبارة التأكيد،
 وإعادة إدخال كلمة السر — حذف البيانات لا يحذف الحساب ولا الإعدادات
 ولا المفاتيح المحفوظة. */
const DANGER_PHRASE="حذف بيانات المتجر";
const DANGER_SCOPES={
 orders:{label:"الطلبات والعملاء فقط",
 tables:[["call_log","id"],["orders","id"],["incomplete_orders","id"],
 ["customer_notes","phone"],["blacklist","id"],["events","id"]]},
 products:{label:"المنتجات والمخزون فقط",
 tables:[["variants","id"],["product_costs","product_id"],["products","id"],
 ["landings","id"],["reviews","id"],["discounts","id"]]},
 all:{label:"كل بيانات المتجر (طلبات + منتجات + مالية + محتوى)",
 tables:[["call_log","id"],["orders","id"],["incomplete_orders","id"],
 ["customer_notes","phone"],["blacklist","id"],["events","id"],
 ["variants","id"],["product_costs","product_id"],["products","id"],
 ["landings","id"],["reviews","id"],["discounts","id"],["expenses","id"],
 ["pages","id"],["activity_log","id"]]}
};
async function deleteStoreData(scope){
 const def=DANGER_SCOPES[scope]; if(!def) throw new Error("نطاق غير معروف");
 const done=[];
 for(const [table,col] of def.tables){
 const {error}=await sb.from(table).delete().not(col,"is",null);
 if(error) throw new Error(table+": "+error.message);
 done.push(table);
 }
 return done;
}
async function tabAccount(){
 const {data:{session}}=await sb.auth.getSession();
 const user=(session&&session.user)||{};
 const fmtDate=v=>v?new Date(v).toLocaleString("fr-DZ"):"—";
 settingsCard("account","حسابي",`
 <div class="opCard"><h2>الملف الشخصي</h2>
 <div class="summary">
 <div><span>البريد الإلكتروني (حساب المالك)</span><b dir="ltr">${esc(user.email||OWNER_EMAIL)}</b></div>
 <div><span>الدور</span><b>صاحب المتجر — صلاحيات كاملة</b></div>
 <div><span>إنشاء الحساب</span><b>${fmtDate(user.created_at)}</b></div>
 <div><span>آخر تسجيل دخول</span><b>${fmtDate(user.last_sign_in_at)}</b></div>
 </div>
 <div class="row"><label>اسمك (يظهر لك في اللوحة فقط)</label>
 <input id="accName" value="${esc(A.settings.owner_name||"")}" placeholder="مثال: خليل"></div>
 <div class="row"><label>هاتفك الشخصي (اختياري، لا يظهر للعملاء)</label>
 <input id="accPhone" inputmode="tel" value="${esc(A.settings.owner_phone||"")}"></div>
 <div class="row"><label>الوضع الفاتح / الداكن (هذا الجهاز)</label>
 <div class="toolbar" style="margin:0">
 ${Object.entries(MODE_LABELS).map(([k,v])=>
 `<button type="button" class="chip ${MODE_PREF===k?"on":""}" data-modepref="${k}">${v}</button>`).join("")}
 </div></div>
 <button class="btn" id="accSave">حفظ الملف</button><p id="accMsg"></p></div>
 <div class="opCard"><h2>تغيير كلمة السر</h2>
 <div class="row"><label>كلمة السر الحالية</label>
 <input id="accCurPass" type="password" autocomplete="current-password"></div>
 <div class="row"><label>كلمة السر الجديدة (10 أحرف على الأقل)</label>
 <input id="accNewPass" type="password" autocomplete="new-password"></div>
 <div class="row"><label>أعد كلمة السر الجديدة</label>
 <input id="accNewPass2" type="password" autocomplete="new-password"></div>
 <button class="btn" id="accPassBtn">تغيير كلمة السر</button><p id="accPassMsg"></p>
 <p><small>فعّل أيضاً التحقق بخطوتين (2FA) لحسابك من Supabase — الخطوات في
 <a href="#/admin/security">الأمان والتحقق ›</a></small></p></div>
 <div class="opCard"><h2>الجلسة الحالية</h2>
 <div class="summary">
 <div><span>الجهاز/المتصفح</span><b>${esc(navigator.userAgent.split(" ").slice(-2).join(" "))}</b></div>
 <div><span>تنتهي الجلسة</span><b>${session&&session.expires_at
 ?fmtDate(session.expires_at*1000):"—"}</b></div>
 <div><span>خروج تلقائي</span><b>بعد 30 دقيقة دون نشاط في اللوحة</b></div>
 </div>
 <p><small>Supabase لا يعرض قائمة كل الأجهزة من المتصفح، لكن يمكنك تسكّر
 جلسات الأجهزة الأخرى دفعة واحدة:</small></p>
 <div class="toolbar">
 <button class="btn ghost" id="accSignOutOthers">تسجيل الخروج من الأجهزة الأخرى</button>
 <button class="btn ghost" id="accSignOutAll">تسجيل الخروج من كل الأجهزة</button>
 </div><p id="accSessionMsg"></p></div>
 <div class="opCard dangerZone"><h2>⚠️ منطقة الخطر — حذف بيانات المتجر</h2>
 <p>الحذف <b>نهائي ولا يعود</b>. لا يحذف حسابك ولا إعدادات المتجر ولا
 المفاتيح المحفوظة (DHD/واتساب). نزّل نسخة احتياطية أولاً:</p>
 <button class="btn ghost" id="dangerBackup">تنزيل نسخة احتياطية JSON</button>
 <div class="row"><label>ماذا تحذف؟</label>
 <select id="dangerScope">
 ${Object.entries(DANGER_SCOPES).map(([k,v])=>
 `<option value="${k}">${v.label}</option>`).join("")}
 </select></div>
 <div class="row"><label>اكتب عبارة التأكيد حرفياً: <b>${DANGER_PHRASE}</b></label>
 <input id="dangerPhrase" autocomplete="off" placeholder="${DANGER_PHRASE}"></div>
 <div class="row"><label>كلمة سر حسابك (للتأكد أنك المالك)</label>
 <input id="dangerPass" type="password" autocomplete="current-password"></div>
 <button class="btn danger" id="dangerBtn" disabled>حذف البيانات نهائياً</button>
 <p id="dangerMsg"></p></div>`);
 app.querySelectorAll("[data-modepref]").forEach(b=>b.onclick=()=>{
 applyMode(b.dataset.modepref); tabAccount(); });
 document.getElementById("accSave").onclick=async()=>{
 const rows=[{key:"owner_name",value:document.getElementById("accName").value.trim()},
 {key:"owner_phone",value:document.getElementById("accPhone").value.trim()}];
 const {error}=await sb.from("settings").upsert(rows);
 const msg=document.getElementById("accMsg");
 if(error){msg.textContent="لم يُحفظ — شغّل supabase-schema-v15.sql أولاً";msg.className="err";return;}
 rows.forEach(r=>A.settings[r.key]=r.value);
 msg.textContent="حُفظ الملف ✓";msg.className="ok"; };
 document.getElementById("accPassBtn").onclick=async()=>{
 const cur=document.getElementById("accCurPass").value;
 const next=document.getElementById("accNewPass").value;
 const next2=document.getElementById("accNewPass2").value;
 const msg=document.getElementById("accPassMsg");
 const fail=t=>{msg.textContent=t;msg.className="err";};
 if(next.length<10) return fail("كلمة السر الجديدة قصيرة — 10 أحرف على الأقل.");
 if(next!==next2) return fail("كلمتا السر الجديدتان فقط متطابقتين.");
 if(next===cur) return fail("الجديدة نفس الحالية — اختر كلمة مختلفة.");
 const {error:authErr}=await sb.auth.signInWithPassword(
 {email:user.email||OWNER_EMAIL,password:cur});
 if(authErr) return fail("كلمة السر الحالية غير صحيحة.");
 const {error}=await sb.auth.updateUser({password:next});
 document.getElementById("accCurPass").value="";
 document.getElementById("accNewPass").value="";
 document.getElementById("accNewPass2").value="";
 if(error) return fail("تعذّر التغيير: "+error.message);
 msg.textContent="تغيّرت كلمة السر ✓ — استعمل الجديدة في الدخول القادم.";
 msg.className="ok"; logActivity("password_change","تغيير كلمة سر المالك"); };
 document.getElementById("accSignOutOthers").onclick=async()=>{
 const {error}=await sb.auth.signOut({scope:"others"});
 const msg=document.getElementById("accSessionMsg");
 msg.textContent=error?"تعذّر: "+error.message
 :"سُجّل الخروج من الأجهزة الأخرى ✓ — هذه الجلسة باقية.";
 msg.className=error?"err":"ok"; };
 document.getElementById("accSignOutAll").onclick=async()=>{
 if(!confirm("تسجيل الخروج من كل الأجهزة بما فيها هذا الجهاز؟"))return;
 try{ await sb.auth.signOut({scope:"global"}); }catch(e){}
 await adminSignOut(); viewAdmin(""); };
 document.getElementById("dangerBackup").onclick=()=>
 downloadFile("lil-shopping-backup-"+new Date().toISOString().slice(0,10)+".json",
 backupJSON());
 const phrase=document.getElementById("dangerPhrase");
 const pass=document.getElementById("dangerPass");
 const btn=document.getElementById("dangerBtn");
 const arm=()=>{ btn.disabled=!(phrase.value.trim()===DANGER_PHRASE&&pass.value.length>0); };
 phrase.oninput=arm; pass.oninput=arm;
 btn.onclick=async()=>{
 const msg=document.getElementById("dangerMsg");
 const scope=document.getElementById("dangerScope").value;
 const {data:{session:now}}=await sb.auth.getSession();
 if(!isOwnerSession(now)){
 msg.textContent="مرفوض: هذه ليست جلسة صاحب المتجر.";msg.className="err";return; }
 if(!confirm("حذف نهائي: "+DANGER_SCOPES[scope].label+"؟\nلا يمكن التراجع."))return;
 const {error:authErr}=await sb.auth.signInWithPassword(
 {email:user.email||OWNER_EMAIL,password:pass.value});
 pass.value=""; arm();
 if(authErr){msg.textContent="كلمة السر غير صحيحة — لم يُحذف شيء.";
 msg.className="err";return;}
 btn.disabled=true; msg.textContent="جارٍ الحذف…"; msg.className="";
 try{
 const done=await deleteStoreData(scope);
 logActivity("danger_delete",scope+": "+done.join(","));
 msg.textContent="حُذفت البيانات ✓ ("+done.join("، ")+") — الحساب والإعدادات باقية.";
 msg.className="ok";
 await loadAdmin(); await loadData();
 }catch(e){
 msg.textContent="توقف الحذف: "+e.message+" — راجع ما تبقى في اللوحة.";
 msg.className="err"; }
 };
}
function tabUsers(){
 settingsCard("users","المستعملون والصلاحيات",`<div class="opCard"><h2>صاحب المتجر</h2>
 <p>دخول واحد فقط الآن (إيميلك وكلمة السر في Supabase Auth) — اللوحة تظهر فقط لك، والعملاء يرون المنتجات فقط.</p></div>
 <p>أدوار الفريق المخططة في <a href="#/admin/team">الفريق والصلاحيات ›</a></p></div>`);
}
function tabPolicies(){
 settingsCard("policies","السياسات",`<div class="opCard"><h2>سياسة التوصيل والتبديل الحالية</h2>
 <p>الدفع عند الاستلام. يتم تأكيد كل طلب عبر الهاتف قبل الإرسال. يُستغيّر المنتج إذا وصل بلون خاطئ أو به عيب في الصنع خلال 24 ساعة من الاستلام مع إرفاق صورة عبر واتساب.</p>
 <p>عدّل نصوص السياسات والأسئلة من <a href="#/admin/store-editor">محرر المتجر ›</a> (وتظهر للعملاء بعد الحفظ).</p></div>`);
}


/* ===== نقطة بيع بسيطة (POS) + بيع دون اتصال ===== */
let posCart=[]; // [{variant_id,qty}]
function posQueue(){try{return JSON.parse(localStorage.getItem("lil_pos_queue")||"[]");}catch(e){return[];}}
function tabPos(){
 const queue=posQueue();
 const lines=posCart.map(i=>{const v=A.vars.find(x=>x.id===i.variant_id);
 const p=v?A.prods.find(x=>x.id===v.product_id):null;
 return v&&p?{...i,v,p}:null;}).filter(Boolean);
 const total=lines.reduce((a,l)=>a+linePrice(l)*l.qty,0);
 adminShell("pos",`<h1 class="adminH">نقطة البيع (POS)</h1>
 <div class="opCard"><h2>بيع مباشر في المحل/المعرض</h2>
 <div class="row"><label>ابحث عن منتج أو تركيبة أو SKU</label>
 <input id="posSearch" type="search" placeholder="اسم المنتج، اللون، المقاس، SKU…"></div>
 <div id="posResults"></div></div>
 <div class="opCard"><h2>سلة البيع (${lines.length})</h2>
 ${lines.length?lines.map(l=>`<div class="checkRow"><span class="checkText">
 <b>${esc(l.p.name)}</b><small>${esc(variantLabel(l.v))} · متوفر ${l.v.stock}</small></span>
 <span class="qtyRow"><button class="btn small ghost" data-posdec="${l.variant_id}">−</button>
 <b>${l.qty}</b><button class="btn small ghost" data-posinc="${l.variant_id}">+</button></span>
 <b>${fmt(linePrice(l)*l.qty)}</b>
 <button class="btn small danger" data-posdel="${l.variant_id}">حذف</button></div>`).join("")
 :`<p class="emptyState">السلة فارغة — ابحث وأضف منتجاً.</p>`}
 <div class="summary"><div class="total"><span>المجموع نقداً</span><b>${fmt(total)}</b></div></div>
 <div class="toolbar">
 <span style="flex:1;min-width:160px"><label>اسم العميل (اختياري)</label><input id="posName" placeholder="بيع مباشر"></span>
 <span style="flex:1;min-width:160px"><label>الهاتف (اختياري)</label><input id="posPhone" inputmode="tel"></span>
 </div>
 <button class="btn" id="posSell" ${lines.length?"":"disabled"}>إتمام البيع النقدي</button>
 <p id="posMsg"></p></div>
 <div class="opCard"><h2>مبيعات دون اتصال (${queue.length})</h2>
 <p>${queue.length?"مبيعات محفوظة في هذا الجهاز وتنتظر المزامنة مع قاعدة البيانات.":
 "إذا انقطع الإنترنت أثناء البيع، تُحفظ المبيعة هنا وتزامنها لاحقاً بضغطة."}</p>
 ${queue.length?`<button class="btn small" id="posSync">مزامنة الآن (${queue.length})</button>`:""}
 </div>`);
 const renderResults=()=>{
 const q=document.getElementById("posSearch").value.trim();
 const rows=A.vars.map(v=>({v,p:A.prods.find(x=>x.id===v.product_id)}))
 .filter(x=>x.p&&(!q||(x.p.name+" "+variantLabel(x.v)+" "+(x.v.sku||"")).includes(q)))
 .slice(0,30);
 document.getElementById("posResults").innerHTML=rows.length?rows.map(({v,p})=>
 `<div class="checkRow"><span class="checkText"><b>${esc(p.name)}</b>
 <small>${esc(variantLabel(v))}${v.sku?" · SKU: "+esc(v.sku):""} · متوفر ${v.stock}</small></span>
 <b>${fmt(variantPrice(p,v))}</b>
 <button class="btn small" data-posadd="${v.id}" ${v.stock<=0?"disabled":""}>+ أضف</button></div>`).join("")
 :`<p class="emptyState">لا توجد نتائج.</p>`;
 app.querySelectorAll("[data-posadd]").forEach(b=>b.onclick=()=>{
 const line=posCart.find(i=>i.variant_id===b.dataset.posadd);
 if(line)line.qty++;else posCart.push({variant_id:b.dataset.posadd,qty:1});
 tabPos();});
 };
 document.getElementById("posSearch").oninput=renderResults;renderResults();
 app.querySelectorAll("[data-posinc]").forEach(b=>b.onclick=()=>{
 posCart.find(i=>i.variant_id===b.dataset.posinc).qty++;tabPos();});
 app.querySelectorAll("[data-posdec]").forEach(b=>b.onclick=()=>{
 const l=posCart.find(i=>i.variant_id===b.dataset.posdec);l.qty--;
 if(l.qty<=0)posCart=posCart.filter(i=>i!==l);tabPos();});
 app.querySelectorAll("[data-posdel]").forEach(b=>b.onclick=()=>{
 posCart=posCart.filter(i=>i.variant_id!==b.dataset.posdel);tabPos();});
 const saveSale=async order=>{
 const {error}=await sb.from("orders").insert(order);
 if(error)throw error;
 for(const i of order.items){
 const v=A.vars.find(x=>x.id===i.variant_id);
 if(v){const next=Math.max(0,v.stock-i.qty);
 await sb.from("variants").update({stock:next}).eq("id",v.id);v.stock=next;}}
 };
 document.getElementById("posSell").onclick=async()=>{
 const order={customer_name:document.getElementById("posName").value.trim()||"بيع مباشر (POS)",
 phone:document.getElementById("posPhone").value.trim()||"0000000000",
 wilaya_id:null,wilaya_name:null,commune:null,delivery_type:"pos",address:null,
 items:lines.map(l=>{const x=parseVariant(l.v);return{product:l.p.name,
 product_type:productType(l.p),variant:optionsName(x.options),options:x.options,
 color:x.color,size:x.size,variant_id:l.variant_id,qty:l.qty,
 price:linePrice(l)};}),
 subtotal:total,delivery_fee:0,total,status:"delivered",
 utm:{source:"pos"},notes:"بيع مباشر POS — نقداً"};
 const msg=document.getElementById("posMsg");
 try{
 if(!navigator.onLine)throw new Error("offline");
 await saveSale(order);posCart=[];
 logActivity("pos_sale",fmt(total));
 await loadAdmin();await loadData();tabPos();
 alert("تم البيع ✓ "+fmt(total));
 }catch(e){
 const q=posQueue();q.push(order);
 localStorage.setItem("lil_pos_queue",JSON.stringify(q));posCart=[];
 msg.textContent="لا يوجد اتصال/فشل الحفظ — حُفظت المبيعة في الجهاز وتزامنها لاحقاً من الأسفل.";
 msg.className="err";setTimeout(tabPos,1200);
 }};
 const syncBtn=document.getElementById("posSync");
 if(syncBtn)syncBtn.onclick=async()=>{
 const q=posQueue();let done=0;
 for(const order of q){try{await saveSale(order);done++;}catch(e){break;}}
 localStorage.setItem("lil_pos_queue",JSON.stringify(q.slice(done)));
 logActivity("pos_sync",done+" مبيعة");
 await loadAdmin();await loadData();tabPos();
 alert("تزامنت "+done+" مبيعة ✓");};
}
function tabActivity(){
 const list=A.activity||[];
 adminShell("activity",`<h1 class="adminH">سجل النشاط</h1>
 <div class="opCard"><h2>آخر نشاطات اللوحة (${list.length})</h2>
 ${list.length?list.slice(0,100).map(x=>`<div class="checkRow">
 <span class="checkText"><b>${esc(x.action||"")}</b>
 <small>${esc(x.details||"")}</small></span>
 <small>${x.created_at?new Date(x.created_at).toLocaleString("fr-DZ"):""}</small></div>`).join("")
 :`<p class="emptyState">لا يوجد نشاط مسجل بعد — شغّل schema v13، وستُسجل المبيعات والفواتير وتعديلات المنتجات والطلبات.</p>`}
 </div>`);
}
function tabSeo(){
 const base=location.origin+location.pathname;
 const urls=[base,base+"#/blog",
 ...A.prods.filter(p=>p.active).map(p=>base+"#/product/"+p.id),
 ...(A.pages||[]).filter(pg=>pg.published).map(pg=>base+"#/page/"+(pg.slug||pg.id)),
 ...(A.landings||[]).filter(l=>l.published).map(l=>base+"#/lp/"+l.id)];
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n'+
 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
 urls.map(u=>" <url><loc>"+u.replace(/&/g,"&amp;")+"</loc></url>").join("\n")+
 "\n</urlset>\n";
 settingsCard("seo","SEO وخريطة الموقع",`
 <div class="opCard"><h2>عنوان ووصف المتجر في البحث</h2>
 <div class="row"><label>عنوان SEO</label><input id="seoTitle"
 value="${esc(A.settings.seo_title||"")}" placeholder="LILMA — ملابس، الدفع عند الاستلام"></div>
 <div class="row"><label>وصف SEO</label><textarea id="seoDesc" rows="3"
 placeholder="وصف قصير يظهر في قوقل وعند مشاركة الرابط">${esc(A.settings.seo_description||"")}</textarea></div>
 <button class="btn" id="seoSave">حفظ SEO</button><p id="seoMsg"></p>
 <p><small>كل منتج ومقال يحدّث عنوان الصفحة ووصفها (Meta/OG) وحده عند فتحه.</small></p></div>
 <div class="opCard"><h2>خريطة الموقع Sitemap (${urls.length} رابط)</h2>
 <p>نزّل <b>sitemap.xml</b> و<b>robots.txt</b>. ملاحظة صادقة: روابط المتجر بصيغة
 <span dir="ltr">#/product/...</span>، ومحركات البحث تفهرسها جزئياً — النطاق الخاص
 وصفحات هبوط بروابط مباشرة يحسّنان الفهرسة لاحقاً.</p>
 <div class="toolbar"><button class="btn small" id="dlSitemap">تنزيل sitemap.xml</button>
 <button class="btn small ghost" id="dlRobots">تنزيل robots.txt</button></div>
 <textarea rows="8" readonly dir="ltr">${esc(sitemap)}</textarea></div>`);
 document.getElementById("seoSave").onclick=async()=>{
 const rows=[{key:"seo_title",value:document.getElementById("seoTitle").value.trim()},
 {key:"seo_description",value:document.getElementById("seoDesc").value.trim()}];
 const {error}=await sb.from("settings").upsert(rows);
 const msg=document.getElementById("seoMsg");
 if(error){msg.textContent="لم يُحفظ — شغّل schema v13 أولاً";msg.className="err";return;}
 rows.forEach(r=>A.settings[r.key]=r.value);
 msg.textContent="تم حفظ SEO ✓";msg.className="ok";};
 document.getElementById("dlSitemap").onclick=()=>
 downloadFile("sitemap.xml",sitemap,"application/xml");
 document.getElementById("dlRobots").onclick=()=>
 downloadFile("robots.txt","User-agent: *\nAllow: /\nSitemap: "+base+"sitemap.xml\n","text/plain");
}
function tabSettings(){
 adminShell("settings", `<h1 class="adminH">الإعدادات</h1>
 <div class="summary">
 <div class="row"><label>رقم واتساب المتجر (بصيغة دولية دون +)</label>
 <input id="setWa" value="${esc(A.settings.whatsapp||WA)}"></div>
 <div class="row"><label>Facebook Pixel ID (اتركه فارغًا إذا لم يكن لديك)</label>
 <input id="setPixel" value="${esc(A.settings.meta_pixel_id||PIXEL_ID)}"></div>
 <button class="btn" id="saveSettings">حفظ الإعدادات</button>
 <p>بكسلات تيك توك وقوقل وسناب تجدها في <a href="#/admin/pixels">البكسلات والتتبع</a>.
 تبدأ العمل من الزيارة القادمة للمتجر بعد الحفظ.</p></div>
 ${dhdTokenCard()}
 ${aiKeyCard()}
 <div class="summary"><h3>صورة الروب</h3>
 <p class="err">صورة الروب الحالية placeholder (صورة الباك). أرسل صورة الروب الحقيقية لـClaude
 لكي توضع في assets وتتغير في المنتج.</p></div>`);
 document.getElementById("saveSettings").onclick=async()=>{
 const rows=[{key:"whatsapp",value:document.getElementById("setWa").value.replace(/\D/g,"")},
 {key:"meta_pixel_id",value:document.getElementById("setPixel").value.trim()}];
 const {error}=await sb.from("settings").upsert(rows);
 if(error){ alert("لم يُحفظ — شغّل schema v2 أولاً"); return; }
 WA=rows[0].value||WA; applyWa(); A.settings.whatsapp=WA; A.settings.meta_pixel_id=rows[1].value;
 PIXEL_ID=rows[1].value; TRACK.meta=PIXEL_ID;
 alert("تم الحفظ الإعدادات"); };
 bindDhdTokenForm(tabSettings);
 bindAiKeyForm(tabSettings);

}


/* ===== خصوصية لوحة التحكم =====
 لا يوجد أي رابط للوحة في واجهة العملاء (متجر/هبوط/فوتر) — الدخول
 بالرابط المباشر #/admin فقط، وفقط إيميل صاحب المتجر يمكنه الدخول.
 أي حساب آخر يُسجل خروجه مباشرة. الجلسة تُغلق وحدها بعد 30 دقيقة
 دون نشاط. زيادة: عطّل التسجيلات الجديدة وفعّل 2FA في Supabase Auth
 (راجع README — خطوة في لوحة Supabase). */
const OWNER_EMAIL = "khalilmailbi600@gmail.com";
const ADMIN_IDLE_MS = 30*60*1000;
let adminIdleTimer = null;
const isOwnerSession = session =>
 !!session && String((session.user||{}).email||"").trim().toLowerCase() === OWNER_EMAIL;
async function adminSignOut(){
 stopAdminIdleTimer(); stopNewOrderPolling();
 try{ await sb.auth.signOut(); }catch(e){}
 A=null; dhdAutoSyncDone=false; notifAlertsChecked=false;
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
 if(e) e.textContent="تسكرت الجلسة بعد 30 دقيقة دون نشاط — أعد الدخول"; },50);
 }
 }, ADMIN_IDLE_MS);
}
["click","keydown","touchstart","scroll"].forEach(ev=>
 document.addEventListener(ev, ()=>{
 if (adminIdleTimer && location.hash.startsWith("#/admin")) armAdminIdleTimer();
 }, {passive:true}));

/* ===== v20: تدقيق المنصة — إكمال النواقص القابلة للعمل ===== */
const parseJsonSetting=(k,fallback)=>{try{const v=JSON.parse((A&&A.settings&&A.settings[k])||"");return v==null?fallback:v;}catch(e){return fallback;}};
async function saveSetting(key,value){const {error}=await sb.from("settings").upsert({key,value:typeof value==="string"?value:JSON.stringify(value)});
 if(error)throw error; if(A)A.settings[key]=typeof value==="string"?value:JSON.stringify(value);}
function paymentMethodsCfg(){const d={cod:true,bank:false,bankInfo:"",card:false,cardNote:""};
 return {...d,...(STORE_CFG.paymentMethods||parseJsonSetting("payment_methods",{}))};}
function paymentMethodsHTML(){const m=paymentMethodsCfg();const opts=[];
 if(m.cod)opts.push(["cod","الدفع عند الاستلام","ادفع نقدًا عند وصول الطلب"]);
 if(m.bank)opts.push(["bank","تحويل بنكي / CCP","يُؤكد التحويل عبر واتساب قبل الإرسال"+(m.bankInfo?" — "+m.bankInfo:"")]);
 if(m.card)opts.push(["card","بطاقة دفع","رابط دفع آمن يُرسل بعد تأكيد الطلب"+(m.cardNote?" — "+m.cardNote:"")]);
 if(!opts.length)opts.push(["cod","الدفع عند الاستلام",""]);
 return `<fieldset class="payMethods"><legend>طريقة الدفع</legend>${opts.map((o,i)=>
 `<label class="payMethod"><input type="radio" name="paymethod" value="${o[0]}" ${i===0?"checked":""}>
 <span><b>${esc(o[1])}</b><small>${esc(o[2])}</small></span></label>`).join("")}</fieldset>`;}
function csvDownload(name,rows){const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 downloadFile(name,"\ufeff"+rows.map(r=>r.map(q).join(",")).join("\n"),"text/csv;charset=utf-8");}
function orderTimelineHTML(x){const calls=(A.callLog||[]).filter(c=>String(c.order_id)===String(x.id));
 const ev=[["إنشاء الطلب",x.created_at,"الحالة الحالية: "+(STATUS[x.status]||x.status)]];
 if(x.confirmation_sent_at)ev.push(["إرسال تأكيد واتساب",x.confirmation_sent_at,""]);
 if(x.reminder_sent_at)ev.push(["إرسال تذكير",x.reminder_sent_at,""]);
 calls.forEach(c=>ev.push(["مكالمة: "+(CALL_OUTCOMES[c.outcome]||c.outcome||"ملاحظة"),c.created_at,c.note||""]));
 if(x.tracking)ev.push(["إرسال إلى DHD للموافقة",x.dhd_stage_at||x.created_at,"رقم التتبع: "+x.tracking+" · المرحلة: "+stageOf(x)]);
 if(x.notified_at)ev.push(["إشعار الوصول",x.notified_at,""]);
 if(x.notes)ev.push(["ملاحظة داخلية",x.created_at,x.notes]);
 return `<div class="summary timelineBox"><h3>الخط الزمني للطلب #${esc(x.id)} — ${esc(x.customer_name)}</h3>
 <ol class="timeline">${ev.sort((a,b)=>new Date(a[1])-new Date(b[1])).map(e=>
 `<li><b>${esc(e[0])}</b><small>${e[1]?new Date(e[1]).toLocaleString("fr-DZ"):""}</small>${e[2]?`<p>${esc(e[2])}</p>`:""}</li>`).join("")}</ol>
 <div class="toolbar">${labelBtn(x)}<button class="btn small ghost" data-printinvoice="${x.id}">طباعة الفاتورة</button>
 ${waConfirmBtn(x)}</div></div>`;}
function tabPaymentMethods(){const m=paymentMethodsCfg();
 settingsCard("payment-methods","طرق الدفع",`<div class="opCard"><h2>صوت النقر</h2>
 <div class="row"><label>مستوى صوت النقر على الأيقونات</label>
 <input id="tapVolume" type="range" min="0" max="100" step="5"
 value="${Math.round(parseFloat(localStorage.getItem('lil_tap_volume')||'0.6')*100)}">
 <b id="tapVolumeVal"></b></div>
 <p>حرّك المؤشر واضغط أي زر لسماع المستوى. صفر يعني كتم الصوت.</p></div>
 <div class="opCard">
 <label class="checkRow"><input type="checkbox" id="pmCod" ${m.cod?"checked":""}><span class="checkText"><b>الدفع عند الاستلام COD</b><small>الطريقة الأساسية في الجزائر</small></span></label>
 <label class="checkRow"><input type="checkbox" id="pmBank" ${m.bank?"checked":""}><span class="checkText"><b>تحويل بنكي / CCP</b><small>تظهر للعميل، ويُؤكد التحويل عبر واتساب قبل الإرسال</small></span></label>
 <div class="row"><label>بيانات التحويل التي تظهر للعميل</label><textarea id="pmBankInfo" rows="2">${esc(m.bankInfo||"")}</textarea></div>
 <label class="checkRow"><input type="checkbox" id="pmCard" ${m.card?"checked":""}><span class="checkText"><b>بطاقة دفع عبر رابط</b><small>لا توجد بوابة دفع مرتبطة داخل المنصة؛ فعّلها فقط إذا كنت ترسل رابط دفع آمنًا من مزود خارجي بعد التأكيد</small></span></label>
 <div class="row"><label>ملاحظة البطاقة</label><input id="pmCardNote" value="${esc(m.cardNote||"")}"></div>
 <button class="btn" id="pmSave">حفظ طرق الدفع</button><p id="pmMsg"></p></div>`);
 document.getElementById("pmSave").onclick=async()=>{const cfg={cod:document.getElementById("pmCod").checked,
 bank:document.getElementById("pmBank").checked,bankInfo:document.getElementById("pmBankInfo").value.trim(),
 card:document.getElementById("pmCard").checked,cardNote:document.getElementById("pmCardNote").value.trim()};
 try{await saveSetting("payment_methods",cfg);STORE_CFG.paymentMethods=cfg;
 document.getElementById("pmMsg").textContent="تم حفظ طرق الدفع ✓";}catch(e){
 document.getElementById("pmMsg").textContent="لم يُحفظ — شغّل supabase-schema-v20.sql أولاً";}};}
const CARRIERS=["DHD", "Yalidine", "Yaltec", "Guepex", "Med Express", "Ecotrack مخصص", "Clawdya TMS مخصص", "We Can Services", "Economiqua", "Easy & Speed", "Noest", "ZR Express", "Maystro", "Conexlog", "Abex Express", "RB Livraison", "Rex Livraison", "MSM Go", "Prest", "Areex", "Speed Delivery", "BA Consult", "WorldExpress", "Rocket Delivery", "Mono Hub", "48Hr Livraison", "Packers", "Coyote Express", "GOLIVRI", "Anderson Delivery", "FRET.Direct", "Distazero", "Salva Delivery", "Ultra Express", "Negmar Express", "TSL Express", "Assil Delivery", "Allo Livraison", "OM Express", "Imir Logistics", "HHD Express", "Expedia Chrono", "Univer Delivery", "Swift Express", "Navex Delivery", "Delivromail", "FZ Delivery", "Colireli", "Colivraison", "Zimou Express", "PDEX", "Si Express", "Elogistia", "Ecom Delivery", "Majorex", "OKS Box", "Colex", "Aranex", "Samex", "Chronorex", "One Express", "Wassim Express", "Amana Speed", "Eco Rapide Express", "Royaume Delivery", "AB Delivery", "Jaguar Livraison", "Wee Wee Delivery", "SBL Express", "RM Express", "Lynx Express", "RJ 360 Express", "Boogi Technologie", "Atlas Express", "Rihal Express", "GS Ecommerce", "Colizone", "Cirta Express", "Quick Delivery DZ", "On Time Express", "Jo Express", "Tawsil Star", "Ruta Express", "RS Express", "Alania Express", "BFK Express", "Vitrans", "Fast Horse Express", "El Guide Delivery", "Champion Logistics", "Ovred", "Mazaya Logistics", "LIH LIH Express", "Zinya Tec", "Win Delivery", "Speed Mail", "Leopard Express", "Red Ex", "Sultan Colis Express", "Flash Delivery", "Collog Express", "Leopard New", "Terminal Delivery", "MDM Express", "Near Delivery", "Osen Express"];
function tabDeliveryCompanies(){
 const keys=parseJsonSetting("carrier_keys",{});
 const card=name=>{
  const linked=name==="DHD"?A.dhdTokenSaved:!!keys[name];
  return `<article class="carrierCard" data-carrier="${esc(name)}">
  <div class="carrierLogo">${esc(name.slice(0,2).toUpperCase())}</div>
  <b>${esc(name)}</b>
  <span class="badge ${linked?"riskLow":"riskMed"}">${linked?"مرتبطة ✓":"غير مرتبطة"}</span>
  ${name==="DHD"
   ?`<a class="btn addonBtn" href="#/admin/shipping">إعداد DHD</a>`
   :`<button type="button" class="btn addonBtn" data-connect="${esc(name)}">${linked?"تحديث المفتاح":"ربط"}</button>
     <div class="carrierKey" hidden>
      <input type="password" dir="ltr" placeholder="مفتاح API الخاص بـ ${esc(name)}">
      <button type="button" class="btn small" data-savekey="${esc(name)}">حفظ المفتاح</button>
      <small>أدخل المفتاح بنفسك؛ يُحفظ في إعداداتك ولا يظهر في المتجر.
      الربط الكامل للإرسال يحتاج تأكيد واجهة الشركة.</small></div>`}
  </article>`;};
 settingsCard("delivery-companies","ربط شركات التوصيل",`
 <p>اربط متجرك بشركات التوصيل المتعددة لإرسال الطلبات وتتبعها.
 اختر الشركة وأدخل مفتاح API الخاص بها.</p>
 <div class="row"><input id="carrierSearch" placeholder="ابحث عن شركة التوصيل…"></div>
 <p id="carrierCount">عرض ${CARRIERS.length} شركة</p>
 <div class="carrierGrid" id="carrierGrid">${CARRIERS.map(card).join("")}</div>
 <p id="dcMsg2"></p>`);
 document.getElementById("carrierSearch").oninput=e=>{
  const q=e.target.value.trim().toLowerCase();let n=0;
  app.querySelectorAll("[data-carrier]").forEach(c=>{
   const show=c.dataset.carrier.toLowerCase().includes(q);
   c.style.display=show?"":"none";if(show)n++;});
  document.getElementById("carrierCount").textContent="عرض "+n+" من "+CARRIERS.length+" شركة";};
 app.querySelectorAll("[data-connect]").forEach(b=>b.onclick=()=>{
  const box=b.parentElement.querySelector(".carrierKey");
  box.hidden=!box.hidden;});
 app.querySelectorAll("[data-savekey]").forEach(b=>b.onclick=async()=>{
  const name=b.dataset.savekey;
  const input=b.parentElement.querySelector("input");
  const v=input.value.trim();if(!v)return;
  const all={...parseJsonSetting("carrier_keys",{}),[name]:v};
  try{await saveSetting("carrier_keys",all);
   A.settings.carrier_keys=JSON.stringify(all);
   document.getElementById("dcMsg2").textContent="تم حفظ مفتاح "+name+" ✓";
   tabDeliveryCompanies();
  }catch(e){document.getElementById("dcMsg2").textContent="لم يُحفظ المفتاح";}});}
function tabCurrencies(){const list=parseJsonSetting("currencies",[{code:"DZD",symbol:"دج",rate:1}]);
 settingsCard("currencies","العملات",`<div class="opCard"><p>العملة الأساسية للطلب والدفع هي الدينار الجزائري. العملات الإضافية للعرض التقريبي فقط بسعر صرف تدخله بنفسك.</p>
 <div id="curList">${list.map((c,i)=>`<div class="toolbar" data-cur="${i}">
 <input data-curcode value="${esc(c.code||"")}" placeholder="EUR" style="max-width:110px">
 <input data-cursym value="${esc(c.symbol||"")}" placeholder="€" style="max-width:90px">
 <input data-currate type="number" step="0.000001" value="${Number(c.rate)||""}" placeholder="سعر صرف 1 دج">
 <button class="btn small danger" data-curdel="${i}">حذف</button></div>`).join("")}</div>
 <button class="btn small ghost" id="curAdd">+ عملة عرض</button>
 <button class="btn" id="curSave">حفظ العملات</button><p id="curMsg"></p></div>`);
 const collect=()=>[...app.querySelectorAll("[data-cur]")].map(r=>({
 code:r.querySelector("[data-curcode]").value.trim().toUpperCase(),
 symbol:r.querySelector("[data-cursym]").value.trim(),
 rate:Number(r.querySelector("[data-currate]").value)||0})).filter(c=>c.code&&c.rate>0);
 document.getElementById("curAdd").onclick=()=>{A.settings.currencies=JSON.stringify([...collect(),{code:"EUR",symbol:"€",rate:0.0065}]);tabCurrencies();};
 app.querySelectorAll("[data-curdel]").forEach(b=>b.onclick=()=>{const l=collect();l.splice(Number(b.dataset.curdel),1);
 A.settings.currencies=JSON.stringify(l);tabCurrencies();});
 document.getElementById("curSave").onclick=async()=>{try{await saveSetting("currencies",collect());
 STORE_CFG.currencies=collect();document.getElementById("curMsg").textContent="تم الحفظ ✓";}
 catch(e){document.getElementById("curMsg").textContent="لم يُحفظ — شغّل supabase-schema-v20.sql أولاً";}};}
function tabRedirects(){const list=parseJsonSetting("seo_redirects",[]);
 settingsCard("redirects","إعادة التوجيه SEO",`<div class="opCard">
 <p>حوّل رابطًا قديمًا داخل المتجر إلى رابط جديد، مثل <span dir="ltr">#/page/old</span> إلى <span dir="ltr">#/page/new</span>.</p>
 <div id="redList">${list.map((r,i)=>`<div class="toolbar" data-red="${i}">
 <input data-redfrom dir="ltr" value="${esc(r.from||"")}" placeholder="#/page/old">
 <input data-redto dir="ltr" value="${esc(r.to||"")}" placeholder="#/page/new">
 <button class="btn small danger" data-reddel="${i}">حذف</button></div>`).join("")}</div>
 <button class="btn small ghost" id="redAdd">+ إعادة توجيه</button>
 <button class="btn" id="redSave">حفظ</button><p id="redMsg"></p></div>`);
 const collect=()=>[...app.querySelectorAll("[data-red]")].map(r=>({
 from:r.querySelector("[data-redfrom]").value.trim(),to:r.querySelector("[data-redto]").value.trim()}))
 .filter(r=>r.from.startsWith("#/")&&r.to.startsWith("#/")&&r.from!==r.to);
 document.getElementById("redAdd").onclick=()=>{A.settings.seo_redirects=JSON.stringify([...collect(),{from:"#/page/old",to:"#/"}]);tabRedirects();};
 app.querySelectorAll("[data-reddel]").forEach(b=>b.onclick=()=>{const l=collect();l.splice(Number(b.dataset.reddel),1);
 A.settings.seo_redirects=JSON.stringify(l);tabRedirects();});
 document.getElementById("redSave").onclick=async()=>{try{await saveSetting("seo_redirects",collect());
 STORE_CFG.seoRedirects=collect();document.getElementById("redMsg").textContent="تم الحفظ ✓";}
 catch(e){document.getElementById("redMsg").textContent="لم يُحفظ — شغّل supabase-schema-v20.sql أولاً";}};}


/* ===== v34: إضافات/إحالة/مطورون/إحصائيات هبوط (تنظيم DzBuild، إضافة فقط) ===== */
const ADDONS_CATALOG=[
 ["التوصيل DHD","إرسال للموافقة، مزامنة مراحل، تتبع عميل بالكود","#/admin/shipping",()=>A.dhdTokenSaved],
 ["واتساب التأكيد والوصول","رسائل جاهزة يدوية، أو API بقالب معتمد","#/admin/shipping",()=>true],
 ["البكسلات والتتبع","Meta، TikTok، Google، Snapchat، Pinterest، X، LinkedIn، GTM","#/admin/pixels",()=>pixelsOnCount(A)>0],
 ["صفحات الهبوط","بناء يدوي/ذكي وإحصائيات لكل صفحة","#/admin/landings",()=>A.landings.length>0],
 ["التخفيضات وبطاقات الهدايا","أكواد، BOGO، توصيل مجاني، بطاقات","#/admin/discounts",()=>A.discounts.length>0],
 ["الحزم والمجموعات","حزم بسعر واحد ومجموعات بصور","#/admin/bundles",()=>true],
 ["استمارة الاهتمام","جمع أرقام المهتمين ومتابعتهم بواتساب","#/admin/leads",()=>true],
 ["الإحالة","رابط إحالة وكود مكافأة حقيقي تختاره","#/admin/referral",()=>!!parseJsonSetting("referral_v34",null)],
 ["نقطة البيع POS","بيع نقدي مباشر مع إنقاص المخزون","#/admin/pos",()=>true],
 ["الحماية من السبام","سحب + صورة + بديل صوتي + حارس خادمي + Turnstile اختياري","#/admin/spam-protection",()=>true],
 ["الأتمتة والتنبيهات","تنبيهات مخزون/طلبات ووسوم تلقائية","#/admin/automations",()=>true],
 ["النسخ الاحتياطي والتصدير","JSON وCSV وGoogle Sheets","#/admin/import",()=>true]];
function tabAddons(){
 adminShell("addons",`<h1 class="adminH">الإضافات</h1>
 <p>إضافات منصتك مدمجة ومجانية — لا اشتراك شهري ولا دفع لكل إضافة.
 كل بطاقة تفتح إعدادها الحقيقي في اللوحة.</p>
 <div class="addonGrid">${ADDONS_CATALOG.map(([t,d,href,on])=>`<div class="opCard addonCard">
 <h2>${t}</h2><p>${d}</p>
 <p><span class="badge ${on()?"riskLow":"riskMed"}">${on()?"مفعّلة / مستعملة":"جاهزة للتفعيل"}</span></p>
 <a class="btn small" href="${href}">افتح الإعداد</a></div>`).join("")}</div>
 <div class="opCard"><h2>تكاملات خارجية</h2>
 <p>حالة الربط الحقيقية (DHD، واتساب، البكسلات، Supabase) في
 <a href="#/admin/apps">التكاملات</a>. لا توجد إضافات مدفوعة مخفية.</p></div>`);
}
function referralCfg(){
 const c=parseJsonSetting("referral_v34",null)||{};
 return {enabled:!!c.enabled,code:String(c.code||"LILREF").toUpperCase().slice(0,24),
 reward:String(c.reward||"").slice(0,200),discountCode:String(c.discountCode||"").slice(0,40)};
}
function tabReferral(){
 const c=referralCfg();
 const link=location.origin+location.pathname+"?refcode="+encodeURIComponent(c.code)+"#/";
 const refOrders=A.orders.filter(o=>o.utm&&String(o.utm.refcode||"").toUpperCase()===c.code);
 const delivered=refOrders.filter(o=>o.status==="delivered");
 adminShell("referral",`<h1 class="adminH">الإحالة</h1>
 <div class="opCard"><h2>رابط الإحالة</h2>
 <p>شارك هذا الرابط: كل طلب يأتي منه يُسجَّل برمز الإحالة في الطلب،
 فتحسب المكافأة بنفسك على الطلبات المسلّمة فقط — دون وعود وهمية.</p>
 <div class="toolbar"><input id="refLink" dir="ltr" readonly value="${esc(link)}" style="flex:1;min-width:220px">
 <button class="btn small" id="refCopy">انسخ الرابط</button></div><p id="refMsg" role="status"></p>
 <div class="stats"><div class="stat"><b>${refOrders.length}</b>طلب بالإحالة</div>
 <div class="stat"><b>${delivered.length}</b>مُسلّم بالإحالة</div>
 <div class="stat"><b>${fmt(delivered.reduce((a,o)=>a+(Number(o.total)||0),0))}</b>مداخيل مُسلّمة بالإحالة</div></div></div>
 <div class="opCard"><h2>إعدادات الإحالة</h2>
 <label class="checkRow"><input type="checkbox" id="refEnabled" ${c.enabled?"checked":""}> تفعيل الإحالة</label>
 <div class="row"><label>رمز الإحالة</label><input id="refCode" dir="ltr" value="${esc(c.code)}"></div>
 <div class="row"><label>المكافأة (نص حقيقي تلتزم به، مثال: تخفيض 200 دج بعد أول طلب مُسلّم)</label>
 <input id="refReward" value="${esc(c.reward)}" placeholder="اكتب مكافأة حقيقية فقط"></div>
 <div class="row"><label>كود التخفيض المرتبط (اختياري، من أكواد التخفيض)</label>
 <input id="refDiscount" dir="ltr" value="${esc(c.discountCode)}"></div>
 <button class="btn" id="refSave">حفظ الإحالة</button><p id="refSaveMsg"></p>
 <p><small>أنشئ كود التخفيض أولاً من <a href="#/admin/discounts">التخفيضات</a> إن أردت مكافأة فورية،
 وادفع مكافأة المُحيل فقط بعد تسليم الطلب.</small></p></div>`);
 document.getElementById("refCopy").onclick=async()=>{
  try{await navigator.clipboard.writeText(link);
  document.getElementById("refMsg").textContent="نُسخ رابط الإحالة ✓";}
  catch(e){document.getElementById("refLink").select();}};
 document.getElementById("refSave").onclick=async()=>{
  const cfg={enabled:document.getElementById("refEnabled").checked,
  code:document.getElementById("refCode").value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"")||"LILREF",
  reward:document.getElementById("refReward").value.trim(),
  discountCode:document.getElementById("refDiscount").value.trim()};
  try{await saveSetting("referral_v34",cfg);STORE_CFG.referral=cfg;
  document.getElementById("refSaveMsg").textContent="حُفظت الإحالة ✓";tabReferral();}
  catch(e){document.getElementById("refSaveMsg").textContent="لم تُحفظ — شغّل supabase-schema-v34.sql أولاً";} };
}
function tabDevelopers(){
 adminShell("developers",`<h1 class="adminH">المطورون وAPI</h1>
 <div class="opCard"><h2>ما يعمل الآن بصراحة</h2>
 <p>لا توجد مفاتيح API عامة للمنصة ولا Webhooks خارجية مفعّلة بعد —
 لا نعطيك مفتاحاً وهمياً لا يعمل. ما يعمل فعلاً:</p>
 <ul class="lpBenefits">
 <li>تصدير CSV / Google Sheets من <a href="#/admin/import">الاستيراد والتصدير</a>.</li>
 <li>روابط UTM وروابط إحالة تُسجَّل مع كل طلب.</li>
 <li>بكسلات وGTM من <a href="#/admin/pixels">البكسلات والتتبع</a> مع زر اختبار.</li>
 <li>دوال خادم Supabase: DHD إرسال/مزامنة، تتبع عميل، إشعار وصول، حارس طلبات.</li></ul></div>
 <div class="opCard"><h2>عند الحاجة الحقيقية</h2>
 <p>إذا احتجت ربط محاسبة أو CRM: تُبنى Webhook موقّعة بمفتاح سري يبقى في
 Supabase Edge Functions فقط، ولا يوضع أي سر في كود المتجر أو المحادثة.</p></div>`);
}
function tabLandingStats(){
 const rows=(A.landings||[]).map(l=>{
  const os=A.orders.filter(o=>o.utm&&o.utm.landing===l.slug);
  const del=os.filter(o=>o.status==="delivered");
  return {l,orders:os.length,delivered:del.length,
  revenue:del.reduce((a,o)=>a+(Number(o.total)||0),0),
  rate:os.length?Math.round(del.length/os.length*100):0};
 }).sort((a,b)=>b.orders-a.orders);
 adminShell("landing-stats",`<h1 class="adminH">إحصائيات صفحات الهبوط</h1>
 <p>الطلبات تُنسب لصفحة الهبوط من رابطها مباشرة. المشاهدات لكل صفحة غير مسجلة منفصلة بعد،
 فلا نخترع نسبة تحويل مشاهدة.</p>
 ${rows.length?`<div class="tableWrap"><table><tr><th>الصفحة</th><th>الحالة</th><th>طلبات</th>
 <th>مُسلّمة</th><th>نسبة التسليم</th><th>مداخيل مُسلّمة</th><th></th></tr>
 ${rows.map(r=>`<tr><td><b>${esc(r.l.title||r.l.slug)}</b><br><small dir="ltr">#/lp/${esc(r.l.slug)}</small></td>
 <td>${r.l.published?"منشورة":"غير منشورة"}</td><td>${r.orders}</td><td>${r.delivered}</td>
 <td>${r.rate}%</td><td>${fmt(r.revenue)}</td>
 <td><a class="btn small ghost" href="#/admin/landings">عدّل</a></td></tr>`).join("")}
 </table></div>`:`<div class="opCard"><p class="emptyState">لا توجد صفحات هبوط بعد —
 أنشئ واحدة من <a href="#/admin/landings">صفحات الهبوط</a>.</p></div>`}`);
}
async function viewAdmin(tab){
 if (!sb){ app.innerHTML = `<h1>لوحة التحكم</h1><p class="err">Supabase ليس مرتبط بعد: عمّر SUPABASE_URL و SUPABASE_ANON_KEY في config.js (راجع README).</p>`; return; }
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
 armAdminIdleTimer(); // خروج تلقائي بعد 30 دقيقة دون نشاط
 startNewOrderPolling(); checkNotificationAlerts();
 // مزامنة حالة DHD وحدها مرة واحدة عند دخول اللوحة (إذا المفتاح محفوظ
 // ويوجد طرود في الطريق) — بصمت، الفشل لا يوقف اللوحة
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
 appearance:tabAppearance, "store-editor":()=>tabStoreEditor(), abtest:tabAbTest, inventory:()=>tabInventory("inventory"),
 "settings-inventory":()=>tabInventory("settings-inventory"),
 finance:tabFinance, stats:tabStats, "team-performance":tabTeamPerformance,
 marketing:tabMarketing, team:tabTeam, shipping:tabShipping,
 apps:tabApps, import:tabImport, landings:tabLandings, settings:tabSettings,
 pixels:tabPixels, domains:tabDomains, plan:tabPlan, statuses:tabStatuses,
 "spam-protection":tabSpamProtection, security:tabSecurity, drafts:tabDrafts, abandoned:tabAbandoned,
 segments:tabSegments, collections:tabCollections, transfers:tabTransfers,
 "gift-cards":tabGiftCards, content:tabContent, pages:tabPages, menus:tabMenus,
 reports:tabReports, "analytics-plus":tabAnalyticsPlus, "bulk-editor":tabBulkEditor, bundles:tabBundles, leads:tabLeads, "marketing-hub":tabMarketingHub, campaigns:tabCampaigns,
 automations:tabAutomations, discounts:tabDiscounts, addons:tabAddons, referral:tabReferral,
 developers:tabDevelopers, "landing-stats":tabLandingStats, "store-details":tabStoreDetails,
 locations:tabLocations, "shipping-zones":tabShippingZones, taxes:tabTaxes,
 "checkout-settings":tabCheckoutSettings, notifications:tabNotifications,
 users:tabUsers, account:tabAccount, "payment-methods":tabPaymentMethods, "delivery-companies":tabDeliveryCompanies, redirects:tabRedirects, policies:tabPolicies, general:tabGeneral, pos:tabPos, activity:tabActivity, seo:tabSeo, reviews:tabReviews}[tab] || tabToday)();
}


/* ===== v31: أفكار قوة المنصات العالمية مكيّفة للدفع عند الاستلام =====
 مجموعات بصور، حزم بسعر واحد، استمارة اهتمام، محرر جماعي،
 تحليلات توصيل/منتج/مصدر، أتمتة وسوم وتنبيهات. كلها تُعدّل من اللوحة
 وتُحفظ في settings (collections_v31/bundles_v31/lead_form_v31) عدا
 العملاء المهتمين في جدول leads (schema v31). دون دفع عن بعد. */
const slugify31=t=>String(t||"").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"")||"collection";
function collectionsCfg(){
 const raw=Array.isArray(STORE_CFG.collections)?STORE_CFG.collections:[];
 const clean=raw.map((c,i)=>({id:String(c.id||slugify31(c.title||("c"+i))),
 title:String(c.title||"").slice(0,80),subtitle:String(c.subtitle||"").slice(0,160),
 image:editorSafeUrl(c.image,""),category:String(c.category||""),
 productIds:(Array.isArray(c.productIds)?c.productIds:[]).map(String),
 visible:c.visible!==false})).filter(c=>c.title);
 if(clean.length)return clean;
 // افتراضي حي: مجموعة لكل تصنيف موجود، بصورة أول منتج فيه
 const byCat={};products.forEach(pr=>{const k=pr.category||"أخرى";(byCat[k]=byCat[k]||[]).push(pr);});
 return Object.entries(byCat).map(([cat,list])=>({id:slugify31(cat),title:cat,subtitle:"",
 image:((list[0]||{}).variants||[])[0]?.image_url||EDITOR.identity.logo,
 category:cat,productIds:[],visible:true}));
}
const collectionProducts=c=>products.filter(pr=>
 c.productIds.length?c.productIds.includes(String(pr.id)):(pr.category||"أخرى")===c.category);
function collectionsSectionHTML(){
 const list=collectionsCfg().filter(c=>c.visible&&collectionProducts(c).length);
 if(!list.length)return "";
 return `<section class="homeSection" id="section-collections"><div class="sectionHead">
 <h2>${esc(editorSection("collections").title||"تسوق حسب المجموعة")}</h2>
 <p>اختر مجموعة لعرض منتجاتها فقط</p></div>
 <div class="collectionGrid">${list.map(c=>`<a class="collectionCard" href="#/collection/${encodeURIComponent(c.id)}">
 <img src="${esc(c.image||EDITOR.identity.logo)}" alt="${esc(c.title)}" loading="lazy" decoding="async">
 <span><b>${esc(c.title)}</b><small>${esc(c.subtitle||(collectionProducts(c).length+" منتج"))}</small></span></a>`).join("")}</div></section>`;
}
function viewCollection(id){
 const c=collectionsCfg().find(x=>x.id===id);
 if(!c){app.innerHTML=`<p>المجموعة غير موجودة. <a href="#/">عد إلى المتجر</a></p>`;return;}
 const list=collectionProducts(c);
 setSeoMeta(c.title+" — "+EDITOR.identity.name,c.subtitle||("منتجات "+c.title+" — الدفع عند الاستلام"));
 app.innerHTML=`<section class="collectionHero">${c.image?`<img src="${esc(c.image)}" alt="">`:""}
 <div><h1>${esc(c.title)}</h1>${c.subtitle?`<p>${esc(c.subtitle)}</p>`:""}
 <p>${list.length} منتج · الدفع عند الاستلام</p></div></section>
 <div id="imgSearchResults"></div>
 ${list.length?`<div class="grid">${list.map(productCard).join("")}</div>`
 :`<p class="emptyState">لا توجد منتجات في هذه المجموعة بعد.</p>`}
 <p><a href="#/">كل المنتجات ›</a></p>`;
 bindFavs(app,()=>viewCollection(id));
}
function bundlesCfg(){
 return (Array.isArray(STORE_CFG.bundles)?STORE_CFG.bundles:[]).map((b,i)=>({
 id:String(b.id||("bundle-"+i)),name:String(b.name||"").slice(0,90),
 price:Math.max(0,Number(b.price)||0),image:editorSafeUrl(b.image,""),
 note:String(b.note||"").slice(0,200),active:b.active!==false,
 items:(Array.isArray(b.items)?b.items:[]).map(it=>({
 variant_id:String(it.variant_id||""),qty:Math.max(1,Number(it.qty)||1)}))
 .filter(it=>it.variant_id)})).filter(b=>b.name&&b.price>0&&b.items.length);
}
const bundleParts=b=>b.items.map(it=>{const f=findVariant(it.variant_id);
 return f?{...it,...f}:null;}).filter(Boolean);
const bundleRegular=b=>bundleParts(b).reduce((a,x)=>a+variantPrice(x.p,x.v)*x.qty,0);
const bundleAvailable=b=>{const parts=bundleParts(b);
 return parts.length===b.items.length&&parts.every(x=>{
 const inCart=cart.filter(i=>i.variant_id===x.variant_id).reduce((a,i)=>a+i.qty,0);
 return x.v.stock-inCart>=x.qty;});};
function bundlesSectionHTML(){
 const list=bundlesCfg().filter(b=>b.active&&bundleParts(b).length===b.items.length);
 if(!list.length)return "";
 return `<section class="homeSection" id="section-bundles"><div class="sectionHead">
 <h2>${esc(editorSection("bundles").title||"حزم مجمعة بسعر واحد")}</h2>
 <p>منتجات معاً بسعر الحزمة — الدفع عند الاستلام</p></div>
 <div class="grid">${list.map(b=>{const reg=bundleRegular(b),ok=bundleAvailable(b);
 const img=b.image||(bundleParts(b)[0]?.v.image_url)||EDITOR.identity.logo;
 return `<article class="card productCard bundleCard">
 <span class="cardMedia"><img src="${esc(img)}" alt="${esc(b.name)}" loading="lazy" decoding="async">
 ${reg>b.price?`<span class="cardBadges"><span class="stockBadge low">وفّر ${fmt(reg-b.price)}</span></span>`:""}</span>
 <div class="pad"><h3>${esc(b.name)}</h3>
 <p class="bundleItems">${bundleParts(b).map(x=>esc(x.p.name)+" ("+esc(variantLabel(x.v))+") × "+x.qty).join(" + ")}</p>
 ${b.note?`<p>${esc(b.note)}</p>`:""}
 <div class="price">${fmt(b.price)}${reg>b.price?` <s>${fmt(reg)}</s>`:""}</div>
 <p class="codLine">الدفع عند الاستلام · تأكيد بالهاتف</p>
 <button class="btn cardBtn" data-addbundle="${esc(b.id)}" ${ok?"":"disabled"}>${ok?"أضف الحزمة إلى السلة":"نفد مخزون إحدى القطع"}</button>
 </div></article>`;}).join("")}</div></section>`;
}
function addBundleToCart(id){
 const b=bundlesCfg().find(x=>x.id===id); if(!b)return false;
 if(!bundleAvailable(b)){alert("نفد مخزون إحدى قطع الحزمة");return false;}
 const parts=bundleParts(b),reg=bundleRegular(b)||b.price;
 let allocated=0;
 parts.forEach((x,i)=>{
 // توزيع سعر الحزمة على القطع تناسبياً، والباقي في آخر قطعة
 const share=i===parts.length-1?b.price-allocated
 :Math.round(b.price*(variantPrice(x.p,x.v)*x.qty/reg));
 allocated+=share;
 cart.push({variant_id:x.variant_id,qty:x.qty,bundle_id:b.id,bundle_name:b.name,
 unit_price:Math.max(1,Math.round(share/x.qty))});});
 saveCart();pixel("AddToCart",{content_name:b.name,value:b.price,currency:"DZD"});
 location.hash="#/cart";return true;
}
function bindBundles(scope){
 scope.querySelectorAll("[data-addbundle]").forEach(btn=>btn.onclick=()=>addBundleToCart(btn.dataset.addbundle));
}
const leadFormCfg=()=>({enabled:true,title:"اطلب إشعاراً بالجديد والعروض",
 text:"اترك اسمك ورقم هاتفك وسنعلمك عند وصول منتجات جديدة أو عروض حقيقية.",
 button:"أعلمني",interestLabel:"ما الذي يهمك؟",
 interests:["فساتين وعباءات","حقائب","باكات وعروض","كل الجديد"],
 success:"تم تسجيل اهتمامك ✓ سنعلمك عند وصول الجديد.",...(STORE_CFG.leadForm||{})});
function leadFormSectionHTML(){
 const c=leadFormCfg(); if(!c.enabled)return "";
 return `<section id="section-leadform" class="infoBox leadFormBox">
 <h2>${esc(editorSection("leadform").title||c.title)}</h2><p>${esc(c.text)}</p>
 <form id="leadForm" class="toolbar" novalidate>
 <input name="lname" placeholder="الاسم الكامل" autocomplete="name" required>
 <input name="lphone" placeholder="رقم الهاتف 05/06/07…" inputmode="tel" autocomplete="tel" dir="ltr" required>
 <select name="linterest" aria-label="${esc(c.interestLabel)}">
 ${(c.interests||[]).map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("")}</select>
 <input name="lwebsite" class="hpField" tabindex="-1" autocomplete="off" aria-hidden="true">
 <button class="btn" type="submit">${esc(c.button)}</button></form>
 <p id="leadMsg" role="status"></p>
 <small>نستعمل رقمك فقط لإعلامك بالجديد، ويمكنك طلب حذفه عبر واتساب في أي وقت.</small></section>`;
}
function bindLeadForm(){
 const f=document.getElementById("leadForm"); if(!f)return;
 f.onsubmit=async e=>{e.preventDefault();
 const msg=document.getElementById("leadMsg"),c=leadFormCfg();
 const name=f.lname.value.trim(),phone=normPhone(f.lphone.value);
 if(f.lwebsite.value){msg.textContent=c.success;return;}
 const vErr=validateCustomer(name,phone,"","desk");
 if(vErr){msg.textContent=vErr;msg.className="err";return;}
 const btn=f.querySelector('button[type="submit"]');btn.disabled=true;
 let saved=false;
 if(sb){const {error}=await sb.from("leads").insert({customer_name:name,phone,
 interest:f.linterest.value,source:utmParams(),status:"new"});
 saved=!error;if(error)console.error(error);}
 if(!saved){ // احتياط: واتساب حتى لا يضيع المهتم قبل تشغيل schema v31
 msg.innerHTML=`أكد اهتمامك عبر <a target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent("أريد إشعاراً بالجديد — "+name+" — "+f.linterest.value)}">واتساب</a>`;
 btn.disabled=false;return;}
 trackEvent("lead");msg.textContent=c.success;msg.className="ok";f.reset();btn.disabled=false;};
}
/* ---- لوحة: مجموعات بصور ---- */
function tabCollections(){
 const cats=[...new Set(A.prods.map(p=>p.category||"أخرى"))];
 let list=collectionsCfg();
 const render=()=>{
 adminShell("collections",`<h1 class="adminH">المجموعات بصور (${list.length})</h1>
 <p>مجموعة تظهر في واجهة المتجر بصورة، والضغط عليها يعرض منتجاتها فقط.
 اختر تصنيفاً أو حدّد منتجات بعينها (التحديد يتقدّم على التصنيف).</p>
 ${list.map((c,i)=>`<div class="opCard" data-colrow="${i}">
 <div class="toolbar"><img class="vThumb" style="width:72px;height:72px" src="${esc(c.image||EDITOR.identity.logo)}" alt="">
 <span style="flex:1;min-width:180px"><label>اسم المجموعة</label>
 <input data-coltitle value="${esc(c.title)}"></span>
 <span style="flex:1;min-width:180px"><label>وصف قصير</label>
 <input data-colsub value="${esc(c.subtitle)}"></span></div>
 <div class="toolbar"><span style="flex:1;min-width:220px"><label>رابط الصورة</label>
 <input data-colimage value="${esc(c.image)}" placeholder="assets/… أو https://…"></span>
 <label class="btn small ghost">ارفع صورة<input type="file" accept="image/*" data-colupload hidden></label>
 <span><label>التصنيف</label><select data-colcat>
 <option value="">— منتجات محددة —</option>
 ${cats.map(x=>`<option value="${esc(x)}" ${c.category===x?"selected":""}>${esc(x)}</option>`).join("")}</select></span>
 <label><input type="checkbox" data-colvisible ${c.visible?"checked":""}> ظاهرة في المتجر</label></div>
 <details><summary>منتجات محددة (${c.productIds.length})</summary>
 ${A.prods.map(pr=>`<label class="checkRow"><input type="checkbox" data-colprod="${esc(pr.id)}"
 ${c.productIds.includes(String(pr.id))?"checked":""}>
 <span class="checkText">${esc(pr.name)} — ${fmt(pr.price)}</span></label>`).join("")}</details>
 <div class="toolbar"><button class="btn small ghost" data-colup="${i}">↑ قدّم</button>
 <button class="btn small ghost" data-coldown="${i}">↓ أخّر</button>
 <a class="btn small ghost" href="#/collection/${encodeURIComponent(c.id)}">اعرضها في المتجر</a>
 <button class="btn small danger" data-coldel="${i}">حذف المجموعة</button></div></div>`).join("")}
 <div class="toolbar"><button class="btn ghost" id="colAdd">+ مجموعة جديدة</button>
 <button class="btn" id="colSave">حفظ المجموعات</button></div><p id="colMsg"></p>`);
 const collect=()=>[...app.querySelectorAll("[data-colrow]")].map((row,i)=>({
 id:list[i]?.id||slugify31(row.querySelector("[data-coltitle]").value),
 title:row.querySelector("[data-coltitle]").value.trim(),
 subtitle:row.querySelector("[data-colsub]").value.trim(),
 image:row.querySelector("[data-colimage]").value.trim(),
 category:row.querySelector("[data-colcat]").value,
 productIds:[...row.querySelectorAll("[data-colprod]:checked")].map(x=>x.dataset.colprod),
 visible:row.querySelector("[data-colvisible]").checked})).filter(c=>c.title);
 app.querySelectorAll("[data-colupload]").forEach(inp=>inp.onchange=async()=>{
 if(!inp.files[0])return;const row=inp.closest("[data-colrow]");
 try{row.querySelector("[data-colimage]").value=await uploadMedia(inp.files[0],"image");}
 catch(e){alert("لم تُرفع الصورة — الصق رابطها بدلاً من ذلك");}});
 app.querySelectorAll("[data-coldel]").forEach(b=>b.onclick=()=>{list=collect();
 list.splice(Number(b.dataset.coldel),1);render();});
 const move=(i,d)=>{list=collect();const j=i+d;if(j<0||j>=list.length)return;
 [list[i],list[j]]=[list[j],list[i]];render();};
 app.querySelectorAll("[data-colup]").forEach(b=>b.onclick=()=>move(Number(b.dataset.colup),-1));
 app.querySelectorAll("[data-coldown]").forEach(b=>b.onclick=()=>move(Number(b.dataset.coldown),1));
 document.getElementById("colAdd").onclick=()=>{list=[...collect(),
 {id:"col-"+Date.now(),title:"مجموعة جديدة",subtitle:"",image:"",category:cats[0]||"",
 productIds:[],visible:true}];render();};
 document.getElementById("colSave").onclick=async()=>{
 const cfg=collect();const msg=document.getElementById("colMsg");
 try{await saveSetting("collections_v31",cfg);STORE_CFG.collections=cfg;list=cfg;
 msg.textContent="تم حفظ المجموعات ✓ تظهر في واجهة المتجر";msg.className="ok";}
 catch(e){msg.textContent="لم يُحفظ — شغّل supabase-schema-v31.sql أولاً";msg.className="err";}};
 };
 render();
}
/* ---- لوحة: حزم مجمعة ---- */
function tabBundles(){
 let list=bundlesCfg();
 const variantOptions=sel=>A.vars.map(v=>{const pr=A.prods.find(x=>x.id===v.product_id);
 return `<option value="${esc(v.id)}" ${String(v.id)===String(sel)?"selected":""}>
 ${esc(pr?pr.name:"")} — ${esc(variantLabel(v))} (مخزون ${v.stock})</option>`;}).join("");
 const render=()=>{
 adminShell("bundles",`<h1 class="adminH">الحزم المجمعة (${list.length})</h1>
 <p>حزمة = قطع محددة (لون/مقاس) بسعر واحد أقل من مجموعها أو يساويه.
 عند الإضافة إلى السلة يُوزَّع سعر الحزمة على القطع ويظهر اسمها في الطلب،
 والمخزون ينقص من كل قطعة عند تأكيد الطلب كالمعتاد.</p>
 ${list.map((b,i)=>{const reg=b.items.reduce((a,it)=>{const v=A.vars.find(x=>String(x.id)===it.variant_id);
 const pr=v?A.prods.find(x=>x.id===v.product_id):null;
 return a+(pr?variantPrice(pr,v)*it.qty:0);},0);
 return `<div class="opCard" data-bundlerow="${i}">
 <div class="toolbar"><span style="flex:2;min-width:200px"><label>اسم الحزمة</label>
 <input data-bname value="${esc(b.name)}"></span>
 <span><label>سعر الحزمة دج</label><input data-bprice type="number" min="0" value="${b.price}"></span>
 <span><label>المجموع العادي</label><b>${fmt(reg)}</b>${reg>b.price?` <span class="ok">توفير ${fmt(reg-b.price)}</span>`:""}</span>
 <label><input type="checkbox" data-bactive ${b.active?"checked":""}> مفعّلة</label></div>
 <div class="toolbar"><span style="flex:1;min-width:220px"><label>رابط صورة الحزمة (اختياري)</label>
 <input data-bimage value="${esc(b.image)}"></span>
 <span style="flex:1;min-width:180px"><label>ملاحظة للعميل</label>
 <input data-bnote value="${esc(b.note)}"></span></div>
 ${b.items.map((it,j)=>`<div class="toolbar" data-bitem="${j}">
 <select data-bvariant style="flex:2;min-width:220px">${variantOptions(it.variant_id)}</select>
 <input data-bqty type="number" min="1" value="${it.qty}" style="max-width:90px" aria-label="الكمية">
 <button class="btn small danger" data-bitemdel="${j}">حذف القطعة</button></div>`).join("")}
 <div class="toolbar"><button class="btn small ghost" data-bitemadd="${i}">+ قطعة للحزمة</button>
 <button class="btn small danger" data-bdel="${i}">حذف الحزمة</button></div></div>`;}).join("")}
 <div class="toolbar"><button class="btn ghost" id="bundleAdd">+ حزمة جديدة</button>
 <button class="btn" id="bundleSave">حفظ الحزم</button></div><p id="bundleMsg"></p>`);
 const collect=()=>[...app.querySelectorAll("[data-bundlerow]")].map((row,i)=>({
 id:list[i]?.id||("bundle-"+Date.now()+"-"+i),
 name:row.querySelector("[data-bname]").value.trim(),
 price:Number(row.querySelector("[data-bprice]").value)||0,
 image:row.querySelector("[data-bimage]").value.trim(),
 note:row.querySelector("[data-bnote]").value.trim(),
 active:row.querySelector("[data-bactive]").checked,
 items:[...row.querySelectorAll("[data-bitem]")].map(r=>({
 variant_id:r.querySelector("[data-bvariant]").value,
 qty:Math.max(1,Number(r.querySelector("[data-bqty]").value)||1)}))}))
 .filter(b=>b.name&&b.price>0&&b.items.length);
 app.querySelectorAll("[data-bdel]").forEach(btn=>btn.onclick=()=>{
 list=collect();list.splice(Number(btn.dataset.bdel),1);render();});
 app.querySelectorAll("[data-bitemadd]").forEach(btn=>btn.onclick=()=>{
 list=collect();const i=Number(btn.dataset.bitemadd);
 if(A.vars[0])list[i].items.push({variant_id:String(A.vars[0].id),qty:1});render();});
 app.querySelectorAll("[data-bitemdel]").forEach(btn=>btn.onclick=()=>{
 list=collect();const row=btn.closest("[data-bundlerow]");
 list[Number(row.dataset.bundlerow)].items.splice(Number(btn.dataset.bitemdel),1);render();});
 document.getElementById("bundleAdd").onclick=()=>{list=[...collect(),
 {id:"bundle-"+Date.now(),name:"حزمة جديدة",price:0,image:"",note:"",active:true,
 items:A.vars[0]?[{variant_id:String(A.vars[0].id),qty:1}]:[]}];render();};
 document.getElementById("bundleSave").onclick=async()=>{
 const cfg=collect();const msg=document.getElementById("bundleMsg");
 try{await saveSetting("bundles_v31",cfg);STORE_CFG.bundles=cfg;list=cfg;
 msg.textContent="تم حفظ الحزم ✓ تظهر في المتجر";msg.className="ok";}
 catch(e){msg.textContent="لم يُحفظ — شغّل supabase-schema-v31.sql أولاً";msg.className="err";}};
 };
 render();
}
/* ---- لوحة: محرر جماعي ---- */
function tabBulkEditor(){
 adminShell("bulk-editor",`<h1 class="adminH">المحرر الجماعي للمنتجات</h1>
 <p>عدّل الأسعار والتصنيف والظهور ومخزون كل تركيبة في جدول واحد، ثم احفظ مرة واحدة.
 اترك السعر القديم 0 لإخفائه، ولا تضع إلا سعراً قديماً حقيقياً.</p>
 <div class="toolbar"><input id="bulkQ" type="search" placeholder="ابحث في المنتجات…" style="flex:1;min-width:200px">
 <button class="btn" id="bulkSaveAll">حفظ كل التعديلات</button></div><p id="bulkMsg"></p>
 <div style="overflow-x:auto"><table class="bulkTable"><thead><tr>
 <th>المنتج</th><th>السعر دج</th><th>السعر القديم</th><th>التصنيف</th><th>ظاهر</th>
 <th>التركيبة</th><th>المخزون</th><th>سعر التركيبة (0 = سعر المنتج)</th></tr></thead><tbody>
 ${A.prods.map(pr=>{const vs=A.vars.filter(v=>v.product_id===pr.id);
 const rows=vs.length?vs:[null];
 return rows.map((v,i)=>`<tr data-bulkprod="${esc(pr.id)}" data-search="${esc((pr.name+" "+(pr.category||"")).toLowerCase())}">
 ${i===0?`<td rowspan="${rows.length}"><b>${esc(pr.name)}</b></td>
 <td rowspan="${rows.length}"><input data-bp-price type="number" min="0" value="${pr.price}"></td>
 <td rowspan="${rows.length}"><input data-bp-old type="number" min="0" value="${pr.old_price||0}"></td>
 <td rowspan="${rows.length}"><input data-bp-cat value="${esc(pr.category||"")}"></td>
 <td rowspan="${rows.length}"><input data-bp-active type="checkbox" ${pr.active?"checked":""}></td>`:""}
 <td>${v?esc(variantLabel(v)):"—"}</td>
 <td>${v?`<input data-bv-stock="${esc(v.id)}" type="number" min="0" value="${v.stock}">`:""}</td>
 <td>${v?`<input data-bv-price="${esc(v.id)}" type="number" min="0" value="${v.price||0}">`:""}</td></tr>`).join("");}).join("")}
 </tbody></table></div>`);
 document.getElementById("bulkQ").oninput=e=>{const q=e.target.value.trim().toLowerCase();
 app.querySelectorAll("[data-bulkprod]").forEach(r=>r.style.display=
 !q||r.dataset.search.includes(q)?"":"none");};
 document.getElementById("bulkSaveAll").onclick=async()=>{
 const msg=document.getElementById("bulkMsg");let done=0,failed=0;
 for(const pr of A.prods){
 const row=app.querySelector(`[data-bulkprod="${CSS.escape(String(pr.id))}"]`);
 if(!row)continue;
 const price=Number(row.querySelector("[data-bp-price]").value)||0;
 const old=Number(row.querySelector("[data-bp-old]").value)||0;
 const cat=row.querySelector("[data-bp-cat]").value.trim();
 const active=row.querySelector("[data-bp-active]").checked;
 if(price!==pr.price||old!==(pr.old_price||0)||cat!==(pr.category||"")||active!==!!pr.active){
 if(old&&old<=price){failed++;continue;}
 const {error}=await sb.from("products").update({price,old_price:old||null,
 category:cat||null,active}).eq("id",pr.id);
 if(error)failed++;else{Object.assign(pr,{price,old_price:old||null,category:cat,active});done++;}}}
 for(const v of A.vars){
 const st=app.querySelector(`[data-bv-stock="${CSS.escape(String(v.id))}"]`);
 const vp=app.querySelector(`[data-bv-price="${CSS.escape(String(v.id))}"]`);
 if(!st)continue;
 const stock=Math.max(0,Number(st.value)||0),price=Math.max(0,Number(vp.value)||0);
 if(stock!==v.stock||price!==(v.price||0)){
 const {error}=await sb.from("variants").update({stock,price:price||null}).eq("id",v.id);
 if(error)failed++;else{Object.assign(v,{stock,price:price||null});done++;}}}
 await loadData();
 msg.textContent=failed?`حُفظ ${done} تعديلاً وتعذّر ${failed} (سعر قديم غير حقيقي أو قاعدة البيانات)`
 :`تم حفظ ${done} تعديلاً ✓ وانعكس في المتجر`;
 msg.className=failed?"err":"ok";};
}
/* ---- لوحة: استمارة الاهتمام والمهتمون ---- */
function tabLeads(){
 const c=leadFormCfg(),leads=A.leads||[];
 adminShell("leads",`<h1 class="adminH">استمارات الاهتمام (${leads.length})</h1>
 <div class="opCard"><h2>إعداد الاستمارة في المتجر</h2>
 <label class="checkRow"><input type="checkbox" id="lfEnabled" ${c.enabled?"checked":""}>
 <span class="checkText"><b>إظهار استمارة الاهتمام في الرئيسية</b>
 <small>يجمع الاسم والهاتف والاهتمام دون طلب شراء — مفيد قبل إطلاق منتج جديد.</small></span></label>
 <div class="row"><label>العنوان</label><input id="lfTitle" value="${esc(c.title)}"></div>
 <div class="row"><label>النص</label><textarea id="lfText" rows="2">${esc(c.text)}</textarea></div>
 <div class="toolbar"><span style="flex:1"><label>نص الزر</label><input id="lfButton" value="${esc(c.button)}"></span>
 <span style="flex:2"><label>خيارات الاهتمام (بفاصلة)</label>
 <input id="lfInterests" value="${esc((c.interests||[]).join("، "))}"></span></div>
 <div class="row"><label>رسالة النجاح</label><input id="lfSuccess" value="${esc(c.success)}"></div>
 <button class="btn" id="lfSave">حفظ الاستمارة</button><p id="lfMsg"></p></div>
 <div class="opCard"><h2>المهتمون</h2>
 <div class="toolbar"><button class="btn small ghost" id="leadsCsv">تصدير CSV</button></div>
 ${leads.length?leads.map(l=>`<div class="checkRow"><span class="checkText">
 <b>${esc(l.customer_name)} — ${esc(l.phone)}</b>
 <small>${esc(l.interest||"")} · ${l.created_at?new Date(l.created_at).toLocaleString("fr-DZ"):""}
 · ${l.status==="contacted"?"تم الاتصال ✓":"جديد"}</small></span>
 <a class="btn small" target="_blank" rel="noopener"
 href="https://wa.me/${esc(waPhone(l.phone||""))}?text=${encodeURIComponent("مرحباً "+l.customer_name+"، معك متجر LILMA 🌸 سجلت اهتمامك بـ"+(l.interest||"الجديد")+". عندنا جديد قد يعجبك، هل نرسل لك التفاصيل؟")}">واتساب</a>
 <button class="btn small ghost" data-leadcontacted="${l.id}">تم الاتصال</button>
 <button class="btn small danger" data-leaddel="${l.id}">حذف</button></div>`).join("")
 :`<p class="emptyState">لا يوجد مهتمون بعد — شغّل supabase-schema-v31.sql ثم فعّل الاستمارة.</p>`}</div>`);
 document.getElementById("lfSave").onclick=async()=>{
 const cfg={enabled:document.getElementById("lfEnabled").checked,
 title:document.getElementById("lfTitle").value.trim(),
 text:document.getElementById("lfText").value.trim(),
 button:document.getElementById("lfButton").value.trim()||"أعلمني",
 interestLabel:c.interestLabel,
 interests:document.getElementById("lfInterests").value.split(/[،,]/).map(x=>x.trim()).filter(Boolean).slice(0,8),
 success:document.getElementById("lfSuccess").value.trim()};
 const msg=document.getElementById("lfMsg");
 try{await saveSetting("lead_form_v31",cfg);STORE_CFG.leadForm=cfg;
 msg.textContent="تم حفظ الاستمارة ✓";msg.className="ok";}
 catch(e){msg.textContent="لم يُحفظ — شغّل supabase-schema-v31.sql أولاً";msg.className="err";}};
 document.getElementById("leadsCsv").onclick=()=>csvDownload("leads.csv",
 [["name","phone","interest","status","created_at"],
 ...leads.map(l=>[l.customer_name,l.phone,l.interest,l.status,l.created_at])]);
 app.querySelectorAll("[data-leadcontacted]").forEach(b=>b.onclick=async()=>{
 await sb.from("leads").update({status:"contacted"}).eq("id",b.dataset.leadcontacted);
 await loadAdmin();tabLeads();});
 app.querySelectorAll("[data-leaddel]").forEach(b=>b.onclick=async()=>{
 if(!confirm("حذف هذا المهتم؟"))return;
 await sb.from("leads").delete().eq("id",b.dataset.leaddel);
 await loadAdmin();tabLeads();});
}
/* ---- لوحة: تحليلات التوصيل والمنتجات والمصادر ---- */
function tabAnalyticsPlus(){
 const decided=A.orders.filter(o=>["delivered","returned","cancelled"].includes(o.status));
 const rate=list=>list.length?Math.round(list.filter(o=>o.status==="delivered").length/list.length*100):null;
 const group=(keyFn)=>{const m={};A.orders.forEach(o=>{const k=keyFn(o)||"—";
 (m[k]=m[k]||{orders:0,decided:[],revenue:0,fees:0});m[k].orders++;
 if(decided.includes(o))m[k].decided.push(o);
 if(o.status==="delivered"){m[k].revenue+=Number(o.total)||0;m[k].fees+=Number(o.delivery_fee)||0;}});
 return Object.entries(m).sort((a,b)=>b[1].orders-a[1].orders);};
 const byWilaya=group(o=>(o.wilaya_id||"")+" "+(o.wilaya_name||""));
 const byType=group(o=>o.delivery_type==="desk"?"إلى المكتب":o.delivery_type==="home"?"إلى المنزل":o.delivery_type);
 const bySource=group(o=>{const u=o.utm||{};
 return [u.utm_source,u.utm_medium,u.utm_campaign].filter(Boolean).join(" / ")||
 (u.landing?"صفحة هبوط: "+u.landing:"مباشر / واتساب");});
 const prodMap={};A.orders.forEach(o=>(o.items||[]).forEach(i=>{
 const m=prodMap[i.product]=prodMap[i.product]||{qty:0,orders:new Set(),deliveredQty:0,revenue:0};
 m.qty+=i.qty||1;m.orders.add(o.id);
 if(o.status==="delivered"){m.deliveredQty+=i.qty||1;m.revenue+=(i.price||0)*(i.qty||1);}}));
 const byProduct=Object.entries(prodMap).sort((a,b)=>b[1].qty-a[1].qty);
 const table=(title,rows)=>`<div class="opCard"><h2>${title}</h2>
 ${rows.length?`<div style="overflow-x:auto"><table><tr><th></th><th>طلبات</th>
 <th>نسبة التسليم</th><th>مداخيل المسلّمة</th><th>رسوم توصيل محصّلة</th></tr>
 ${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.orders}</td>
 <td>${rate(v.decided)===null?"—":rate(v.decided)+"%"}</td>
 <td>${fmt(v.revenue)}</td><td>${fmt(v.fees)}</td></tr>`).join("")}</table></div>`
 :`<p class="emptyState">لا توجد طلبات بعد.</p>`}</div>`;
 adminShell("analytics-plus",`<h1 class="adminH">تحليلات التوصيل والمنتجات والمصادر</h1>
 <div class="stats"><div class="stat"><b>${rate(decided)===null?"—":rate(decided)+"%"}</b>نسبة التسليم العامة</div>
 <div class="stat"><b>${A.orders.length}</b>كل الطلبات</div>
 <div class="stat"><b>${fmt(decided.filter(o=>o.status==="delivered").reduce((a,o)=>a+(Number(o.delivery_fee)||0),0))}</b>رسوم توصيل محصّلة</div></div>
 ${table("حسب الولاية — أين ينجح التوصيل وأين يفشل؟",byWilaya)}
 ${table("حسب طريقة التوصيل",byType)}
 <div class="opCard"><h2>حسب المنتج</h2>
 ${byProduct.length?`<div style="overflow-x:auto"><table><tr><th>المنتج</th><th>قطع مطلوبة</th>
 <th>طلبات</th><th>قطع مسلّمة</th><th>مداخيل المنتج المسلّم</th></tr>
 ${byProduct.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.qty}</td><td>${v.orders.size}</td>
 <td>${v.deliveredQty}</td><td>${fmt(v.revenue)}</td></tr>`).join("")}</table></div>`
 :`<p class="emptyState">لا توجد طلبات بعد.</p>`}</div>
 ${table("حسب مصدر الإعلان (UTM)",bySource)}
 <p><small>نسبة التسليم تُحسب من الطلبات المنتهية فقط (مسلّمة/معادة/ملغية)،
 فلا تخدعك الطلبات التي ما زالت في الطريق.</small></p>`);
}
/* ---- أتمتة: تنبيهات ووسوم تلقائية (تُستدعى من تبويب الأتمتة) ---- */
function automationAlerts(rules){
 const r=rules||{},alerts=[];
 const lowTh=Number(r.lowStockThreshold??2);
 const low=A.vars.filter(v=>v.stock<=lowTh);
 if(r.lowStock!==false&&low.length)alerts.push({kind:"مخزون منخفض",
 text:low.length+" تركيبة بمخزون "+lowTh+" أو أقل",href:"#/admin/inventory"});
 const hours=Number(r.unconfirmedHours??3);
 const late=A.orders.filter(o=>o.status==="new"&&
 Date.now()-new Date(o.created_at)>hours*3600000);
 if(r.remindUnconfirmed!==false&&late.length)alerts.push({kind:"طلبات غير مؤكدة",
 text:late.length+" طلب منذ أكثر من "+hours+" ساعة دون تأكيد",href:"#/admin/orders"});
 const ab=(A.incomplete||[]).filter(x=>x.status!=="recovered");
 if(r.abandonedRecovery!==false&&ab.length)alerts.push({kind:"استرداد",
 text:ab.length+" طلب غير مكتمل ببيانات اتصال",href:"#/admin/abandoned"});
 const decided=A.orders.filter(o=>["delivered","returned","cancelled"].includes(o.status));
 const minRate=Number(r.minDeliveryRate??50);
 if(decided.length>=5){const rate=Math.round(
 decided.filter(o=>o.status==="delivered").length/decided.length*100);
 if(rate<minRate)alerts.push({kind:"نسبة تسليم منخفضة",
 text:"نسبة التسليم "+rate+"% دون حد "+minRate+"% — راجع التأكيد بالهاتف والولايات الضعيفة",
 href:"#/admin/analytics-plus"});}
 const leads=(A.leads||[]).filter(l=>l.status!=="contacted");
 if(leads.length)alerts.push({kind:"مهتمون جدد",text:leads.length+" مهتم لم يتم الاتصال به",
 href:"#/admin/leads"});
 return alerts;
}
function autoTagsFor(o,rules){
 const r=rules||{},tags=new Set(Array.isArray(o.tags)?o.tags:[]);
 const same=A.orders.filter(x=>normPhone(x.phone)===normPhone(o.phone));
 if(r.tagRepeat!==false&&same.length>=2)tags.add("عميل متكرر");
 if(r.tagVip!==false&&same.filter(x=>x.status==="delivered")
 .reduce((a,x)=>a+(Number(x.total)||0),0)>=6000)tags.add("VIP");
 if(r.tagRisky!==false&&riskOf(o).score>=60)tags.add("يحتاج تحققاً");
 if(r.tagSource!==false&&o.utm&&o.utm.utm_source)tags.add("مصدر: "+o.utm.utm_source);
 if(r.tagBundle!==false&&(o.items||[]).some(i=>i.bundle_id))tags.add("حزمة");
 return [...tags];
}


/* ===== لغات المتجر: عربي / Français / English =====
 ترجمة واجهة العملاء (تنقل، منتج، سلة، طلب، تتبع) — أسماء المنتجات
 والمحتوى الذي يكتبه صاحب المتجر يبقى كما هو. اللوحة تبقى بالعربية. */
const I18N={
"المتجر":["Boutique","Shop"],"المفضلة":["Favoris","Favorites"],
"تتبع طلبك":["Suivre ma commande","Track my order"],
"السلة":["Panier","Cart"],"المدونة":["Blog","Blog"],
"الدفع عند الاستلام — التوصيل متوفر، ويظهر السعر الإجمالي قبل الطلب":
["Paiement à la livraison — le total s'affiche avant la commande",
 "Cash on delivery — the total is shown before you order"],
"ملابس — الدفع عند الاستلام في جميع الولايات":
["Mode femme — paiement à la livraison dans toutes les wilayas",
 "Women's clothing — cash on delivery in all wilayas"],
"الدفع عند الاستلام":["Paiement à la livraison","Cash on delivery"],
"تأكيد بالهاتف قبل الإرسال":["Confirmation par téléphone avant envoi","Phone confirmation before shipping"],
"السعر الإجمالي يظهر قبل الطلب":["Total affiché avant la commande","Total shown before ordering"],
"التوصيل إلى المكتب أو إلى المنزل":["Livraison au bureau ou à domicile","Office or home delivery"],
"متوفر الآن":["Disponible maintenant","Available now"],
"كل المنتجات":["Tous les produits","All products"],
"ابحث عن منتج…":["Rechercher un produit…","Search products…"],
"الأحدث":["Plus récents","Newest"],"السعر: من الأقل":["Prix croissant","Price: low to high"],
"السعر: من الأعلى":["Prix décroissant","Price: high to low"],
"♥ المفضلة":["♥ Favoris","♥ Favorites"],"الكل":["Tout","All"],
"متوفر":["Disponible","In stock"],"نفد المخزون":["Rupture de stock","Out of stock"],
"اطلب الآن":["Commander","Order now"],"عرض التفاصيل":["Voir les détails","View details"],
"لم نجد أي منتج مطابق لبحثك.":["Aucun produit ne correspond à votre recherche.","No products match your search."],
"أسئلة شائعة":["Questions fréquentes","FAQ"],"كيف أطلب؟":["Comment commander ?","How do I order?"],
"كيف أدفع؟":["Comment payer ?","How do I pay?"],
"كم تبلغ رسوم التوصيل؟":["Quels sont les frais de livraison ?","What are the delivery fees?"],
"متى يصلني الطلب؟":["Quand vais-je recevoir ma commande ?","When will my order arrive?"],
"سياسة التوصيل والتبديل":["Politique de livraison et d'échange","Delivery & exchange policy"],
"الكمية":["Quantité","Quantity"],
"اختر الخيارات أولاً":["Choisissez d'abord les options","Choose options first"],
"اطلب الآن — الدفع عند الاستلام":["Commander — paiement à la livraison","Order now — cash on delivery"],
"أضف إلى المفضلة":["Ajouter aux favoris","Add to favorites"],
"في المفضلة":["Dans les favoris","In favorites"],
"لم يتم اختيار كل الخيارات بعد.":["Toutes les options ne sont pas encore choisies.","Not all options are chosen yet."],
"أكمل طلبك — قد يعجبك أيضاً":["Complétez votre commande — vous aimerez aussi","Complete your order — you may also like"],
"آراء العملاء":["Avis des clientes","Customer reviews"],
"السلة فارغة":["Panier vide","Your cart is empty"],
"عد إلى المتجر":["Retour à la boutique","Back to shop"],
"المجموع دون التوصيل":["Total sans livraison","Total without delivery"],
"إتمام الطلب":["Finaliser la commande","Checkout"],
"متابعة التسوق":["Continuer mes achats","Continue shopping"],
"حذف":["Supprimer","Remove"],
"إتمام الطلب — الدفع عند الاستلام":["Finaliser — paiement à la livraison","Checkout — cash on delivery"],
"الاسم الكامل":["Nom complet","Full name"],"رقم الهاتف":["Numéro de téléphone","Phone number"],
"الولاية":["Wilaya","Wilaya"],"— اختر الولاية —":["— Choisissez la wilaya —","— Choose wilaya —"],
"طريقة التوصيل":["Mode de livraison","Delivery method"],
"إلى المكتب":["Au bureau","To office"],"إلى المنزل":["À domicile","To home"],
"البلدية":["Commune","Commune"],
"العنوان (اختياري، وهو مهم للتوصيل إلى المنزل)":["Adresse (optionnel, important pour la livraison à domicile)","Address (optional, important for home delivery)"],
"كود التخفيض (اختياري)":["Code de réduction (optionnel)","Discount code (optional)"],
"تطبيق الكود":["Appliquer","Apply"],
"أكد الطلب — الدفع عند الاستلام":["Confirmer — paiement à la livraison","Confirm order — cash on delivery"],
"التوصيل":["Livraison","Delivery"],"المجموع عند الاستلام":["Total à la livraison","Total on delivery"],
"مجاني":["Gratuit","Free"],"يُؤكد عبر واتساب":["Confirmé via WhatsApp","Confirmed via WhatsApp"],
"تتبع طلبك من هنا":["Suivez votre commande ici","Track your order here"],
"رقم التتبع (أو رقم الطلب)":["Numéro de suivi (ou de commande)","Tracking (or order) number"],
"عرض حالة طلبي":["Voir le statut","Show my order status"],
"تواصل معنا عبر واتساب":["Contactez-nous sur WhatsApp","Contact us on WhatsApp"],
"واتساب":["WhatsApp","WhatsApp"],
"تثبيت تطبيق LILMA":["Installer l'application LILMA","Install the LILMA app"],
"من المدونة":["Du blog","From the blog"],"كل المقالات":["Tous les articles","All articles"],
"اقرأ المقال":["Lire l'article","Read article"],
"المنتج غير موجود":["Produit introuvable","Product not found"],
"اختر اللون":["Choisissez la couleur","Choose color"],
"اختر المقاس":["Choisissez la taille","Choose size"],
"اللون":["Couleur","Color"],"المقاس":["Taille","Size"],"الحجم":["Volume","Size/Volume"],
"الصورة / الشكل":["Photo / Forme","Photo / Shape"]};
let STORE_LANG=localStorage.getItem("lil_lang")||"ar";
function translateNodeText(text,lang){
 if(lang==="ar")return text;
 const idx=lang==="fr"?0:1;let out=text;
 Object.keys(I18N).sort((a,b)=>b.length-a.length).forEach(ar=>{
 if(out.includes(ar))out=out.split(ar).join(I18N[ar][idx]);});
 return out;
}
let i18nObserver=null;
function applyI18n(){
 const lang=STORE_LANG;
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-lang]").forEach(b=>
 b.classList.toggle("on",b.dataset.lang===lang));
 if(lang==="ar"||location.hash.startsWith("#/admin"))return;
 const roots=[document.getElementById("topbar"),document.querySelector(".announce"),
 document.getElementById("app"),document.querySelector("footer"),
 document.getElementById("waFloat")].filter(Boolean);
 roots.forEach(root=>{
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(n=>{const t=translateNodeText(n.nodeValue,lang);
 if(t!==n.nodeValue)n.nodeValue=t;});
 root.querySelectorAll&&root.querySelectorAll("[placeholder]").forEach(el=>{
 el.placeholder=translateNodeText(el.placeholder,lang);});
 });
}
function initI18n(){
 const nav=document.querySelector("#topbar nav");
 if(nav&&!document.getElementById("langToggle")){
 const span=document.createElement("span");span.id="langToggle";span.className="langToggle";
 span.innerHTML=[["ar","عربي"],["fr","FR"],["en","EN"]].map(([k,t])=>
 `<button type="button" data-lang="${k}">${t}</button>`).join("");
 nav.appendChild(span);
 span.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{
 STORE_LANG=b.dataset.lang;localStorage.setItem("lil_lang",STORE_LANG);
 route();applyI18n();});
 }
 if(!i18nObserver){
 let pending=false;
 i18nObserver=new MutationObserver(()=>{
 if(pending||STORE_LANG==="ar")return;pending=true;
 setTimeout(()=>{pending=false;applyI18n();},30);});
 i18nObserver.observe(document.getElementById("app"),{childList:true,subtree:true});
 }
 applyI18n();
}
let firstRoute=true;
async function route(){
 let h = location.hash || "#/";
 const isAdmin=h.startsWith("#/admin");
 document.body.classList.toggle("adminMode",isAdmin);
 document.body.classList.remove("adminNavOpen");
 if(isAdmin){document.documentElement.dir="rtl";document.documentElement.lang="ar";}
 const red=(STORE_CFG.seoRedirects||[]).find(r=>r&&r.from===h);
 if(red&&red.to&&red.to!==h){ location.hash=red.to; return; }
 if(firstRoute) firstRoute=false;
 else if(!h.startsWith("#/admin")) pixel("PageView");
 if (h.startsWith("#/lp/")) viewLanding(decodeURIComponent(h.split("/")[2]||""));
 else if (h.startsWith("#/product/")) viewProduct(h.split("/")[2]);
 else if (h.startsWith("#/collection/")) viewCollection(decodeURIComponent(h.split("/")[2]||""));
 else if (h === "#/cart") viewCart();
 else if (h === "#/checkout") viewCheckout();
 else if (h.startsWith("#/track")) viewTrack();
 else if (h === "#/blog") viewBlog();
 else if (h.startsWith("#/page/")) viewPage(decodeURIComponent(h.split("/")[2]||""));
 else if (h === "#/favorites"){ shopState.favOnly=true; viewHome(); }
 else if (h.startsWith("#/admin")) viewAdmin(h.split("/")[2] || "");
 else { if(h==="#/") shopState.favOnly=false; viewHome(); }
 window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);
/* PWA: تثبيت المنصة كتطبيق + Service Worker للإشعارات والسرعة */
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
 navigator.serviceWorker.register("sw.js").catch(()=>{});
/* v96: متصفح Messenger/Facebook — فتح في Chrome */
(function(){
 if(!/FBAN|FBAV|Messenger/i.test(navigator.userAgent))return;
 if(location.hash.startsWith("#/admin"))return;
 const bar=document.createElement("div");
 bar.className="installBar"; bar.style.bottom="150px";
 const url=location.href;
 bar.innerHTML=`<span><b>لطلب أسهل افتح المتجر في Chrome</b>
 <small>متصفح Messenger قد يوقف تأكيد الطلب</small></span>
 <button type="button" id="openChrome">فتح في Chrome</button>`;
 document.body.appendChild(bar);
 bar.querySelector("#openChrome").onclick=()=>{
  location.href="intent://"+url.replace(/^https?:\/\//,"")+
   "#Intent;scheme=https;package=com.android.chrome;end";};
})();
/* v89: زر تثبيت المتجر في هاتف الزبون */
(function(){
 if(location.hash.startsWith("#/admin"))return;
 if(localStorage.getItem("lil_install_dismissed"))return;
 if(window.matchMedia("(display-mode: standalone)").matches)return;
 const bar=document.createElement("div");
 bar.className="installBar";
 bar.innerHTML=`<img src="assets/icon-lilma-192.png" alt="">
  <span><b>ثبّت LILMA في هاتفك</b>
  <small>يفتح كتطبيق بأيقونة في الشاشة الرئيسية</small></span>
  <button type="button" id="installStore">تثبيت</button>
  <button type="button" id="installClose" aria-label="إغلاق">×</button>`;
 document.body.appendChild(bar);
 bar.querySelector("#installClose").onclick=()=>{
  localStorage.setItem("lil_install_dismissed","1");bar.remove();};
 bar.querySelector("#installStore").onclick=async()=>{
  if(deferredInstall){deferredInstall.prompt();
   await deferredInstall.userChoice;deferredInstall=null;bar.remove();}
  else{
   bar.querySelector("span").innerHTML=
    "<b>افتح المتجر في Chrome للتثبيت</b>"+
    "<small>من قائمة المتصفح اختر: إضافة إلى الشاشة الرئيسية</small>";
  }
 };
})();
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
loadData().catch(e=>{ console.error(e); }).then(()=>{ try{ saveCart(); initI18n();
 route(); maybeShowPopup(); }catch(e){ console.error(e);
 const a=document.getElementById("app");
 if(a&&!a.innerHTML.trim())a.innerHTML="<h1>LILMA</h1><p>حدث خطأ أثناء تحميل المتجر. حدّث الصفحة وحاول مجدداً.</p><p><button class=\"btn\" onclick=\"location.reload()\">تحديث الصفحة</button></p>"; }
 if(!sessionStorage.getItem("lil_visited")){ sessionStorage.setItem("lil_visited","1"); trackEvent("visit"); } });


/* v67: مزامنة تلقائية مع Google Sheets عبر Apps Script */
async function syncSheets(order){
 try{
  if(!sb)return;
  const {data}=await sb.from("settings").select("value")
   .eq("key","sheets_webhook").maybeSingle();
  const url=data&&data.value; if(!url)return;
  await fetch(url,{method:"POST",mode:"no-cors",
   headers:{"Content-Type":"text/plain"},
   body:JSON.stringify({date:new Date().toISOString(),
    name:order.customer_name,phone:order.phone,
    wilaya:order.wilaya_name,commune:order.commune,
    delivery:order.delivery_type,address:order.address||"",
    items:(order.items||[]).map(i=>i.product+" x"+i.qty).join("، "),
    subtotal:order.subtotal,fee:order.delivery_fee,total:order.total,
    status:order.status})});
 }catch(e){}
}

document.addEventListener("click",async e=>{
 if(e.target.id!=="announceSend")return;
 const msg=document.getElementById("announceMsg");
 const text=document.getElementById("announceText").value.trim();
 if(!text){msg.textContent="اكتب نص الإعلان أولاً";return;}
 msg.textContent="جارٍ الإرسال…";
 try{
  const {data}=await sb.from("newsletter_subscribers").select("email");
  const emails=(data||[]).map(r=>r.email);
  if(!emails.length){msg.textContent="لا مشتركين بعد";return;}
  const {data:res,error}=await sb.functions.invoke("send-email",
   {body:{action:"announce",emails,text}});
  msg.textContent=error?"لم يُرسل — تأكد من إعداد Resend":
   "أُرسل إلى "+(res&&res.sent||0)+" مشترك ✓";
 }catch(err){msg.textContent="لم يُرسل — تأكد من إعداد Resend";}
});
/* v87: إشعارات البريد — مالك + تأكيد زبون + اشتراك بموافقة */
async function notifyEmail(order){
 try{
  if(!sb)return;
  const optin=document.querySelector('[name="newsletter_optin"]:checked');
  if(optin&&order.customer_email){
   await sb.from("newsletter_subscribers")
    .insert({email:String(order.customer_email).toLowerCase()});
  }
  await sb.functions.invoke("send-email",
   {body:{action:"order",order}});
 }catch(e){}
}
/* v61 liquid nav bubble */
(function(){
 function moveBubble(link){
  const nav=document.querySelector(".mobileBottomNav");
  if(!nav||!link)return;
  const bubble=nav.querySelector(".navBubble");
  nav.querySelectorAll("a").forEach(x=>x.classList.toggle("navActive",x===link));
  if(!bubble)return;
  const nr=nav.getBoundingClientRect(),lr=link.getBoundingClientRect();
  const x=lr.left-nr.left+lr.width/2-28;
  bubble.style.transform="translateX("+x+"px)";
 }
 function syncNav(){
  const h=location.hash||"#/";
  const links=[...document.querySelectorAll(".mobileBottomNav a")];
  const cur=links.find(l=>l.getAttribute("href")===h)||links[2];
  requestAnimationFrame(()=>moveBubble(cur));
 }
 document.addEventListener("click",e=>{
  const l=e.target.closest(".mobileBottomNav a");
  if(l)moveBubble(l);
 });
 window.addEventListener("hashchange",syncNav);
 window.addEventListener("resize",syncNav);
 document.addEventListener("DOMContentLoaded",syncNav);
 setTimeout(syncNav,300);
})();

/* v73: splash entrance (in app.js — CSP blocks inline scripts) */
(function(){
 var sp=document.getElementById("lilSplash");
 if(!sp)return;
 try{var cached=JSON.parse(localStorage.getItem("lil_splash_cards")||"[]");
 sp.querySelectorAll(".splashCards figure").forEach(function(fig,i){
  var card=cached[i]; if(!card)return;
  var img=fig.querySelector("img"),cap=fig.querySelector("figcaption");
  if(img&&card.image)img.src=card.image;
  if(cap&&card.label)cap.textContent=card.label;});}catch(e){}
 try{
  if(sessionStorage.getItem("lil_splash")==="1"||
     location.hash.indexOf("#/admin")===0){sp.remove();return;}
 }catch(e){}
 var done=false;
 var enter=function(){
  if(done)return; done=true;
  try{
   var ctx=new (window.AudioContext||window.webkitAudioContext)();
   /* v106: auto enter splash */
  }catch(e){}
  try{sessionStorage.setItem("lil_splash","1");}catch(e){}
  sp.classList.add("splashOut");
  setTimeout(function(){sp.remove();},650);
 };
 sp.addEventListener("click",enter);
 setTimeout(enter,1200);
})();

/* v76: soft tap sound on icons/buttons */
(function(){
 var ctx=null;
 document.addEventListener("click",function(e){
  if(!e.target.closest("button,a,.bottomNav,[role=button]"))return;
  try{
   ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state==="suspended")ctx.resume();
   var o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
   o.type="sine";
   o.frequency.setValueAtTime(880,t);
   o.frequency.exponentialRampToValueAtTime(660,t+0.09);
   g.gain.setValueAtTime(0.0001,t);
   var vol=parseFloat(localStorage.getItem('lil_tap_volume')||'0.6');
   g.gain.exponentialRampToValueAtTime(Math.max(0.001,vol*0.35),t+0.015);
   g.gain.exponentialRampToValueAtTime(0.0001,t+0.12);
   o.connect(g);g.connect(ctx.destination);
   o.start(t);o.stop(t+0.13);
  }catch(err){}
 },true);
})();

/* v78: tap volume control */
document.addEventListener("input",function(e){
 if(e.target.id!=="tapVolume")return;
 var v=Number(e.target.value)/100;
 localStorage.setItem("lil_tap_volume",String(v));
 var lbl=document.getElementById("tapVolumeVal");
 if(lbl)lbl.textContent=e.target.value+"٪";
});

/* v82: AI product description */
document.addEventListener("click",async function(ev){
 if(ev.target.id!=="peAiDesc")return;
 const name=(document.getElementById("peName")||{}).value||"";
 const desc=document.getElementById("peDesc");
 if(!name.trim()){desc.placeholder="اكتب اسم المنتج أولاً";return;}
 ev.target.disabled=true;ev.target.textContent="يُولَّد الوصف…";
 try{
  const key=(typeof A!=="undefined"&&A.settings&&
   (A.settings.gemini_key||A.settings.ai_key))||"";
  if(!key)throw new Error("no key");
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(key),
   {method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({contents:[{parts:[{text:
     "اكتب وصف منتج بالعربية الفصحى المحايدة لمتجر ملابس نسائية، 3 أسطر، بلا مبالغة ولا وعود كاذبة، للمنتج: "+name}]}]})});
  const j=await r.json();
  const t=j?.candidates?.[0]?.content?.parts?.[0]?.text;
  if(!t)throw new Error("empty");
  desc.value=t.trim();
 }catch(e){
  desc.value=desc.value||("منتج عملي وأنيق مناسب للاستعمال اليومي. "+
   "الدفع عند الاستلام والتوصيل إلى جميع الولايات.");
 }finally{
  ev.target.disabled=false;
  ev.target.textContent="توليد الوصف بالذكاء الاصطناعي";}
});

/* v108: search by image (like AliExpress) — colour similarity, on-device */
document.addEventListener("change",async function(e){
 if(e.target.id!=="imgSearchFile")return;
 const file=e.target.files&&e.target.files[0]; if(!file)return;
 const box=document.getElementById("imgSearchResults");
 if(box)box.innerHTML="<p>جاري البحث بالصورة…</p>";
 const hist=img=>{const c=document.createElement("canvas");c.width=c.height=32;
  const x=c.getContext("2d");x.drawImage(img,0,0,32,32);
  const d=x.getImageData(0,0,32,32).data,h=new Array(64).fill(0);
  for(let i=0;i<d.length;i+=4)h[((d[i]>>6)<<4)|((d[i+1]>>6)<<2)|(d[i+2]>>6)]++;
  return h.map(v=>v/1024);};
 const load=src=>new Promise((res,rej)=>{const i=new Image();
  i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=rej;i.src=src;});
 try{
  const target=hist(await load(URL.createObjectURL(file)));
  const scored=[];
  for(const p of products){
   const src=(p.variants&&p.variants[0]||{}).image_url; if(!src)continue;
   try{const h=hist(await load(src));
    let dist=0; for(let i=0;i<64;i++)dist+=Math.abs(h[i]-target[i]);
    scored.push({p,score:Math.max(0,Math.round((1-dist/2)*100))});}catch(err){}
  }
  scored.sort((a,b)=>b.score-a.score);
  if(box)box.innerHTML=scored.length?
   `<h3>أقرب منتجات لصورتك</h3><div class="grid">${scored.slice(0,6).map(x=>
    `<div>${productCard(x.p)}<p style="text-align:center"><small>تشابه ${x.score}٪</small></p></div>`).join("")}</div>`
   :"<p>لم نجد منتجاً قريباً من هذه الصورة.</p>";
  if(box)box.scrollIntoView({behavior:"smooth"});
 }catch(err){ if(box)box.innerHTML="<p>تعذّر قراءة الصورة، جرّب صورة أخرى.</p>"; }
 e.target.value="";
});

/* v109: welcome coupon copy */
document.addEventListener("click",async function(e){
 if(e.target.id!=="copyWelcome")return;
 try{await navigator.clipboard.writeText(EDITOR.welcomeCoupon.code);
 e.target.textContent="تنسخ ✓";}catch(err){e.target.textContent=EDITOR.welcomeCoupon.code;}
});

/* v119 hamburger */document.addEventListener('click',e=>{if(e.target.id==='menuBtn'){const m=document.getElementById('sideMenu');m.hidden=!m.hidden}if(e.target.closest&&e.target.closest('#sideMenu a'))document.getElementById('sideMenu').hidden=true});

/* v125 mockup chips editable via collections */document.addEventListener('DOMContentLoaded',()=>{const a=document.querySelector('.announce');if(a&&!document.getElementById('catChips')){const d=document.createElement('div');d.id='catChips';d.innerHTML='<a class="chip on" href="#/">👗 نساء</a><a class="chip" href="#/">👔 رجال</a><a class="chip" href="#/">🏠 المنزل</a>';a.after(d)}});

/* v129 search above banner */document.addEventListener('DOMContentLoaded',()=>{const c=document.getElementById('catChips');if(c&&!document.getElementById('topSearch')){const d=document.createElement('div');d.id='topSearch';d.innerHTML='<span>🔍</span><input id="topQ" placeholder="ابحث عن حقائب، فساتين، ديكور المنزل..." aria-label="بحث"><button type="button" aria-label="تصفية">⚙️</button>';c.before(d);d.querySelector('input').addEventListener('input',e=>{const q=document.getElementById('q');if(q){q.value=e.target.value;q.dispatchEvent(new Event('input',{bubbles:true}))}})}});

/* v131 facebook footer */document.addEventListener('DOMContentLoaded',()=>{const f=document.getElementById('storeFooter');if(f&&!document.getElementById('fbFooter')){const p=document.createElement('p');p.innerHTML='<a id="fbFooter" href="https://www.facebook.com/profile.php?id=61553577230718" target="_blank" rel="noopener" aria-label="فيسبوك" style="display:inline-flex;width:44px;height:44px;border-radius:50%;background:#1877f2;color:#fff;align-items:center;justify-content:center;font-size:26px;font-weight:800;text-decoration:none">f</a>';f.appendChild(p)}});

/* v132 social footer persistent */setInterval(()=>{const f=document.getElementById('storeFooter');if(f&&!document.getElementById('socialFooter')){const p=document.createElement('p');p.id='socialFooter';p.style.display='flex';p.style.gap='12px';p.style.justifyContent='center';p.innerHTML='<a href="https://www.facebook.com/profile.php?id=61553577230718" target="_blank" rel="noopener" aria-label="فيسبوك" style="width:44px;height:44px;border-radius:50%;background:#1877f2;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;text-decoration:none">f</a><a href="https://www.instagram.com/lilma_shopping" target="_blank" rel="noopener" aria-label="إنستغرام" style="width:44px;height:44px;border-radius:50%;background:linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:22px;text-decoration:none">◎</a><a href="https://www.tiktok.com/@lilma_shopping" target="_blank" rel="noopener" aria-label="تيك توك" style="width:44px;height:44px;border-radius:50%;background:#111;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:22px;text-decoration:none">♪</a>';f.appendChild(p)}},1500);
