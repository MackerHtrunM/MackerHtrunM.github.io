(() => {
  const body = document.body;
  const night = document.querySelector('[data-night]');
  const sizes = {small:'17px', medium:'20px', large:'24px'};
  const sizeButtons = [...document.querySelectorAll('[data-size]')];
  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  const setNight = enabled => {
    body.classList.toggle('night', enabled);
    if (night) { night.setAttribute('aria-pressed', String(enabled)); night.textContent = enabled ? '開燈' : '關燈'; }
    save('enigma-reading-night', String(enabled));
  };
  const setSize = size => {
    if (!sizes[size]) size = 'medium';
    body.style.setProperty('--reading-size', sizes[size]);
    sizeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.size === size)));
    save('enigma-reading-size', size);
  };
  if (night) {
    setNight(read('enigma-reading-night') === 'true');
    setSize(read('enigma-reading-size') || 'medium');
    night.addEventListener('click', () => setNight(!body.classList.contains('night')));
    sizeButtons.forEach(button => button.addEventListener('click', () => setSize(button.dataset.size)));
  }
})();
