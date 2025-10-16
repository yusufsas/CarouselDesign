(()=>{
    const PRODUCTS_KEY = 'products';
    const FAVORITES_KEY = 'favorites';
    const DATA_URL = 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json';
    const TARGET_SELECTOR = '.Section2A';


    const fetchProducts = async () => {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log('Fetched products:');
    return Array.isArray(data) ? data : [];
  };


    const init =async () => {
        const target = document.querySelector(TARGET_SELECTOR);
        if(!target){
            console.error(`wrong page`);
            return;
        }

        cleanupPrevious(target);



        buildSkeleton(target);   
        const cached = readProductsFromStorage();
        if(Array.isArray(cached) && cached.length > 0){
      renderProducts(target, cached);
    } else {
      
      try {
        const products = await fetchProducts();
        if(Array.isArray(products) && products.length > 0){
          saveProductsToStorage(products);
          renderProducts(target, products);
        } else {
          renderEmpty(target, 'Görüntülenecek ürün yok.');
        }
      } catch (err){
        console.error('[Carousel] Fetch hata:', err);
        renderEmpty(target, 'Ürünler yüklenemedi.');
      }
    }  
    };


    const cleanupPrevious = (target) => {
    
    const prevRoot = target.querySelector('[data-dynamic-carousel-root]');
    if(prevRoot) prevRoot.remove();

    
    const prevStyle = document.querySelector('style[data-from="dynamic-carousel"]');
    if(prevStyle) prevStyle.remove();
  };
   
    const buildSkeleton = (target) => {
        const html = `
      <div data-dynamic-carousel-root class='container'>
        <div class="carousel ">
          <div class="title"><h1>Beğenebileceğinizi Düşündüklerimiz</h1></div>
          <div class="wrapper">
            <div class="carousel-container" id="carouselContainer" role="list"></div>
          </div>
        </div>
        <div class="carousel-controls">
          <button class="prev" aria-label="Önceki">&#10094;</button>
          <button class="next" aria-label="Sonraki">&#10095;</button>
        </div>
      </div>
    `;
        target.insertAdjacentHTML('afterbegin', html);

const css = `

.carousel {
  max-width: 1400px;
  margin: 0 auto;
  background: white;
  padding: 22px;
  box-sizing: border-box;
}

.carousel .title { margin-bottom: 18px; }
.carousel .title h1 {
  font-size: 22px;

  color: #222;
  margin: 0;
}


.wrapper { position: relative; overflow: hidden; }
.carousel-container {
  display: flex;
  gap: 20px;

  padding-bottom: 6px;
  align-items: stretch;
}


.slide {
  min-width: calc(25% - 15px);
  background: transparent;
  border: 1px solid #eef0f2;
  border-radius: 10px;
  padding: 10px;
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.slide:hover { border-color: rgba(0, 0, 0, 0.13); }


.badge-container {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 5;
}
.badge{
  background: #0098d9;
  color: #fff;
  padding: 6px 3px;
  border-radius: 100%;
  font-size: 8px;
  text-align: center;
  width: 40px;
  height: 40px;
  display:flex; align-items:center; justify-content:center;
}
.badge.discount {
  background: #00c853;
  border-radius: 8px;
  padding: 3px 3px;
  width: auto;
  height: auto;
  font-size: 7px;
}

.heart-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: transparent;
  border: none;
  font-size: 25px;
  cursor: pointer;
  color: #999;
  z-index: 6;
  line-height: 1;
}
.heart-btn.favorited { color: #ff6b6b !important; }


.image-container {
  width: 100%;
  height: 260px;

  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 12px;
}
.image-container img {
  max-width: 92%;
  max-height: 92%;
  object-fit: contain;
  display: block;
}


.product-info { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.top-info{display: flex;}
.brand { font-weight: 600; color: #222; font-size: 10px; padding-right:6px; }
.product-name {
  color: #555;
  font-size: 10px;
  line-height: 1.3;
  height: 38px;
  overflow: hidden;

}
.rating { color: #999; font-size: 12px; }


.price-info{

  display: flex;}

.price-container {
  display: flex;
 
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  padding-top: 8px;
}
  .prices { display: flex; flex-direction: column;}


.old-price { text-decoration: line-through; color: #9aa0a6; font-size: 13px; max-width: 70px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.price { font-weight: 700; font-size: 18px; color: #00a152; }


.add-cart-btn {
  width: 42px; height: 42px; border-radius: 50%; border: none; background: #fff;
  box-shadow: 0 1px 6px rgba(0,0,0,0.06); cursor: pointer; position: relative;
}
.add-cart-btn::before, .add-cart-btn::after { content: ''; position: absolute; background: #0098d9; color: #FFFF;}
.add-cart-btn::before { width: 16px; height: 2px; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.add-cart-btn::after { width: 2px; height: 16px; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.add-cart-btn:hover { background: #0098d9; color: #FFF; }

.carousel-controls { display: flex; justify-content: space-between; gap: 12px; margin-top: 12px; }
.prev, .next {
  background: #fff;
  border: 1px solid rgba(0,0,0,0.06);
  width: 44px; height: 44px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}



@media (max-width: 1200px) {
  .slide { min-width: calc(33.333% - 13.33px); } 
}

@media (max-width: 768px) {
  .slide { min-width: calc(50% - 10px); } 
  .image-container { height: 120px; } 
}

@media (max-width: 480px) {
  .slide { min-width: calc(50% - 10px); } 
  .prev { left: 6px; }
  .next { right: 6px; }
}


.slide, .image-container, .badge, .heart-btn, .add-cart-btn { transition: all .18s ease; }
`;
        const style = document.createElement('style');
        style.setAttribute('data-from','dynamic-carousel');
        style.innerHTML = css;
        document.head.appendChild(style);
    };
    const renderEmpty = (target, message) => {
    const container = target.querySelector('#carouselContainer');
    if(container) container.innerHTML = `<div style="padding:20px;color:#666">${message}</div>`;
  };

    const readProductsFromStorage = () => {
    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      console.log("storage'dan okunan veri:");
      return raw ? JSON.parse(raw) : null;
    } catch (e){
      console.error('[Products] parse error', e);
      return null;
    }
  };

    const saveProductsToStorage = (arr) => {
    try {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(arr));
    } catch(e){
      console.error('[Products] save error', e);
    }
  };
    const renderProducts = (target, products) => {
    const container = target.querySelector('#carouselContainer');
    if(!container) return;

    const slidesHtml = products.map(p => productToSlide(p)).join('');
    container.innerHTML = slidesHtml;

    
    setupCarousel(target);
    updateAllHearts(container);
  };


   
    const productToSlide = (p) => {
    const original = Number(p.original_price ?? p.price ?? 0);
    const price = Number(p.price ?? 0);
    let discountHtml = '';
    if(original > 0 && price < original){
      const pct = Math.round(((original - price) / original) * 100);
      discountHtml = `<span class="badge discount">-%${pct}</span>`;
    }

    const brand = escapeHtml(String(p.brand ?? ''));
    const name = escapeHtml(String(p.name ?? '')).trim();
    const img = escapeHtml(String(p.img ?? ''));
    const url = escapeHtml(String(p.url ?? '#'));
    const priceStr = price % 1 === 0 ? price.toFixed(0) : price.toFixed(2);
    const originalStr = original && original !== price ? (original % 1 === 0 ? original.toFixed(0) : original.toFixed(2)) : '';

    return `
      <div class="slide" role="listitem" data-id="${p.id ?? ''}">
        <div class="badge-container">
          <span class="badge">EN ÇOK<br>SATAN</span>
         
        </div>
        <button class="heart-btn" aria-pressed="false" title="Favorilere ekle">♡</button>
        <div class="image-container">
          <a href="${url}" target="_blank" rel="noopener noreferrer" class="product-link">
            <img src="${img}" alt="${name}">
          </a>
        </div>
        <div class="product-info">
            
        <div class="top-info"> 
          <div class="brand">${brand}</div>
          <a href="${url}" target="_blank" rel="noopener noreferrer" class="product-name-link" style="text-decoration:none;">
            <div class="product-name">${name}</div>
          </a>
        </div>

          <div class="rating">Değerlendirme: —</div>
          <div class="price-container">
            <div class="prices">
             <div class="price-info">
             
              ${ originalStr ? `<span class="old-price">${originalStr} TL</span>  ` : '' }
              <span>${discountHtml}</span>
              </div>


              <div class="price">${priceStr} TL</div>
            </div>
            <button class="add-cart-btn" title="Sepete ekle" aria-label="Sepete ekle"></button>
          </div>
        </div>
      </div>
    `;
  };

    
    const setupCarousel = (target) => {
        const container = target.querySelector('#carouselContainer');
        const prevBtn = target.querySelector('.prev');
        const nextBtn = target.querySelector('.next');
        let slides = Array.from(container.querySelectorAll('.slide'));

        if(slides.length === 0) return;

        
        let currentPosition = 0;
        const gap = 20;

        const getSlideWidth = () => {
           
            const style = window.getComputedStyle(slides[0]);
            const width = slides[0].getBoundingClientRect().width;
            return Math.round(width + gap);
        };

        const getVisibleSlides = () => {
            const w = window.innerWidth;
            
            if(w <= 768) return 2;
            if(w <= 1200) return 3;
            return 4;
        };

        const moveSlide = (dir) => {
            const visible = getVisibleSlides();
            const maxPosition = -(slides.length - visible);
            currentPosition += dir;
            if(currentPosition > 0) currentPosition = 0;
            if(currentPosition < maxPosition) currentPosition = maxPosition;
            const translateX = currentPosition * getSlideWidth();
            container.style.transform = `translateX(${translateX}px)`;
        };

        
        container.addEventListener('click', (e) => {
            const heart = e.target.closest('.heart-btn');
            if(heart){
             

                const slide = heart.closest('.slide');
                if(slide) toggleFavoriteFromSlide(slide);

                return;
            }
            
        });


        

        prevBtn.addEventListener('click', () => moveSlide(1));
        nextBtn.addEventListener('click', () => moveSlide(-1));

       
        const imgs = container.querySelectorAll('img');
        let imgsToLoad = imgs.length;
        if(imgsToLoad === 0) {
           
            slides = Array.from(container.querySelectorAll('.slide'));
        } else {
            imgs.forEach(img => {
                if(img.complete) {
                    imgsToLoad--;
                } else {
                    img.addEventListener('load', () => {
                        imgsToLoad--;
                    });
                    img.addEventListener('error', () => {
                        imgsToLoad--;
                    });
                }
            });
        }

        const ensureLayout = () => {
            slides = Array.from(container.querySelectorAll('.slide'));
            
            currentPosition = 0;
            container.style.transform = 'translateX(0)';
        };

       
        const onResize = () => {
            ensureLayout();
        };
        window.addEventListener('resize', onResize);

        
        const waitForImages = setInterval(() => {
            if(imgsToLoad <= 0){
                clearInterval(waitForImages);
                ensureLayout();
            }
        }, 50);

       
        const observer = new MutationObserver((mutations)=>{
            if(!document.body.contains(target)){
                // teardown
                prevBtn.removeEventListener('click', () => moveSlide(1));
                nextBtn.removeEventListener('click', () => moveSlide(-1));
                window.removeEventListener('resize', onResize);
                observer.disconnect();
            }
        });
        observer.observe(document.body, { childList:true, subtree:true });
    };

  
    const escapeHtml = (str) => {
        return str.replace(/[&<>"'`=\/]/g, function(s) {
            return ({
                '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'
            })[s];
        });
    };






