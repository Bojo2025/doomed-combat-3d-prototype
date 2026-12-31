import * as T from '../vendor/three.module.min.js';
const TYPES=new Set(['tracer','boulder','hammer','disc','lightning']);
export const isBatchProjectile=type=>TYPES.has(type);
const color={tracer:0xffffff,boulder:0x4b7998,hammer:0x51bfff,disc:0x3eedff,lightning:0x91cfff};
function basic(geo,c,opacity=1){return new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity===1,blending:opacity<1?T.AdditiveBlending:T.NormalBlending}));}
function metal(geo,c){return new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.65,roughness:.34,emissive:color.hammer,emissiveIntensity:.16}));}
const V=()=>new T.Vector3();
export function spawnBatchProjectile(e,att,def,spec){
 const type=spec.projectile,c=color[type],g=new T.Group(),p=e._getBoneWorldPos(att,'R_Hand',V()),target=e._getBoneWorldPos(def,'Chest',V());
 if(type==='boulder'){p.copy(e._getBoneWorldPos(att,'Head',V())).y+=.38;const rock=metal(new T.DodecahedronGeometry(.32,1),0x426783);rock.material.roughness=.85;rock.material.metalness=.08;g.add(rock);}
 if(type==='hammer'){const head=metal(new T.BoxGeometry(.39,.16,.18),0x839ab4);head.position.y=.26;g.add(head);const shaft=metal(new T.CylinderGeometry(.025,.026,.56,10),0x2b4459);shaft.position.y=-.04;g.add(shaft);const core=basic(new T.BoxGeometry(.24,.13,.19),c,.72);core.position.y=.26;g.add(core);att.hammerInFlight=true;}
 if(type==='disc'){const rim=basic(new T.TorusGeometry(.27,.043,7,24),c);rim.rotation.y=Math.PI/2;g.add(rim);const center=basic(new T.CircleGeometry(.24,20),c,.32);center.rotation.y=Math.PI/2;g.add(center);}
 if(type==='tracer'){const bullet=basic(new T.CapsuleGeometry(.041,.21,4,8),c);bullet.rotation.z=Math.PI/2;g.add(bullet);const trail=basic(new T.CapsuleGeometry(.024,.52,4,6),0xfce5a3,.55);trail.rotation.z=Math.PI/2;trail.position.x=-att.facing*.29;g.add(trail);}
 if(type==='lightning'){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(15*3),3));g.add(new T.Line(geo,new T.LineBasicMaterial({color:0x9ef9ff,transparent:true,opacity:.96})));g.children[0].frustumCulled=false;const node=basic(new T.SphereGeometry(.10,10,8),0xffffff);g.add(node);}
 g.name='batchProjectile_'+type;g.position.copy(p);e.fxGroup.add(g);const delta=target.clone().sub(p);const dist=Math.abs(target.x-p.x);const travel=Math.max(.12,Math.min(.56,dist/(spec.projectileSpeed||12)));const within=dist<=(spec.range||6)+.1;
 const q={batch:true,type,att,def,spec,g,origin:p.clone(),target:target.clone(),travel,age:0,life:travel+(type==='hammer'?.42:type==='lightning'?.18:.08),key:att.moveKey,superSequence:Boolean(att.superSequence),hit:false,within};
 if(type==='tracer'){q.bounce=p.clone().lerp(target,.47);q.bounce.y=.08;q.bounce.z=0;}
 if(!within){q.target.x=p.x+att.facing*(spec.range||6);q.target.y=p.y;}
 e.v3Projectiles.push(q);e.v3Events.push('projectile:'+att.def.id+':'+type);
}
export function updateBatchProjectile(e,q,dt){
 q.age+=dt;q.life-=dt;const {g,type,att,def,spec}=q,t=Math.min(1,q.age/q.travel);const target=q.within?e._getBoneWorldPos(def,'Chest',V()):q.target;
 if(type==='lightning'){g.position.copy(q.origin);const a=g.children[0].geometry.attributes.position;for(let i=0;i<15;i++){const u=i/14,v=target.clone().sub(q.origin).multiplyScalar(u);v.y+=Math.sin(i*2.13+q.age*41)*.13*Math.sin(Math.PI*u);v.z+=Math.cos(i*1.89)*.1*Math.sin(Math.PI*u);a.setXYZ(i,v.x,v.y,v.z);}a.needsUpdate=true;g.children[1].position.copy(target.clone().sub(q.origin));}
 else if(type==='tracer'){if(t<.47)g.position.copy(q.origin).lerp(q.bounce,t/.47);else g.position.copy(q.bounce).lerp(target,(t-.47)/.53);if(!q.bounced&&t>=.47){q.bounced=true;e._spawnParticles(q.bounce,9,'#fff1bb',{speed:3.0,life:.22});e._spawnShockwave(q.bounce,'#fff1bb',.65);}}
 else if(type==='boulder'){g.position.copy(q.origin).lerp(target,t);g.position.y+=.5*Math.sin(Math.PI*t);g.rotation.z-=dt*6;g.rotation.y+=dt*4;}
 else if(type==='disc'){g.position.copy(q.origin).lerp(target,t);g.rotation.x+=dt*19;}
 else if(type==='hammer'){if(t<1)g.position.copy(q.origin).lerp(target,t);else {const ret=Math.min(1,(q.age-q.travel)/.36),hand=e._getBoneWorldPos(att,'R_Hand',V());g.position.copy(q.impactPoint||target).lerp(hand,ret);if(ret>=1){att.hammerInFlight=false;e._spawnParticles(hand,12,'#82dfff',{speed:2.5,life:.22});e._spawnShockwave(hand,'#82dfff',.9);q.life=0;}}g.rotation.z+=dt*22;}
 if(t>=1&&!q.hit){q.hit=true;q.impactPoint=target.clone();if(q.within&&def.hp>0&&(def.actionState!=='knockdown_ground'||def.batchJuggleGrace>0&&def.batchJuggleOwner===att.side)&&!e._wakeProtected(def)&&Math.abs(def.x-att.x)<(spec.range||6)+2){e._applyV3Impact(att,def,spec,target.clone(),q.key,q.superSequence);}if(type==='boulder'){e._spawnParticles(target,24,'#7185a2',{dust:true,speed:6.8,life:.48,scale:1.4});e._spawnShockwave(target,'#84bbef',2.4);}}
 if(type==='hammer'&&q.life<=0)att.hammerInFlight=false;return q.life<=0;
}
