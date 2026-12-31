// V9: Master of Rings, Nightviper and Arctic Phantom.
// Fighter-owned pooled props and effects; all damage/guard/super logic uses the shared V8.1 combat engine.
import * as T from '../vendor/three.module.min.js';

export const kits={
 solar_striker:{color:'#f7cf62',powers:[
  ['MR_BARRAGE','Ring Barrage','projectile',3.1],['MR_SHIELD','Orbit Shield','shield',4.7],
  ['MR_LASH','Ring Lash','swing',3.5],['MR_TEMPEST','Dragon Tempest','spin',3.8]],
  combos:[['Halo Rush',['MR_BARRAGE','MR_LASH','MR_PALM','MR_TEMPEST']],['Golden Cyclone',['MR_SWEEP','MR_LIFT','MR_TEMPEST']]],
  super:['Halo Ascension',['MR_LASH','MR_CIRCLE','MR_ASCEND']],passive:'Orbit Shield deflects impact; Ring Lash draws a struck opponent closer.',
  intro:'The path is clear. Show me your spirit.',voice:['Release the rings!','Orbit shield!','Come closer!','Dragon tempest!'],finisher:'Halo ascension!'},
 nightviper:{color:'#50e9d6',powers:[
  ['NV_STING','Viper Sting','lightning',2.9],['NV_EMP','EMP Bite','wave',3.8],
  ['NV_TAKEDOWN','Silent Takedown','trap',3.4],['NV_EVADE','Shadow Evade','counter',4.2]],
  combos:[['Voltage Rush',['NV_STING','NV_CROSS','NV_EMP']],['Viper Lock',['NV_EVADE','NV_TAKEDOWN','NV_BATON_SLAM']]],
  super:['Widow’s Tempest',['NV_STING','NV_CROSS','NV_VOLT','NV_TEMPEST']],passive:'Her early Shadow Evade slips past contact and counter-strikes. Electric batons deploy during attacks.',
  intro:'One move. That is all I need.',voice:['Viper sting!','EMP bite!','Silent takedown!','Shadow evade!'],finisher:'Widow’s tempest!'},
 iron_phantom:{color:'#82ceff',powers:[
  ['AP_SALVO','Pulse Salvo','projectile',3.1],['AP_SLAM','Bionic Slam','wave',3.6],
  ['AP_GUARD','Titanium Guard','shield',4.8],['AP_BREAK','Arm Breaker','trap',3.4]],
  combos:[['Phantom Assault',['AP_SALVO','AP_RUSH','AP_UP','AP_SLAM']],['Titanium Barrage',['AP_BREAK','AP_HAMMER','AP_SHOCK']]],
  super:['Winter Protocol',['AP_RUSH','AP_HAMMER','AP_VAULT','AP_WINTER']],passive:'Titanium Guard charges the reinforced left arm and reduces incoming impact.',
  intro:'Systems ready. Target acquired.',voice:['Pulse salvo!','Bionic slam!','Titanium guard!','Arm breaker!'],finisher:'Winter protocol!'}
};

