'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { Logo } from '@/components/ui';
import { Cover } from '@/components/Covers';
import { sfx } from '@/lib/sound';
import { GAMES } from '@/games/registry';
import { SUBJECTS, chaptersOf } from '@/content';

export default function Landing(){
  const router=useRouter();
  const {profile,setProfile}=useStore();
  const [name,setName]=useState('');
  const [edit,setEdit]=useState(false);
  function enter(url='/worlds/'){
    if(!profile || edit) setProfile(name.trim() || 'Explorer','🦊');
    sfx.levelUp();
    router.push(url);
  }
  return <main className="arcade">
    <header><Logo/><nav className="hidden sm:flex gap-8">
      <button onClick={()=>enter('/worlds/')}>Worlds</button>
      <button onClick={()=>enter('/modes/')}>Practice</button>
      <button onClick={()=>enter('/progress/')}>Progress</button>
    </nav><button className="outline-link" onClick={()=>enter('/home/')}>My base ↗</button></header>
    <section className="poster">
      <div>
        <div className="edition"><i/> FBISE &nbsp; / &nbsp; HSSC-I</div>
        <h1>Study mode.<br/><em>Game on.</em></h1>
        <p>Build circuits, bend graphs and program robots across {GAMES.reduce((a,g)=>a+g.missions.length,0)} playable missions.</p>
        <div className="signup">
          {profile&&!edit?<><button className="launch" data-testid="continue" onClick={()=>enter()}>Continue as {profile.name} →</button><button className="underline text-sm" onClick={()=>setEdit(true)}>Edit name</button></>:<>
          <input aria-label="Your name (optional)" data-testid="name" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&enter()} maxLength={18} placeholder="Your name"/>
          <button className="launch" data-testid="enter" onClick={()=>enter()}>Start playing <span>→</span></button></>}
        </div>
      </div>
      <img src="/axi.svg" alt="Axi surfing a giant pencil" className="floaty"/>
    </section>
    <div className="shelf"><h2>Pick a world</h2><div/><button onClick={()=>enter()}>View all ↗</button></div>
    <section className="covers">
      {SUBJECTS.map((s,i)=><button key={s.id} className={'cover '+s.id} onClick={()=>enter('/worlds/?subject='+s.id)}>
        <small>WORLD 0{i+1}</small>
        <strong>{['Physics','Mathematics','Computer Science'][i]}</strong>
        <span>{chaptersOf(s.id).length} chapters</span><Cover id={s.id}/><b>↗</b>
      </button>)}
    </section>
    <footer>Progress saves in this browser. You can leave your name blank to play as Explorer.</footer>
  </main>
}
