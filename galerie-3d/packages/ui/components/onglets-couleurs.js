/* ===== v34 : interface d'édition — onglets, icônes, couleurs en carrés + code RVB ===== */
(()=>{try{
const IC=MODULES.DESSINS,I=n=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';
const rtabs=$('rtabs'),setRT=t=>{rtabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.rt===t));$('cat').hidden=t!=='oeuvres';$('sf').hidden=t==='oeuvres';document.querySelectorAll('#sf .tp').forEach(p=>p.hidden=p.dataset.t!==t)};
rtabs.onclick=e=>{const b=e.target.closest('button');if(b)setRT(b.dataset.rt)};setRT('oeuvres');
function tabify(p,ico,defs){const hd=p.querySelector(':scope>b');if(hd){hd.className='ph';hd.insertAdjacentHTML('afterbegin',I(ico))}
  const bar=document.createElement('div');bar.className='ptabs';const panes=[];
  defs.forEach(([lab,ic,ids],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=I(ic)+'<span>'+lab+'</span>';const pn=document.createElement('div');pn.className='ppn';pn.dataset.pi=i;panes.push(pn);
    ids.forEach(id=>{const e=document.getElementById(id);if(!e)return;const lb=e.closest('label');pn.appendChild(lb&&p.contains(lb)?lb:e)});
    b.onclick=()=>{p.dataset.tab=i;panes.forEach((q,j)=>q.hidden=j!==i);[...bar.children].forEach((x,j)=>x.classList.toggle('on',j===i))};bar.appendChild(b)});
  p.appendChild(bar);panes.forEach(q=>p.appendChild(q));[...p.children].forEach(c=>{if(!c.matches('.ph,.ptabs,.ppn'))panes[panes.length-1].appendChild(c)});bar.firstChild.click()}
tabify($('et'),'text',[['Texte','text',['etl','etl_add','et_f','et_s','et_c','et_bo','et_it','et_al']],['Mise en page','layout',['et_b','et_nb','et_w','et_hh','et_y']],['Actions','copy',['et_im','et_if','et_dup','et_del']]]);
$('tab1').innerHTML=I('oeuvres')+'<span>Informations</span>';$('tab2').innerHTML=I('frame')+'<span>Affichage 3D</span>';$('tab3').innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="8" rx="1"/><rect x="5" y="13.5" width="14" height="8" rx="1"/></svg><span>Superposer</span>';
const act=document.createElement('div');act.className='act';[['e_vr','video'],['e_cp','copy'],['e_pp','paste'],['e_pa','paste'],['e_u','unhook'],['e_d','trash']].forEach(([id,ic])=>{const b=$(id);if(!b)return;b.insertAdjacentHTML('afterbegin',I(ic));act.appendChild(b)});$('ed').appendChild(act);
const deco={sfi:'oeuvres',pbi:'oeuvres',rtxi:'oeuvres',rsxi:'oeuvres',et_im:'oeuvres',svb:'plan',stb:'pin',str:'x',sfxb:'target',sfxr:'reset',pbr:'reset',rc:'reset',etl_add:'plus',et_dup:'copy',et_del:'trash',cd:'trash'};
Object.entries(deco).forEach(([id,ic])=>{const b=$(id);if(b)b.insertAdjacentHTML('afterbegin',I(ic))});
['e_d','et_del','cd'].forEach(id=>{const b=$(id);if(b){b.classList.add('dg');b.style.background='';b.style.color='';b.style.borderColor=''}});['stb','sfxb','svb'].forEach(id=>{const b=$(id);if(b)b.classList.add('pri')});
document.querySelectorAll('#sf label,#ed label,#et label').forEach(l=>{if(l.querySelector('input[type=checkbox]'))l.classList.add('ck')});
/* sélecteur de couleur : carrés prédéfinis + carré « personnalisée » + champs code hexadécimal et RVB */
const PAL=MODULES.PALETTE,parse=MODULES.lireCouleur;
const vd=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
function colorWidget(inp){if(inp.hidden||inp.dataset.cw)return;inp.dataset.cw=1;const lb=inp.closest('label'),box=document.createElement('div'),sw=document.createElement('div'),row=document.createElement('div'),hx=document.createElement('input'),rg=document.createElement('input');
  box.className='cw';sw.className='cws';row.className='cwr';hx.className='cwh';hx.maxLength=7;hx.placeholder='#RRGGBB';hx.title='Code hexadécimal (#RRGGBB)';hx.setAttribute('aria-label','Code hexadécimal');
  rg.className='cwg';rg.placeholder='R, V, B';rg.title='Code RVB : rouge, vert, bleu (0 à 255)';rg.setAttribute('aria-label','Code RVB');
  const fire=()=>['input','change'].forEach(t=>inp.dispatchEvent(new Event(t,{bubbles:true}))),
    sync=()=>{const v=(vd.get.call(inp)||'#000000').toLowerCase();hx.value=v;rg.value=MODULES.codeRvb(v);bt.forEach(([b,c])=>b.classList.toggle('on',c===v))},
    apply=v=>{vd.set.call(inp,v);sync();fire()},
    commit=el=>{const v=parse(el.value);if(v){if(v!==vd.get.call(inp))apply(v);else sync()}else{sync();el.classList.add('bad');setTimeout(()=>el.classList.remove('bad'),700)}};
  const bt=PAL.map(c=>{const b=document.createElement('button');b.type='button';b.className='sw2';b.style.background=c;b.title=c;b.setAttribute('aria-label',c);b.onclick=()=>apply(c);sw.appendChild(b);return [b,c]});
  [hx,rg].forEach(el=>{el.onchange=()=>commit(el);el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit(el)}e.stopPropagation()}});
  Object.defineProperty(inp,'value',{get(){return vd.get.call(inp)},set(v){vd.set.call(inp,v);sync()},configurable:true});inp.addEventListener('input',sync);
  if(lb)lb.classList.add('cl');inp.parentNode.insertBefore(box,inp);row.append(inp,hx,rg);box.append(sw,row);sync()}
document.querySelectorAll('input[type=color]').forEach(colorWidget);
}catch(err){signale('interface',err)}})();

