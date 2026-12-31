// Menu: [name, price, photo, description]. Edit prices here.
const hib = 'Comes with vegetables, fried rice and yum-yum sauce. Sub noodles for $1.50.';
const MENU = {
 Appetizers:[['Chicken Egg Roll (2)',4.5,'m-egg'],['Veggie Spring Roll (4)',5,'m-spring'],['Crab Rangoon (3)',4.5]],
 Hibachi:[['Hibachi Chicken',13,'m-chicken'],['Hibachi Steak (5 oz)',14.5,'m-steak'],['Hibachi Shrimp (9 pcs)',14,'m-shrimp'],['Hibachi Salmon (4 oz)',15.5,'m-salmon'],['Hibachi Vegetable',10,'m-veg'],['Steak & Chicken',17.5,'m-chicken-steak'],['Steak & Shrimp',17.5,'m-steak-shrimp'],['Chicken & Shrimp',17.5,'m-chicken-shrimp'],['Hibachi Special',21.5,'m-special','Steak, chicken and shrimp']],
 'Fried Rice':[['Chicken Fried Rice',11],['Beef Fried Rice',11.5,'r-beef'],['Shrimp Fried Rice',11.5,'r-shrimp'],['Combination Fried Rice',14,'r-combo'],['Vegetable Fried Rice',8,'r-veg']],
 'Lo Mein':[['Chicken Lo Mein',11.5,'n-chicken'],['Beef Lo Mein',12,'n-beef'],['Shrimp Lo Mein',12,'n-shrimp'],['Vegetable Lo Mein',9,'n-veg'],['Combo Lo Mein',15,'n-combo']],
 'Classic Rolls':[['California Roll',7,'s-cali','Crab meat, avocado, cucumber'],['Spicy California Roll',7.5,'s-spicycali','Spicy crab meat, avocado, cucumber'],['Shrimp Tempura Roll',9.5,'s-tempura','Shrimp tempura, cucumber, eel sauce'],['Spicy Tuna Roll',7.5,'s-tuna'],['Philadelphia Roll',8,'s-philly','Smoked salmon, cream cheese, avocado'],['Vegetable Roll',6,'s-vegroll','Avocado and cucumber'],['Jalapeño Popper',8.5,'s-popper','Cream cheese and crab stuffed, deep fried, spicy mayo, eel sauce']],
 'Special Rolls':[['Shaggy Dog Roll',13,'s-texas','Inside: shrimp tempura, avocado. Top: crab, spicy mayo, eel sauce'],['Doflamingo Roll',13.5,'s-doflamingo','Inside: crab, avocado, cream cheese. Top: torched smoked salmon, spicy mayo, eel sauce, Japanese mayo'],['Dragon Roll',13,'s-dragon','Inside: eel, cucumber. Top: eel, avocado, eel sauce, sesame'],['Hawaiian Roll',13.5,'s-hawaiian','Inside: mango, shrimp tempura. Top: crab, eel, avocado, spicy mayo, eel sauce']],
 'Deep Fried Rolls':[['Corsicana Roll',13,'s-corsicana','Inside: crab, cream cheese, avocado. Top: jalapeño, sriracha, spicy mayo, eel sauce'],['Osaka Roll',11,'s-osaka','Inside: crab, cream cheese, avocado. Top: spicy mayo, eel sauce, sesame'],['Cowboy Roll',12.5,'s-cowboy','Inside: shrimp tempura, crab, cream cheese. Top: spicy mayo, eel sauce'],['Fantastic Roll',12.5,'s-cowboy','Inside: shrimp tempura, crab, avocado. Top: spicy mayo, eel sauce'],['Texas Roll',13.5,'s-texas','Inside: shrimp tempura, avocado, cream cheese. Top: spicy crab, eel sauce, tempura']],
 Sides:[['Side Chicken',7.5,'d-chicken'],['Side Steak',8.5,'d-steak'],['Side Shrimp',8,'d-shrimp'],['Side Salmon',8.5],['Side Veggie',6,'d-veg'],['Side Fried Rice',3.75],['Side Noodle',5],['Yum-Yum Sauce',.5]],
 Drinks:[['Soda',1.5],['Japanese Soda',4.5],['Bottled Water',1.25]]
};
document.getElementById('year').textContent = new Date().getFullYear();

// Shared popup for photo lightbox and menu item details
const dlg = document.body.appendChild(document.createElement('dialog'));
dlg.onclick = e => { if (e.target === dlg || e.target.tagName === 'BUTTON') dlg.close(); };
function popup(html) { dlg.innerHTML = html + '<p><button>Close</button></p>'; dlg.showModal(); }
// Lightbox: arrows, keyboard and swipe move through the visible photos
const shots = [...document.querySelectorAll('.shot')];
let set = [], at = 0, startX = 0;
function show(n) {
  at = (n + set.length) % set.length;
  const img = set[at].querySelector('img');
  dlg.innerHTML = `<img src="${set[at].dataset.full}" alt="${img.alt}"><p>${img.alt} (${at + 1} of ${set.length})</p>
    <div class="chips"><button data-step="-1">Previous</button><button data-step="1">Next</button><button>Close</button></div>`;
  dlg.querySelectorAll('[data-step]').forEach(b => b.onclick = e => { e.stopPropagation(); show(at + +b.dataset.step); });
  if (!dlg.open) dlg.showModal();
}
const visible = () => shots.filter(s => !s.hidden);
shots.forEach(s => s.onclick = () => { set = visible(); show(set.indexOf(s)); });
dlg.addEventListener('keydown', e => {
  if (!dlg.querySelector('[data-step]')) return;
  if (e.key === 'ArrowLeft') show(at - 1);
  if (e.key === 'ArrowRight') show(at + 1);
});
dlg.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
dlg.addEventListener('touchend', e => {
  const move = e.changedTouches[0].clientX - startX;
  if (dlg.querySelector('[data-step]') && Math.abs(move) > 50) show(at + (move < 0 ? 1 : -1));
});