const getFavorites = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('[Favorites] parse error', e);
    return [];
  }
};

const saveFavorites = (arr) => {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(arr));
  } catch (e) {
    console.error('[Favorites] save error', e);
  }
};

const findFavoriteIndex = (id, arr) => {
  return arr.findIndex(item => String(item.id) === String(id));
};

const isFavorited = (id) => {
  return findFavoriteIndex(id, getFavorites()) !== -1;
};

const addFavorite = (obj) => {
  const arr = getFavorites();
  if (findFavoriteIndex(obj.id, arr) === -1) {
    arr.push(obj);
    saveFavorites(arr);
  }
};

const removeFavorite = (id) => {
  let arr = getFavorites();
  const idx = findFavoriteIndex(id, arr);
  if (idx !== -1) {
    arr.splice(idx, 1);
    saveFavorites(arr);
  }
};

  const updateAllHearts = (container) => {
    if(!container) return;
    const slides = container.querySelectorAll('.slide');
    const favs = getFavorites();
    slides.forEach(slide => {
      const id = slide.getAttribute('data-id') ?? '';
      const heartBtn = slide.querySelector('.heart-btn');
      const favged = favs.some(f => String(f.id) === String(id));
      updateHeartAppearance(heartBtn, favged);
    });
  };


const readProductFromSlide = (slideEl) => {
  if(!slideEl) return null;
  const id = slideEl.getAttribute('data-id') ?? '';
  const brand = slideEl.querySelector('.brand')?.textContent?.trim() ?? '';
  const name = slideEl.querySelector('.product-name')?.textContent?.trim() ?? '';
  const img = slideEl.querySelector('.image-container img')?.getAttribute('src') ?? '';
  const url = slideEl.querySelector('.product-link')?.getAttribute('href') ?? '#';

  const priceText = slideEl.querySelector('.price')?.textContent?.replace('TL','').trim() ?? '';
  const price = Number(priceText.replace(',','.')) || 0;
  return { id, brand, name, img, url, price };
};


const updateHeartAppearance = (heartBtn, favorited) => {
  if(!heartBtn) return;
  heartBtn.setAttribute('aria-pressed', String(Boolean(favorited)));
  heartBtn.textContent = favorited ? '♥' : '♡';
  heartBtn.style.color = favorited ? '#ff6b6b' : '#999';
  if(favorited){
    heartBtn.classList.add('favorited');
    console.log('favorilere eklendi');
    alert("Favorilere Eklendi");
  }


  else heartBtn.classList.remove('favorited');
};


const toggleFavoriteFromSlide = (slideEl) => {
  const heartBtn = slideEl.querySelector('.heart-btn');
  const product = readProductFromSlide(slideEl);
  if(!product || !product.id) return;

  if(isFavorited(product.id)){
    removeFavorite(product.id);
    updateHeartAppearance(heartBtn, false);
  } else {
    addFavorite(product);
    updateHeartAppearance(heartBtn, true);
  }
};



  
    init();

})();
