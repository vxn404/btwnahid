(()=>{const c=document.getElementById('stars');if(c){const x=c.getContext('2d');let w,h,dpr=Math.min(devicePixelRatio||1,2),pts=[];const resize=()=>{w=c.clientWidth;h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;x.setTransform(dpr,0,0,dpr,0,0);pts=Array.from({length:Math.min(85,Math.floor(w*h/15000))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.25+.25,a:Math.random()*.5+.12,s:Math.random()*.18+.04}))};resize();addEventListener('resize',resize);let tick=0;const draw=()=>{x.clearRect(0,0,w,h);tick++;for(const p of pts){p.y-=p.s;if(p.y<0){p.y=h;p.x=Math.random()*w}const a=p.a*(.72+.28*Math.sin(tick*.012+p.x));x.beginPath();x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fillStyle='rgba(230,230,230,'+a+')';x.fill()}requestAnimationFrame(draw)};draw()}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',b===btn));const v=btn.dataset.filter;document.querySelectorAll('.video-card').forEach(card=>card.hidden=v!=='all'&&card.dataset.channel!==v)}));})();
/* Original Btwnahid liquid wordmark effect, rebuilt from the supplied site archive. */
(()=> {
 const hero=document.querySelector('.hero'), wordEl=document.querySelector('.wordmark');
 if(!hero||!wordEl||!window.WebGLRenderingContext)return;
 const canvas=document.createElement('canvas');canvas.className='hero-canvas';canvas.setAttribute('aria-hidden','true');hero.insertBefore(canvas,wordEl);
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
 if(!gl){canvas.remove();return}
 const common=`
precision highp float;
uniform vec2 uView; uniform float uTime; uniform vec4 uTint; uniform vec2 uTintPos;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec3 sky(vec2 p){float aspect=uView.x/uView.y;vec2 q=vec2(p.x*aspect,p.y);float t=uTime*.022;vec2 w=vec2(fbm(q*1.1+t),fbm(q*1.1-t+4.7));float f=fbm(q*vec2(.85,1.5)+w*1.5+vec2(t,-t*.6));float veil=smoothstep(.27,.74,f);vec3 c=mix(vec3(.016,.023,.050),vec3(.027,.043,.098),smoothstep(0.,1.,p.y));c+=veil*vec3(.085,.145,.33)*(.35+.65*p.y);c+=veil*veil*veil*vec3(.10,.14,.22)*.5;float d=length((p-uTintPos)*vec2(aspect,1.));c+=uTint.rgb*uTint.a*exp(-d*d*2.4)*(.22+.5*f);return c;}
`;
 const frag=common+`
uniform vec2 uSize;uniform float uDpr;uniform vec2 uOffset;uniform sampler2D uText;uniform vec4 uWord;uniform vec3 uBlob[3];uniform float uIntro;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float field(vec2 p){float k=uBlob[0].z*.9+1.;float d=length(p-uBlob[0].xy)-uBlob[0].z;d=smin(d,length(p-uBlob[1].xy)-uBlob[1].z,k);d=smin(d,length(p-uBlob[2].xy)-uBlob[2].z,k);return d;}
float textAt(vec2 p){return texture2D(uText,p/uSize).a;}
vec3 inkAt(vec2 p){float y=clamp((p.y-uWord.y)/uWord.w,0.,1.);float x=(p.x-uWord.x)/uWord.z;vec3 ink=mix(vec3(.97,.985,1.),vec3(.47,.58,.80),smoothstep(.25,.95,y));float band=exp(-pow((x-y*.25-fract(uTime*.055)*2.2+.6)*4.,2.));return ink+band*.22;}
vec3 skyAt(vec2 p){vec2 v=(p+uOffset)/uView;return sky(vec2(v.x,1.-v.y));}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uDpr-gl_FragCoord.y)/uDpr;float t0=textAt(p);vec4 base=vec4(inkAt(p)*t0,t0);float d=field(p);if(d>1.5){gl_FragColor=base;return;}vec2 e=vec2(1.,0.);vec2 g=vec2(field(p+e.xy)-field(p-e.xy),field(p+e.yx)-field(p-e.yx))*.5;vec2 n=normalize(g+1e-5);float bezel=uBlob[0].z*.58;float x=clamp(-d/bezel,0.,1.);float slope=pow(1.-x,2.2);vec2 bend=-g*slope*uBlob[0].z*.62;vec3 s=skyAt(p+bend)*1.35+vec3(.012,.018,.034);vec3 ink=inkAt(p+bend);vec3 cover=vec3(0.),total=vec3(0.);for(int i=0;i<7;i++){float w=float(i)/6.;vec3 band=max(vec3(1.-2.*w,1.-abs(2.*w-1.),2.*w-1.),0.)+.22;cover+=band*textAt(p+bend*(.955+.09*w));total+=band;}vec3 col=mix(s,ink,cover/total);float facing=dot(n,normalize(vec2(-.55,-.85)));float rim=smoothstep(2.2,0.,abs(d+1.4));float glow=pow(1.-x,5.);col+=rim*(pow(max(facing,0.),2.5)*.85+pow(max(-facing,0.),3.)*.45+.07)*vec3(.86,.93,1.);col+=glow*pow(max(facing,0.),2.)*.12*vec3(.7,.82,1.);col-=glow*pow(max(-facing,0.),1.5)*.03;float a=smoothstep(.75,-.75,d);gl_FragColor=mix(base,vec4(col,1.),a);}
`;
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null}return s};
 const p=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),fs=shader(gl.FRAGMENT_SHADER,frag);if(!vs||!fs)return;
 gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(p));return}gl.useProgram(p);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(p,n),tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(v=>gl.texParameteri(gl.TEXTURE_2D,v[0],v[1]));
 let dpr=1,size={w:1,h:1},word={x:0,y:0,w:1,h:1},pointer={x:0,y:0,active:false},blobs=[0,1,2].map(()=>({x:0,y:0,vx:0,vy:0})),start=0,last=0,raf=0,visible=true,stopped=false,initialized=false;
 const targets=t=>{const cx=wordBoxData.x+wordBoxData.w/2,cy=wordBoxData.y+wordBoxData.h/2,first=pointer.active?{x:pointer.x,y:pointer.y}:{x:cx+Math.sin(.26*t+Math.PI/2)*word.w*.42,y:cy+Math.sin(.41*t-Math.PI/2)*word.h*.1+.02*word.h},h=word.h,stretch=.58+.24*(.5+.5*Math.sin(.9*t));return [first,{x:first.x+Math.cos(.5*t)*h*stretch,y:first.y+Math.sin(.63*t)*h*.23},{x:first.x-Math.cos(.37*t+1)*h*(stretch+.13),y:first.y-Math.sin(.52*t)*h*.27}]};
 const resize=()=>{const hr=hero.getBoundingClientRect(),wr=wordEl.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);size={w:hr.width,h:hr.height};canvas.width=Math.round(hr.width*dpr);canvas.height=Math.round(hr.height*dpr);gl.viewport(0,0,canvas.width,canvas.height);const cs=getComputedStyle(wordEl),font=parseFloat(cs.fontSize),off=document.createElement('canvas');off.width=canvas.width;off.height=canvas.height;const ctx=off.getContext('2d');ctx.scale(dpr,dpr);ctx.font=cs.fontWeight+' '+font+'px '+cs.fontFamily;ctx.letterSpacing=cs.letterSpacing;ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';const m=ctx.measureText(wordEl.textContent),ascent=Number.isFinite(m.actualBoundingBoxAscent)?m.actualBoundingBoxAscent:font*.78,descent=Number.isFinite(m.actualBoundingBoxDescent)?m.actualBoundingBoxDescent:font*.22,baseline=wr.top-hr.top+(wr.height+ascent-descent)/2;ctx.fillText(wordEl.textContent,wr.left-hr.left,baseline);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,off);wordBox={};wordBoxData={x:wr.left-hr.left,y:baseline-ascent,w:wr.width,h:ascent+descent};word=wordBoxData;targets(0).forEach((v,i)=>Object.assign(blobs[i],v,{vx:0,vy:0}));};
 let wordBox={},wordBoxData={x:0,y:0,w:1,h:1};
 const frame=now=>{raf=0;if(stopped||!initialized||!visible||document.hidden)return;const t=now/1000,dt=Math.min(.033,t-last);last=t;const intro=1-Math.pow(1-Math.min(1,(t-start)/1.6),3),settle=1-Math.pow(1-Math.min(1,Math.max(0,t-start-.5)/1.8),4);targets(Math.max(0,t-start)).forEach((v,i)=>{const b=blobs[i],spring=[26,17,11][i],drag=[8.5,6.4,5.2][i];b.vx+=((v.x-b.x)*spring-b.vx*drag)*dt;b.vy+=((v.y-b.y)*spring-b.vy*drag)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt});const hr=hero.getBoundingClientRect();gl.uniform2f(U('uSize'),size.w,size.h);gl.uniform1f(U('uDpr'),dpr);gl.uniform2f(U('uOffset'),hr.left,hr.top);gl.uniform2f(U('uView'),innerWidth,innerHeight);gl.uniform1f(U('uTime'),t);gl.uniform1f(U('uIntro'),intro);gl.uniform4f(U('uTint'),0,0,0,0);gl.uniform2f(U('uTintPos'),.5,.5);gl.uniform4f(U('uWord'),word.x,word.y,word.w,word.h);gl.uniform3fv(U('uBlob[0]'),new Float32Array(blobs.flatMap((b,i)=>[b.x,b.y,[.42,.25,.17][i]*word.h*settle])));gl.drawArrays(gl.TRIANGLES,0,3);if(hero.dataset.liquid!=='on')hero.dataset.liquid='on';if(visible&&!document.hidden&&!stopped)raf=requestAnimationFrame(frame)};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();delete hero.dataset.liquid;cancelAnimationFrame(raf);raf=0});
 const onMove=e=>{if(e.pointerType!=='mouse')return;const r=hero.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;pointer.active=pointer.y>word.y-.35*word.h&&pointer.y<word.y+1.15*word.h&&pointer.x>word.x-.5*word.h&&pointer.x<word.x+word.w+.5*word.h};const onLeave=()=>pointer.active=false;
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(initialized&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);else{cancelAnimationFrame(raf);raf=0}});observer.observe(hero);
 const onVisibility=()=>{if(document.hidden||!visible){cancelAnimationFrame(raf);raf=0}else if(initialized&&!raf)raf=requestAnimationFrame(frame)};
 document.addEventListener('visibilitychange',onVisibility);hero.addEventListener('pointermove',onMove);hero.addEventListener('pointerleave',onLeave);const ro=new ResizeObserver(()=>{resize();});ro.observe(hero);document.fonts.ready.then(()=>{if(stopped)return;resize();start=last=performance.now()/1000;initialized=true;if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)});
 window.addEventListener('beforeunload',()=>{stopped=true;cancelAnimationFrame(raf);observer.disconnect();ro.disconnect()},{once:true});
})();