// Gallery filters and random photo
const filters = document.getElementById('filters');
if (filters) {
  ['All', ...new Set(shots.map(s => s.dataset.cat))].forEach(c => {
    const b = document.createElement('button');
    b.textContent = c; b.setAttribute('aria-pressed', c === 'All');
    b.onclick = () => {
      [...filters.children].forEach(x => x.setAttribute('aria-pressed', x === b));
      shots.forEach(s => s.hidden = c !== 'All' && s.dataset.cat !== c);
    };
    filters.appendChild(b);
  });
  document.getElementById('surprise').onclick = () => { set = visible(); show(Math.floor(Math.random() * set.length)); };
}

// Menu page: tabs, search and detail popups
const list = document.getElementById('list');
if (list) {
  const search = document.getElementById('search'), tabs = document.getElementById('tabs');
  let active = 'All';
  const money = p => p === null ? 'Ask us' : '$' + p.toFixed(2);
  function render() {
    const q = search.value.trim().toLowerCase();
    list.innerHTML = '';
    for (const [cat, items] of Object.entries(MENU)) {
      if (active !== 'All' && active !== cat) continue;
      const found = items.filter(([n, , , d = '']) => (n + ' ' + cat + ' ' + d).toLowerCase().includes(q));
      if (!found.length) continue;
      list.insertAdjacentHTML('beforeend', `<h2>${cat}</h2>`);
      if (cat === 'Hibachi') list.insertAdjacentHTML('beforeend', `<p>${hib}</p>`);
      for (const [name, price, photo, desc = ''] of found) {
        const b = document.createElement('button');
        b.className = 'item';
        b.innerHTML = (photo ? `<img src="assets/${photo}.jpg" alt="" loading="lazy">` : '') + `<span>${name}${/spicy|jalape|sriracha/i.test(name + desc) ? ' <em>Spicy</em>' : ''}<small>${desc}</small></span><b>${money(price)}</b>`;
        b.onclick = () => popup((photo ? `<img src="assets/${photo}.jpg" alt="${name}">` : '') +
          `<h3>${name}</h3><p>${desc}</p><p>${money(price)}</p>` + (cat === 'Hibachi' ? `<p>${hib}</p>` : ''));
        list.appendChild(b);
      }
    }
    if (!list.children.length) list.textContent = 'No matches. Try another word, like “shrimp”.';
  }
  ['All', ...Object.keys(MENU)].forEach(c => {
    const b = document.createElement('button');
    b.textContent = c; b.setAttribute('aria-pressed', c === active);
    b.onclick = () => { active = c; [...tabs.children].forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
    tabs.appendChild(b);
  });
  search.oninput = render;
  render();
}

// Banner slideshow
const slides = document.querySelectorAll('.slides figure');
if (slides.length) {
  let now = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = document.getElementById('pause');
  const go = step => { slides[now].classList.remove('on'); now = (now + step + slides.length) % slides.length; slides[now].classList.add('on'); };
  const label = () => pause.textContent = playing ? 'Pause' : 'Play';
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go));
  pause.onclick = () => { playing = !playing; label(); };
  label(); setInterval(() => playing && go(1), 4500);
}
// Brush kanji drifting down the background: the foods we serve
const words = ['寿司','鉄板焼き','海老','牛肉','鶏肉','鮭','焼飯','焼きそば','鰻','蟹','野菜'];
const sky = document.body.appendChild(document.createElement('div'));
sky.className = 'kanji'; sky.setAttribute('aria-hidden', 'true'); sky.lang = 'ja';
for (let i = 0; i < 7; i++) {
  const col = [0,1,2,3].map(k => words[(i * 3 + k) % words.length]).join('　');
  sky.insertAdjacentHTML('beforeend', `<span style="left:${i * 15 + 2}%;animation-duration:${38 + i % 3 * 12}s;animation-delay:-${i * 9}s">${col}</span>`);
}

// Brush animations: a red swipe opens each page; strokes paint in as you scroll
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Intro, once per visit: the brush circle is drawn, then the red dot fades in
  let played = false;
  try { played = sessionStorage.getItem('intro'); sessionStorage.setItem('intro', '1'); } catch (e) {}
  if (!played) {
    document.documentElement.style.setProperty('--d', '1.7s');
    const intro = document.body.appendChild(document.createElement('div'));
    intro.className = 'intro'; intro.setAttribute('aria-hidden', 'true');
    intro.innerHTML = '<div><img class="ink" src="assets/intro-ink.png" alt=""><img class="dot" src="assets/intro-dot.png" alt=""></div>';
    setTimeout(() => intro.remove(), 2100);
  }
  const seen = new IntersectionObserver(all => all.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('painted'); seen.unobserve(e.target); }
  }), { threshold: .2 });
  document.querySelectorAll('main h2, .enso, blockquote, .brush').forEach(el => { el.classList.add('paint'); seen.observe(el); });
}
