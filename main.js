const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
if(menu&&nav){
  const header=menu.closest('.site-header');
  const navBrand=header?.querySelector('.brand')?.cloneNode(true);
  if(navBrand){navBrand.classList.add('nav-brand');nav.prepend(navBrand)}
  const backdrop=document.createElement('button');
  backdrop.className='mobile-menu-backdrop';
  backdrop.type='button';
  backdrop.setAttribute('aria-label','Menüyü kapat');
  header?.insertAdjacentElement('afterend',backdrop);
  const setMenuOpen=open=>{
    nav.classList.toggle('open',open);
    header?.classList.toggle('menu-open',open);
    document.body.classList.toggle('menu-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
    menu.innerHTML=open?'×':'☰';
  };
  menu.addEventListener('click',()=>setMenuOpen(!nav.classList.contains('open')));
  backdrop.addEventListener('click',()=>setMenuOpen(false));
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenuOpen(false)));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){setMenuOpen(false);menu.focus()}});
  window.addEventListener('resize',()=>{if(window.innerWidth>760&&nav.classList.contains('open'))setMenuOpen(false)});
}

const quoteForm=document.querySelector('#teklif');
const formResult=document.querySelector('#form-result');
if(quoteForm&&formResult){
  quoteForm.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!quoteForm.reportValidity())return;
    const submitButton=quoteForm.querySelector('button[type="submit"]');
    const buttonHtml=submitButton?.innerHTML;
    if(submitButton)submitButton.disabled=true;
    try{
      const payload=Object.fromEntries(new FormData(quoteForm).entries());
      let response=await fetch('/api/quote',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
      let result=await response.json();
      // Keep the existing delivery route active until Resend is configured in Vercel.
      if(response.status===503&&result.code==='email_not_configured'){
        response=await fetch('https://formsubmit.co/ajax/gkn.cinar@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
        result=await response.json();
      }
      if(!response.ok||!(result.success===true||result.success==='true'))throw new Error(result.message||'Form gönderilemedi.');
      quoteForm.reset();
      formResult.dataset.state='success';
      formResult.querySelector('.form-result-icon').textContent='✓';
      formResult.querySelector('[data-result-title]').textContent='Talebiniz gönderildi';
      formResult.querySelector('[data-result-message]').textContent='İlginiz için teşekkür ederiz. En kısa sürede sizinle iletişime geçeceğiz.';
    }catch(error){
      formResult.dataset.state='error';
      formResult.querySelector('.form-result-icon').textContent='!';
      formResult.querySelector('[data-result-title]').textContent='Gönderim tamamlanamadı';
      formResult.querySelector('[data-result-message]').textContent='Bağlantıda bir sorun oluştu. Lütfen tekrar deneyin veya info@bozdemirkagit.com adresine e-posta gönderin.';
    }finally{
      if(submitButton){submitButton.disabled=false;submitButton.innerHTML=buttonHtml}
      formResult.showModal();
    }
  });
  formResult.querySelectorAll('[data-result-close]').forEach(button=>button.addEventListener('click',()=>formResult.close()));
  formResult.addEventListener('click',event=>{if(event.target===formResult)formResult.close()});
}

