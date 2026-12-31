import * as T from '../vendor/three.module.min.js';
// Additive, pooled VFX. One shell, one rune, one batch of ribbons/bolts per fighter.
// Nothing changes collision, animation state or bone scale.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const colors={blade:0xe5f6ff,claw:0xffa04e,hammer:0x37bfff,shock:0x50bfff,elastic:0xff526b,axe:0xffc25a,lightning:0x68bcff,storm:0x68bcff,flame:0xff7120,prism:0x62dfff,web:0x85caff,mech:0x85caff,jet:0x7af8ff,sonic:0x9cfaff,rock:0x78baff,heal:0xa0ffbd,hex:0x80ff69,quantum:0xff507e};
const vert='varying vec3 n;varying vec3 p;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
function shader(fragment){return new T.ShaderMaterial({uniforms:{t:{value:0},alpha:{value:1},c:{value:new T.Color(0x72daff)}},vertexShader:vert,fragmentShader:fragment,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});}
const shellFragment=`varying vec3 n;varying vec3 p;uniform float t,alpha;uniform vec3 c;void main(){
float rim=pow(1.-abs(normalize(n).z),2.1);
vec2 uv=vec2(atan(p.z,p.x)*3.7,asin(clamp(p.y,-1.,1.))*4.);
vec2 q=uv*vec2(1.,.866);q.x+=mod(floor(q.y),2.)*.5;
vec2 g=abs(fract(q)-.5);float hex=smoothstep(.40,.49,max(g.x,g.y+.5*g.x));
float scan=pow(max(0.,sin(p.y*16.-t*8.)),12.);
gl_FragColor=vec4(mix(c,vec3(1.),rim*.65),alpha*(.045+rim*.55+hex*.16+scan*.12));}`;
const runeFragment=`varying vec3 p;uniform float t,alpha;uniform vec3 c;void main(){
float r=length(p.xy);float a=atan(p.y,p.x);float ring=exp(-pow((r-.88)*49.,2.))+exp(-pow((r-.70)*44.,2.));
float ticks=step(.70,sin(a*24.+t*2.))*smoothstep(.72,.76,r)*(1.-smoothstep(.86,.90,r));
float inner=exp(-pow((r-(.42+sin(a*6.+t)*.05))*38.,2.));
gl_FragColor=vec4(c,alpha*(ring*.8+ticks*.40+inner*.28));}`;
function init(f,e){
 if(f.vfx7)return f.vfx7;
 const group=new T.Group();group.name='V7_Premium_FX';e.fxGroup.add(group);
 const shell=new T.Mesh(new T.SphereGeometry(1,24,16),shader(shellFragment));group.add(shell);
 const rune=new T.Mesh(new T.PlaneGeometry(2,2),shader(runeFragment));rune.rotation.x=-Math.PI/2;group.add(rune);
 const geo=new T.BufferGeometry(),buf=new Float32Array(6*3*160),color=new Float32Array(buf.length);
 geo.setAttribute('position',new T.BufferAttribute(buf,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(color,3).setUsage(T.DynamicDrawUsage));
 const ribbon=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));ribbon.frustumCulled=false;group.add(ribbon);
 shell.visible=rune.visible=ribbon.visible=false;
 return f.vfx7={group,shell,rune,ribbon,geo,buf,color,count:0,time:0,clock:0,key:'',trail:[[],[]],impact:0,impactPos:V(),impactColor:0x72daff};
}
function quad(s,a,b,w1,w2,c,brightness=1){
 if(s.count+6>160*6||a.distanceToSquared(b)<.000001)return;
 const d=b.clone().sub(a),side=V(-d.y,d.x,0).normalize();if(side.lengthSq()<.001)side.set(0,.05,1).normalize();
 const aa=a.clone().addScaledVector(side,w1),ab=a.clone().addScaledVector(side,-w1),ba=b.clone().addScaledVector(side,w2),bb=b.clone().addScaledVector(side,-w2);
 const k=new T.Color(c).multiplyScalar(brightness);
 for(const v of [aa,ab,ba,ab,bb,ba]){let i=s.count++*3;s.buf.set([v.x,v.y,v.z],i);s.color.set([k.r,k.g,k.b],i);}
}
function lightning(s,a,b,c,seed,w=.035){
 let prev=a;const d=b.clone().sub(a),side=V(-d.y,d.x,.15).normalize();
 for(let i=1;i<=7;i++){const q=a.clone().lerp(b,i/7);if(i<7)q.addScaledVector(side,.15*Math.sin(i*3.4+seed));quad(s,prev,q,w,w,c,.85);quad(s,prev,q,w*.32,w*.32,0xffffff,.95);
 if(i===3||i===5){const branch=q.clone().addScaledVector(side,.45*Math.sin(i+seed)).addScaledVector(d,.18);quad(s,q,branch,w*.55,.001,c,.7);}prev=q;}
}
function bone(e,f,n){return e._getBoneWorldPos(f,n,V());}
function drawTrail(s,list,c,width){
 for(let i=1;i<list.length;i++){let w=i/list.length;quad(s,list[i-1],list[i],width*w,width*(w+.1),c,w*.9);quad(s,list[i-1],list[i],width*w*.25,width*w*.25,0xffffff,w*.8);}
}
const trailFX=new Set(['blade','claw','hammer','axe','elastic','mech','jet','sonic','storm','flame','web']);
export function updateCombatVFX7(f,opp,dt,e,spec){
 const s=init(f,e);s.time+=dt;s.count=0;s.shell.visible=s.rune.visible=false;
 const key=f.actionState==='attack'?f.moveKey:'',active=!!key&&!!spec?.power,fx=spec?.fx,c=f.def.id==="lord_doom"?0xff2039:(colors[fx]||0x73dcff),t=f.moveTimer||0;
 if(key!==s.key){s.key=key;s.trail=[[],[]];s.clock=0;}
 if(f.shieldFx)f.shieldFx.visible=false;
 const shield=f.buffTimer>0&&['barrier','wingshield','heatshield','deflect','granite','rebound'].includes(f.buff)||active&&!!spec.buff&&['barrier','wingshield','heatshield','deflect'].includes(spec.buff);
 if(shield){
  s.shell.visible=true;const size=f.rig.visualScale||1;s.shell.position.set(f.x,f.y+.94*size,0);s.shell.scale.set(.90*size,1.16*size,.68*size);
  s.shell.material.uniforms.c.value.setHex(f.def.id==="lord_doom"?0xff2039:f.buff==='heatshield'?0xff7020:0x72daff);s.shell.material.uniforms.alpha.value=.82;s.shell.material.uniforms.t.value=s.time;
 }
 const rune=active&&!!(spec.field||spec.finisher)&&!spec.buff&&(/SLAM|CROWN|FAULT|CRATER|SKYFALL|NOVA|BURST|TRAP|CLAP|WAVE/.test(key));
 if(rune||s.impact>0){
  s.rune.visible=true;const target=rune&&/CROWN|FAULT|TRAP/.test(key)?opp:f;
  s.rune.position.copy(rune?V(target.x,.036,0):s.impactPos);s.rune.position.y=.045;
  const r=rune?Math.min(2.4,Math.max(.72,(spec.range||2)*.5)):1.8*(1.18-s.impact);
  s.rune.scale.setScalar(r);s.rune.material.uniforms.c.value.setHex(rune?c:s.impactColor);s.rune.material.uniforms.t.value=s.time;s.rune.material.uniforms.alpha.value=rune?(t<spec.activeStart?.65:1):Math.min(1,s.impact*3);
 }
 s.impact=Math.max(0,s.impact-dt);
 // Small charged limb stars precede contact on every special, including defensive casts.
 if(active&&t<spec.activeStart+.025){
  const a=bone(e,f,spec.bone||'R_Hand');const charge=.09+.18*Math.min(1,t/Math.max(.025,spec.activeStart));
  for(let i=0;i<4;i++){const angle=i*Math.PI/4+s.time*4;const d=V(Math.cos(angle)*charge,Math.sin(angle)*charge,.025);quad(s,a.clone().sub(d),a.clone().add(d),.018,.018,c,.90);quad(s,a.clone().sub(d.clone().multiplyScalar(.5)),a.clone().add(d.clone().multiplyScalar(.5)),.013,.013,0xffffff,.90);}
 }
 if(f.buffTimer>0&&['ignite','cloak','counter','regen'].includes(f.buff)){
  const col=f.buff==='ignite'?0xff7022:f.buff==='regen'?0x83ffaf:f.buff==='counter'?0xffc66f:0x6feaff;
  for(let i=0;i<6;i++){const a=s.time*(f.buff==='ignite'?8:5)+i*Math.PI/3;const start=V(f.x+Math.cos(a)*.45,f.y+.24+i*.25,Math.sin(a)*.28+.08),end=start.clone().add(V(Math.sin(a)*.12,.12,0));quad(s,start,end,.045,.005,col,.69);}
 }
 if(active&&trailFX.has(fx)&&!spec.buff){
  s.clock+=dt;const n=spec.bone||'R_Hand',a=bone(e,f,n),b=bone(e,f,'L_Hand');
  if(s.clock>=.013){s.clock=0;for(const [i,p] of [a,b].entries()){const l=s.trail[i];l.push(p);if(l.length>9)l.shift();}}
  if(t>=Math.max(0,spec.activeStart-.10)&&t<=spec.activeEnd+.12){
   const width=fx==='hammer'||fx==='axe'?.125:.095;drawTrail(s,s.trail[0],c,width);
   if(['blade','claw','elastic','mech','jet','sonic'].includes(fx))drawTrail(s,s.trail[1],c,width);
   if(spec.multi>1||f.superSequence){
    for(let j=1;j<=3;j++){const h=a.clone().add(V(-f.facing*j*.18,j*.05,.045*j));quad(s,h,h.clone().add(V(-f.facing*.20,-.26,.02)),.065,.006,c,(4-j)*.19);}
   }
  }
 }
 if(active&&['lightning','storm','axe'].includes(fx)){
  const a=bone(e,f,'R_Hand'),b=key==='VK_CROWN'?bone(e,opp,'Chest'):key==='VK_BOLT'?bone(e,opp,'Chest'):a.clone().add(V(f.facing*.55,.60,.04));
  if(key==='VK_CROWN')a.copy(b).add(V(.16,3.8,0));
  lightning(s,a,b,0x64bdff,s.time*40,.052);lightning(s,a.clone().add(V(.03,.08,.04)),b,0xffca58,s.time*36+2,.026);
 }
 if(active&&fx==='prism'&&!spec.buff){const a=bone(e,f,'R_Hand');if(key==='VW_TRAP'){const p=bone(e,opp,'Chest');for(let i=0;i<8;i++){const q=i*Math.PI/4,r=(i+1)*Math.PI/4;quad(s,p.clone().add(V(Math.cos(q)*.65,Math.sin(q)*.8,.16)),p.clone().add(V(Math.cos(r)*.65,Math.sin(r)*.8,.16)),.035,.035,c,.7);}}else if(!spec.projectile){quad(s,a,a.clone().add(V(f.facing*.65,0,.04)),.08,.035,c,.8);}}
 if(active&&fx==='web'&&key==='WS_SWING'){const p=bone(e,f,'R_Hand');quad(s,p,p.clone().add(V(f.facing*1.2,2.5,.02)),.022,.01,c,.85);}
 s.geo.setDrawRange(0,s.count);s.geo.attributes.position.needsUpdate=true;s.geo.attributes.color.needsUpdate=true;s.ribbon.visible=s.count>0;
}
export function impactCombatVFX7(att,def,spec,pos,e){if(!spec?.power)return;const s=init(att,e);if(spec.field||spec.finisher||spec.multi){s.impact=.34;s.impactPos.copy(pos);s.impactColor=att.def.id==="lord_doom"?0xff2039:(colors[spec.fx]||0x73dcff);}}
export function disposeCombatVFX7(f){const s=f?.vfx7;if(!s)return;s.group.parent?.remove(s.group);s.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});f.vfx7=null;}
