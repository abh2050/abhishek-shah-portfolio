// Renders project icons locally with three.js, in the same palette and isometric framing as the generated set.
// Usage: node scripts/render-icons.mjs [slug ...]   Then run `npm run icons:prepare`.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';

const MANIFEST = 'docs/portfolio/generated-icons.json';
const OUT_DIR = 'assets/generated/icons';
const SUBJECTS = {
  'heterogeneous-llm-inference-on-aws': 'a router node linked by rods to a tall ink and copper accelerator rack and a shorter aluminum processor rack on one base',
  'private-inference-on-intel': 'a square processor package with an aluminum heat spreader and copper pins, locked by a small padlock',
  'enterprise-ai-control-plane': 'a rounded control console with three sliders, a copper dial and a glass panel',
  'ontology-ops': 'a copper parcel linked by thin rods to smaller parcels and round nodes',
  gonogo: 'a two-lens signal post with a lit teal lens beside a short stack of documents',
  driftline: 'a row of frosted glass bars that step down, the last one copper, under a thin baseline rod',
  'hvac-ai-service-desk': 'a rooftop air handling unit with a circular fan and side louvers',
  'energy-decision-ai-databricks': 'three battery cells with different charge levels on an ink base',
  fieldtwin: 'a pipeline valve with a copper hand wheel, mirrored by a glass twin',
  'deepdive-agent-arena-2026': 'a magnifier standing over a stack of source pages, one page marked in copper',
  'explainer-gif': 'three offset film frames with a copper play symbol on the front frame',
};
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SUBJECTS);

