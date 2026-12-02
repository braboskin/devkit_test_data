import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{d as t,p as n,t as r}from"./emotion-styled.browser.esm-S1j3W3-y.js";import{Yr as i,c as a,i as o,l as s,o as c,p as l,r as u,s as d,u as f}from"./createLucideIcon-CJupnsQi.js";import{D as p,E as m}from"./theme-Cm9WJ44k.js";import{B as h,Bt as g,E as _,G as v,I as y,L as b,W as x,g as S,n as ee,s as C,st as w}from"./ui-DMujB0O5.js";var T=[{id:`dayGridMonth`,label:`Месяц`},{id:`timeGridWeek`,label:`Неделя`},{id:`timeGridDay`,label:`День`},{id:`multiMonthYear`,label:`Год`},{id:`agenda`,label:`Агенда`}],E=e(n(),1),D=r.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`,O=r.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-left: auto;
  padding: 4px;
  background: var(--sunken);
  border: 1px solid var(--border);
  border-radius: 12px;

  && .ant-btn {
    min-height: 28px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 13px;
  }
`,k=r.div`
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 16px;
  align-items: start;

  @media (max-width: 899px) {
    grid-template-columns: minmax(0, 1fr);
  }
`,A=r(v)`
  display: grid;
  gap: 12px;
  align-content: start;
  padding: 12px;

  @media (max-width: 899px) {
    order: 2;
  }
`,j=r.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`,M=r(v)`
  min-width: 0;
  padding: 12px 14px 14px;
  overflow: hidden;
`,N=r.p`
  margin: 0 0 6px;
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
  text-transform: capitalize;
