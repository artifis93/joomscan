/* Choisir un espace */
{const arc=(n,a0,a1,r)=>[...Array(n+1).keys()].map(i=>{const a=a0+(a1-a0)*i/n;return [Math.cos(a)*r,Math.sin(a)*r]});
 const SP=[['Rectangle',null],['Carrée',[[-4,-4],[4,-4],[4,4],[-4,4]]],['Ronde',arc(36,0,2*Math.PI,6).slice(0,36)],['Demi-ronde',arc(18,0,Math.PI,6)],
  ['En L',[[-6,-4],[2,-4],[2,0],[6,0],[6,4],[-6,4]]],['En T',[[-6,-4],[6,-4],[6,0],[2,0],[2,4],[-2,4],[-2,0],[-6,0]]],
  ['À renforcements',[[-6,-4],[-3.4,-4],[-3.4,-3.4],[-2.6,-3.4],[-2.6,-4],[2.6,-4],[2.6,-3.4],[3.4,-3.4],[3.4,-4],[6,-4],[6,4],[3.4,4],[3.4,3.4],[2.6,3.4],[2.6,4],[-2.6,4],[-2.6,3.4],[-3.4,3.4],[-3.4,4],[-6,4]]]];
 const g=$('spg');SP.forEach(([nm,pl])=>{const d=document.createElement('div'),c=document.createElement('canvas');c.width=300;c.height=180;d.className='cd';d.append(c,document.createTextNode(nm));g.append(d);
  const x=c.getContext('2d'),P=pl||[[-6,-4],[6,-4],[6,4],[-6,4]];x.fillStyle='#eee';x.strokeStyle='#444';x.lineWidth=3;x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](150+p[0]*20,90+p[1]*20));x.closePath();x.fill();x.stroke();
  d.onclick=()=>{poserPlan(pl?pl.map(p=>p.slice()):null);$('spm').classList.remove('on')}});
 ['#e2e2e2','#f4f4f2','#cfd2d6','#e6dccb','#c9d3c3','#b9c4d0','#d8b9b0','#6b6f75'].forEach(cl=>{const i=document.createElement('i');i.style.background=cl;i.title=cl;i.onclick=()=>{SALLE.geo.E.forEach((_,k)=>{const q=sf(k);q.c=cl;applySurf(k)});loadSurf()};$('sps').append(i)});
 $('spb').onclick=()=>$('spm').classList.add('on');$('spx').onclick=()=>$('spm').classList.remove('on');$('spm').onclick=e=>{if(e.target.id==='spm')$('spm').classList.remove('on')}}