const heroVisual=document.querySelector('.hero-visual');
const heroSlides=[...document.querySelectorAll('.hero-product img')];
const heroDots=[...document.querySelectorAll('.hero-pagination button')];
if(heroVisual&&heroSlides.length>1){
  let activeHeroSlide=heroSlides.findIndex(slide=>slide.classList.contains('is-active'));
  if(activeHeroSlide<0)activeHeroSlide=0;
  const showHeroSlide=index=>{
    heroSlides[activeHeroSlide].classList.remove('is-active');
    heroDots[activeHeroSlide]?.classList.remove('is-active');
    heroDots[activeHeroSlide]?.setAttribute('aria-current','false');
    activeHeroSlide=(index+heroSlides.length)%heroSlides.length;
    heroSlides[activeHeroSlide].classList.add('is-active');
    heroDots[activeHeroSlide]?.classList.add('is-active');
    heroDots[activeHeroSlide]?.setAttribute('aria-current','true');
  };
  let heroTimer;
  const restartHeroTimer=()=>{window.clearInterval(heroTimer);heroTimer=window.setInterval(()=>showHeroSlide(activeHeroSlide+1),4000)};
  let pointerStart=null;
  heroVisual.addEventListener('pointerdown',event=>{
    if(event.target.closest('.hero-pagination'))return;
    pointerStart={x:event.clientX,y:event.clientY,id:event.pointerId};
    heroVisual.classList.add('is-dragging');
    heroVisual.setPointerCapture?.(event.pointerId);
  });
  heroVisual.addEventListener('pointerup',event=>{
    if(!pointerStart)return;
    const dx=event.clientX-pointerStart.x;
    const dy=event.clientY-pointerStart.y;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.15)showHeroSlide(activeHeroSlide+(dx<0?1:-1));
    pointerStart=null;
    heroVisual.classList.remove('is-dragging');
    restartHeroTimer();
  });
  heroVisual.addEventListener('pointercancel',()=>{pointerStart=null;heroVisual.classList.remove('is-dragging')});
  heroVisual.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();showHeroSlide(activeHeroSlide+(event.key==='ArrowRight'?1:-1));restartHeroTimer();
    }
  });
  heroDots.forEach((dot,index)=>dot.addEventListener('click',()=>{showHeroSlide(index);restartHeroTimer()}));
  restartHeroTimer();
}

