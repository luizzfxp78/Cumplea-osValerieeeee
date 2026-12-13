'use strict';
const $=id=>document.getElementById(id);
// ========== PERSONALIZA AQUÍ LOS TEXTOS Y ARCHIVOS ==========
const config={
  // Nombre de la cumpleañera (opcional).
  name: '',
  // Fecha real: por ejemplo, '2027-01-01T00:00:00-05:00'. Vacío = prueba de 5 segundos.
  date: '',
  // Escribe tu carta entre las comillas invertidas. Puedes usar varios párrafos.
  letter: `Que las velas sean infinitas,  
y el pastel,  
tu favorito.

Que cada vez que mires el reloj,  
tu sonrisa ilumine el momento,  
y encuentres una razón para ser feliz  
en cada segundo de tu día.

Desde la distancia,  
que mis abrazos te lleguen con el viento,  
acompañados de la inmensa gratitud  
que siento por haber coincidido contigo  
en esta pequeña inmensidad llamada vida.

No pretendo romper la línea frágil que nos separa,  
pues hay sentimientos que no necesitan cercanía  
para seguir siendo hermosos.

Pero hoy, con todo el cariño que habita en mí,  
le hablaré al universo,  
pidiéndole que te conceda lo más hermoso  
que la vida pueda ofrecerte,  
que tus sueños encuentren su camino  
y que nunca te falten motivos para sonreír.

Que, si alguna vez paso por tu mente,  
sea un recuerdo cálido, dulce y delicado,  
capaz de dibujar en tu rostro una sonrisa,  
así como tu presencia lo hace en el mío.

Y, si pasas por la mía,  
sonreiré agradecido por haberte conocido,  
por cada momento compartido,  
por la felicidad que despierta tu existencia  
y por esa bonita manera que tienes  
de hacer un poco más hermoso mi mundo,  
incluso desde la distancia.

Hoy no podría desearte menos  
que toda la felicidad que tu presencia  
ha sabido regalarle a mi vida.

Qué bonito que existas,  
qué fortuna haberte conocido  
y qué alegría poder celebrar un año más de tu vida.

¡Feliz cumpleañosssssss, te quiero mucho valiii! ♡`,
  // Mensaje de la pantalla de deseos.
  wish: `Deseo de todo corazón que seas muy feliz, que nunca te falte amor ni motivos para sonreír, que poco a poco cumplas cada uno de tus sueños y que esta nueva etapa de tu vida esté llena de momentos bonitos. Nunca olvides lo especial que eres y lo mucho que vales, gracias por dejarme ser parte de tu vida y permitirme compartir tantos momentos contigo, espero poder seguir a tu lado, celebrando tus logros, acompañándote en los días difíciles y creando muchos más recuerdos juntos. ¡Feliz cumpleaños, niña de los ojitos bonitos! ♡`,
  // Para activar tu video o música, escribe la ruta indicada en LEEME.txt.
  video: 'videos/WhatsApp Video 2026-12-12 at 10.21.06 PM.mp4', // 'videos/dedicatoria.mp4'
  musica: 'audio/Wonderwall — Oasis  Sub. Español  Lyrics.mp3', // 'audio/musica.mp3'
};
// ========== FIN DE LA PERSONALIZACIÓN ==========
let current='countdown',transitioning=false,deadline=0,letterTimer=0,endingTimer=0,previewTimer=0,previewSeconds=0,photoIndex=0,toastTimer=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const captions=['El comienzo de todo','Mi lugar favorito','Contigo, siempre','Pequeños detalles','Un día inolvidable','Nuestro mundo','Juntos es mejor','Una sonrisa tuya','Mi mejor recuerdo','Por más aventuras','Por siempre tú'];
// Rutas fijas: reemplaza los JPG por tus fotos conservando los nombres.
const fotosPortada = Array.from({length:6}, (_,i)=>`imagenes/portada/portada_${String(i+1).padStart(2,'0')}.jpeg`);
const fotosRecuerdos = Array.from({length:11}, (_,i)=>`imagenes/recuerdos/recuerdo_${String(i+1).padStart(2,'0')}.jpeg`);
const portadaVideo = 'imagenes/video/portada_video.jpeg';
function art(ruta, descripcion, eager=false){
  const im=document.createElement('img'); im.className='photo-art'; im.src=ruta; im.alt=descripcion; im.decoding='async';
  im.loading=eager?'eager':'lazy';
  im.addEventListener('error',()=>{const placeholder=document.createElement('div');placeholder.className='photo-art foto-faltante';placeholder.setAttribute('role','img');placeholder.setAttribute('aria-label',descripcion);placeholder.textContent='♡';im.replaceWith(placeholder)},{once:true});
  return im;
}
function renderPhotos(){
  const g=$('gallery'),f=$('floating-photos');g.replaceChildren();f.replaceChildren();
  fotosRecuerdos.forEach((ruta,i)=>{const b=document.createElement('button');b.className='polaroid';b.style.setProperty('--i',i);b.style.setProperty('--angle',`${[-6,3,-3,7,-4,4,-5,3,-3,6,-4][i]}deg`);b.setAttribute('aria-label',`Ampliar foto ${i+1}: ${captions[i]}`);b.append(art(ruta,captions[i]));const c=document.createElement('span');c.className='caption';c.textContent=captions[i];b.append(c);b.addEventListener('click',()=>showPhoto(i));g.append(b)});
  fotosPortada.forEach((ruta,i)=>{const x=document.createElement('div');x.className='floating';x.append(art(ruta,`Recuerdo de portada ${i+1}`));f.append(x)});
  $('slideshow').replaceChildren(art(portadaVideo,'Portada del video',true));
}
function showPhoto(i){const count=fotosRecuerdos.length;photoIndex=(i+count)%count;$('large-photo').replaceChildren(art(fotosRecuerdos[photoIndex],captions[photoIndex],true));$('photo-caption').textContent=captions[photoIndex];if(!$('photo-dialog').open)$('photo-dialog').showModal()}
$('photo-close').onclick=()=>$('photo-dialog').close();$('photo-prev').onclick=()=>showPhoto(photoIndex-1);$('photo-next').onclick=()=>showPhoto(photoIndex+1);$('photo-dialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showPhoto(photoIndex-1);if(e.key==='ArrowRight')showPhoto(photoIndex+1)});
function notify(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3200)}
function setDeadline(){deadline=config.date?new Date(config.date).getTime():Date.now()+5000;if(!Number.isFinite(deadline))deadline=Date.now()+5000;updateClock()}
function updateClock(){const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));let n=remaining;const d=Math.floor(n/86400);n%=86400;const h=Math.floor(n/3600);n%=3600;const m=Math.floor(n/60),s=n%60;[d,h,m,s].forEach((v,i)=>{const el=$(['days','hours','minutes','seconds'][i]),val=String(v).padStart(2,'0');if(el.textContent!==val){el.textContent=val;if(!reduced){el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick')}}});$('start').disabled=remaining>0;$('start').classList.toggle('outline',remaining>0);$('start').innerHTML=remaining>0?'✧ &nbsp; ESPERA LA SORPRESA &nbsp; ✧':'♡ &nbsp; ABRE TU SORPRESA &nbsp; ♡';$('count-note').textContent=remaining>0?'✦  Un poquito más...  ♡':'¡Ha llegado tu día especial!  ♡'}
setInterval(updateClock,200);
function stopScene(id){if(id==='letter')clearInterval(letterTimer);if(id==='ending')clearInterval(endingTimer);if(id==='moment'){$('video').pause();stopPreview()}}
function go(id){if(transitioning||id===current)return;transitioning=true;const old=$(current);stopScene(current);old.classList.add('leaving');setTimeout(()=>{old.classList.remove('active','leaving');current=id;$(id).classList.add('active');window.scrollTo(0,0);const h=$(id).querySelector('[tabindex="-1"]');if(h)h.focus({preventScroll:true});transitioning=false;if(id==='letter')startLetter();if(id==='ending'){startEnding();burst(width/2,height*.45,40);}if(id==='gift'){$('open-gift').classList.remove('open');$('open-gift').disabled=false}},reduced?0:430)}
document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>go(b.dataset.next));$('start').onclick=()=>go('gift');$('open-gift').onclick=()=>{const b=$('open-gift');b.disabled=true;b.classList.add('open');burst();setTimeout(()=>go('cover'),reduced?0:950)};
function actualLetter(){return config.letter.replace(/MI AMOR/g,config.name?config.name.toUpperCase():'MI AMOR')}
function finishLetter(){clearInterval(letterTimer);$('letter-text').classList.remove('typing');$('letter-text').textContent=actualLetter();$('skip-letter').hidden=true;$('letter-next').hidden=false}
function startLetter(){clearInterval(letterTimer);$('letter-scroll').scrollTop=0;$('letter-text').textContent='';$('letter-text').classList.add('typing');$('skip-letter').hidden=false;$('letter-next').hidden=true;if(reduced){finishLetter();return}const chars=Array.from(actualLetter());let i=0;letterTimer=setInterval(()=>{i+=1;$('letter-text').textContent=chars.slice(0,i).join('');$('letter-scroll').scrollTop=$('letter-scroll').scrollHeight;if(i>=chars.length)finishLetter()},60)}
$('skip-letter').onclick=()=>{finishLetter();$('letter-scroll').scrollTop=0};
function startEnding(){const words=['¡Feliz cumpleaños!',config.name?`Con todo mi amor, ${config.name}`:'Con todo mi amor','Hoy y siempre'];let w=0,at=words[0].length,back=true,ticks=0;$('ending-title').textContent=words[0];if(reduced)return;endingTimer=setInterval(()=>{if(ticks>0){ticks--;return}if(back){at--;if(at<=0){at=0;back=false;w=(w+1)%words.length}}else{at++;if(at>=words[w].length){at=words[w].length;back=true;ticks=22}}$('ending-title').textContent=words[w].slice(0,at)||'♡'},100);ticks=22}
$('replay').onclick=()=>{setDeadline();go('countdown')};
function stopPreview(){clearInterval(previewTimer);previewTimer=0;$('preview-play').textContent='▶';document.querySelector('.video-overlay').classList.remove('playing')}
function renderPreview(){const i=Math.floor(previewSeconds/2)%fotosRecuerdos.length;$('slideshow').replaceChildren(art(fotosRecuerdos[i],captions[i],true));$('preview-time').textContent=`0:${String(previewSeconds).padStart(2,'0')}`;$('preview-progress').style.width=`${previewSeconds/15*100}%`}
$('preview-play').onclick=()=>{if(previewTimer){stopPreview();return}if(previewSeconds>=15)previewSeconds=0;renderPreview();$('preview-play').textContent='Ⅱ';document.querySelector('.video-overlay').classList.add('playing');previewTimer=setInterval(()=>{previewSeconds++;renderPreview();if(previewSeconds>=15)stopPreview()},1000)};
const music=$('music');
function musicUI(){const playing=!music.paused;$('music-label').textContent=playing?'MÚSICA ACTIVADA':'MÚSICA DESACTIVADA';$('music-toggle').setAttribute('aria-label',playing?'Pausar música':'Activar música');$('music-icon').textContent=playing?'♫':'♪'}
$('music-toggle').onclick=async()=>{try{if(music.paused)await music.play();else music.pause()}catch(e){notify('No se pudo reproducir la música.')}musicUI()};
music.addEventListener('play',musicUI);music.addEventListener('pause',musicUI);

function prepareMedia() {

    // Reproducir música desde el inicio de la página
    if (config.musica) {

        music.src = config.musica;
        music.autoplay = true;
        music.loop = true;
        music.muted = false;
        music.volume = 0.5;

        $('music-toggle').hidden = false;

        // Iniciar música con el primer toque si está bloqueada
        function iniciarMusica(evento) {

            eliminarEventos();

            if (evento.target.closest('#music-toggle')) {
                return;
            }

            music.play().then(musicUI).catch(musicUI);
        }

        function eliminarEventos() {
            document.removeEventListener(
                'click', iniciarMusica, true
            );
        }

        document.addEventListener(
            'click', iniciarMusica, true
        );

        // Intentar reproducir inmediatamente
        music.play().then(() => {
            eliminarEventos();
            musicUI();
        }).catch(() => {
            musicUI();
        });
    }

    // Configuración del video
    if (config.video) {

        const v = $('video');

        v.addEventListener('error', () => {
            v.hidden = true;
            $('video-placeholder').hidden = false;
        }, { once: true });

        v.src = config.video;
        v.hidden = false;
        $('video-placeholder').hidden = true;
    }
}

// Brillos y corazones animados: velocidades independientes de los FPS.
const canvas=$('stars'),ctx=canvas.getContext('2d');let width,height,particles=[],sparks=[],lastTime=0,frameId=0;
const rand=(a,b)=>a+Math.random()*(b-a);
function resize(){const ratio=Math.min(devicePixelRatio||1,1.5);width=innerWidth;height=innerHeight;canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);particles=Array.from({length:Math.min(76,Math.floor(width*height/12500)+18)},(_,i)=>({x:rand(0,width),y:rand(0,height),r:rand(.5,2.1),a:rand(.17,.65),phase:rand(0,7),speed:rand(5,18),heart:i%13===0,red:i%4===0}))}
function heartShape(x,y,r){ctx.beginPath();ctx.moveTo(x,y+r*.8);ctx.bezierCurveTo(x-r*1.5,y-r*.2,x-r*.9,y-r*1.05,x,y-r*.45);ctx.bezierCurveTo(x+r*.9,y-r*1.05,x+r*1.5,y-r*.2,x,y+r*.8);ctx.fill()}
function burst(x=width/2,y=height/2,count=80){if(reduced)return;for(let i=0;i<count;i++){const angle=rand(0,Math.PI*2),speed=rand(65,250);sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-45,life:rand(.85,1.35),r:rand(2,6),heart:i%3===0,color:['#a92d43','#d99a8e','#fff6dd','#7e2038'][i%4],rot:rand(-1,1),spin:rand(-2,2)})}}
function draw(t){if(document.hidden){lastTime=0;return}const dt=lastTime?Math.min((t-lastTime)/1000,.04):.016;lastTime=t;ctx.clearRect(0,0,width,height);for(const p of particles){if(!reduced){p.y-=p.speed*dt;p.x+=Math.sin(t/1900+p.phase)*8*dt;if(p.y<-12){p.y=height+12;p.x=rand(0,width)}if(p.x>width+12)p.x=-12;if(p.x<-12)p.x=width+12}ctx.globalAlpha=p.a*(.72+.28*Math.sin(t/1600+p.phase));ctx.fillStyle=p.red?'#a92d43':'#fffdf5';if(p.heart){heartShape(p.x,p.y,p.r*2)}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();if(p.r>1.8){ctx.strokeStyle='#fffdf5';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(p.x-3.5,p.y);ctx.lineTo(p.x+3.5,p.y);ctx.moveTo(p.x,p.y-3.5);ctx.lineTo(p.x,p.y+3.5);ctx.stroke()}}}for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.life-=dt;p.rot+=p.spin*dt;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=Math.max(0,Math.min(1,p.life*1.6));ctx.fillStyle=p.color;if(p.heart)heartShape(0,0,p.r);else{ctx.beginPath();ctx.arc(0,0,p.r*.55,0,Math.PI*2);ctx.fill()}ctx.restore()}ctx.globalAlpha=1;sparks=sparks.filter(p=>p.life>0);if(!reduced)frameId=requestAnimationFrame(draw)}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frameId);lastTime=0;if(!document.hidden&&!reduced)frameId=requestAnimationFrame(draw)});window.addEventListener('resize',()=>{resize();if(reduced)draw(0)});resize();frameId=requestAnimationFrame(draw);renderPhotos();$('wish-text').textContent=config.wish;setDeadline();prepareMedia();
