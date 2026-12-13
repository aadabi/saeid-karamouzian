(() => {
  const root = document.querySelector('.viewer');
  const views = [...root.querySelectorAll('.views button')];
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
  if (!reduced.matches) {
    const timers = [1,2,0].map((i,n) => setTimeout(() => highlight(i), 3500*(n+1)));
    const stop = () => timers.forEach(clearTimeout);
    for (const event of ['focusin','pointerdown','click']) root.addEventListener(event,stop,{once:true});
  }
  const start = () => video.play().catch(() => {video.controls=true});
  views.forEach((button,i) => button.onclick = () => {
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