const html = `<!doctype html><body style="margin:0;background:#fff"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const S=1024, r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(S,S);r.setClearColor(0xffffff);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;document.body.append(r.domElement);
// Studio environment: strips of white, copper, ink and teal give the metal its banded reflections.
const env=new T.Scene();env.background=new T.Color(0x2a2826);
const panel=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m);};
panel(0xffffff,7,9,5,0,9,0);panel(0xd9834f,5,3,9,-8,1,5);panel(0xffffff,6,2,9,-3,1,9);panel(0x0a1a30,1,5,9,3,0,9);panel(0x3fb6a8,3.5,3,9,9,2,3);panel(0xffffff,5,2,9,9,1,-3);panel(0xd9834f,2.5,8,3,0,-7,4);
// These three sit where flat top, front and side faces reflect under the fixed camera.
panel(0xfff4e6,.8,9,9,-5.6,4.8,-7);panel(0xffdcc0,.95,7,7,-5.6,-4.8,7);panel(0x6b625c,.35,7,7,5.6,-4.8,-7);
const pm=new T.PMREMGenerator(r), envMap=pm.fromScene(env,0.03).texture;
const metal=(color,rough=.28)=>new T.MeshPhysicalMaterial({color,metalness:1,roughness:rough,envMapIntensity:1.15,clearcoat:.3,clearcoatRoughness:.3});
const M={alu:metal(0xe3e8ea,.3),copper:metal(0xc4753f,.32),ink:new T.MeshPhysicalMaterial({color:0x0a0f18,metalness:.55,roughness:.3,clearcoat:.6,clearcoatRoughness:.2}),teal:metal(0x2f8f86,.3),
 glass:new T.MeshPhysicalMaterial({color:0x9fe0d8,metalness:.1,roughness:.12,transparent:true,opacity:.42,clearcoat:1}),paper:new T.MeshPhysicalMaterial({color:0xe9f1f0,metalness:.35,roughness:.35,clearcoat:.4}),
 lit:new T.MeshPhysicalMaterial({color:0x46d3bd,metalness:.1,roughness:.2,emissive:0x1f9d8b,emissiveIntensity:.7,clearcoat:1})};
let g;
const add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,M[m]);o.position.set(x,y,z);g.add(o);return o;};
const box=(w,h,d,m,x,y,z,rad=.08)=>add(new RoundedBoxGeometry(w,h,d,6,Math.min(rad,w/2.01,h/2.01,d/2.01)),m,x,y,z);
const cyl=(rt,h,m,x,y,z,rb=rt)=>add(new T.CylinderGeometry(rt,rb,h,72),m,x,y,z);
const ball=(rad,m,x,y,z)=>add(new T.SphereGeometry(rad,48,32),m,x,y,z);
const rod=(a,b,rad=.03,m='copper')=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=cyl(rad,A.distanceTo(B),m,0,0,0);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o;};
const ring=(R,t,m,x,y,z)=>add(new T.TorusGeometry(R,t,24,96),m,x,y,z);
const plate=(pts,h,m,holeR)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));if(holeR){const c=new T.Path();c.absarc(0,0,holeR,0,Math.PI*2);s.holes.push(c);}return add(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:4,curveSegments:64}),m);};
const rack=(x,z,n,w,face)=>{for(let i=0;i<n;i++){const y=.42+i*.44;box(w,.38,w,face,x,y,z,.1);box(w*.96,.05,w*.96,'ink',x,y+.2,z,.02);for(let k=0;k<5;k++)box(.05,.2,.03,'ink',x-w*.32+k*w*.13,y,z+w/2+.005,.01);ball(.045,'lit',x+w*.34,y,z+w/2);}};
const D={
 'heterogeneous-llm-inference-on-aws'(){box(3.5,.18,2,'alu',0,.05,0,.09);rack(-.85,0,4,1.25,'copper');rack(.9,0,2,1.25,'alu');cyl(.36,.16,'ink',.55,2.75,0);cyl(.24,.06,'lit',.55,2.86,0);rod([.4,2.7,0],[-.85,2.05,0],.045);rod([.62,2.7,0],[.9,1.15,0],.045);},
 'private-inference-on-intel'(){box(3,.2,3,'ink',0,0,0,.08);for(let i=0;i<11;i++){const p=-1.3+i*.26;box(.12,.09,.26,'copper',p,-.02,1.55,.02);box(.26,.09,.12,'copper',1.55,-.02,p,.02);}box(2.3,.3,2.3,'alu',0,.24,0,.13);box(1.75,.05,1.75,'glass',0,.42,0,.02);box(.95,.8,.42,'copper',0,.86,0,.12);const s=ring(.3,.075,'alu',0,1.5,0);s.scale.y=1.05;rod([-.3,1.2,0],[-.3,1.5,0],.075,'alu');rod([.3,1.2,0],[.3,1.5,0],.075,'alu');const k=cyl(.09,.06,'ink',0,.9,.22);k.rotation.x=Math.PI/2;box(.06,.2,.05,'ink',0,.78,.22,.02);},
 'enterprise-ai-control-plane'(){box(3.2,.55,2.5,'copper',0,0,0,.22);box(3,.12,2.3,'ink',0,.3,0,.1);[-1.05,-.5,.05].forEach((x,i)=>{box(.1,.04,1.7,'alu',x,.38,0,.02);box(.36,.24,.28,i==1?'copper':'alu',x,.5,[-.45,.35,-.05][i],.07);});cyl(.42,.24,'alu',.95,.48,.5);cyl(.3,.06,'copper',.95,.63,.5);box(.05,.04,.24,'ink',.95,.68,.38,.01);const p=box(1.15,1.25,.08,'glass',.9,1.05,-.72,.04);p.rotation.x=-.12;[.25,.55,.4].forEach((h,i)=>box(.16,h,.05,i==1?'copper':'teal',.6+i*.3,.62+h/2,-.62,.02));ball(.06,'lit',.4,.42,1);},
 'ontology-ops'(){const parcel=(s,m,x,y,z)=>{box(s,s,s,m,x,y,z,.07);box(s*.2,s*1.02,s*1.02,'ink',x,y,z,.01);};parcel(1.2,'copper',0,.6,0);const n=[[-1.7,.35,.3,.6,'alu'],[1.6,.35,.6,.6,'alu'],[.5,.3,-1.8,.5,'teal']];n.forEach(([x,y,z,s,m])=>{rod([0,.6,0],[x,y,z],.045);parcel(s,m,x,y,z);});[[-1,2.1,-.3,.26,'lit'],[.85,2.3,0,.22,'alu'],[-.1,2.75,-.5,.17,'copper']].forEach(([x,y,z,s,m])=>{rod([0,1,0],[x,y,z],.035,'alu');ball(s,m,x,y,z);});},
 gonogo(){for(let i=0;i<4;i++)box(1.7,.1,2.1,i==3?'paper':i%2?'copper':'alu',-.7,.06+i*.16,.25,.04);for(let i=0;i<4;i++)box(1.05-(i==3?.4:0),.02,.07,'ink',-.8-(i==3?.2:0),.6,-.35+i*.3,.01);cyl(.26,.06,'copper',-.3,.62,.95);cyl(.5,.12,'ink',1.15,.06,-.2);rod([1.15,.1,-.2],[1.15,1.2,-.2],.09,'alu');box(.95,1.75,.5,'ink',1.15,2,-.2,.18);[[2.42,'copper'],[1.6,'lit']].forEach(([y,m])=>{const a=cyl(.34,.1,'alu',1.15,y,.06);a.rotation.x=Math.PI/2;const b=cyl(.27,.14,m,1.15,y,.08);b.rotation.x=Math.PI/2;});},
 driftline(){box(3.7,.2,1.3,'ink',0,0,0,.09);[2.1,2.02,2.08,1.75,1.3,.8].forEach((h,i)=>{const x=-1.45+i*.58;box(.42,h,.8,i==5?'copper':i>2?'teal':'alu',x,.1+h/2,0,.08);if(i<5)box(.42,.09,.8,'glass',x,h+.2,0,.03);});rod([-1.8,2.45,.1],[1.8,2.45,.1],.035,'alu');rod([1.45,2.4,.1],[1.45,1.05,.1],.028);const c=add(new T.ConeGeometry(.11,.24,40),'copper',1.45,1.08,.1);c.rotation.x=Math.PI;ball(.09,'lit',1.8,2.45,.1);},
 'hvac-ai-service-desk'(){box(2.7,1.35,2.1,'alu',0,0,0,.14);box(2.85,.16,2.25,'copper',0,-.72,0,.06);for(let i=0;i<6;i++)box(1.5,.07,.08,'ink',-.4,-.36+i*.15,1.05,.02);box(.55,.8,.06,'copper',.92,.02,1.05,.03);ball(.05,'lit',.92,.3,1.09);cyl(.88,.1,'ink',-.1,.7,0);const h=ring(.88,.09,'copper',-.1,.8,0);h.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const b=box(.68,.04,.32,'alu',0,0,0,.02);const a=i*Math.PI*.4;b.position.set(-.1+Math.cos(a)*.42,.83,Math.sin(a)*-.42);b.rotation.set(.35,a,0,'YXZ');}cyl(.19,.16,'teal',-.1,.86,0);},
 'energy-decision-ai-databricks'(){box(3.6,.25,1.5,'ink',0,0,0,.1);[1.5,.95,.45].forEach((f,i)=>{const x=-1.15+i*1.15;cyl(.46,f,i==2?'copper':'teal',x,.18+f/2,0);cyl(.5,1.75,'glass',x,1.02,0);cyl(.51,.12,'alu',x,.2,0);cyl(.51,.14,'alu',x,1.93,0);cyl(.18,.16,'copper',x,2.07,0);});},
 fieldtwin(){const v=(x,z,a,b,c)=>{const p=cyl(.3,2.7,a,x,0,z);p.rotation.z=Math.PI/2;[-1.3,-.55,.55,1.3].forEach(d=>{const f=cyl(.44,.14,b,x+d,0,z);f.rotation.z=Math.PI/2;});ball(.52,b,x,0,z);cyl(.15,.95,a,x,.75,z);const w=ring(.52,.065,c,x,1.28,z);w.rotation.x=Math.PI/2;for(let i=0;i<3;i++){const s=cyl(.035,1.04,c,x,1.28,z);s.rotation.set(Math.PI/2,0,i*Math.PI/3);}cyl(.12,.14,c,x,1.28,z);};v(0,.8,'alu','ink','copper');v(0,-1.1,'glass','glass','glass');box(3.1,.1,3.4,'paper',0,-.62,-.1,.05);},
 'deepdive-agent-arena-2026'(){for(let i=0;i<6;i++){const s=box(2.5,.1,2,i==3?'copper':i%2?'alu':'ink',(i%2-.5)*.12,i*.19,0,.04);s.rotation.y=(i%3-1)*.04;}box(2.4,.05,1.9,'paper',0,1.06,0,.02);for(let i=0;i<4;i++)box(1.5,.02,.07,i==1?'copper':'ink',-.25,1.1,-.5+i*.27,.01);const G=new T.Group(),keep=g;g=G;const o=ring(.62,.1,'ink',0,0,0);const l=cyl(.58,.05,'glass',0,0,0);l.rotation.x=Math.PI/2;rod([.46,-.46,0],[.72,-.72,0],.08,'alu');rod([.7,-.7,0],[1.25,-1.25,0],.12,'copper');g=keep;G.position.set(.1,2.05,.35);G.rotation.y=.6;g.add(G);},
 'explainer-gif'(){[['ink',-.75],['alu',0],['ink',.75]].forEach(([m,z],i)=>{const x=-.35+i*.35;box(2.5,1.8,.14,m,x,.15*-i,z,.1);box(2.05,1.25,.08,i==2?'paper':'glass',x,-.15*i,z+.07,.05);for(let k=0;k<7;k++)[-.77,.77].forEach(y=>box(.17,.1,.05,i==1?'ink':'copper',x-1+k*.333,y-.15*i,z+.07,.02));});const t=plate([[-.3,-.38],[.42,0],[-.3,.38]],.14,'copper');t.position.set(.35,-.3,.9);},
};
window.render=slug=>{const sc=new T.Scene();sc.environment=envMap;g=new T.Group();sc.add(g);D[slug]();
 const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(-3,8,5);sc.add(key);
 const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3()),R=b.getSize(new T.Vector3()).length()/2*1.08;
 const cam=new T.OrthographicCamera(-R,R,R,-R,.1,100);cam.position.copy(c).add(new T.Vector3(8,6.8,10));cam.lookAt(c);r.render(sc,cam);return r.domElement.toDataURL('image/png');};
window.ready=true;
</script>`;
const types = { '.js': 'text/javascript' };
const server = http.createServer(async (req, res) => {
  if (req.url === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end(html);
  if (!/^\/node_modules\/three\/[\w./-]+\.js$/.test(req.url) || req.url.includes('..')) return res.writeHead(404).end();
  try { res.writeHead(200, { 'content-type': types['.js'] }).end(await fs.readFile(`.${req.url}`)); } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction(() => window.ready);
const manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8'));
for (const slug of slugs) {
  if (!SUBJECTS[slug]) throw new Error(`Unknown slug ${slug}`);
  const file = `${OUT_DIR}/${slug}.png`;
  await fs.writeFile(file, Buffer.from((await page.evaluate((s) => window.render(s), slug)).split(',')[1], 'base64'));
  const entry = { slug, file, model: 'three.js local render', prompt: SUBJECTS[slug], requestId: 'scripts/render-icons.mjs', generatedAt: new Date().toISOString() };
  const i = manifest.findIndex((e) => e.slug === slug);
  if (i < 0) manifest.push(entry); else manifest[i] = entry;
  console.log(`ok ${slug}`);
}
await fs.writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
await browser.close(); server.close();
