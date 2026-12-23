/* ===== v35 : table (mobilier) ===== */
const tbF=()=>selC&&selC.k==='t'?selC:null;
function tbLoad(){const c=tbF();if(!c)return;$('tb_s').value=c.sh;$('tb_w').value=Math.round(c.tw*100);$('tb_d').value=Math.round(c.td*100);$('tb_h').value=Math.round(c.th*100);$('tb_b').value=c.bs;
  $('tb_tc').value=c.tc;$('tb_tt').value=c.tt;$('tb_bc').value=c.bc;$('tb_bt').value=c.bt;$('tb_wl').firstChild.textContent=c.sh==='round'?'Diamètre (cm)':'Largeur (cm)';$('tb_dl').hidden=c.sh==='round'}
function tbApply(fn){const c=tbF();if(!c)return;fn(c);buildChairs();selChair(c)}
$('tb_s').onchange=e=>tbApply(c=>{c.sh=e.target.value;if(c.sh==='rect'&&Math.abs(c.td-c.tw)<.01)c.td=Math.max(.5,c.tw*.6)});
[['tb_w','tw',30,400],['tb_d','td',30,400],['tb_h','th',20,120]].forEach(([id,k,a,b])=>$(id).onchange=e=>tbApply(c=>{c[k]=Math.max(a,Math.min(b,+e.target.value||a))/100}));
$('tb_b').onchange=e=>tbApply(c=>{c.bs=e.target.value});
[['tb_tc','tc'],['tb_bc','bc']].forEach(([id,k])=>$(id).oninput=e=>tbApply(c=>{c[k]=e.target.value}));
[['tb_tt','tt'],['tb_bt','bt']].forEach(([id,k])=>$(id).onchange=e=>tbApply(c=>{c[k]=e.target.value}));
$('tb_del').onclick=()=>$('cd').click();
$('tb_dup').onclick=()=>{const c=tbF();if(!c)return;const n={...c,id:'c'+Date.now(),x:c.x+.6,z:c.z+.6};delete n._n;chairs.push(n);buildChairs();selChair(n)};
$('atb').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a,w=1.2;chairs.push({id:'c'+Date.now(),k:'t',sh:'round',tw:w,td:w,th:.75,bs:'ped',tc:'#ffffff',tt:'none',bc:'#ffffff',bt:'none',x:e.m[0]+e.d[0]*a+e.n[0]*(w/2+.6),z:e.m[1]+e.d[1]*a+e.n[1]*(w/2+.6),ry:Math.atan2(-e.n[0],-e.n[1])});buildChairs();selChair(chairs.at(-1))};

