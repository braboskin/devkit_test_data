import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{d as t,p as n,t as r}from"./emotion-styled.browser.esm-S1j3W3-y.js";import{a as i,c as a,d as o,l as s,u as c}from"./rrule-CHgbn9PS.js";import{t as l}from"./index-CbVMoTCE.js";import{Kr as u,i as d,l as f,r as p,s as m}from"./createLucideIcon-CJupnsQi.js";var h=e(n(),1),g=t(),_={todo:{label:`К выполнению`,tone:`info`},doing:{label:`В работе`,tone:`warn`},done:{label:`Готово`,tone:`ok`},cancelled:{label:`Отменено`,tone:`neutral`}},v={high:{label:`Высокий`,tone:`danger`},medium:{label:`Средний`,tone:`warn`},low:{label:`Низкий`,tone:`neutral`}},y=[{id:`todo`,label:`К выполнению`},{id:`doing`,label:`В работе`},{id:`done`,label:`Готово`},{id:`cancelled`,label:`Отменено`}],b=[{key:`due`,label:`По сроку`},{key:`priority`,label:`По приоритету`},{key:`title`,label:`По названию`},{key:`updated`,label:`По обновлению`}],x={priority:[],mode:`show`,sort:`due`,dir:`asc`},S=`atlas.board.filters.`;function C(e){return e===`due`||e===`priority`||e===`title`||e===`updated`}function w(e){let t=Object.fromEntries(y.map(e=>[e.id,{...x}]));try{let n=window.localStorage.getItem(`${S}${e}`);if(!n)return t;let r=JSON.parse(n);if(!r||typeof r!=`object`)return t;for(let e of y){let n=r[e.id];if(!n||typeof n!=`object`)continue;let i=n;t[e.id]={priority:Array.isArray(i.priority)?i.priority.filter(e=>typeof e==`string`):[],mode:i.mode===`hide`?`hide`:`show`,sort:C(i.sort)?i.sort:`due`,dir:i.dir===`desc`?`desc`:`asc`}}return t}catch{return t}}var T={ok:{bg:`color-mix(in srgb, var(--ok) 16%, transparent)`,fg:`var(--ok)`},warn:{bg:`color-mix(in srgb, var(--warn) 16%, transparent)`,fg:`var(--warn)`},danger:{bg:`color-mix(in srgb, var(--danger) 16%, transparent)`,fg:`var(--danger)`},info:{bg:`var(--accent-soft)`,fg:`var(--text)`},neutral:{bg:`var(--hover)`,fg:`var(--muted)`}};function E(e){return e===`high`?0:e===`medium`?1:2}function D(e){if(!e)return 1/0;let t=Date.parse(e);return Number.isNaN(t)?1/0:t}function O(e,t,n,r){let i;if(n===`due`){if(!e.due_at&&!t.due_at)return 0;if(!e.due_at)return 1;if(!t.due_at)return-1;i=D(e.due_at)-D(t.due_at)}else i=n===`priority`?E(e.priority)-E(t.priority):n===`title`?e.title.localeCompare(t.title,`ru`):D(e.updated_at)-D(t.updated_at);return r===`asc`?i:-i}function k(e){if(!e)return`—`;let t=new Date(e);return Number.isNaN(t.getTime())?`—`:t.toLocaleDateString(`ru-RU`,{day:`2-digit`,month:`2-digit`,year:`numeric`})}function A(e){return!e.due_at||e.status===`done`||e.status===`cancelled`?!1:D(e.due_at)<Date.now()}function j(e){return`${b.find(t=>t.key===e.sort)?.label??`Сортировка`}, ${e.dir===`asc`?`по возрастанию`:`по убыванию`}`}function M({storageKey:e,tasks:t,sphereNames:n,sphereColors:r,taskTitles:i,blockersByTask:l,peopleByTask:u,onMove:d}){let[f,p]=(0,h.useState)(()=>w(e));(0,h.useEffect)(()=>{try{window.localStorage.setItem(`${S}${e}`,JSON.stringify(f))}catch{}},[f,e]);let[_,b]=(0,h.useState)(null),[C,T]=(0,h.useState)(null),[D,k]=(0,h.useState)(null),[A,M]=(0,h.useState)(null),R=(0,h.useMemo)(()=>y.map(e=>{let n=f[e.id]??x,r=t.filter(t=>t.status===e.id),i=new Set(n.priority),a=[...i.size===0?r:r.filter(e=>{let t=i.has(e.priority);return n.mode===`show`?t:!t})].sort((e,t)=>O(e,t,n.sort,n.dir)),o=new Map;for(let e of r)o.set(e.priority,(o.get(e.priority)??0)+1);let s=[...o.entries()].map(([e,t])=>({value:e,label:v[e]?.label??e,count:t})).sort((e,t)=>E(e.value)-E(t.value));return{id:e.id,label:e.label,total:r.length,visible:a,priorityOptions:s,state:n}}),[t,f]);function z(e,t){p(n=>({...n,[e]:{...n[e]??x,...t}}))}function B(e,t){e.dataTransfer.setData(`text/plain`,String(t)),e.dataTransfer.effectAllowed=`move`,k(t)}function V(e,n){e.preventDefault(),M(null),k(null);let r=Number(e.dataTransfer.getData(`text/plain`));if(!Number.isFinite(r))return;let i=t.find(e=>e.id===r);i&&i.status!==n&&d(r,n)}return(0,g.jsx)(te,{children:R.map(e=>{let t=e.state.priority.length>0;return(0,g.jsxs)(ne,{$over:A===e.id,children:[(0,g.jsxs)(re,{children:[(0,g.jsx)(ie,{children:e.label}),(0,g.jsx)(ae,{title:`Показано ${e.visible.length} из ${e.total}`,children:e.visible.length}),(0,g.jsxs)(F,{children:[(0,g.jsx)(a,{compact:!0,placement:`bottomLeft`,open:_===e.id,onOpenChange:t=>b(t?e.id:null),content:(0,g.jsx)(N,{column:e,onChange:t=>z(e.id,t)}),children:(0,g.jsx)(m,{label:`Фильтр: ${e.label}`,onClick:()=>T(null),style:{width:28,height:28,minHeight:28,padding:0,color:t?`var(--accent)`:void 0},children:(0,g.jsx)(s,{size:14,"aria-hidden":`true`})})}),(0,g.jsx)(a,{compact:!0,placement:`bottomRight`,open:C===e.id,onOpenChange:t=>T(t?e.id:null),content:(0,g.jsx)(P,{state:e.state,onChange:t=>z(e.id,t)}),children:(0,g.jsx)(m,{label:`Сортировка: ${e.label}, ${j(e.state)}`,onClick:()=>b(null),style:{width:28,height:28,minHeight:28,padding:0},children:e.state.dir===`asc`?(0,g.jsx)(c,{size:14,"aria-hidden":`true`}):(0,g.jsx)(o,{size:14,"aria-hidden":`true`})})})]})]}),(0,g.jsxs)(I,{onDragOver:t=>{t.preventDefault(),t.dataTransfer.dropEffect=`move`,M(e.id)},onDragLeave:e=>{e.relatedTarget instanceof Node&&e.currentTarget.contains(e.relatedTarget)||M(null)},onDrop:t=>V(t,e.id),children:[e.visible.map(e=>(0,g.jsx)(ee,{task:e,sphereNames:n,sphereColors:r,taskTitles:i,blockersByTask:l,peopleByTask:u,dragging:D===e.id,onDragStart:B,onDragEnd:()=>{k(null),M(null)}},e.id)),e.visible.length===0?(0,g.jsx)(L,{children:e.total===0?`Нет задач`:`Нет задач по фильтру`}):null]})]},e.id)})})}function N({column:e,onChange:t}){let n=e.state.priority;return(0,g.jsxs)(de,{children:[(0,g.jsx)(f,{value:e.state.mode,options:[{value:`show`,label:`Показать`},{value:`hide`,label:`Скрыть`}],onChange:e=>t({mode:e===`hide`?`hide`:`show`})}),(0,g.jsx)(fe,{children:e.priorityOptions.map(e=>(0,g.jsx)(d,{label:`${e.label} (${e.count})`,checked:n.includes(e.value),onChange:r=>t({priority:r?[...n,e.value]:n.filter(t=>t!==e.value)})},e.value))}),(0,g.jsx)(pe,{children:(0,g.jsx)(p,{variant:`ghost`,disabled:n.length===0,onClick:()=>t({priority:[]}),children:`Сбросить`})})]})}function P({state:e,onChange:t}){return(0,g.jsxs)(me,{children:[b.map(n=>{let r=e.sort===n.key;return(0,g.jsxs)(he,{type:`button`,$active:r,onClick:()=>{t(r?{dir:e.dir===`asc`?`desc`:`asc`}:{sort:n.key,dir:n.key===`updated`?`desc`:`asc`})},children:[(0,g.jsx)(`span`,{children:n.label}),r?e.dir===`asc`?(0,g.jsx)(c,{size:13,"aria-hidden":`true`}):(0,g.jsx)(o,{size:13,"aria-hidden":`true`}):(0,g.jsx)(l,{size:13,style:{opacity:0},"aria-hidden":`true`})]},n.key)}),(0,g.jsx)(ge,{children:`Повторный клик меняет направление`})]})}function ee({task:e,sphereNames:t,sphereColors:n,taskTitles:r,blockersByTask:a,peopleByTask:o,dragging:s,onDragStart:c,onDragEnd:l}){let u=_[e.status],d=v[e.priority]??v.low,f=a.get(e.id)??[],p=o.get(e.id)??[],m=e.parent_id?r.get(e.parent_id)??`#${e.parent_id}`:null,h=e.sphere_id?t.get(e.sphere_id)??`Сфера #${e.sphere_id}`:null,y=e.sphere_id?n.get(e.sphere_id)??`var(--accent)`:`var(--faint)`;return(0,g.jsx)(R,{draggable:!0,$dragging:s,onDragStart:t=>c(t,e.id),onDragEnd:l,children:(0,g.jsxs)(z,{to:`/tasks/${e.id}`,draggable:!1,children:[(0,g.jsxs)(B,{children:[(0,g.jsxs)(V,{children:[`#`,e.id]}),(0,g.jsx)(H,{children:e.title})]}),(0,g.jsxs)(U,{children:[(0,g.jsx)(W,{$tone:u.tone,children:u.label}),(0,g.jsx)(W,{$tone:d.tone,children:d.label}),(0,g.jsxs)(G,{children:[e.progress??0,`%`]})]}),(0,g.jsx)(K,{"aria-hidden":`true`,children:(0,g.jsx)(q,{$value:e.progress??0})}),(0,g.jsxs)(oe,{children:[(0,g.jsxs)(J,{children:[(0,g.jsx)(`span`,{children:`Начало`}),(0,g.jsx)(`b`,{children:k(e.start_at)})]}),(0,g.jsxs)(J,{$overdue:A(e),children:[(0,g.jsx)(`span`,{children:`Срок`}),(0,g.jsx)(`b`,{children:k(e.due_at)})]})]}),(0,g.jsxs)(se,{children:[(0,g.jsxs)(Y,{children:[(0,g.jsx)(X,{children:`Родитель`}),(0,g.jsx)(`span`,{children:m??`—`})]}),(0,g.jsxs)(Y,{children:[(0,g.jsx)(X,{children:`Сфера`}),(0,g.jsx)(ce,{$color:y}),(0,g.jsx)(`span`,{children:h??`—`})]}),(0,g.jsxs)(Y,{children:[(0,g.jsx)(X,{children:`Повторение`}),(0,g.jsx)(`span`,{children:i(e.rrule)})]}),(0,g.jsxs)(Y,{children:[(0,g.jsx)(X,{children:`Теги`}),e.tags.length===0?(0,g.jsx)(`span`,{children:`—`}):(0,g.jsx)(Z,{children:e.tags.map(e=>(0,g.jsx)(Q,{children:e},e))})]}),(0,g.jsxs)(Y,{children:[(0,g.jsx)(X,{children:`Блокеры`}),f.length===0?(0,g.jsx)(`span`,{children:`—`}):(0,g.jsx)(Z,{children:f.map(e=>(0,g.jsx)(Q,{children:r.get(e)??`#${e}`},e))})]}),(0,g.jsxs)(Y,{children:[(0,g.jsx)(X,{children:`Люди`}),p.length===0?(0,g.jsx)(`span`,{children:`—`}):(0,g.jsx)(Z,{children:p.map(e=>(0,g.jsxs)(le,{children:[(0,g.jsx)($,{children:e.name.slice(0,1)}),e.name]},e.person_id))})]})]}),(0,g.jsxs)(ue,{children:[`Создана `,k(e.created_at),` · Обновлена`,` `,k(e.updated_at)]})]})})}var te=r.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(240px, 1fr));
  gap: 12px;
  align-items: start;
  overflow-x: auto;
  padding-bottom: 8px;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    overflow-x: visible;
  }

  @media (max-width: 767px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
`,ne=r.section`
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 120px;
  padding: 10px;
  border: 1px solid
    ${({$over:e})=>e?`var(--accent)`:`var(--border)`};
  border-radius: 16px;
  background: ${({$over:e})=>e?`var(--accent-soft)`:`var(--surface)`};
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
`,re=r.div`
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  margin-bottom: 8px;
`,ie=r.span`
  overflow: hidden;
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  text-overflow: ellipsis;
  white-space: nowrap;
`,ae=r.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--hover);
  color: var(--text);
  font-size: 11px;
  font-weight: 600;
`,F=r.div`
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
`,I=r.div`
  display: grid;
  gap: 8px;
`,L=r.p`
  margin: 0;
  padding: 8px 2px;
  color: var(--muted);
  font-size: 12px;
`,R=r.div`
  border: 1px solid var(--border);
  border-radius: 14px;
  background: color-mix(in srgb, var(--surface) 82%, transparent);
  backdrop-filter: blur(6px);
  opacity: ${({$dragging:e})=>e?.45:1};
  cursor: grab;
  transition:
    border-color 0.15s ease,
    opacity 0.15s ease;

  &:hover {
    border-color: var(--border-strong);
  }
`,z=r(u)`
  display: block;
  padding: 10px;
  border-radius: inherit;
  color: inherit;
  text-decoration: none;
`,B=r.div`
  display: flex;
  gap: 7px;
  align-items: baseline;
  margin-bottom: 7px;
`,V=r.span`
  flex: none;
  color: var(--faint);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
`,H=r.span`
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
`,U=r.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
`,W=r.span`
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  background: ${({$tone:e})=>T[e].bg};
  color: ${({$tone:e})=>T[e].fg};
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.5;
  white-space: nowrap;
`,G=r.span`
  margin-left: auto;
  color: var(--muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
`,K=r.div`
  height: 4px;
  margin: 7px 0 8px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--hover);
`,q=r.div`
  height: 100%;
  width: ${({$value:e})=>`${Math.max(0,Math.min(100,e))}%`};
  border-radius: inherit;
  background: var(--accent);
`,oe=r.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 7px;
`,J=r.div`
  display: grid;
  gap: 1px;
  min-width: 0;
  padding: 5px 6px;
  border: 1px solid var(--border);
  border-radius: 8px;

  span {
    color: var(--faint);
    font-size: 9.5px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  b {
    color: ${({$overdue:e})=>e?`var(--danger)`:`var(--text)`};
    font-size: 11.5px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }
`,se=r.div`
  display: grid;
  gap: 3px;
`,Y=r.div`
  display: flex;
  gap: 5px;
  align-items: baseline;
  min-width: 0;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.35;
`,X=r.span`
  flex: none;
  color: var(--faint);
  font-size: 10px;
  text-transform: uppercase;
`,ce=r.span`
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${({$color:e})=>e};
`,Z=r.span`
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  min-width: 0;
`,Q=r.span`
  padding: 0 5px;
  border-radius: 5px;
  background: var(--hover);
  color: var(--muted);
  font-size: 10px;
  line-height: 1.6;
  white-space: nowrap;
`,le=r.span`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--muted);
  font-size: 10.5px;
  white-space: nowrap;
`,$=r.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--text);
  font-size: 8px;
  font-weight: 600;
`,ue=r.div`
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px solid var(--border);
  color: var(--faint);
  font-size: 10px;
  line-height: 1.4;
`,de=r.div`
  display: grid;
  gap: 6px;
  width: max-content;
  min-width: 170px;
  max-width: min(240px, calc(100vw - 64px));
`,fe=r.div`
  display: grid;
  gap: 0;

  && .ant-checkbox-wrapper {
    min-height: 23px;
    color: var(--text);
    font-size: 12.5px;
  }

  && .ant-checkbox-wrapper + .ant-checkbox-wrapper {
    margin-top: 1px;
  }
`,pe=r.div`
  display: flex;
  justify-content: flex-end;
`,me=r.div`
  display: grid;
  gap: 1px;
  min-width: 185px;
`,he=r.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 27px;
  padding: 0 7px;
  border: 0;
  border-radius: 7px;
  background: ${({$active:e})=>e?`var(--hover)`:`transparent`};
  color: var(--text);
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: var(--hover);
  }
`,ge=r.p`
  margin: 4px 7px 0;
  color: var(--faint);
  font-size: 10.5px;
  line-height: 1.3;
`;export{M as TaskBoard};