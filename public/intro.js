/* Abertura PSH.Evolution: som da marca + lixo voando para as lixeiras */
(()=>{const i=document.getElementById('intro');let on=false,fim;
const tipos=['papel','plastico','vidro','metal'];
tipos.forEach((t,n)=>{const b=new Image();b.src=`assets/bins/${t}.png`;b.className='lx';b.style.left=(14+n*24)+'%';i.append(b);
 for(let k=0;k<2;k++){const l=new Image();l.src=`assets/lixo/${t}${k}.png`;l.className='voa';
  l.style.cssText=`left:${14+n*24}%;--x:${(k?1:-1)*(30+n*7)}vw;animation-delay:${1.9+n*.25+k*.5}s`;i.append(l)}});
function som(){const a=new AudioContext(),nota=(f,t,d,v=.18,tp='triangle')=>{const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;
  o.type=tp;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d)};
 [392,523,659,784].forEach((f,n)=>nota(f,n*.14,.35));                       // subida
 [523,659,784,1047].forEach(f=>nota(f,1.7,1.6,.1));nota(131,1.7,1.4,.25,'sine'); // acorde da marca
 [0,1,2,3].forEach(n=>nota(1319+n*196,2.7+n*.25,.2,.08,'sine'));            // lixo caindo nas lixeiras
 setTimeout(()=>a.close(),5000)}
const sair=()=>{clearTimeout(fim);i.classList.add("sai");setTimeout(()=>i.remove(),500);try{unlock()}catch(e){}};
i.addEventListener('pointerdown',e=>e.stopPropagation());i.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
i.onclick=()=>{if(on)return sair();on=true;i.classList.add('on');som();fim=setTimeout(sair,5200)};
addEventListener('keydown',e=>{if(i.isConnected){e.stopImmediatePropagation();i.onclick()}})})();