export function specs(p){return {
 MR_BARRAGE:p('HP','cast_wave',.53,.19,.40,15,{projectile:'haloRing',projectileSpeed:14,range:6.8,fx:'shock',rna:'ringCast'}),
 MR_SHIELD:p('LP','block',.40,.13,.27,0,{buff:'barrier',buffTime:1.55,fx:'guard',rna:'ringShield'}),
 MR_LASH:p('HP','cast_trap',.57,.26,.44,13,{field:true,range:5.6,trap:true,trapDuration:.36,trapHeight:.20,fx:'elastic',rna:'ringLash'}),
 MR_TEMPEST:p('HP','hook',.65,.17,.52,8,{field:true,range:2.65,advance:4.7,multi:2,fx:'shock',rna:'ringSpin'}),
 MR_PALM:p('HP','cast_wave',.38,.10,.29,11,{field:true,range:2.45,advance:4.8,fx:'shock',rna:'ringPalm'}),
 MR_SWEEP:p('LK','low_kick',.41,.11,.32,10,{field:true,range:2.55,advance:4.4,hitZone:'low',bone:'R_Foot',fx:'shock',rna:'ringSweep'}),
 MR_LIFT:p('UPPERCUT','uppercut',.41,.14,.32,13,{field:true,range:2.40,advance:3.4,launchVy:6.4,fx:'shock',rna:'ringLift'}),
 MR_CIRCLE:p('HP','cast_trap',.54,.17,.39,12,{field:true,range:5.2,trap:true,trapDuration:.35,trapHeight:.50,fx:'shock',rna:'ringCircle'}),
 MR_ASCEND:p('HP','super_art',.86,.39,.69,24,{field:true,range:6.1,knockdown:true,finisher:true,hitstop:.10,fx:'shock',rna:'ringAscend'}),
 NV_STING:p('HP','feral_lunge',.46,.14,.36,15,{field:true,range:2.45,advance:6.3,fx:'lightning',rna:'batonDash'}),
 NV_EMP:p('HP','cast_burst',.48,.20,.37,14,{field:true,range:3.15,trap:true,trapDuration:.32,trapHeight:.12,fx:'lightning',rna:'batonEMP'}),
 NV_TAKEDOWN:p('HP','air_knee',.55,.20,.44,15,{field:true,range:2.35,advance:5.9,leap:2.4,airFollow:true,knockdown:true,fx:'slam',rna:'takedown'}),
 NV_EVADE:p('LP','dodge',.56,.32,.48,13,{field:true,range:2.1,backstep:3.7,advance:5.5,evade:true,fx:'blade',rna:'evade'}),
 NV_CROSS:p('HP','hook',.42,.10,.32,8,{field:true,range:2.45,advance:5.1,multi:2,fx:'lightning',rna:'batonCross'}),
 NV_BATON_SLAM:p('HP','cast_burst',.48,.20,.38,17,{field:true,range:2.4,advance:4.6,airFollow:true,knockdown:true,fx:'slam',rna:'batonSlam'}),
 NV_VOLT:p('UPPERCUT','uppercut',.43,.15,.34,12,{field:true,range:2.5,advance:4.2,leap:3.1,airFollow:true,launchVy:6.2,fx:'lightning',rna:'batonLift'}),
 NV_TEMPEST:p('HP','super_art',.90,.38,.73,14,{field:true,range:4.5,advance:6.5,multi:2,airFollow:true,knockdown:true,finisher:true,hitstop:.10,fx:'lightning',rna:'batonTempest'}),
 AP_SALVO:p('HP','cast_wave',.51,.19,.39,15,{bone:'L_Hand',projectile:'bionicPulse',projectileSpeed:16,range:6.4,fx:'tracer',rna:'pulseSalvo'}),
 AP_SLAM:p('HP','cast_burst',.69,.34,.55,18,{bone:'L_Hand',field:true,range:3.35,advance:3.5,leap:3.1,airFollow:true,knockdown:true,fx:'slam',rna:'bionicSlam'}),
 AP_GUARD:p('LP','block',.39,.12,.28,0,{bone:'L_Hand',buff:'granite',buffTime:1.85,fx:'guard',rna:'titaniumGuard'}),
 AP_BREAK:p('HP','cast_trap',.53,.21,.41,15,{bone:'L_Hand',field:true,range:2.35,advance:4.4,trap:true,trapDuration:.31,trapHeight:.25,fx:'mech',rna:'armBreaker'}),
 AP_RUSH:p('HP','feral_lunge',.42,.12,.33,12,{bone:'L_Hand',field:true,range:2.5,advance:6.5,fx:'mech',rna:'bionicRush'}),
 AP_UP:p('UPPERCUT','uppercut',.42,.13,.34,12,{bone:'L_Hand',field:true,range:2.45,advance:4.1,airFollow:true,launchVy:6.8,fx:'mech',rna:'bionicLift'}),
 AP_HAMMER:p('HP','hook',.44,.13,.34,9,{bone:'L_Hand',field:true,range:2.5,advance:4.7,multi:2,fx:'mech',rna:'bionicFlurry'}),
 AP_SHOCK:p('HP','cast_burst',.58,.26,.47,17,{bone:'L_Hand',field:true,range:3.7,knockdown:true,fx:'shock',rna:'bionicShock'}),
 AP_VAULT:p('AIR_KICK','air_kick',.47,.17,.37,13,{field:true,range:2.9,advance:5.7,leap:4,launchVy:6.4,airFollow:true,bone:'R_Foot',fx:'shock',rna:'vault'}),
 AP_WINTER:p('HP','super_art',.85,.40,.69,24,{bone:'L_Hand',field:true,range:5.7,advance:4.8,airFollow:true,knockdown:true,finisher:true,hitstop:.10,fx:'shock',rna:'winterFinish'})
};}

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion();
const clamp=x=>T.MathUtils.clamp(x,0,1), ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const GOLD=0xffcf53, PALE=0xfff2bd, TEAL=0x56f6e1, ICE=0x82d8ff, WHITE=0xf4ffff, MAGENTA=0x8af7f4;
const color=f=>f.def.id==='solar_striker'?GOLD:f.def.id==='nightviper'?TEAL:ICE;
const wp=(e,f,b)=>e._getBoneWorldPos(f,b,V());
function material(c,o=.86){return new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});}
function add(s,geo,c,o,name){let m=new T.Mesh(geo,material(c,o));m.name=name;m.visible=false;m.frustumCulled=false;s.g.add(m);return m;}
function at(s,m,p){m.position.copy(s.g.worldToLocal(p.clone()));m.visible=true;}
function seg(s,m,a,b,w,c){const aa=s.g.worldToLocal(a.clone()),bb=s.g.worldToLocal(b.clone()),d=bb.clone().sub(aa);m.position.copy(aa).lerp(bb,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(w,Math.max(.001,d.length()),w);if(c!=null)m.material.color.setHex(c);m.visible=true;}
function line(s,a,b,w,c){let m=s.lines[s.lineN++];if(m)seg(s,m,a,b,w,c);}
function arc(s,a,b,c,seed=0,w=.019){let q=a;const d=b.clone().sub(a),side=V(-d.y,d.x,.3).normalize();for(let i=1;i<=5;i++){let p=a.clone().lerp(b,i/5);p.addScaledVector(side,Math.sin(i*2.16+seed)*.12*Math.sin(i*Math.PI/5));line(s,q,p,w,c);q=p;}}
function rotate(f,s,bone,next,target,w){const b=f.rig.bones[bone],n=f.rig.bones[next];if(!b||!n||!b.parent)return;
 b.updateWorldMatrix(true,true);const p=b.getWorldPosition(V()),a=n.getWorldPosition(V()).sub(p).normalize(),d=target.clone().sub(p).normalize();
 if(a.lengthSq()<.001||d.lengthSq()<.001)return;
 if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());
 const targetQ=b.parent.getWorldQuaternion(Q()).invert().multiply(new T.Quaternion().setFromUnitVectors(a,d).multiply(b.getWorldQuaternion(Q())));
 b.quaternion.slerp(targetQ,w);b.updateWorldMatrix(true,true);}