const rootAsset=location.pathname.includes('/urunler/')?'../assets/products/':'assets/products/';
const image=name=>`${rootAsset}${name}.webp`;
const product=(name,slug,imageName,description,size='')=>({name,slug,image:imageName,alt:name,description,size});
const groups=[
 {key:'four',name:'4 oz Karton Bardak',size:'4 oz · 120 ml',slug:'4-oz-karton-bardak',cover:'category-4oz-cover',intro:'Espresso ve küçük sıcak içecek servisleri için 120 ml karton bardak seçenekleri.',items:[product('4 oz Beyaz Karton Bardak','4-oz-beyaz-karton-bardak','4oz-beyaz','Sade, baskısız beyaz bardak.'),product('4 oz Yeşil Coffee Bardak','4-oz-yesil-coffee-karton-bardak','4oz-coffee-yesil','Krem baskı detaylı yeşil coffee temalı bardak.'),product('4 oz Kırmızı Coffee Bardak','4-oz-kirmizi-coffee-karton-bardak','4oz-coffee-kirmizi','Yeşil modelle aynı tasarımın kırmızı renkli seçeneği.'),product('4 oz Kahve Yazı Desenli Bardak','4-oz-kahve-yazi-desenli-karton-bardak','4oz-coffee-yazili','Kahve çeşitlerinin tipografik desenleriyle tasarlanmış bardak.')]},
 {key:'seven',name:'7 oz Karton Bardak',size:'7 oz · 180 ml',slug:'7-oz-karton-bardak',cover:'category-7oz-cover',intro:'Kafe, pastane ve günlük servisler için 180 ml karton bardak; beyaz, kraft ve baskılı desen alternatifleri.',items:[product('7 oz Yıldız Desenli Karton Bardak','7-oz-yildiz-desenli-karton-bardak','7oz-yildiz','Yıldız baskılı karton bardak.'),product('7 oz Çizgi Desenli Karton Bardak','7-oz-cizgi-desenli-karton-bardak','7oz-cizgi','Çizgi desenli karton bardak.'),product('7 oz To Go Karton Bardak','7-oz-to-go-karton-bardak','7oz-togo','To Go temalı baskılı bardak.'),product('7 oz Coffee Desenli Karton Bardak','7-oz-coffee-desenli-karton-bardak','7oz-coffee','Coffee temalı baskılı bardak.'),product('7 oz Renkli Coffee Karton Bardak','7-oz-coffee-renkli-karton-bardak','7oz-coffee-renkli','Renkli coffee desenli bardak.'),product('7 oz Espresso Desenli Karton Bardak','7-oz-espresso-desenli-karton-bardak','7oz-espresso','Espresso temalı baskılı bardak.'),product('7 oz Beyaz Karton Bardak','7-oz-beyaz-karton-bardak','7oz-beyaz','Baskısız beyaz karton bardak.'),product('7 oz Petek Desenli Karton Bardak','7-oz-petek-desenli-karton-bardak','7oz-petek','Petek desenli bardak.'),product('7 oz Kraft Karton Bardak','7-oz-kraft-karton-bardak','7oz-kraft','Kraft görünümlü karton bardak.')]},
 {key:'eight',name:'8 oz Karton Bardak',size:'8 oz · 240 ml',slug:'8-oz-karton-bardak',cover:'category-8oz-cover',intro:'Özel baskılı 240 ml karton bardaklar: belediye, kafe ve marka tasarımları.',items:[product('8 oz Küçükçekmece Hayat Var Karton Bardak','8-oz-kucukcekmece-hayat-var-karton-bardak','8oz-kucukcekmece','Küçükçekmece Hayat Var tasarımıyla baskılı karton bardak.'),product('8 oz Kağıthane Belediyesi Karton Bardak','8-oz-kagithane-belediyesi-karton-bardak','8oz-kagithane','Kağıthane Belediyesi baskılı karton bardak.'),product('8 oz RESSA Kafe Karton Bardak','8-oz-ressa-kafe-karton-bardak','8oz-ressa','Minimalist RESSA Kafe baskılı karton bardak.'),product('8 oz İHH Temalı Karton Bardak','8-oz-ihh-temali-karton-bardak','8oz-ihh','İHH temalı baskılı karton bardak.'),product('8 oz Simitçi Dünyası Kırmızı Karton Bardak','8-oz-simitci-dunyasi-kirmizi-karton-bardak','8oz-simitci','Simitçi Dünyası baskılı kırmızı karton bardak.'),product('8 oz Zeytinburnu Belediyesi Karton Bardak','8-oz-zeytinburnu-belediyesi-karton-bardak','8oz-zeytinburnu','Zeytinburnu Belediyesi baskılı karton bardak.')]},
 {key:'bowl',name:'16 oz Karton Çorba Kasesi',size:'16 oz · 470 ml',slug:'16-oz-karton-corba-kasesi',cover:'category-16oz-bowl-cover',intro:'Çorba ve sıcak yiyeceklerin restoran ve paket servis sunumları için 470 ml karton kase.',items:[product('16 oz Sade Karton Çorba Kasesi','16-oz-sade-karton-corba-kasesi','corba-sade','Sade karton kase.'),product('16 oz Renkli Desenli Karton Çorba Kasesi','16-oz-renkli-desenli-karton-corba-kasesi','corba-renkli','Renkli desenli karton kase.'),product('16 oz Osmanlı Desenli Karton Çorba Kasesi','16-oz-osmanli-desenli-karton-corba-kasesi','corba-osmanli','Osmanlı desenli karton kase.'),product('16 oz Turuncu Desenli Karton Çorba Kasesi','16-oz-turuncu-desenli-karton-corba-kasesi','corba-turuncu','Turuncu desenli karton kase.')]},
 {key:'pet',name:'Plastik Kahve Bardağı',size:'12 / 14 / 16 oz',slug:'plastik-pet-bardak',cover:'category-pet-cover',intro:'Soğuk kahve ve buzlu içecek servisi için 12, 14 ve 16 oz şeffaf PET bardak seçenekleri.',items:[product('12 oz Plastik PET Kahve Bardağı','12-oz-plastik-pet-kahve-bardagi','pet-12oz','Yaklaşık 350 ml şeffaf PET bardak.','12 oz'),product('14 oz Plastik PET Kahve Bardağı','14-oz-plastik-pet-kahve-bardagi','pet-14oz','Yaklaşık 400 ml şeffaf PET bardak.','14 oz'),product('16 oz Plastik PET Kahve Bardağı','16-oz-plastik-pet-kahve-bardagi','pet-16oz','Yaklaşık 450 ml şeffaf PET bardak.','16 oz')]}, {key:'restaurant',name:'Restoran / Cafe Ürünleri',size:'Restoran ve kafe sarf malzemeleri',slug:'restoran-cafe-urunleri',cover:'restaurant-cafe-cover',intro:'Restoran ve kafeler için baskılı peçete, stick şeker, pipet ve karton bardak kapağı seçenekleri.',items:[product('Baskılı Peçete','baskili-pecete','baskili-pecete','Kafe ve restoran sunumları için marka logonuzla kişiselleştirilebilen baskılı peçete.'),product('Stick Şeker','stick-seker','stick-seker','Tek kullanımlık porsiyon ambalajında, markanızla baskılanabilen stick şeker.'),product('Plastik Pipet','pipet','pipet','Kahve ve diğer içecekler için ince, tek kullanımlık plastik karıştırma pipeti.'),product('Karton Bardak Kapağı','karton-bardak-kapagi','karton-bardak-kapagi','Sıcak içecek servisi ve paket teslimat için içim ağızlıklı karton bardak kapağı.')]},
];

