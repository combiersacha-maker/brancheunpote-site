(() => {
  'use strict';
  // Le même dossier fonctionne sur GitHub Pages et hors ligne.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href^="/"]').forEach(a => {
      const [path, hash] = a.getAttribute('href').slice(1).split('#');
      a.href = (path || 'index') + '.html' + (hash ? '#' + hash : '');
    });
  }
  const header = document.querySelector('header');
  const menu = header.querySelector('.menu');
  const nav = header.querySelector('nav');
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fermer le menu' : 'Menu');
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    openMenu(open);
    if (open) nav.querySelector('a').focus({preventScroll: true});
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) openMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) openMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      openMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:860px)').addEventListener('change', () => openMenu(false));

  const store = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'https://apps.apple.com/fr/app/branche-un-pote/id6756384990'
    : /Android/.test(navigator.userAgent) ? 'https://play.google.com/store/apps/details?id=com.XlcyxnXvzDKy.natively' : '';
  if (store) document.querySelectorAll('a.app, a.get, a[data-join]').forEach(a => a.href = store);
  const dialog = document.querySelector('dialog');
  if (dialog && dialog.showModal && !store) {
    document.querySelectorAll('[data-join]').forEach(link => {
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        dialog.showModal();
      });
    });
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });
  }

  for (const album of document.querySelectorAll('.album')) {
    const stack = album.querySelector('.stack');
    const slides = [...stack.querySelectorAll('.shot')];
    const dots = [...album.querySelectorAll('button')];
    let index = 0, drag = null;
    const go = n => {
      index = (n + slides.length) % slides.length;
      slides.forEach((s, i) => {
        s.dataset.depth = (i - index + slides.length) % slides.length;
        s.setAttribute('aria-hidden', String(i !== index));
        dots[i].setAttribute('aria-pressed', String(i === index));
      });
      album.querySelector('.sr').textContent = slides[index].querySelector('img').alt;
    };
    dots.forEach((b, i) => b.addEventListener('click', () => go(i)));
    album.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      go(e.key === 'Home' ? 0 : e.key === 'End' ? slides.length - 1 : index + (e.key === 'ArrowRight' ? 1 : -1));
      dots[index].focus({preventScroll:true});
    });
    stack.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      stack.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY];
    });
    stack.addEventListener('pointercancel', () => {drag = null;});
    stack.addEventListener('pointerup', e => {
      if (!drag || !e.isPrimary) return;
      const diff = e.clientX - drag[0], dy = e.clientY - drag[1];
      drag = null;
      if (Math.abs(dy) > Math.max(12, Math.abs(diff))) return;
      if (Math.abs(diff) >= 32) go(index + (diff < 0 ? 1 : -1));
      else if (Math.abs(diff) < 10) go(index + 1);
    });
  }
})();

// La boucle WebP démarre sans script. Ce bouton permet de l’arrêter au clic et au clavier.
for (const button of document.querySelectorAll('.clovis-loop')) {
  const moving = button.querySelector('.moving');
  const still = button.querySelector('.still');
  button.addEventListener('click', () => {
    moving.hidden = !moving.hidden;
    still.hidden = !moving.hidden;
    button.setAttribute('aria-label', (moving.hidden ? 'Relancer' : 'Arrêter') +
      ' l’animation de Sacha et Clovis dans le train');
  });
}