function hand(f,e,s,side,target,w){const shoulder=wp(e,f,side+'_UpperArm'), elbow=shoulder.clone().lerp(target,.47).add(V(0,-.14,side==='L'?-.12:.12));
 rotate(f,s,side+'_UpperArm',side+'_Forearm',elbow,w);rotate(f,s,side+'_Forearm',side+'_Hand',target,w);}
function pitch(f,s,a){const b=f.rig.bones.Chest;if(!b||!b.parent)return;if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());const q=b.parent.getWorldQuaternion(Q()).invert().multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-a*f.facing)).multiply(b.getWorldQuaternion(Q()));b.quaternion.slerp(q,.85);b.updateWorldMatrix(true,true);}
function ring(s,i,p,r,rx=0,ry=0,rz=0,o=.85,c=GOLD){const m=s.rings[i];if(!m)return;at(s,m,p);m.scale.setScalar(Math.max(.03,r));m.rotation.set(rx,ry,rz);m.material.opacity=o;m.material.color.setHex(c);}
function baton(s,m,a,b){const aa=s.g.worldToLocal(a.clone()),bb=s.g.worldToLocal(b.clone());m.position.copy(aa).lerp(bb,.5);m.quaternion.setFromUnitVectors(V(0,1,0),bb.sub(aa).normalize());m.visible=true;}
function makeBaton(s,i){const g=new T.Group();g.name='V9_Nightviper_DrawnEnergyBaton_'+i;g.visible=false;s.g.add(g);
 const base=new T.Mesh(new T.CylinderGeometry(.038,.038,.50,10),new T.MeshStandardMaterial({color:0x29363d,metalness:.65,roughness:.33}));g.add(base);
 const core=new T.Mesh(new T.CylinderGeometry(.025,.026,.37,10),new T.MeshBasicMaterial({color:TEAL,transparent:true,opacity:.86}));core.position.y=.14;g.add(core);
 for(const y of [-.18,-.08,.23]){const collar=new T.Mesh(new T.CylinderGeometry(.048,.048,.05,10),new T.MeshStandardMaterial({color:0x5d8492,metalness:.76,roughness:.30}));collar.position.y=y;g.add(collar);}
 return g;}
