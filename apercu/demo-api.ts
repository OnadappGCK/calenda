import {seedGroups,handleGroups} from './demo-groups';
import { HttpInterceptorFn,HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
const user={id:'test',pseudo:'Démo',isAdmin:true,email:'demo@example.org',emailVerified:true};
function load(){
 const today=new Date();
 const events:any[]=[
 ['Les Nuits du port','Culture & spectacle','Martigues','Quai des Anglais',0,20,'Un concert en plein air au bord du canal. Le quai accueille trois groupes de la scène locale pour une soirée pop et rock.','CONCERT'],
 ['Salsa au coucher du soleil','Sortie','Sausset-les-Pins','Esplanade du port',1,18,'Venez apprendre les premiers pas de salsa puis danser face à la mer.','DANSE'],
 ['Marché provençal','Vie locale','Martigues','Place Jean Jaurès',0,9,'Produits de saison et spécialités des producteurs locaux.','FOOD'],
 ['Sentier des douaniers','Activités','Carry-le-Rouet','Plage du Rouet',2,10,'Balade guidée au bord des calanques.','SPORT'],
 ['Concert acoustique','Culture & spectacle','Martigues','Le Théâtre',0,15,'Une rencontre entre voix et guitare.','MUSIQUE'],
 ['Jazz au jardin','Culture & spectacle','Carry-le-Rouet','Au parc',1,19,'Quartet de jazz sous les pins.','LIVE']
 ].map(([titre,categorie,ville,lieu,j,h,description,tag]:any,i)=>{
 const start=new Date(today);start.setDate(start.getDate()+j);start.setHours(h,0,0,0)
 const end=new Date(+start+7200000)
 return {titre,categorie,ville,lieu,description,id:String(i),organisateur:user,public:true,imageUrl:'/assets/demo/'+i%4+'.webp',caracteristiques:[tag,'PLEIN_AIR'],dateDebut:start.toISOString(),dateFin:end.toISOString(),slots:[]}
 })
 return {events,news:events.slice(1,4).map(e=>({...e,datePublication:today.toISOString(),image:e.imageUrl,texte:e.description})),favs:[] as string[]}
}
let db:any;
export const demoApi:HttpInterceptorFn=(req)=>{
 const path=req.url.split('/api/')[1]||'',method=req.method
 const res=(body:any)=>of(new HttpResponse({body:structuredClone(body)}))
 if(typeof window==='undefined')return res([])
 db??=JSON.parse(sessionStorage.getItem('preview')||'null')||load()
 const save=(o:any)=>{sessionStorage.setItem('preview',JSON.stringify(db));return res(o)}
 if(path==='users/me')return res(user)
 if(path==='events/cities')return res(['Martigues','Sausset-les-Pins','Carry-le-Rouet'])
 if(path==='events/featured')return res(db.events.slice(0,3))
 if(path==='users/me/favorites')return res(db.events.filter((e:any)=>db.favs.includes(e.id)))
 if(path.startsWith('users/me/favorites/')){const id=path.split('/').pop();db.favs=db.favs.filter((v:string)=>v!==id);if(method==='POST')db.favs.push(id);return save({ok:true})}
 const [key,id,action]=path.split('/')
 if(path.startsWith('admin/merge/')&&path.endsWith('/preview'))return res({urls:[],failures:[],toDelete:[],scannedPages:0,foundUrls:0,dedupedUrls:0,parsed:0,withImage:0,withDescription:0,wouldCreate:0,skippedExisting:0,skippedPast:0,failed:0})
 if(action==='conversation-groups'||key==='conversation-groups'||key==='conversation-messages'){
   db.groups??=seedGroups()
   return save(handleGroups(db.groups,user,path,method,req.body,req.params.get('q')||''))
 }
 if(key==='events'||key==='news'){
 const rows=db[key]
 if(action)return res(action==='similar'?rows.slice(0,3):[])
 if(method==='GET')return res(id?rows.find((x:any)=>x.id===id):key==='news'?{items:rows,page:1,total:rows.length}:rows)
 if(method==='DELETE'){db[key]=rows.filter((x:any)=>x.id!==id);return save({ok:true})}
 const b:any=req.body
 const item=key==='news'?{titre:b.get('titre'),texte:b.get('texte'),datePublication:b.get('datePublication'),...(b.get('image')?{image:URL.createObjectURL(b.get('image'))}:{})}:{...b,organisateur:user,public:true,lieu:b.adresse}
 if(item.slots?.length){let a=item.slots[0],z=item.slots.at(-1);item.dateDebut=a.date+'T'+a.heureDebut;item.dateFin=z.date+'T'+z.heureFin}
 if(id)Object.assign(rows.find((x:any)=>x.id===id),item);else rows.unshift({...item,id:crypto.randomUUID()})
 return save(rows.find((x:any)=>x.id===id)||rows[0])
 }
 return res([])
}
