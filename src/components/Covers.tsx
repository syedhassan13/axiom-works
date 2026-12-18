import type {SubjectId} from '@/engine/types';

export function Cover({id}:{id: SubjectId}) {
  return <svg aria-hidden viewBox="0 0 160 150" fill="none" stroke="#17151c" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M24 12q1 14 12 16-11 1-12 16-2-15-12-16 10-2 12-16M134 99q1 14 12 16-11 1-12 16-2-15-12-16 10-2 12-16" fill="white" strokeWidth="3"/>
    {id==='physics'?<g transform="rotate(-20 80 75)">
      {[0,60,120].map(a=><ellipse key={a} cx="80" cy="75" rx="70" ry="26" transform={`rotate(${a} 80 75)`}/>)}
      <circle cx="80" cy="75" r="22" fill="#ffbc35"/><circle cx="19" cy="88" r="9" fill="white"/><circle cx="112" cy="19" r="9" fill="#17151c"/>
      <path d="M75 68v6m11-6v6m-13 6q7 9 14 0"/>
    </g>:id==='math'?<g transform="rotate(14 80 75)">
      <path d="M27 49L82 13L135 42V103L81 139L27 111Z" fill="#fffdf3"/>
      <path d="M27 49L80 78L81 139L27 111Z" fill="#a78bff"/><path d="M80 78L135 42V103L81 139Z" fill="#17151c"/>
      <path d="M44 91l20 11M54 85v24M68 45l26 3M82 38v1m-3 17v1"/>
      <path d="M97 87l20 7m-20 7 20-22" stroke="white"/>
    </g>:<g transform="rotate(-12 80 75)">
      <rect x="29" y="27" width="112" height="97" rx="16" fill="#17151c"/><rect x="21" y="20" width="112" height="97" rx="16" fill="#fffdf3"/>
      <rect x="32" y="31" width="90" height="61" rx="12" fill="#17151c"/><path d="M54 51l-11 10 11 10m46-20 11 10-11 10M66 70q11 13 22 0" stroke="#baff47"/>
      <path d="M99 104h14M43 104h1m9 0h1"/><path d="M17 119h106l11 16H7Z" fill="white"/>
    </g>}
  </svg>
}