`,P=r.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;

  && .ant-btn {
    width: 100%;
    min-height: 28px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--text);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  && .ant-btn.ant-btn-default:hover {
    background: var(--hover);
  }

  && .ant-btn.ant-btn-text:hover {
    background: var(--hover);
  }
`,F=r.span`
  color: var(--faint);
  font-size: 11px;
  letter-spacing: 0.06em;
`,te=r.div`
  border-left: 3px solid transparent;
  padding-left: 8px;

  && .ant-checkbox-wrapper {
    min-height: 32px;
    color: var(--text);
  }
`,ne=r.h2`
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`,I=r.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-end;
`,L=r.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`,R=r(v)`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
`,z=r.span`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
`,B=r.span`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex: none;
`,V=r.span`
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
`,H=r.p`
  margin: 0;
  color: var(--muted);
  font-size: 13px;
`,U=t(),W=`atlas.calendar.hidden`,G=r.form`
  display: grid;
  gap: 12px;
`,K=r.div`
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: 479px) {
    grid-template-columns: minmax(0, 1fr);
  }
`,q=r.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
`;function J(){let e=new Date,t=String(e.getMonth()+1).padStart(2,`0`),n=String(e.getDate()).padStart(2,`0`);return`${e.getFullYear()}-${t}-${n}`}function Y(e){let t=String(e.getMonth()+1).padStart(2,`0`),n=String(e.getDate()).padStart(2,`0`);return`${e.getFullYear()}-${t}-${n}`}function X(e){let t=new Date(`${e}T00:00:00`),n=new Date(t.getFullYear(),t.getMonth()-1,1),r=new Date(t.getFullYear(),t.getMonth()+2,1);return{start:n.toISOString(),end:r.toISOString()}}function re(e){let t=new Date(`${e}T00:00:00`),n=new Date(t);n.setDate(t.getDate()-(t.getDay()+6)%7);let r=new Date(n);return r.setDate(n.getDate()+7),{start:n.toISOString(),end:r.toISOString()}}function Z(e){return e&&(e.length===16?`${e}:00`:e)}function ie(e){return`color-mix(in srgb, ${e} 30%, var(--raised))`}function Q(){let[e,t]=i(),n=e.get(`view`)??`timeGridWeek`,[r,a]=(0,E.useState)(e.get(`date`)??J()),[c,l]=(0,E.useState)(()=>n===`timeGridWeek`?re(r):X(r)),[f,_]=(0,E.useState)(()=>{try{let e=window.localStorage.getItem(W);return e?JSON.parse(e):[]}catch{return[]}}),[v,y]=(0,E.useState)(null),N=b(),P=S(()=>w(`/api/spheres`),[]),F=S(()=>w(`/api/projects`),[]),L=S(()=>w(`/api/events${g({from:c.start,to:c.end,expand:`true`})}`),[c.start,c.end]);(0,E.useEffect)(()=>{try{window.localStorage.setItem(W,JSON.stringify(f))}catch{}},[f]);let R=(0,E.useMemo)(()=>{let e=new Map;for(let t of P.data??[])t.color&&e.set(t.id,t.color);return e},[P.data]),z=(L.data??[]).filter(e=>e.sphere_id===null||e.sphere_id===void 0||!f.includes(e.sphere_id)),B=e.get(`event`),V=(0,E.useRef)(null);(0,E.useEffect)(()=>{if(!B){V.current=null;return}let e=Number(B);if(!Number.isFinite(e)||V.current===e)return;let i=(L.data??[]).filter(t=>t.id===e),a=i.find(e=>e.start_at.slice(0,10)===r)??i[0];a&&(V.current=e,y({mode:`edit`,event:a,start:a.start_at,end:a.end_at??``,allDay:a.all_day}),t({view:n,date:r},{replace:!0}))},[B,L.data,n,r,t]);let H=z.map(e=>{let t=e.sphere_id?R.get(e.sphere_id)??`var(--accent)`:`var(--accent)`;return{id:String(e.id),title:e.title,start:e.start_at,...e.end_at?{end:e.end_at}:{},allDay:e.all_day,backgroundColor:ie(t),borderColor:`color-mix(in srgb, ${t} 55%, transparent)`,textColor:`var(--text)`}});function G(e){t({view:e,date:r},{replace:!0})}function K(e){let i=new Date(`${r}T00:00:00`);n===`dayGridMonth`||n===`agenda`?i.setMonth(i.getMonth()+e):n===`timeGridWeek`?i.setDate(i.getDate()+e*7):n===`multiMonthYear`?i.setFullYear(i.getFullYear()+e):i.setDate(i.getDate()+e);let o=Y(i);a(o),t({view:n,date:o},{replace:!0})}function q(){let e=J();a(e),t({view:n,date:e},{replace:!0})}function Q(){y({mode:`create`,start:`${r}T09:00:00`,end:`${r}T10:00:00`,allDay:!1})}function se(e,t){l({start:e,end:t})}async function ce(e){if(e.preventDefault(),!v)return;let t=new FormData(e.currentTarget),n={title:String(t.get(`title`)??``).trim(),start_at:Z(String(t.get(`start_at`)??``)),end_at:Z(String(t.get(`end_at`)??``))||null,all_day:t.get(`all_day`)===`on`,sphere_id:t.get(`sphere_id`)?Number(t.get(`sphere_id`)):null,project_id:t.get(`project_id`)?Number(t.get(`project_id`)):null,rrule:String(t.get(`rrule`)??``).trim()||null,remind_minutes:t.get(`remind_minutes`)?Number(t.get(`remind_minutes`)):null};try{v.mode===`edit`&&v.event?await w(`/api/events/${v.event.id}`,{method:`PATCH`,body:JSON.stringify(n)}):await w(`/api/events`,{method:`POST`,body:JSON.stringify(n)}),y(null),L.reload()}catch{}}function le(){let e=v?.event;e&&N({title:`Удалить событие?`,content:e.title,okText:`Удалить`,danger:!0,onOk:async()=>{try{await w(`/api/events/${e.id}`,{method:`DELETE`}),y(null),L.reload()}catch{}}})}async function ue(e,t,n,r){try{await w(`/api/events/${e}`,{method:`PATCH`,body:JSON.stringify({start_at:Z(t),end_at:n?Z(n):null,all_day:r})}),L.reload()}catch{L.reload()}}return(0,U.jsxs)(x,{header:(0,U.jsxs)(U.Fragment,{children:[(0,U.jsx)(h,{title:`Календарь`,description:`События сфер и проектов; повторяющиеся, с напоминаниями.`,actions:(0,U.jsxs)(I,{children:[(0,U.jsx)(d,{label:`Предыдущий период`,onClick:()=>K(-1),children:(0,U.jsx)(p,{size:18,"aria-hidden":`true`})}),(0,U.jsx)(u,{onClick:q,children:`Сегодня`}),(0,U.jsx)(d,{label:`Следующий период`,onClick:()=>K(1),children:(0,U.jsx)(m,{size:18,"aria-hidden":`true`})}),(0,U.jsx)(u,{variant:`primary`,onClick:Q,children:`Добавить событие`})]})}),(0,U.jsx)(D,{children:(0,U.jsx)(O,{role:`group`,"aria-label":`Вид календаря`,children:(0,U.jsx)(s,{value:n,onChange:e=>G(String(e)),options:T.map(e=>({value:e.id,label:e.label}))})})})]}),children:[(0,U.jsxs)(k,{children:[(0,U.jsxs)(A,{"aria-label":`Календари`,children:[(0,U.jsx)(oe,{date:r,onPick:e=>{a(e),t({view:n,date:e},{replace:!0})}}),(0,U.jsx)(ne,{children:`Сферы`}),(0,U.jsx)(`div`,{children:(P.data??[]).map(e=>(0,U.jsx)(te,{style:{borderLeftColor:e.color??`var(--accent)`},children:(0,U.jsx)(o,{label:e.name,checked:!f.includes(e.id),onChange:()=>_(t=>t.includes(e.id)?t.filter(t=>t!==e.id):[...t,e.id])})},e.id))})]}),(0,U.jsxs)(j,{children:[L.loading?(0,U.jsx)(C,{}):null,n===`agenda`?(0,U.jsx)(ae,{events:z,colorOf:R}):(0,U.jsx)(M,{children:(0,U.jsx)(ee,{view:n,date:r,events:H,onSelect:(e,t,n)=>y({mode:`create`,start:e,end:t,allDay:n}),onEventClick:e=>{let t=(L.data??[]).find(t=>t.id===e);t&&y({mode:`edit`,event:t,start:t.start_at,end:t.end_at??``,allDay:t.all_day})},onEventChange:(e,t,n,r)=>void ue(e,t,n,r),onDatesChange:se})})]})]}),v?(0,U.jsx)($,{dialog:v,spheres:P.data??[],projects:F.data??[],onSave:e=>void ce(e),onDelete:()=>void le(),onClose:()=>y(null)}):null]})}function ae({events:e,colorOf:t}){let n=[...e].sort((e,t)=>e.start_at.localeCompare(t.start_at));return n.length===0?(0,U.jsx)(H,{children:`В этом диапазоне событий нет.`}):(0,U.jsx)(L,{children:n.map(e=>(0,U.jsxs)(R,{as:`li`,children:[(0,U.jsxs)(z,{children:[(0,U.jsx)(B,{style:{background:e.sphere_id?t.get(e.sphere_id)??`var(--accent)`:`var(--accent)`},"aria-hidden":`true`}),(0,U.jsx)(`strong`,{children:e.title})]}),(0,U.jsx)(V,{children:e.all_day?`${e.start_at.slice(0,10)} · весь день`:e.start_at.slice(0,16).replace(`T`,` `)})]},`${e.id}-${e.start_at}`))})}function oe({date:e,onPick:t}){let n=new Date(`${e}T00:00:00`),r=n.getFullYear(),i=n.getMonth(),a=new Date(r,i,1),o=(a.getDay()+6)%7,s=new Date(r,i+1,0).getDate(),c=[...Array.from({length:o},()=>null),...Array.from({length:s},(e,t)=>t+1)];return(0,U.jsxs)(`div`,{children:[(0,U.jsx)(N,{children:a.toLocaleDateString(`ru-RU`,{month:`long`,year:`numeric`})}),(0,U.jsxs)(P,{children:[[`П`,`В`,`С`,`Ч`,`П`,`С`,`В`].map((e,t)=>(0,U.jsx)(F,{children:e},`${e}-${t}`)),c.map((e,o)=>e===null?(0,U.jsx)(`span`,{},`empty-${o}`):(0,U.jsx)(u,{variant:r===n.getFullYear()&&i===n.getMonth()&&e===n.getDate()?`primary`:`ghost`,"aria-label":`${e} ${a.toLocaleDateString(`ru-RU`,{month:`long`})}`,onClick:()=>t(`${r}-${String(i+1).padStart(2,`0`)}-${String(e).padStart(2,`0`)}`),children:e},e))]})]})}function $({dialog:e,spheres:t,projects:n,onSave:r,onDelete:i,onClose:s}){let d=e.event,p=[{value:``,label:`Без сферы`},...t.map(e=>({value:e.id,label:e.name}))],m=[{value:``,label:`Без проекта`},...n.map(e=>({value:e.id,label:e.name}))];return(0,U.jsx)(y,{open:!0,title:e.mode===`edit`?`Событие`:`Новое событие`,onClose:s,footer:!1,children:(0,U.jsxs)(G,{onSubmit:r,children:[(0,U.jsx)(l,{label:`Название`,name:`title`,required:!0,defaultValue:d?.title??``}),(0,U.jsxs)(K,{children:[(0,U.jsx)(c,{label:`Начало`,name:`start_at`,withTime:!0,defaultValue:d?.start_at??e.start}),(0,U.jsx)(c,{label:`Конец`,name:`end_at`,withTime:!0,defaultValue:d?.end_at??e.end})]}),(0,U.jsxs)(K,{children:[(0,U.jsx)(f,{label:`Сфера`,name:`sphere_id`,options:p,defaultValue:d?.sphere_id??``}),(0,U.jsx)(f,{label:`Проект`,name:`project_id`,options:m,defaultValue:d?.project_id??``})]}),(0,U.jsx)(_,{label:`Повторение`,name:`rrule`,defaultValue:d?.rrule??``,start:d?.start_at??null}),(0,U.jsx)(a,{label:`Напомнить, минут`,name:`remind_minutes`,min:0,defaultValue:d?.remind_minutes??null}),(0,U.jsx)(o,{label:`Весь день`,name:`all_day`,defaultChecked:e.allDay}),(0,U.jsxs)(q,{children:[(0,U.jsx)(u,{variant:`primary`,htmlType:`submit`,children:`Сохранить`}),e.mode===`edit`?(0,U.jsx)(u,{variant:`danger`,onClick:i,children:`Удалить`}):null,(0,U.jsx)(u,{variant:`ghost`,onClick:s,children:`Отмена`})]})]})})}export{Q as default};