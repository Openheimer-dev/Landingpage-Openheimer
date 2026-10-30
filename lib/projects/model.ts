export type Project = {id:string;client_id:string;name:string;description:string;status:string;delivery_date:string|null;preview_url:string|null;updated_at:string};
export type Client = {id:string;name:string;email:string;enabled:boolean;user_id:string|null};
export type Step = {id:string;project_id:string;position:number;name:string;status:string};
export const labels:Record<string,string>={planned:'Planejado',in_progress:'Em andamento',paused:'Pausado',completed:'Concluído',pending:'Pendente'};
export function progress(steps:Pick<Step,'status'>[]) {return steps.length ? Math.round(steps.filter(s=>s.status==='completed').length/steps.length*100):0;}
export function dateLabel(date:string) {return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'medium'}).format(new Date(date.length===10?`${date}T12:00:00-03:00`:date));}
