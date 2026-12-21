const people = ['Lina','Hugo','Inès','Sam','Manon'].map((pseudo,i)=>({
 id:'local-'+i,pseudo,profileImage:'img/profil/picture/'+['cat','dog','bird','fish','dauphin'][i]+'-pp.png'
}))
function message(user:any,content:string,minutes=0){
 return {id:crypto.randomUUID(),content,user,createdAt:new Date(Date.now()-minutes*60000).toISOString(),
 status:'VISIBLE',reportCount:0,likeCount:0,likedByMe:false}
}
function group(eventId:string,creator:any,b:any,joinedByMe=true){
 const {title,firstMessage,lieuRdv=null,heureRdv=null,contactRdv=null}=b
 const first=message(creator,firstMessage,joinedByMe?0:45)
 return {id:crypto.randomUUID(),eventId,title,creator,createdAt:first.createdAt,status:'OPEN',joinedByMe,
  participantCount:1,firstMessagePreview:firstMessage,options:{lieuRdv,heureRdv,contactRdv},messages:[first]}
}
export function seedGroups(){
 return [
 ['1','Premiers pas en salsa','Esplanade, près des bancs','17:40','Je viens seule et je débute. On se retrouve avant le cours ?','Moi aussi ! Je porterai un foulard jaune.'],
 ['1','Covoiturage depuis Martigues','Parking de la Halle','17:10','Je pars de Martigues, il me reste deux places.','Je veux bien une place pour l’aller. Je rentrerai avec des amis.'],
 ['0','Devant la scène','Entrée du quai','19:30','On se retrouve côté canal pour le premier concert ?','Oui, je serai là avec mon frère.'],
 ['2','Café et tour du marché','Place Jean Jaurès','09:00','Qui veut prendre un café avant de faire le marché ?','Partante ! Je vous rejoins devant la fontaine.'],
 ['3','Balade photo','Entrée de la plage du Rouet','09:45','On se retrouve avant le départ pour quelques photos de la côte ?','Avec plaisir, je prendrai mon appareil.'],
 ['4','Le concert en solo à plusieurs','Parvis du théâtre','14:40','Si vous venez en solo, on peut entrer ensemble.','Bonne idée, je vous attends à la billetterie.'],
 ['5','Jazz entre amis','Grille du parc','18:45','On s’installe sous les pins pour le quartet ?','Je prends une grande couverture pour le groupe.']
 ].map(([eventId,title,lieuRdv,heureRdv,firstMessage,reply],i)=>{
  const g=group(eventId,people[i%5],{title,lieuRdv,heureRdv,firstMessage},false)
  g.messages.push(message(people[(i+1)%5],reply,15))
  g.participantCount=2+i%4
  return g
 })
}
export function handleGroups(groups:ReturnType<typeof seedGroups>,user:any,path:string,method:string,b:any,q=''){
 const [key,id,action]=path.split('/')
 if(key==='events'){
  if(method==='GET')return groups.filter(g=>g.eventId===id && g.title.toLowerCase().includes(q.toLowerCase()))
  const g=group(id,user,b)
  groups.unshift(g)
  return g
 }
 if(key==='conversation-messages'){
  const m=groups.flatMap(g=>g.messages).find(m=>m.id===id)
  if(!m)return {ok:false}
  if(action==='like'){
   m.likedByMe=!m.likedByMe
   m.likeCount+=m.likedByMe?1:-1
   return {ok:true,liked:m.likedByMe,likeCount:m.likeCount}
  }
  if(action==='report')return {ok:true,reportCount:++m.reportCount,status:m.status}
 }
 const g=groups.find(g=>g.id===id)
 if(!g)return method==='GET'?[]:{ok:false}
 if(action==='messages'){
  if(method==='GET')return g.messages
  const m=message(user,b.content)
  g.messages.push(m)
  return m
 }
 if(method==='DELETE' && (g.creator.id===user.id||user.isAdmin))groups.splice(groups.indexOf(g),1)
 if(['join','leave'].includes(action) && g.joinedByMe!==(action==='join')){
  g.joinedByMe=action==='join'
  g.participantCount+=g.joinedByMe?1:-1
 }
 return {ok:true}
}
