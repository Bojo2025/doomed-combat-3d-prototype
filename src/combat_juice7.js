import * as THREE from "../vendor/three.module.min.js";
const textures = new Map();
function textTexture(label){
  if(textures.has(label))return textures.get(label);
  const c=document.createElement('canvas');c.width=512;c.height=192;
  const ctx=c.getContext('2d');ctx.translate(256,96);ctx.rotate(-.12);
  ctx.font='italic 900 90px Impact, Arial Black, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineJoin='round';ctx.strokeStyle='#090e1b';ctx.lineWidth=19;ctx.strokeText(label,0,0);
  ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.strokeText(label,0,0);
  ctx.fillStyle=label==='KO!'?'#ff465c':label==='DOWN!'?'#4ce0ff':label==='CRACK!'?'#ff9e58':label==='POW!'?'#fce985':'#ffd24c';ctx.fillText(label,0,0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;textures.set(label,t);return t;
}
function state(e){return e.juice7??={sprites:[],cinema:0,cinemaMax:1,dir:1,flash:0};}
export function callout(e,label,pos){
 const s=state(e); if(s.sprites.length>=3){const o=s.sprites.shift();e.fxGroup.remove(o.mesh);o.mesh.material.dispose();}
 const mesh=new THREE.Sprite(new THREE.SpriteMaterial({map:textTexture(label),transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));mesh.renderOrder=18;
 mesh.position.copy(pos);mesh.position.y+=.53;mesh.position.z+=.32;mesh.scale.set(1.7,.64,1);
 e.fxGroup.add(mesh);s.sprites.push({mesh,life:.64,max:.64});
}
export function cinema(e,att,seconds=.46){const s=state(e);s.cinema=s.cinemaMax=seconds;s.dir=att.facing;s.flash=.23;}
export function impactJuice(e,att,def,spec,pos){
 const heavy=spec.damage>=13||spec.launchVy>=6||spec.knockdown||spec.finisher;
 if(!heavy)return;
 const v8=att.rig?.anatomicalBatch2;
 const label=def.hp<=0?'KO!':spec.knockdown?'DOWN!':v8&&(spec.claw||spec.fx==='hex'||spec.launchVy>=6)?'CRACK!':v8&&(spec.multi||!spec.power||spec.fx==='quantum')?'POW!':'WHAM!';
 callout(e,label,pos);
 const s=state(e);s.flash=Math.max(s.flash,spec.finisher?.22:.08);
 if(att.superSequence&&spec.finisher)cinema(e,att,.40);
}
export function tickJuice(e,dt){
 const s=state(e);
 for(let i=s.sprites.length-1;i>=0;i--){
  const o=s.sprites[i];o.life-=dt;if(o.life<=0){e.fxGroup.remove(o.mesh);o.mesh.material.dispose();s.sprites.splice(i,1);continue;}
  const r=o.life/o.max;const pop=Math.min(1,(1-r)*14);o.mesh.scale.set(1.7*(.72+.28*pop),.64*(.72+.28*pop),1);
  o.mesh.position.y+=dt*.43;o.mesh.material.opacity=Math.min(1,r*3.5);
 }
 s.cinema=Math.max(0,s.cinema-dt);s.flash=Math.max(0,s.flash-dt);
 const phase=s.cinema>0?Math.sin(Math.PI*(1-s.cinema/s.cinemaMax)):0;
 e.hemiLight.intensity=1.05*(1-.53*phase);e.fillLight.intensity=.72*(1-.55*phase);e.keyLight.intensity=2.85*(1-.26*phase);
 if(!s.overlay){const overlay=document.createElement('div');overlay.className='cinema-flash7';e.canvas.parentElement.append(overlay);s.overlay=overlay;}
 s.overlay.style.opacity=String(Math.min(.72,s.flash*2.6+phase*.14));
 return {orbit:s.dir*phase*.90,low:phase*.48};
}
export function clearJuice(e){
 if(!e.juice7)return;for(const o of e.juice7.sprites){e.fxGroup.remove(o.mesh);o.mesh.material.dispose();}
 e.juice7.overlay?.remove();e.juice7=null;e.hemiLight.intensity=1.05;e.fillLight.intensity=.72;e.keyLight.intensity=2.85;
}
