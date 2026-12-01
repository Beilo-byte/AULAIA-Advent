'use strict';
window.ADVENT_SECONDARY=(()=>{
/* Container is owned by caller; images are the existing same-origin WebP URLs. */
function mountAdventPuzzle(host,images,{
 cols=3,rows=2,title='Reconstruïu la imatge'
}={}){
  if(!host||!Array.isArray(images)||!images.length)return ()=>{};
  if(!Number.isInteger(cols)||!Number.isInteger(rows)||cols<2||rows<2||cols*rows>16)throw TypeError('Graella no vàlida');
  const count=cols*rows, base=Array.from({length:count},(_,i)=>i);
  const make=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
  const heading=make('h3',title), tools=make('div'), label=make('label','Imatge '), pick=make('select');
  const restart=make('button','Barreja de nou'), status=make('p'), board=make('div');
  restart.type='button';status.setAttribute('role','status');board.setAttribute('role','group');board.setAttribute('aria-label','Tauler del trencaclosques');
  tools.style.cssText='display:flex;gap:.6rem;justify-content:center;align-items:center;flex-wrap:wrap';
  board.style.cssText='display:grid;gap:2px;width:min(100%,38rem);margin:.6rem auto;aspect-ratio:3/2';
  board.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
  board.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))';
  images.forEach((_,i)=>pick.add(new Option('Imatge '+(i+1),i)));
  label.append(pick); tools.append(label,restart);
  host.replaceChildren(heading,tools,board,status);
  const tiles=base.map((_,i)=>{
    const b=make('button'); b.type='button'; b.style.cssText='width:100%;height:100%;min-width:0;min-height:44px;padding:0;border:0;border-radius:2px;background-color:#203529;background-repeat:no-repeat';
    b.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%';
    b.setAttribute('aria-label','Peça a la fila '+(Math.floor(i/cols)+1)+', columna '+(i%cols+1));
    b.addEventListener('click',()=>choose(i));
    b.addEventListener('keydown',e=>{
      const delta={ArrowLeft:i%cols?-1:0,ArrowRight:i%cols<cols-1?1:0,ArrowUp:-cols,ArrowDown:cols}[e.key];
      if(delta===undefined)return;e.preventDefault();tiles[i+delta]?.focus();
    });
    board.append(b);return b;
  });
  let order=[], selected=-1,moves=0,finished=false,imageUrl='',session=0,lastFingerprint='';
  const isSolved=()=>order.every((v,i)=>v===i);
  function paint(){
    tiles.forEach((b,i)=>{
      const tile=order[i],active=selected===i;
      b.style.backgroundImage=imageUrl?'url('+JSON.stringify(imageUrl)+')':'none';
      b.style.backgroundPosition=(tile%cols*100/(cols-1))+'% '+(Math.floor(tile/cols)*100/(rows-1))+'%';
      b.style.outline=active?'3px solid #ffd36c':'';b.style.outlineOffset=active?'-3px':'';
      b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-disabled',String(finished||!imageUrl));
    });
  }
  function choose(i){
    if(finished||!imageUrl)return;
    if(selected===i){selected=-1;status.textContent='Tria una peça i després una altra per intercanviar-les.'}
    else if(selected<0){selected=i;status.textContent='Peça seleccionada. Tria amb quina la vols intercanviar.'}
    else{
      [order[i],order[selected]]=[order[selected],order[i]];selected=-1;moves++;finished=isSolved();
      status.textContent=finished?'Imatge reconstruïda! '+moves+(moves===1?' moviment.':' moviments.'):'Peces intercanviades. Moviments: '+moves+'.';
    }paint();
  }
  function shuffle(){
    order=base.slice();
    for(let i=count-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    if(isSolved()||order.join()===lastFingerprint)[order[0],order[1]]=[order[1],order[0]];
    if(isSolved())[order[1],order[2]]=[order[2],order[1]];
    lastFingerprint=order.join();selected=-1;moves=0;finished=false;
  }
  function start(reload){
    const stamp=++session;shuffle();
    status.textContent='Tria una peça i després una altra per intercanviar-les.';
    if(!reload&&imageUrl){paint();return;}
    const input=images[Number(pick.value)];let url;
    try{const u=new URL(input,document.baseURI);if(!['https:','http:','file:'].includes(u.protocol)||u.origin!==location.origin)throw Error();url=u.href}catch{imageUrl='';paint();status.textContent='Aquesta imatge no és disponible.';return;}
    imageUrl='';paint();status.textContent='Carreguem la imatge…';
    const img=new Image();
    img.onload=()=>{if(stamp!==session)return;imageUrl=url;board.style.aspectRatio=img.naturalWidth+' / '+img.naturalHeight;paint();status.textContent='Tria una peça i després una altra per intercanviar-les.';};
    img.onerror=()=>{if(stamp===session)status.textContent='No s’ha pogut carregar la imatge. Tria’n una altra o torna a barrejar.';};
    img.src=url;
  }
  restart.onclick=()=>start(false);pick.onchange=()=>start(true);start(true);
  return ()=>{session++;host.replaceChildren();};
}
function mountAdventDark(root, cards, {seconds=8}={}) {
 const add=(tag,parent,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e;};
 const rows=cards.filter(s=>s?.src&&s.label&&[s.x,s.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 root.replaceChildren();const msg=add('p',root);msg.setAttribute('role','status');
 if(!rows.length){msg.textContent='Falten escenes amb posicions comprovades.';return()=>{};}
 const board=add('div',root);board.className='advent-dark-board';Object.assign(board.style,{position:'relative',width:'min(100%, 45rem)',aspectRatio:'3 / 2',margin:'auto'});
 const img=add('img',board);Object.assign(img.style,{width:'100%',height:'100%',objectFit:'contain',display:'block'});
 const shade=add('div',board);shade.className='advent-dark-shade';Object.assign(shade.style,{position:'absolute',inset:'0',background:'#141725',outline:'2px solid #cad0dd',display:'none',cursor:'crosshair',touchAction:'manipulation'});shade.tabIndex=0;shade.setAttribute('role','button');shade.setAttribute('aria-label','Marca el lloc amb un clic o mou la creu amb les fletxes i confirma amb Retorn');
 const controls=add('div',root),hide=add('button',controls,'Apaga els llums'),retry=add('button',controls,'Torna-ho a provar'),next=add('button',controls,'Escena següent');controls.className='advent-dark-controls';for(const b of [hide,retry,next])b.type='button';
 const marks=[];let cursor=null,ix=0,phase='',timer=0,session=0,px=.5,py=.5;
 const point=(x,y,color,cross=false)=>{const el=add('span',cross?shade:board,cross?'+':'');el.setAttribute('aria-hidden','true');Object.assign(el.style,{position:'absolute',left:100*x+'%',top:100*y+'%',width:cross?'auto':'clamp(16px, 5%, 48px)',aspectRatio:cross?'auto':'1',transform:'translate(-50%,-50%)',border:cross?'0':'3px solid '+color,borderRadius:'50%',font:'bold 1.5rem system-ui',color:'#fff',pointerEvents:'none',zIndex:'2',boxShadow:cross?'none':'0 0 0 2px #152030'});return el;};
 const erase=()=>{for(const e of marks.splice(0))e.remove();cursor?.remove();cursor=null;};
 const label=()=> 'On és '+rows[ix].label+'?';
 function dark(){if(phase!=='see')return;clearTimeout(timer);phase='dark';shade.style.display='block';img.style.visibility='hidden';hide.disabled=true;msg.textContent=label()+' Marca el lloc que recordes.';px=py=.5;cursor=point(px,py,'#fff',true);shade.focus({preventScroll:true});}
 function answer(x,y){if(phase!=='dark')return;phase='result';shade.style.display='none';img.style.visibility='visible';erase();const s=rows[ix];const rx=s.rx>0?s.rx:.05,ry=s.ry>0?s.ry:.05;const ok=Math.hypot((x-s.x)/rx,(y-s.y)/ry)<=1;marks.push(point(s.x,s.y,'#1ee09e'),point(x,y,'#ffbc3e'));Object.assign(marks[0].style,{width:200*rx+'%',height:200*ry+'%',boxSizing:'border-box'});if(Math.hypot(x-s.x,y-s.y)<.025)marks[1].style.width='clamp(9px, 3%, 28px)';msg.textContent=(ok?'Sí, l’has trobat! ':'Era en un altre lloc. ')+'Verd: lloc correcte. Groc: la teva tria.';retry.focus({preventScroll:true});}
 function show(){clearTimeout(timer);erase();phase='loading';const token=++session,s=rows[ix];hide.disabled=true;shade.style.display='none';img.style.visibility='hidden';msg.textContent='Carregant l’escena '+(ix+1)+' de '+rows.length+'…';const ready=()=>{if(token!==session||phase!=='loading')return;phase='see';img.style.visibility='visible';hide.disabled=false;msg.textContent='Mira bé: '+label()+' Tens '+seconds+' segons.';timer=setTimeout(dark,seconds*1000);};img.onload=ready;img.onerror=()=>{if(token===session){phase='error';msg.textContent='No he pogut obrir aquesta escena. Prova la següent.';}};img.alt=s.alt??'Escena de cerca';img.src=s.src;if(img.complete&&img.naturalWidth)ready();}
 hide.onclick=dark;retry.onclick=show;next.onclick=()=>{ix=(ix+1)%rows.length;show();};
 shade.onclick=e=>{const b=shade.getBoundingClientRect();if(b.width&&b.height&&(e.detail>0||e.pointerType))answer((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);};
 shade.onkeydown=e=>{const d={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]}[e.key];if(d){e.preventDefault();px=Math.min(1,Math.max(0,px+d[0]));py=Math.min(1,Math.max(0,py+d[1]));cursor.style.left=100*px+'%';cursor.style.top=100*py+'%';}else if(e.key==='Enter'||e.key===' '){e.preventDefault();answer(px,py);}};
 show();return()=>{session++;clearTimeout(timer);img.onload=img.onerror=null;root.replaceChildren();};
}

const cards=[["Rudolph","rudolph",369,396,56,99],["el Pare Noel","pare-noel",1115,398,74,141],["Melcior","melcior",320,447,84,148],["Gaspar","gaspar",1109,300,64,131],["Baltasar","baltasar",1228,527,89,185],["Rudolph","parella-1",309,278,32,50],["Gaspar","parella-2",450,395,45,87],["Melcior","parella-3",1316,284,67,87],["el Pare Noel","parella-4",1439,500,77,116],["Gaspar","parella-5",369,327,55,83]].map(([label,name,x,y,rx,ry])=>({label,src:'./assets/cerca/'+name+'.webp',x:x/1536,y:y/1024,rx:rx/1536,ry:ry/1024}));
return {mount(id,host){if(id==='advent-52')return mountAdventPuzzle(host,cards.map(c=>c.src));if(id==='advent-53')return mountAdventDark(host,cards);return ()=>{};}};
})();
