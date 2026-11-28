const $ = id => document.getElementById(id);
const original = [1,1,2,-1], terminos = [5,1];
let turno=0, paso=0, ocupado=false;
const reducido=matchMedia('(prefers-reduced-motion: reduce)').matches;
const duracion=ms=>reducido?0:ms*Number($('velocidad').value);
const esperar=ms=>new Promise(r=>setTimeout(r,duracion(ms)));
function botones(valor){ocupado=valor;$('animar').disabled=valor||paso===6;$('siguiente').disabled=valor||paso===6;}
function reiniciar(){
  turno++;paso=0;botones(false);
  document.querySelectorAll('.voladora').forEach(n=>n.remove());
  ['A','X','Y'].forEach(id=>{
    $(id).replaceChildren();
    original.forEach(v=>{const c=document.createElement('span');c.className='celda';c.textContent=v;$(id).append(c);});
    $('cuenta'+id).textContent='Esperando el cálculo…';
    $('panel'+id).classList.remove('activo');
  });
  $('estado').textContent='Pulsa «Animar todo» o avanza con «Siguiente paso».';
  $('respuesta').textContent='Primero calcularemos Δ, Δₓ y Δᵧ.';
  $('verificacion').textContent='';$('solucion').classList.remove('activo','final');
}
function linea(id,i,j,color){
  const matriz=$(id), celdas=matriz.querySelectorAll('.celda');
  let svg=matriz.querySelector('svg');
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');matriz.append(svg);}
  const rect=matriz.getBoundingClientRect(), a=celdas[i].getBoundingClientRect(),b=celdas[j].getBoundingClientRect();
  const l=document.createElementNS(svg.namespaceURI,'line');
  Object.entries({x1:a.x+a.width/2-rect.x,y1:a.y+a.height/2-rect.y,x2:b.x+b.width/2-rect.x,y2:b.y+b.height/2-rect.y,stroke:color}).forEach(([k,v])=>l.setAttribute(k,v));
  svg.append(l);
}
async function calcular(id,nombre,t){
  const c=[...$(id).querySelectorAll('.celda')],v=c.map(n=>Number(n.textContent));
  $('panel'+id).classList.add('activo');
  $('estado').textContent=`Calculamos ${nombre}: producto de la diagonal principal menos producto de la otra diagonal.`;
  c[0].classList.add('principal');c[3].classList.add('principal');linea(id,0,3,'#ffc56e');
  const p=v[0]*v[3], q=v[1]*v[2];
  $('cuenta'+id).innerHTML=`(${v[0]}) × (${v[3]}) = ${p}`;
  await esperar(1300);if(t!==turno)return;
  c[1].classList.add('secundaria');c[2].classList.add('secundaria');linea(id,1,2,'#a9a1ff');
  $('cuenta'+id).innerHTML+=`<br>(${v[1]}) × (${v[2]}) = ${q}`;
  await esperar(1300);if(t!==turno)return;
  $('cuenta'+id).innerHTML+=`<br><b>${nombre} = ${p} − (${q}) = ${p-q}</b>`;
  if(id==='A')$('cuentaA').innerHTML+='<br>Δ ≠ 0: hay una solución única.';
}
async function reemplazar(id,col,t){
  $('panel'+id).classList.add('activo');
  $('estado').textContent=`Reemplazamos la columna de ${col===0?'x':'y'} por el vector b = (5, 1).`;
  const c=$(id).querySelectorAll('.celda'), fuentes=$('b').children;
  await Promise.all(terminos.map(async(v,i)=>{
    const destino=c[i*2+col], a=fuentes[i].getBoundingClientRect(), b=destino.getBoundingClientRect();
    destino.classList.add('reemplazo');
    const clon=document.createElement('span');clon.className='celda voladora';clon.textContent=v;
    Object.assign(clon.style,{left:a.x+'px',top:a.y+'px',width:a.width+'px',height:a.height+'px'});document.body.append(clon);
    await clon.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${b.x-a.x}px,${b.y-a.y}px) scale(1)`}],{duration:duracion(1400),delay:duracion(i*250),easing:'ease-in-out',fill:'forwards'}).finished;
    clon.remove();if(t===turno)destino.textContent=v;
  }));
}
async function avanzar(t){
  if(paso===0)await calcular('A','Δ',t);
  else if(paso===1)await reemplazar('X',0,t);
  else if(paso===2)await calcular('X','Δₓ',t);
  else if(paso===3)await reemplazar('Y',1,t);
  else if(paso===4)await calcular('Y','Δᵧ',t);
  else if(paso===5){
    $('estado').textContent='Dividimos cada determinante por Δ y comprobamos la solución.';
    $('solucion').classList.add('activo','final');
    $('respuesta').innerHTML='x = Δₓ / Δ = (−6) / (−3) = <b>2</b><br>y = Δᵧ / Δ = (−9) / (−3) = <b>3</b>';
    $('verificacion').textContent='Comprobación: 2 + 3 = 5 ✓ · 2(2) − 3 = 1 ✓';
  }
  if(t===turno)paso++;
}
$('siguiente').onclick=async()=>{if(ocupado)return;const t=turno;botones(true);await avanzar(t);if(t===turno)botones(false);};
$('animar').onclick=async()=>{if(ocupado)return;const t=turno;botones(true);while(paso<6&&t===turno){await avanzar(t);await esperar(600);}if(t===turno)botones(false);};
$('reiniciar').onclick=reiniciar;
reiniciar();