/* Live public profile pictures: the API refreshes Instagram, TikTok and Facebook
   metadata on the same origin; Discord keeps its public ID lookup. */
(()=>{
 const images=[...document.querySelectorAll('img[data-social-avatar]')];
 if(!images.length)return;
 const placeholder='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect width=%22100%22 height=%22100%22 rx=%2250%22 fill=%22%23181818%22/%3E%3Ccircle cx=%2250%22 cy=%2237%22 r=%2217%22 fill=%22%23888888%22/%3E%3Cpath d=%22M18 91c2-22 14-33 32-33s30 11 32 33%22 fill=%22%23888888%22/%3E%3C/svg%3E';
 const refreshImage=async(img)=>{
  const platform=img.dataset.socialAvatar;
  if(!['instagram','tiktok','facebook'].includes(platform))return;
  try{
   const response=await fetch('/api/avatar?platform='+encodeURIComponent(platform),{cache:'no-store',headers:{Accept:'application/json'}});
   if(!response.ok)throw new Error('Avatar refresh unavailable');
   const data=await response.json();
   if(data.image&&data.image!==img.dataset.currentAvatar){
    img.dataset.currentAvatar=data.image;
    img.src=data.image;
   }
  }catch(error){/* Keep the last known working profile image. */}
 };
 images.forEach(img=>{
  if(img.dataset.socialAvatar==='discord'){
   const id=img.dataset.discordUserId;let busy=false,lastHash='';
   async function refreshDiscord(){
    if(busy)return;busy=true;
    try{
     const response=await fetch('https://pfpgrab.com/api/v1/users/'+encodeURIComponent(id)+'?size=128',{cache:'no-store',headers:{Accept:'application/json'}});
     const profile=await response.json();if(!response.ok)throw new Error('Discord avatar unavailable');
     const avatar=profile&&profile.avatar;
     if(avatar&&avatar.url&&avatar.hash!==lastHash){lastHash=avatar.hash;img.src=avatar.url;img.alt=(profile.display_name||profile.username||'Discord')+' profile picture';}
     else if(avatar&&avatar.is_default&&avatar.url)img.src=avatar.url;
    }catch(error){if(!img.dataset.avatarLoaded)img.src=placeholder;}
    finally{busy=false;}
   }
   img.addEventListener('load',()=>{img.dataset.avatarLoaded='1';});
   refreshDiscord();window.setInterval(refreshDiscord,11*60*1000);
   return;
  }
  img.addEventListener('error',()=>{if(!img.dataset.avatarFailed){img.dataset.avatarFailed='1';img.src=placeholder;}});
  refreshImage(img);
  window.setInterval(()=>{if(!document.hidden)refreshImage(img);},5*60*1000);
 });
})();
/* Saved avatar overrides: manual choices always take priority over live profile lookups. */
(()=>{
 let overrides={};
 const apply=()=>{
  const map={website:document.querySelector('.hero-pfp img'),instagram:document.querySelector('[data-social-avatar="instagram"]'),discord:document.querySelector('[data-social-avatar="discord"]'),tiktok:document.querySelector('[data-social-avatar="tiktok"]'),facebook:document.querySelector('[data-social-avatar="facebook"]')};
  Object.entries(map).forEach(([key,img])=>{const src=overrides[key];if(img&&src&&img.getAttribute('src')!==src)img.src=src;});
 };
 fetch('/avatar-overrides.json?v='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(data=>{overrides=data||{};apply();const observer=new MutationObserver(apply);document.querySelectorAll('.hero-pfp img,[data-social-avatar]').forEach(img=>observer.observe(img,{attributes:true,attributeFilter:['src']}));}).catch(()=>{});
})();
