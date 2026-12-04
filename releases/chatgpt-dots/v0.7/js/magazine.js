(()=>{
  document.documentElement.classList.add('js');
  const views=[...document.querySelectorAll('[data-view]')], slides=[...document.querySelectorAll('.slide')], menus=[...document.querySelectorAll('[data-slide]')], nav=[...document.querySelectorAll('[data-mode]')];
  let mode='quick',page=0;
  function render(){
    let h=location.hash.slice(1);mode=h.startsWith('slides')?'slides':h==='explore'||h.startsWith('section-')||h==='sources'?'explore':'quick';
    if(mode==='slides'){const n=Number(h.split('/')[1]);page=Number.isInteger(n)?Math.max(0,Math.min(slides.length-1,n-1)):page;}
    views.forEach(v=>v.hidden=v.dataset.view!==mode);nav.forEach(a=>{if(a.dataset.mode===mode)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    slides.forEach((s,i)=>s.hidden=i!==page);menus.forEach((m,i)=>{if(i===page)m.setAttribute('aria-current','true');else m.removeAttribute('aria-current')});
    document.querySelector('#slide-count').textContent=`${page+1} / ${slides.length}`;document.querySelector('[data-prev]').disabled=page===0;document.querySelector('[data-next]').disabled=page===slides.length-1;
    document.querySelectorAll('.explore-nav a').forEach(a=>{if(a.hash===location.hash)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    if(h.startsWith('section-')||h==='sources')requestAnimationFrame(()=>document.getElementById(h)?.scrollIntoView({block:'start'}));else window.scrollTo(0,0);
  }
  const jump=i=>{if(i>=0&&i<slides.length)location.hash=`slides/${i+1}`};
  menus.forEach(m=>m.addEventListener('click',()=>jump(+m.dataset.slide)));
  document.querySelector('[data-prev]').addEventListener('click',()=>jump(page-1));document.querySelector('[data-next]').addEventListener('click',()=>jump(page+1));
  document.addEventListener('keydown',e=>{if(mode!=='slides'||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|BUTTON|A/.test(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();jump(page+1)}if(e.key==='ArrowLeft'){e.preventDefault();jump(page-1)}});
  document.querySelector('[data-full]').addEventListener('click',async e=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('#slide-stage').requestFullscreen();}catch{e.target.textContent='전체화면 미지원'}});
  document.addEventListener('fullscreenchange',()=>document.querySelector('[data-full]').textContent=document.fullscreenElement?'전체화면 종료':'전체화면');
  document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const lab=b.closest('.prompt-lab'),text=lab.querySelector('pre').innerText,status=lab.querySelector('.copy-status');try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);status.textContent='복사되었습니다.'}catch{const r=document.createRange();r.selectNodeContents(lab.querySelector('pre'));const s=getSelection();s.removeAllRanges();s.addRange(r);status.textContent='자동 복사가 제한됩니다. 선택된 텍스트를 직접 복사하세요.'}}));
  const checks=[...document.querySelectorAll('[data-check]')];function save(){try{localStorage.setItem('mag001-checks',JSON.stringify(checks.map(c=>c.checked)))}catch{}}
  try{const stored=JSON.parse(localStorage.getItem('mag001-checks')||'[]');checks.forEach((c,i)=>c.checked=!!stored[i])}catch{}checks.forEach(c=>c.addEventListener('change',save));document.querySelector('[data-reset]').addEventListener('click',()=>{checks.forEach(c=>c.checked=false);save()});
  const mobile=matchMedia('(max-width:760px)');if(mobile.matches)document.querySelectorAll('aside details').forEach(d=>d.open=false);
  window.addEventListener('hashchange',render);render();
})();