export function init(f,e){if(!kits[f.def.id]||f.rna)return;const s=f.rna={g:new T.Group(),pose:new Map(),time:0,key:'',lineN:0,linger:0,hitPos:V(),pull:0,stowed:[],batons:[],trail:[[],[]]};
 s.g.name='V9_RingsNightArctic_PooledFX';f.rig.rootGroup.add(s.g);
 const c=color(f),ringGeo=new T.TorusGeometry(1,.041,7,28),lineGeo=new T.CylinderGeometry(1,1,1,5),orbGeo=new T.IcosahedronGeometry(1,1);
 s.rings=Array.from({length:10},(_,i)=>add(s,ringGeo,c,.80,'V9_SignatureRing_'+i));s.lines=Array.from({length:38},(_,i)=>add(s,lineGeo,c,.87,'V9_SignatureArc_'+i));s.orbs=Array.from({length:5},(_,i)=>add(s,orbGeo,i%2?WHITE:c,.72,'V9_PulseCore_'+i));
 if(f.def.id==='nightviper'){s.batons=[makeBaton(s,0),makeBaton(s,1)];f.rig.rootGroup.traverse(o=>{if(o.isMesh&&/stowed.energy.baton|baton.endcap|baton.luminous.collar/i.test(o.name))s.stowed.push({o,visible:o.visible});});}
}
export function restore(f){const s=f.rna;if(!s)return;for(const [b,q] of s.pose)b.quaternion.copy(q);s.pose.clear();}
export function start(f,opp,e,spec,key){init(f,e);const s=f.rna;if(!s)return;s.key=key;s.trail=[[],[]];s.pulsed=false;s.castOrigin=wp(e,f,'Chest');}
function hide(s){for(const m of [...s.rings,...s.lines,...s.orbs,...s.batons])m.visible=false;s.lineN=0;}
function orbit(s,f,center,r,t,len=8,vertical=false){for(let j=0;j<len;j++){let a=t*5+j*Math.PI*2/len;const p=center.clone().add(V(Math.cos(a)*r,vertical?Math.sin(a)*r*.85:Math.sin(a*2)*.24,vertical?Math.sin(a)*.18:Math.sin(a)*.37));ring(s,j,p,.095+.025*Math.sin(a),vertical?.3:Math.PI/2,vertical?.2:a,.4*Math.sin(a),.87,GOLD);}}
function colorProjectile(f,e,s){for(const q of e.v3Projectiles||[]){
 if(q.att!==f||q.rnaDecorated||!['haloRing','bionicPulse'].includes(q.spec?.projectile))continue;
 q.rnaDecorated=true;const ringcast=q.spec.projectile==='haloRing',dir=f.facing;
 // The engine owns projectile position/collision and disposal. Replace only its visual, not its hit path.
 q.g.children.forEach(o=>{o.visible=false;});
 if(!ringcast){q.g.position.copy(wp(e,f,'L_Hand'));const d=wp(e,q.def,'Chest').sub(q.g.position);d.z=0;q.velocity.copy(d.normalize().multiplyScalar(q.spec.projectileSpeed));}
 for(let j=0;j<3;j++){
  const group=new T.Group();group.position.set(-dir*j*.20,Math.sin(j*2.4)*.055,.02*j);q.g.add(group);
  if(ringcast){const m=new T.Mesh(new T.TorusGeometry(.139-.016*j,.025,6,24),material(j===0?PALE:GOLD,.92));m.rotation.y=Math.PI/2;group.add(m);
   const halo=new T.Mesh(new T.TorusGeometry(.17-.012*j,.016,6,24),material(GOLD,.32));halo.rotation.y=Math.PI/2;group.add(halo);}
  else{const m=new T.Mesh(new T.CapsuleGeometry(.041,.17,4,7),material(j===0?WHITE:ICE,.94));m.rotation.z=Math.PI/2;group.add(m);
   const glow=new T.Mesh(new T.CapsuleGeometry(.067,.25,4,7),material(ICE,.26));glow.rotation.z=Math.PI/2;group.add(glow);}
 }
 }}
