// Menu data: edit names and prices here. Format: [name, price, photo (optional)]
const hib = 'Comes with vegetables, fried rice and yum-yum sauce. Sub noodles for $1.50.';
const MENU = {
  Appetizers: [['Chicken Egg Roll (2)',4.5],['Veggie Spring Roll (4)',5],['Crab Rangoon (3)',4.5,'crab-rangoon']],
  Hibachi: [['Hibachi Chicken',13,'hibachi-chicken'],['Hibachi Steak (5 oz)',14.5,'hibachi-steak'],['Hibachi Shrimp (9 pcs)',14,'hibachi-shrimp'],['Hibachi Salmon (4 oz)',15.5],['Hibachi Vegetable',10],
    ['Steak & Chicken Combo',17.5],['Steak & Shrimp Combo',17.5],['Chicken & Shrimp Combo',17.5],['Hibachi Special: Steak, Chicken, Shrimp',21.5,'hibachi-trio']],
  'Fried Rice': [['Chicken Fried Rice',11],['Beef Fried Rice',11.5],['Shrimp Fried Rice',11.5],['Combination Fried Rice',14],['Vegetable Fried Rice',8]],
  'Lo Mein': [['Chicken Lo Mein',11.5],['Beef Lo Mein',12],['Shrimp Lo Mein',12],['Vegetable Lo Mein',9],['Combo Lo Mein',15]],
  'Sushi Rolls': [['Osaka Roll',null,'osaka-roll']],
  Sides: [['Side Chicken',7.5],['Side Steak',8.5],['Side Shrimp',8],['Side Salmon',8.5],['Side Veggie',6],['Side Fried Rice',3.75],['Side Noodle',5],['Yum-Yum Sauce',.5]]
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
      const found = items.filter(([n]) => (n + ' ' + cat).toLowerCase().includes(q));
      if (!found.length) continue;
      list.insertAdjacentHTML('beforeend', `<h2>${cat}</h2>`);
      if (cat === 'Hibachi') list.insertAdjacentHTML('beforeend', `<p>${hib}</p>`);
      for (const [name, price, photo] of found) {
        const b = document.createElement('button');
        b.className = 'item';
        b.innerHTML = `<span>${name}</span><b>${money(price)}</b>`;
        b.onclick = () => popup((photo ? `<img src="assets/${photo}.jpg" alt="${name}">` : '') +
          `<h3>${name}</h3><p>${money(price)}</p>` + (cat === 'Hibachi' ? `<p>${hib}</p>` : ''));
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
