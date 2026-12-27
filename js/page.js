// The menu on the inner pages
const menu = document.getElementById('menu'), nav = document.getElementById('nav');
const set = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => set(!nav.classList.contains('open')); nav.onclick = () => set(false);
addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
const lift = () => document.querySelector('.head').classList.toggle('up', scrollY > 8);
addEventListener('scroll', lift, { passive: true }); lift();