export function update(f,opp,dt,e,spec){init(f,e);const s=f.rna;if(!s)return;s.time+=dt;hide(s);colorProjectile(f,e,s);
 const k=f.actionState==='attack'?spec?.rna:null,t=f.moveTimer||0,d=spec?.duration||.5,p=clamp(t/d),w=clamp(Math.min(t/.09,(d-t)/.09)),
 chest=wp(e,f,'Chest'),target=wp(e,opp,'Chest'),ahead=(x,y,z=0)=>V(f.x+f.facing*x,f.y+y,z);
 if(s.pull>0){s.pull=Math.max(0,s.pull-dt);if(opp.hp>0&&['knockdown_air','hitstun'].includes(opp.actionState)){const gap=Math.abs(opp.x-f.x);opp.x-=Math.sign(opp.x-f.x)*Math.min(dt*7.1,Math.max(0,gap-.98));}}
 if(f.def.id==='solar_striker'){
  if(k){
   if(['ringCast','ringLash','ringCircle','ringAscend','ringShield'].includes(k)){
    const aim=k==='ringShield'?ahead(.38,1.35):k==='ringAscend'?ahead(.57,1.65):ahead(.70,1.31);
    hand(f,e,s,'R',aim.clone().add(V(0,.16,.18)),w*.90);hand(f,e,s,'L',aim.clone().add(V(0,-.06,-.16)),w*.90);
   }else{
    const high=k==='ringLift',low=k==='ringSweep',angle=p*2*Math.PI;
    hand(f,e,s,'R',ahead(.32+.48*Math.sin(Math.PI*p),low?.65:high?1.27+.65*Math.sin(Math.PI*p):1.30+.18*Math.sin(angle),.19),w*.85);
    hand(f,e,s,'L',ahead(.41,low?1.22:1.2+.23*Math.cos(angle),-.20),w*.75);pitch(f,s,.16*w*(low?1:.5));
   }
   if(k==='ringCast'){const a=wp(e,f,'R_Hand');for(let j=0;j<6;j++){const ph=s.time*7+j*Math.PI/3;ring(s,j,a.clone().add(V(.05*Math.cos(ph),.19*Math.sin(ph),.16*Math.cos(ph))),.105,0,Math.PI/2,ph,.86,GOLD);}}
   else if(k==='ringLash'){const a=wp(e,f,'R_Hand'),reach=ease(t/Math.max(.01,spec.activeStart));let end=a.clone().lerp(target,reach);end.x=a.x+T.MathUtils.clamp(end.x-a.x,-spec.range,spec.range);const n=8;for(let j=0;j<n;j++){let q=a.clone().lerp(end,(j+1)/n);q.y+=.12*Math.sin(j*.9+s.time*10);ring(s,j,q,.13-.008*j,0,Math.PI/2,.24*Math.sin(s.time*3+j),.9,GOLD);}line(s,a,end,.012,PALE);}
   else if(k==='ringCircle'||k==='ringAscend'){const c=target.clone();c.y=Math.max(.95,opp.y+1.04);orbit(s,f,c,.49+(k==='ringAscend'?.58*Math.sin(Math.PI*p):.12),s.time,8,true);if(k==='ringAscend'){ring(s,8,c,1.12+1.05*p,Math.PI/2,0,0,.70,PALE);ring(s,9,c.clone().add(V(0,.32,0)),.84+.82*p,0,0,0,.66,GOLD);}}
   else orbit(s,f,chest.clone().add(V(f.facing*.26,-.12,0)),.48+.24*Math.sin(Math.PI*p),s.time,8,k==='ringLift');
  }
  if((f.buff==='barrier'&&f.buffTimer>0)||k==='ringShield'){const c=ahead(.41,1.14);for(let j=0;j<8;j++){const a=s.time*4+j*Math.PI/4;ring(s,j,c.clone().add(V(0,Math.sin(a)*.59,Math.cos(a)*.49)),.12,0,Math.PI/2,a,.92,GOLD);}ring(s,8,c,.61,0,Math.PI/2,0,.57,PALE);}
 } else if(f.def.id==='nightviper'){
  const drawn=!!k;for(const q of s.stowed)q.o.visible=q.visible&&!drawn;
  if(k){
   const phase=Math.sin(Math.PI*p),slam=k==='batonSlam'||k==='batonTempest',grapple=k==='takedown'||k==='evade';
   if(k==='batonEMP'){hand(f,e,s,'R',ahead(.44,1.36,.2),w*.88);hand(f,e,s,'L',ahead(.44,1.36,-.18),w*.88);}
   else if(grapple){const y=k==='evade'&&p<.45?.75:1.12+.5*phase;hand(f,e,s,'R',ahead(.54,y,.11),w*.9);hand(f,e,s,'L',ahead(.49,y-.06,-.11),w*.88);pitch(f,s,.22*phase);}
   else{const y=k==='batonLift'?1.23+.69*phase:slam?1.72-.90*ease((p-.37)*2):1.27+.29*Math.sin(p*Math.PI*2);hand(f,e,s,'R',ahead(.38+.41*phase,y,.23),w*.87);hand(f,e,s,'L',ahead(.35+.42*phase,y+.20*Math.cos(p*Math.PI*2),-.19),w*.84);}
   f.rig.rootGroup.updateMatrixWorld(true);
   const hands=[wp(e,f,'R_Hand'),wp(e,f,'L_Hand')];for(let j=0;j<2;j++){const h=hands[j],tip=h.clone().add(V(f.facing*(.24+.14*phase),slam?.03+.14*Math.cos(p*6):.34-.25*phase,j?-.07:.07));baton(s,s.batons[j],h.clone().lerp(tip,-.25),tip);s.trail[j].push(tip.clone());if(s.trail[j].length>6)s.trail[j].shift();for(let i=1;i<s.trail[j].length;i++)line(s,s.trail[j][i-1],s.trail[j][i],.014+.023*i/s.trail[j].length,TEAL);}
   if(k==='batonEMP'||k==='batonTempest'){for(let j=0;j<3;j++)ring(s,j,chest.clone().add(V(f.facing*.32,-.26+j*.21,0)),.46+(p*1.1)+j*.17,0,Math.PI/2,j*.37,.58,TEAL);arc(s,hands[0],hands[1],WHITE,s.time*41,.024);}
   else if(t>=Math.max(.04,spec.activeStart-.08)){let end=hands[0].clone().lerp(target,.55);arc(s,hands[0],end,TEAL,s.time*35,.021);arc(s,hands[1],end.clone().add(V(0,.15,0)),WHITE,s.time*40,.014);}
   if(k==='evade'){for(let j=0;j<3;j++)ring(s,j,ahead(-.2-j*.18,.2+j*.13),.24+p*.38,Math.PI/2,0,0,.33,TEAL);}
  }
 } else {
  const arm=wp(e,f,'L_Hand');
  if(k){let y=1.3,x=.64;
   if(k==='bionicSlam'||k==='winterFinish'||k==='bionicShock'){const down=ease((p-.38)*2.4);y=1.8+.40*Math.sin(p*Math.PI)-1.25*down;x=.25+.53*down;pitch(f,s,.20*down*w);}
   else if(k==='bionicLift'||k==='vault')y=1.2+.73*Math.sin(Math.PI*p);
   else if(k==='armBreaker'){y=1.05+.31*Math.sin(Math.PI*p);x=.60+.20*Math.sin(Math.PI*p);}
   else if(k==='titaniumGuard'){y=1.48;x=.30;}
   hand(f,e,s,'L',ahead(x,y,-.20),w*.95);hand(f,e,s,'R',ahead(.29,1.23,.20),w*.76);
   const a=wp(e,f,'L_Hand'),el=wp(e,f,'L_Forearm');
   for(let j=0;j<3;j++){const c=el.clone().lerp(a,(j+1)/4);ring(s,j,c,.10+.02*Math.sin(s.time*13+j),0,Math.PI/2,j*.23,.79,ICE);}
   if(k==='pulseSalvo'){ring(s,3,a.clone().add(V(f.facing*.19,0,0)),.16+.13*Math.sin(Math.PI*p),0,Math.PI/2,0,.78,WHITE);arc(s,el,a,ICE,s.time*32,.022);}
   if(k==='bionicSlam'||k==='bionicShock'||k==='winterFinish'){const r=.45+2*p;for(let j=0;j<3;j++)ring(s,j+3,ahead(.65,.07+j*.055),r*(1-.17*j),Math.PI/2,0,0,.76*(1-.15*j),j===0?WHITE:ICE);if(k==='winterFinish')for(let j=0;j<3;j++)arc(s,a,target.clone().add(V(0,(j-1)*.36,.03)),ICE,s.time*30+j,.032);}
   if(k==='armBreaker'){const near=a.clone().lerp(target,.65);arc(s,a,near,WHITE,s.time*20,.025);ring(s,5,near,.24,0,Math.PI/2,0,.75,ICE);}
   if(k==='bionicRush'||k==='bionicFlurry'){s.trail[1].push(a.clone());if(s.trail[1].length>7)s.trail[1].shift();for(let j=1;j<s.trail[1].length;j++)line(s,s.trail[1][j-1],s.trail[1][j],.018+.035*j/s.trail[1].length,ICE);}
  }
  if(f.buff==='granite'&&f.buffTimer>0||k==='titaniumGuard'){
   const a=wp(e,f,'L_Hand'),el=wp(e,f,'L_Forearm');
   for(let j=0;j<4;j++)ring(s,j,el.clone().lerp(a,(j+.4)/4),.11+.012*Math.sin(s.time*8+j),0,Math.PI/2,0,.84,ICE);
   ring(s,6,ahead(.47,1.15),.54,0,Math.PI/2,0,.70,WHITE);
  }
 }
 if(s.linger>0){s.linger=Math.max(0,s.linger-dt);const fade=s.linger/.40;ring(s,9,s.hitPos,Math.max(.12,1.25*(1-fade)),0,0,s.time*3,.78*fade,color(f));}
 f.rig.rootGroup.updateMatrixWorld(true);
}
export function impact(att,def,spec,pos,e){const s=att.rna;if(!s||!spec?.rna)return;s.linger=.40;s.hitPos.copy(pos);
 if(spec.rna==='ringLash')s.pull=.32;
 if(spec.finisher||spec.knockdown||spec.rna==='batonEMP'||spec.rna==='bionicShock'){
  e._spawnShockwave(pos,kits[att.def.id].color,spec.finisher?4.7:2.8,att.facing);
  e._spawnParticles(pos,spec.finisher?22:12,kits[att.def.id].color,{speed:4.9,life:.34,scale:1.1,dirX:att.facing});
 }
}
