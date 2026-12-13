(() => {
  const root = document.querySelector('.viewer');
  const views = [...root.querySelectorAll('.views button')];
  const choices = [...document.querySelectorAll('.choices button')];
  choices.forEach((b,i) => b.onclick = () => views[i].click());
  const scenes = [...root.querySelectorAll('.scene')];
  const markers = [...root.querySelectorAll('.point')];
  const video = root.querySelector('video');
  const play = root.querySelector('.scrub button');
  const slider = root.querySelector('.scrub input');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const notes = [
    ['PEEK cage','The cage sits between two vertebrae and holds bone graft.'],
    ['Pedicle screw','The screws anchor the rod to the vertebrae.'],
    ['Connecting rod','The rod links the screws to help limit movement.'],
    ['Inside the cage','Drag the slider to turn the implant and see the graft chamber.'],
    ['Herniated disc','Drag the divider to compare the illustrated views before and after surgery.']
  ];
  function caption(index) {
    root.querySelector('.caption strong').textContent = notes[index][0];
    root.querySelector('.caption span').textContent = notes[index][1];
  }
  let active = 0;
  function highlight(i) {
    active = i;
    markers.forEach(m => m.setAttribute('aria-pressed',m===markers[i]));
    caption(i);
  }
  markers.forEach((marker,i) => marker.onclick = () => highlight(i));
  // Walk through the hardware once, giving control to visitors as soon as they interact.
  if (!reduced.matches && 'IntersectionObserver' in window) {
    let timers = [];
    const tour = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      tour.disconnect();
      timers = [1,2,0].map((i,n) => setTimeout(() => highlight(i), 3200*(n+1)));
    },{threshold:0.45});
    const stop = () => { tour.disconnect(); timers.forEach(clearTimeout); };
    for (const event of ['focusin','pointerdown','click']) root.closest('.guide').addEventListener(event,stop,{once:true});
    tour.observe(root);
  }
  const start = () => video.play().catch(() => {video.controls=true});
  views.forEach((button,i) => button.onclick = () => {
    choices.forEach((b,j) => b.setAttribute('aria-pressed',i===j));
    views.forEach((b,j) => {
      b.setAttribute('aria-pressed',i===j);
      scenes[j].hidden = i!==j;
    });
    caption(i ? i+2 : active);
    if(i===1 && !reduced.matches) start();
    else video.pause();
  });
  play.onclick = () => video.paused ? start() : video.pause();
  video.onplay = video.onpause = () => {
    play.textContent = video.paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label',video.paused ? 'Play rotation' : 'Pause rotation');
  };
  video.ontimeupdate = () => {
    if(video.duration) slider.value = 1000*video.currentTime/video.duration;
  };
  slider.oninput = () => {
    video.pause();
    video.currentTime = Number(slider.value)*12.45/1000;
  };
})();

(() => {
  const menu = document.querySelector('#menu');
  const links = document.querySelector('#links');
  function setMenu(open) {
    menu.setAttribute('aria-expanded',open);
    menu.textContent = open ? '×' : '☰';
    links.classList.toggle('open',open);
  }
  menu.onclick = () => setMenu(!links.classList.contains('open'));
  document.addEventListener('click', e => { if (e.target !== menu) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
  const dialog = document.querySelector('#cinema');
  const film = dialog.querySelector('video');
  document.querySelector('.film-launch').onclick = () => {
    document.querySelector('.scene video').pause();
    dialog.showModal();
    film.currentTime = 0;
    film.play().catch(() => {});
  };
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclose = () => film.pause();
  dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
})();