const makeCard=(p,index,prefix='urunler/')=>`<a class="product-card" href="${prefix}${p.slug}.html"><div class="product-art art-${['cream','sage','rust'][index%3]}"><span class="product-size">${p.size||''}</span><img class="catalog-image" src="${image(p.image)}" alt="${p.alt}" loading="lazy"><span class="art-index">${String(index+1).padStart(2,'0')}</span></div><h3>${p.name}</h3><p>${p.description}</p><span class="card-arrow" aria-hidden="true">↗</span></a>`;

document.querySelectorAll('[data-category-grid]').forEach(grid=>{grid.innerHTML=groups.map((g,i)=>makeCard({name:g.name,slug:g.slug,image:g.cover||g.items[0].image,alt:`${g.name} ürün seçenekleri`,size:g.size,description:g.intro},i)).join('')});

const filename=location.pathname.split('/').pop();
const collection=groups.find(g=>`${g.slug}.html`===filename);
if(collection){document.title=`${collection.name} Modelleri | Bozdemir`;const md=document.querySelector('meta[name="description"]');if(md)md.content=collection.intro;const h=document.querySelector('[data-collection-title]');if(h)h.textContent=collection.name;const p=document.querySelector('[data-collection-intro]');if(p)p.textContent=collection.intro;const grid=document.querySelector('[data-product-list]');if(grid)grid.innerHTML=collection.items.map((item,i)=>makeCard({...item,size:item.size||collection.size},i,'')).join('');const canonical=document.querySelector('link[rel="canonical"]');const schema=document.createElement('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:collection.name,description:collection.intro,url:canonical?.href||location.href,mainEntity:{'@type':'ItemList',itemListElement:collection.items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,url:new URL(`${item.slug}.html`,location.href).href}))}});document.head.appendChild(schema)}

const selected=groups.flatMap(g=>g.items.map(item=>({...item,group:g}))).find(p=>`${p.slug}.html`===filename);
const section=document.querySelector('.detail');
if(selected&&section){document.title=`${selected.name} | Bozdemir Karton Bardak`;const md=document.querySelector('meta[name="description"]');if(md)md.content=`${selected.name}: ${selected.description} Bozdemir Karton Bardak ürün detayları ve teklif bilgisi.`;const canonical=document.querySelector('link[rel="canonical"]');const src=image(selected.image);section.innerHTML=`<div class="detail-art art-cream"><img class="detail-image" src="${src}" alt="${selected.alt}"></div><div class="detail-copy"><p class="eyebrow"><i></i> <a href="${selected.group.slug}.html">${selected.group.name}</a></p><h1>${selected.name}</h1><p class="detail-size">${selected.group.size}</p><p>${selected.description} Bozdemir’den ürün, baskı ve sipariş seçenekleri için teklif isteyin.</p><div class="detail-specs"><div><span>Ürün grubu</span><strong>${selected.group.name}</strong></div><div><span>Boyut</span><strong>${selected.group.size}</strong></div><div><span>Sipariş</span><strong>Teklif üzerine</strong></div></div><a class="button button-dark" href="../iletisim.html#teklif">Bu model için teklif alın <span>↗</span></a></div>`;const schema=document.createElement('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:selected.name,description:selected.description,brand:{'@type':'Brand',name:'Bozdemir'},image:new URL(src,location.href).href,url:canonical?.href||location.href});document.head.appendChild(schema);const crumbs=document.createElement('script');crumbs.type='application/ld+json';crumbs.textContent=JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Ana Sayfa',item:new URL('../index.html',location.href).href},{'@type':'ListItem',position:2,name:'Ürünlerimiz',item:new URL('../urunlerimiz.html',location.href).href},{'@type':'ListItem',position:3,name:selected.group.name,item:new URL(`${selected.group.slug}.html`,location.href).href},{'@type':'ListItem',position:4,name:selected.name,item:canonical?.href||location.href}]});document.head.appendChild(crumbs)}

