"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sky, Cloud, Environment, Text, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const ROUTES = [
  { name:"Bromo Sunrise", area:"Jawa Timur", distance:"18 km", color:"#f5a623", subtitle:"Lautan pasir • Gunung Bromo" },
  { name:"Pantai Selatan", area:"Yogyakarta", distance:"24 km", color:"#36b8c8", subtitle:"Bukit hijau • Samudra Hindia" },
  { name:"Dataran Tinggi Bali", area:"Bali", distance:"32 km", color:"#8dca72", subtitle:"Hutan tropis • Terasering" }
];

function Road({ route }) {
  const points = useMemo(() => {
    const p=[];
    for(let i=0;i<90;i++){ const z=18-i*2.1; p.push(new THREE.Vector3(Math.sin(i*.105)*5, .12+Math.sin(i*.07)*.45, z)); }
    return p;
  },[route]);
  const curve = useMemo(()=>new THREE.CatmullRomCurve3(points),[points]);
  const road = useMemo(()=>curve.getPoints(360),[curve]);
  const geometry = useMemo(()=>{
    const verts=[],idx=[];
    road.forEach((p,i)=>{ const tangent=curve.getTangent(i/360); const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize(); verts.push(p.x-side.x*3.8,p.y,p.z-side.z*3.8,p.x+side.x*3.8,p.y,p.z+side.z*3.8); if(i<360){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);} });
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g;
  },[road,curve]);
  return <group>
    <mesh geometry={geometry} receiveShadow><meshStandardMaterial color="#343b40" roughness={.96}/></mesh>
    {road.filter((_,i)=>i%10===0).map((p,i)=><mesh key={i} position={[p.x,p.y+.025,p.z]}><boxGeometry args={[.13,.025,.85]}/><meshBasicMaterial color="#f4e8c5"/></mesh>)}
    {[-1,1].map(s=><mesh key={s} position={[s*3.95,.17,0]} rotation={[0,0,0]}><boxGeometry args={[.12,.16,190]}/><meshStandardMaterial color="#e9e4d5"/></mesh>)}
  </group>;
}
function Bike({ steer }) {
  const ref=useRef();
  useFrame((_,d)=>{if(ref.current){ref.current.rotation.z=THREE.MathUtils.damp(ref.current.rotation.z,-steer*.23,d,5);}});
  return <group ref={ref} position={[0,.15,3]}>
    <mesh position={[0,.75,0]} castShadow><capsuleGeometry args={[.28,.85,5,10]}/><meshStandardMaterial color="#d72f32" metalness={.45} roughness={.3}/></mesh>
    <mesh position={[0,1.12,-.08]} castShadow><sphereGeometry args={[.3,20,14]}/><meshStandardMaterial color="#242b34" metalness={.35}/></mesh>
    <mesh position={[0,1.42,-.24]}><boxGeometry args={[.48,.12,.15]}/><meshStandardMaterial color="#e9e9e9" emissive="#f5dca0" emissiveIntensity={.7}/></mesh>
    <mesh position={[0,.48,.42]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.36,.09,12,24]}/><meshStandardMaterial color="#151719"/></mesh>
    <mesh position={[0,.48,-.55]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.36,.09,12,24]}/><meshStandardMaterial color="#151719"/></mesh>
    <mesh position={[0,1.12,.1]}><boxGeometry args={[.8,.08,.08]}/><meshStandardMaterial color="#20252a"/></mesh>
    <mesh position={[0,1.48,.18]}><boxGeometry args={[1.05,.07,.07]}/><meshStandardMaterial color="#bfc8ce" metalness={.7}/></mesh>
    <mesh position={[0,.93,.42]}><boxGeometry args={[.5,.32,.48]}/><meshStandardMaterial color="#181d22"/></mesh>
  </group>;
}
function Scenery({ route }) {
  const trees=useMemo(()=>Array.from({length:150},(_,i)=>{
    const side=i%2?1:-1, row=Math.floor(i/2);
    return {x:side*(8+Math.random()*24),z:13-row*2.35,y:0,s:.65+Math.random()*1.25, palm:route===1||route===2};
  }),[route]);
  const hills=useMemo(()=>Array.from({length:26},(_,i)=>({
    x:(i%2?1:-1)*(23+(i%5)*8),z:8-Math.floor(i/2)*12,
    sx:10+(i%4)*5,sy:7+(i%3)*4,sz:16+(i%5)*5
  })),[]);
  const groundColor=route===0?"#a18b68":route===1?"#456f50":"#477b4c";
  const hillColor=route===0?"#766b59":route===1?"#315d43":"#285d3e";
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.62,-65]}><planeGeometry args={[260,260]}/><meshStandardMaterial color={groundColor} roughness={1}/></mesh>
    {hills.map((h,i)=><mesh key={i} position={[h.x,-.1+h.sy*.32,h.z]} scale={[h.sx,h.sy,h.sz]} castShadow receiveShadow>
      <icosahedronGeometry args={[1,2]}/><meshStandardMaterial color={i%3===0?hillColor:groundColor} roughness={1} flatShading/>
    </mesh>)}
    {route===1&&<group>
      <mesh rotation={[-Math.PI/2,0,0]} position={[-72,-.35,-65]}><planeGeometry args={[105,250]}/><meshStandardMaterial color="#287e9a" roughness={.35} metalness={.08}/></mesh>
      {[-1,1].map((s,i)=><mesh key={i} position={[-42+s*5,1.2,-65]} rotation={[0,0,s*.12]}><boxGeometry args={[8,2.2,240]}/><meshStandardMaterial color="#b3a27d" roughness={1}/></mesh>)}
    </group>}
    {route===0&&<group>
      <mesh position={[-48,10,-83]} scale={[1.35,1,1]}><coneGeometry args={[23,31,9,5]}/><meshStandardMaterial color="#62594e" roughness={1} flatShading/></mesh>
      <mesh position={[-48,25,-83]}><torusGeometry args={[5.3,.8,8,28]}/><meshStandardMaterial color="#403c37" roughness={1}/></mesh>
      <mesh position={[49,8,-110]}><coneGeometry args={[27,25,8,4]}/><meshStandardMaterial color="#827765" roughness={1} flatShading/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.48,-65]}><planeGeometry args={[230,230]}/><meshStandardMaterial color="#a18b68" roughness={1}/></mesh>
    </group>}
    {route===2&&Array.from({length:9},(_,i)=><mesh key={i} position={[i%2?32:-32,1+i*.52,-12-i*15]}><boxGeometry args={[22,1.05,12]}/><meshStandardMaterial color={i%2?"#7d9b52":"#9bad62"} roughness={1}/></mesh>)}
    {trees.map((t,i)=><group key={i} position={[t.x,t.y,t.z]} scale={t.s}>
      <mesh position={[0,.85,0]}><cylinderGeometry args={[.11,.2,1.7,7]}/><meshStandardMaterial color="#60452e"/></mesh>
      {t.palm?<group position={[0,1.75,0]}>
        <mesh position={[0,.35,0]}><sphereGeometry args={[.28,8,6]}/><meshStandardMaterial color="#4a6c37"/></mesh>
        {Array.from({length:7},(_,j)=><mesh key={j} position={[Math.sin(j*.9)*.62,.28-Math.abs(Math.cos(j*.9))*.12,Math.cos(j*.9)*.62]} rotation={[Math.cos(j*.9)*.5,0,Math.sin(j*.9)*.5]}><coneGeometry args={[.18,1.55,5]}/><meshStandardMaterial color="#39784b" roughness={1}/></mesh>)}
      </group>:<mesh position={[0,1.9,0]}><coneGeometry args={[.9,2.5,7]}/><meshStandardMaterial color={route===0?"#4d6248":"#2d6746"} roughness={1}/></mesh>}
    </group>)}
    <group position={[0,0,-42]}>
      <mesh position={[-9,1.3,0]}><boxGeometry args={[.18,2.6,.18]}/><meshStandardMaterial color="#f2ead8"/></mesh>
      <mesh position={[-9,2.35,0]}><boxGeometry args={[2.5,.12,.12]}/><meshStandardMaterial color="#f2ead8"/></mesh>
    </group>
  </group>;
}
function World({ route, steer, speed, running }) {
  const bike=useRef();
  useFrame((_,dt)=>{if(bike.current && running){bike.current.position.x=THREE.MathUtils.damp(bike.current.position.x,steer*1.5,dt,3);}});
  return <group>
    <Sky sunPosition={[40,20,20]} turbidity={8} rayleigh={2.5}/>
    <ambientLight intensity={1.1}/><directionalLight position={[8,15,8]} intensity={2.3} castShadow shadow-mapSize={[2048,2048]}/>
    <fog attach="fog" args={["#c5d3d0",45,175]}/>
    <Road route={route}/><Scenery route={route}/>
    <group ref={bike}><Bike steer={steer}/></group>
    <Cloud position={[-12,13,-35]} speed={.08} opacity={.45}/><Cloud position={[14,17,-65]} speed={.06} opacity={.35}/>
  </group>;
}
export default function Home(){
  const [route,setRoute]=useState(0),[steer,setSteer]=useState(0),[speed,setSpeed]=useState(42),[started,setStarted]=useState(false),[km,setKm]=useState(0),[paused,setPaused]=useState(false);
  useEffect(()=>{
    const down=e=>{if(["ArrowLeft","a","A"].includes(e.key))setSteer(-1);if(["ArrowRight","d","D"].includes(e.key))setSteer(1);if(e.key==="ArrowUp"||e.key==="w")setSpeed(s=>Math.min(120,s+5));if(e.key==="ArrowDown"||e.key==="s")setSpeed(s=>Math.max(0,s-5));if(e.key===" ")setPaused(p=>!p);};
    const up=e=>{if(["ArrowLeft","ArrowRight","a","A","d","D"].includes(e.key))setSteer(0);};
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up)};
  },[]);
  useEffect(()=>{if(!started||paused)return;const t=setInterval(()=>setKm(v=>v+speed/3600),1000);return()=>clearInterval(t)},[started,paused,speed]);
  return <main className="shell">
    <header className="top"><div className="brand"><span className="brandIcon">✦</span><div><b>JELAJAH NUSANTARA</b><small>3D MOTOR TOURING EXPERIENCE</small></div></div><div className="live"><i/> SIMULASI OFFLINE</div></header>
    <section className="hero"><div><div className="eyebrow">EXPLORE THE ARCHIPELAGO</div><h1>Gas. Jelajah.<br/><em>Nikmati Indonesia.</em></h1><p>Ambil motormu, pilih jalur, dan rasakan perjalanan melewati lanskap indah Nusantara.</p></div><div className="routeBadge"><span>RUTE PILIHAN</span><b>{ROUTES[route].name}</b><small>{ROUTES[route].area} · {ROUTES[route].distance}</small></div></section>
    <section className="gameWrap"><div className="viewport">
      <Canvas shadows camera={{position:[0,5.1,10],fov:57}}><World route={route} steer={steer} speed={speed} running={started&&!paused}/></Canvas>
      <div className="hudTop"><div className="hudPill"><span>KECEPATAN</span><b>{speed}</b><small>KM/J</small></div><div className="hudPill"><span>JARAK</span><b>{km.toFixed(2)}</b><small>KM</small></div><div className="hudPill"><span>KONDISI</span><b>☀ CERAH</b></div></div>
      {!started&&<div className="overlay"><div className="startCard"><div className="startSymbol">🏍️</div><span>READY TO RIDE?</span><h2>Petualangan dimulai di sini.</h2><p>Pilih rute favoritmu lalu tekan mulai perjalanan.</p><button className="primary" onClick={()=>setStarted(true)}>MULAI TOURING <span>→</span></button></div></div>}
      {started&&paused&&<div className="overlay"><div className="startCard"><span>PAUSED</span><h2>Istirahat sejenak.</h2><button className="primary" onClick={()=>setPaused(false)}>LANJUTKAN</button></div></div>}
      <div className="hudBottom"><span>◉ INDONESIA · {ROUTES[route].area.toUpperCase()}</span><span>WASD / ← → UNTUK BELOK</span></div>
    </div>
    <aside className="controls"><div className="controlTitle"><div><span>YOUR JOURNEY</span><h3>Pilih perjalanan</h3></div><span className="step">01 / 03</span></div>
      <div className="routeList">{ROUTES.map((r,i)=><button key={r.name} className={"route "+(route===i?"selected":"")} onClick={()=>{setRoute(i);setKm(0)}}><span className="routeNo">0{i+1}</span><span className="routeInfo"><b>{r.name}</b><small>{r.area} · {r.subtitle}</small></span><span className="routeArrow">↗</span></button>)}</div>
      <div className="statGrid"><div><span>JARAK RUTE</span><b>{ROUTES[route].distance}</b></div><div><span>LEVEL</span><b>BEGINNER</b></div></div>
      <div className="actionRow"><button onClick={()=>setPaused(p=>!p)} disabled={!started} className="secondary">{paused?"▶ LANJUT":"Ⅱ PAUSE"}</button><button onClick={()=>{setStarted(false);setPaused(false);setKm(0);setSpeed(42)}} className="secondary">↻ RESET</button></div>
      <div className="hint"><b>CONTROL GUIDE</b><p>← → atau A / D <span>Belok</span></p><p>↑ ↓ atau W / S <span>Atur kecepatan</span></p><p>Space <span>Pause / lanjut</span></p></div>
    </aside></section>
    <footer><span>© 2026 JELAJAH NUSANTARA</span><span>DIBUAT UNTUK PECINTA TOURING INDONESIA</span></footer>
  </main>
}