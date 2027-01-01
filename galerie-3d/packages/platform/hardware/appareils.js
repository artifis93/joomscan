/* ===== v48 : appareil (ordinateur / tablette / smartphone) et gestes tactiles ===== */
let DEVF=(new URLSearchParams(location.search).get('appareil')||'').toLowerCase(),DEV='desktop';
const devAuto=()=>{let c=false;try{c=matchMedia('(pointer:coarse)').matches}catch(_){signale('visite',_)}if(!c)return'desktop';return Math.min(screen.width||innerWidth,screen.height||innerHeight)<600?'phone':'tablet'};
const ecranTactile=()=>{try{return DEV!=='desktop'||matchMedia('(pointer:coarse)').matches}catch(_){return false}};
const DEVM={tel:'phone',telephone:'phone',smartphone:'phone',phone:'phone',tablette:'tablet',tablet:'tablet',ordi:'desktop',ordinateur:'desktop',desktop:'desktop'};
const setDev=d=>{DEVF=d||'';DEV=DEVM[DEVF]||devAuto();['desktop','tablet','phone'].forEach(k=>document.body.classList.toggle('dev-'+k,k===DEV));return DEV};
setDev(DEVF);addEventListener('orientationchange',()=>setTimeout(()=>setDev(DEVF),300));
