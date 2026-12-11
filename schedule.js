export const DAYS=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag'];
export function validatePlan(p){
  const str=(v,max=300)=>typeof v==='string'&&v.length<=max;
  const time=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  if(!p||!str(p.title)||!str(p.week)||!str(p.notice)||!str(p.updated)||!Number.isFinite(Date.parse(p.updated))||!p.days)throw new Error('Ungültiger Stundenplan.');
  for(const d of DAYS){if(!Array.isArray(p.days[d])||p.days[d].length>40)throw new Error('Ungültiger Wochentag.');for(const r of p.days[d])if(!r||!time(r.start)||!time(r.end)||r.start>=r.end||!str(r.title)||!['normal','changed','cancelled'].includes(r.status)||!(r.note===undefined||str(r.note)))throw new Error('Ungültiger Termin.');}
  return p;
}
export async function loadPlan(){
  const response=await fetch('./schedule.json',{cache:'no-store'});if(!response.ok)throw new Error('Stundenplan nicht erreichbar.');return {plan:validatePlan(await response.json()),cached:response.headers.get('X-L4L-Cached')==='1'};
}
export function planText(plan,day){return `${plan.title}\n${plan.week}\n${day}\n${plan.notice}\n${plan.days[day].map(r=>`${r.start}–${r.end}: ${r.title}${r.status==='cancelled'?' (Entfällt)':r.status==='changed'?' (Geändert)':''}${r.note?' – '+r.note:''}`).join('\n')}`}
