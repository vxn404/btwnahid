(()=>{const c=document.getElementById('stars');if(c){const x=c.getContext('2d');let w,h,dpr=Math.min(devicePixelRatio||1,2),pts=[];const resize=()=>{w=c.clientWidth;h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;x.setTransform(dpr,0,0,dpr,0,0);pts=Array.from({length:Math.min(85,Math.floor(w*h/15000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.25+.25,a:Math.random()*.5+.12,s:Math.random()*.18+.04}))};resize();addEventListener('resize',resize);let tick=0;const draw=()=>{x.clearRect(0,0,w,h);tick++;for(const p of pts){p.y-=p.s;if(p.y<0){p.y=h;p.x=Math.random()*w}const a=p.a*(.72+.28*Math.sin(tick*.012+p.x));x.beginPath();x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fillStyle='rgba(196,216,255,'+a+')';x.fill()}requestAnimationFrame(draw)};draw()}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b===btn));const v=btn.dataset.filter;document.querySelectorAll('.video-card').forEach(card=>card.hidden=v!=='all'&&card.dataset.channel!==v)}));})();

/* Stable single-name water bead. The HTML wordmark remains visible at all times. */
(()=> {
 const hero=document.querySelector('.hero');
 const word=document.querySelector('.wordmark');
 if(!hero||!word)return;
 let bead=hero.querySelector('.liquid-drop');
 if(!bead){bead=document.createElement('span');bead.className='liquid-drop';bead.setAttribute('aria-hidden','true');hero.appendChild(bead);}
 const place=()=>{
   const hr=hero.getBoundingClientRect(), wr=word.getBoundingClientRect();
   const width=Math.max(42,Math.min(62,wr.height*.48));
   bead.style.width=width+'px';
   bead.style.left=(wr.left-hr.left)+'px';
   bead.style.top=(wr.top-hr.top-22)+'px';
   bead.style.setProperty('--drop-travel',Math.max(0,wr.width-width)+'px');
 };
 place();
 if(document.fonts?.ready)document.fonts.ready.then(place);
 if('ResizeObserver' in window){const ro=new ResizeObserver(place);ro.observe(hero);ro.observe(word);}
 window.addEventListener('resize',place,{passive:true});
})();
