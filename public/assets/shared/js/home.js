// Native details and anchors work without JS. Enhance mobile menu dismissal only.
const menu=document.querySelector('.mobile-menu');
if(menu){menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>menu.removeAttribute('open')));document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false})}
