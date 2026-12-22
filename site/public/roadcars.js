'use strict';
// Local metres, nose at -Z. Each pool entry owns its arrays so damage
// never bleeds to a second vehicle. Two draw calls including lamps and rims.
const roadCars3D=(()=>{
 const lengths={bus:10.2,school:8.4,truck:7.2,thar:4.1,creta:4.2,van:4.1,cab:4.1,
   auto:2.65,bike:1.85,swiggy:1.85,zomato:1.85,blinkit:1.85,zepto:1.85,
   ebike:1.75,scooter:1.98,cycle:1.91,person:.54};
 const finish={a4:0xb9c6d2,a6:0x9e2736,q3:0xcc842a,q5:0x194980,q7:0xdbe1e2,
   q7old:0x17243b,bmw:0x164f99,merc:0xc6c6c6,macan:0x154c8e,cayenne:0x9f252c,
   compass:0x374a40,octavia:0x236049,rapid:0xd6d9e2,city:0xaf1a2e};
 const delivery={swiggy:0xff670b,zomato:0xeb1936,zepto:0x8123d9,blinkit:0xffd416};
 const ink=0x101721,rubber=0x151821,steel=0x394653,alloy=0xaab9c4,white=0xeff5f7,
   glass=0x1d344a,gold=0xffc021,red=0xe11d30,darkRed=0x711124,blue=0x19549c;
 const typeOf=o=>o.type||o.calling||o.car?.sprite||o.car?.id||(o.opposing&&o.w>2.4?'truck':'car');
 const widthOf=o=>o.w||o.car?.width||(typeof widths!=='undefined'&&widths[typeOf(o)])||1.86;
 const coat=(o,k)=>o.rival&&Number.isInteger(o[k])&&o[k]>=0&&o[k]<=0xffffff?o[k]:null;
 function key(o){
   return typeOf(o)+'/'+widthOf(o)+(o.ghost?'/ghost':'')+(o.special?'/'+o.special:'')+
     (o.rival?'/crew/'+coat(o,'paint')+'/'+coat(o,'stripe'):'')
 }
 function length(o){return lengths[typeOf(o)]||4.6}
 const sides=[-1,1],tau=Math.PI*2;
 const sat=x=>Math.max(0,Math.min(1,x));
 const colors=new Map();
 function create(T,o,g,distant=false){
   const root=new T.Group(),type=typeOf(o),W=widthOf(o),L=length(o),Z=L/2;
   root.name='Road · '+type;
   const paints={p:[],c:[],i:[]},detail={p:[],c:[],i:[],uv:[]};
   const ambulance=o.special==='ambulance',electric=o.special==='electric',tanker=o.special==='tanker';
   const stripe=coat(o,'stripe');
   const lamps=[],motion=[],wheelRuns=[],prints=new Map();
   let atlas,pen,line=0,routeText;
   function tint(col){
     if(!colors.has(col))colors.set(col,new T.Color(col));
     return colors.get(col)
   }
   function face(col,pts,batch=paints,uv,lower=1,upper=lower){
     const base=batch.p.length/3,c=tint(col);
     for(let j=0;j<pts.length;j++){
       const p=pts[j],s=j<2?lower:upper;
       batch.p.push(p[0],p[1],p[2]);
       batch.c.push(c.r*s,c.g*s,c.b*s);
       if(batch.uv)batch.uv.push(uv?.[2*j]??.5,uv?.[2*j+1]??.03);
       if(j>1)batch.i.push(base,base+j-1,base+j)
     }
   }
   function box(c,x,y,z,w,h,d){
     const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2,f=z-d/2,t=z+d/2;
     const l1=[l,a,t],r1=[r,a,t],l2=[l,b,t],r2=[r,b,t],
       l3=[l,a,f],r3=[r,a,f],l4=[l,b,f],r4=[r,b,f];
     face(c,[l1,r1,r2,l2]);face(c,[r1,r3,r4,r2]);face(c,[r3,l3,l4,r4]);
     face(c,[l3,l1,l2,l4]);face(c,[l2,r2,r4,l4]);face(c,[l3,r3,r1,l1])
   }
   // Loft rounded rectangular sections. The centre vertices on long faces
   // let panels fold independently on impact.
   function ring([y,w,f,b,r],x){
     const a=.293*r;
     return [[x,y,b],[x+w-r,y,b],[x+w-a,y,b-a],[x+w,y,b-r],[x+w,y,(f+b)/2],
       [x+w,y,f+r],[x+w-a,y,f+a],[x+w-r,y,f],[x,y,f],[x-w+r,y,f],
       [x-w+a,y,f+a],[x-w,y,f+r],[x-w,y,(f+b)/2],[x-w,y,b-r],
       [x-w+a,y,b-a],[x-w+r,y,b]]
   }
   function shell(col,levels,x=0){
     let prev;
     for(const level of levels){
       const next=ring(level,x);
       if(!prev)face(col,[next[0],...next.slice(1).reverse()]);
       else for(let i=0;i<16;i++){
         const j=(i+1)%16;
         const pillar=level[8]&&(i%4===1||i%4===2);
         face(pillar?level[8]:level[5]??col,[prev[i],prev[j],next[j],next[i]],
           paints,null,pillar?.96:level[6]??1,pillar?1.06:level[7]??1)
       }
       prev=next
     }
     face(col,prev)
   }
   function pod(c,x,y,z,w,h,d,r){
     r=Math.min(w*.41,h*.41,d*.41,r);
     const f=z-d/2,b=z+d/2,a=y-h/2,t=y+h/2;
     shell(c,[[a,w/2-r*.45,f+r*.45,b-r*.45,r*.5],
       [a+r*.65,w/2,f,b,r],[t-r*.65,w/2,f,b,r],[t,w/2-r*.45,f+r*.45,b-r*.45,r*.5]],x)
   }
   function tube(c,a,b,r,R=r,n=7,cap=true){
     const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
     const u=new T.Vector3(0,1,0);
     if(Math.abs(axis.y)>.92)u.set(1,0,0);
     u.cross(axis).normalize();
     const v=new T.Vector3().crossVectors(axis,u),start=[],end=[];
     for(let j=0;j<n;j++){
       const cs=Math.cos(tau*j/n),sn=Math.sin(tau*j/n),
         x=u.x*cs+v.x*sn,y=u.y*cs+v.y*sn,z=u.z*cs+v.z*sn;
       start.push([a[0]+x*r,a[1]+y*r,a[2]+z*r]);
       end.push([b[0]+x*R,b[1]+y*R,b[2]+z*R])
     }
     for(let i=0;i<n;i++){
       const j=(i+1)%n;face(c,[start[i],start[j],end[j],end[i]])
     }
     if(cap===true)face(c,start.reverse());if(cap)face(c,end)
   }
   function panel(c,x,y,z,w,h,normal=1,batch=paints,uv){
     const a=x-normal*w/2,b=x+normal*w/2;
     face(c,[[a,y-h/2,z],[b,y-h/2,z],[b,y+h/2,z],[a,y+h/2,z]],batch,uv)
   }
   function lens(role,x,y,z,w,h,normal=1){
     lamps.push({role,from:detail.c.length});
     panel(white,x,y,z,w,h,normal,detail)
   }
   function lampQuad(role,reverse,pts){
     lamps.push({role,from:detail.c.length});
     face(white,reverse?pts.reverse():pts,detail)
   }
   // Four sign bands and a white strip for coloured lamps. Route indicators
   // can change while a bus enters the next section.
   function stamp(text,fg,bg,row){
     const y=row*58;
     pen.fillStyle=bg;pen.fillRect(0,y,256,58);
     pen.fillStyle=fg;pen.font='900 46px Arial, sans-serif';
     pen.textAlign='center';pen.textBaseline='middle';
     pen.fillText(text,128,y+31,237);atlas.needsUpdate=true
   }
   function sign(text,fg,bg,x,y,z,w,h,dir=1){
     if(typeof document==='undefined'){
       panel(Number('0x'+bg.slice(1)),x,y,z,w,h,dir);return
     }
     if(!atlas){
       const tile=document.createElement('canvas');tile.width=tile.height=256;
       pen=tile.getContext('2d');pen.fillStyle='#fff';pen.fillRect(0,0,256,256);
       atlas=new T.CanvasTexture(tile);atlas.colorSpace=T.SRGBColorSpace
     }
     if(!prints.has(text)){stamp(text,fg,bg,line);prints.set(text,line++)}
     const top=1-(prints.get(text)*58+2)/256,bottom=top-54/256;
     panel(white,x,y,z,w,h,dir,detail,[.01,bottom,.99,bottom,.99,top,.01,top])
   }
   function plate(z,y,id,commercial=true,x=0,w=.49){
     const dir=Math.sign(z),h=w*.245;
     box(ink,x,y,z,w+.035,h+.035,.032);
     sign(id,'#121926',commercial?'#ffcb34':'#e2e9ea',x,y,z+dir*.019,w,h,dir)
   }
   function animate(batch,y,z,mode,fn){
     const begin=batch.p.length;
     fn();
     motion.push({batch,y,z,mode,begin,end:batch.p.length})
   }
   // Indexed strips keep the normals continuous over pressed sheet metal.
   // Duplicate a rail only at a real crease, lamp joint or trim boundary.
   function skin(col,rows,reverse=false){
     const t=tint(col),n=rows[0].length;
     for(let j=0;j<rows.length;j++)for(let k=0;k<n;k++){
       const [x,y,z,m=1]=rows[j][k],b=paints.p.length/3,a=b-n;
       paints.p.push(x,y,z);paints.c.push(t.r*m,t.g*m,t.b*m);
       if(j&&k){
         if(reverse)paints.i.push(a-1,b,a,b,a-1,b-1);
         else paints.i.push(a-1,a,b,b,b-1,a-1)
       }
     }
   }
   function wheel(x,z,r,t,side,arch=true){
     const begin=paints.p.length,out=x+side*t/2;
     if(arch){
       const h=r*1.056;
       tube(ink,[out-side*.07,h,z],[out-side*.018,h,z],h,h,16,'end')
     }
     if(!arch&&side){
       // Inset tread and a rolled-over sidewall, tucked inside the wheel well.
       const tire=(d,R,m)=>Array.from({length:21},(_,i)=>
         [out-d*side,r+R*r*Math.cos(tau*i/20),z+R*r*Math.sin(tau*i/20),m]);
       skin(0x1c1e20,[tire(t,.94,.48),tire(t-.021,1,.85),tire(.024,1,1),tire(0,.91,1.2)],side<0);
       skin(0x1c1e20,[tire(0,.91,1),tire(-.002,.68,.68)],side<0);
       face(ink,side>0?tire(t,.94).reverse():tire(t,.94))
     }else tube(rubber,[side?out-side*t:x-t/2,r,z],[side?out:x+t/2,r,z],r,r,16);
     for(const s of side?[side]:sides){
       const p=x+s*t/2;
       tube(steel,[p,r,z],[p+s*.004,r,z],r*.71,r*.685,16,false);
       tube(alloy,[p+s*.004,r,z],[p+s*.009,r,z],r*.675,r*.625,16,'end');
       if(Z>3){
         // Ventilated pressed-steel wheels and deep hubs on buses and lorries.
         tube(0x787e82,[p+s*.008,r,z],[p+s*.011,r,z],r*.58,r*.553,16,'end');
         tube(steel,[p+s*.011,r,z],[p+s*.045,r,z],r*.324,r*.29,12,'end');
         tube(alloy,[p+s*.044,r,z],[p+s*.052,r,z],r*.195,r*.172,10,'end');
         animate(detail,r,z,'wheel',()=>{
           for(let i=0;i<9;i++){
             const pt=(d,u)=>[p+s*.018,r+d*r*Math.cos(tau*i/9+u),z+d*r*Math.sin(tau*i/9+u)];
             const q=[pt(.39,-.128),pt(.51,-.12),pt(.51,.12),pt(.39,.128)];
             face(ink,s>0?q:q.reverse(),detail)
           }
         });
         continue
       }
       tube(0x25292d,[p+s*.008,r,z],[p+s*.011,r,z],r*.588,r*.588,16,'end');
       tube(steel,[p+s*.012,r,z],[p+s*.021,r,z],r*.163,r*.125,8,'end');
       animate(detail,r,z,'wheel',()=>{
         const count=type==='cab'||type==='van'?9:5;
         for(let j=0;j<count;j++){
           const at=j*tau/count;
           const point=(a,d)=>[p+s*.016,r+r*Math.cos(a)*d,z+r*Math.sin(a)*d];
           const q=[point(at-.32,.123),point(at-.035,.61),point(at+.096,.61),point(at+.28,.123)];
           face(0x78818a,s>0?q:q.reverse(),detail);
           if(count===5){
             const v=[point(at+.1,.25),point(at+.21,.61),point(at+.282,.61),point(at+.25,.25)];
             face(0xb6c1cc,s>0?v:v.reverse(),detail)
           }
         }
       })
     }
     wheelRuns.push({begin,end:paints.p.length})
   }
   function chassis(w,r,axles,t=.21){
     box(ink,0,r*.88,(axles[0]+axles.at(-1))/2,w*1.53,r*.7,axles.at(-1)-axles[0]+r);
     for(const s of sides)for(const z of axles)wheel(s*(w-t/2+.019),z,r,t,s)
   }
   function mirrors(w,y,z,c,heavy=false){
     for(const s of sides){
       box(ink,s*(w+.025),y-.036,z,.19,.037,.054);
       if(heavy){
         box(c,s*(w+.071),y,z,.132,.27,.116);
         panel(alloy,s*(w+.071),y,z+.061,.11,.235)
       }else{
         const X=s*(w+.071),row=(x,h,d)=>[[X-x,y+h,z+d],[X+x,y+h,z+d]];
         skin(c,[row(.061,-.037,-.063),row(.079,.022,-.074),
           row(.057,.053,-.031),row(.062,.047,.043)],true);
         for(const k of sides){
           const q=[[X+k*.061,y-.037,z-.063],[X+k*.079,y+.022,z-.074],
             [X+k*.057,y+.053,z-.031],[X+k*.062,y+.047,z+.043],[X+k*.068,y-.037,z+.043]];
           face(c,k<0?q:q.reverse())
         }
         skin(ink,[row(.069,-.038,.043),row(.077,.011,.043),row(.062,.047,.043)]);
         skin(0x77848a,[row(.058,-.028,.046),row(.066,.009,.046),row(.053,.035,.046)])
       }
     }
   }
   function rearStack(x,y,z,w=.16,h=.45){
     box(ink,x,y,z,w+.04,h+.05,.046);
     lens(x<0?'left':'right',x,y+h*.344,z+.025,w,h*.25);
     lens('red',x,y+h*.045,z+.025,w,h*.29);
     lens('stop',x,y+h*.045,z+.028,w*.82,h*.114);
     panel(white,x,y-h*.205,z+.025,w,h*.137);
     lens('red',x,y-h*.39,z+.025,w,h*.167)
   }
   function grille(z,y,w,h,n=4){
     const dir=Math.sign(z);
     panel(ink,0,y,z,w,h,dir);
     for(let i=1;i<=n;i++)panel(steel,0,y-h/2+h*i/(n+1),z+dir*.005,w*.98,.015,dir)
   }
   function passenger(){
     const jeep=type==='thar',van=type==='van',taxi=type==='cab',creta=type==='creta';
     const yellow=taxi&&!o.police&&g.route?.city==='Kolkata';
     const suv=jeep||creta||['q3','q5','q7','q7old','compass','cayenne','macan'].includes(type);
     const c=coat(o,'paint')??(ambulance?0xf4f6f6:jeep?0x33383f:creta?0xe0e2dd:van?0xa9b2b9:yellow?0xf9b914:taxi?0xeaeae5:finish[type]||0x526a7e);
     const w=W*(o.car ? .47 : .445),r=jeep?.37:suv?.344:van?.292:taxi?.294:.314;
     const roof=jeep?1.84:van?1.875:suv?1.647:taxi?1.497:1.437;
     const belt=jeep?1.165:van?1.063:suv?1.114:taxi?.977:.95;
     const rear=jeep?Z-.278:Z-.037,nose=-Z+.027;
     const frontAxle=van?-1.29:jeep?-1.33:-L*.299,rearAxle=van?1.17:jeep?1.148:L*.277;
     const sill=jeep?.288:suv?.237:van?.203:.187,frame=jeep||van?ink:c;
     const t=jeep?.277:van?.176:taxi?.183:.214;
     const shoulder=belt-.218,arch=r+(jeep?.065:.044),clad=suv||van;
     const paintEdge=w-.018,endRadius=jeep||van?.157:.25;
     box(ink,0,.235,0,w*1.46,.141,rearAxle-frontAxle+.336);
     // The valances wrap into the wings. All lamp and trim surfaces reference
     // the same crown as the metal rather than floating on a flat plane.
     const rise=jeep||van?.053:suv?.105:.094;
     const ends=[],U=[-1,-.973,-.901,-.78,-.56,-.32,0,.32,.56,.78,.901,.973,1];
     const end=(n,u,y,offset=0,x=paintEdge,m=1)=>{
       const f=Math.abs(u),q=Math.max(0,(f-.73)/.27);
       return [x*u,y,(n>0?rear:nose)+n*(offset-endRadius*(.231*f*f+.769*q*q*q)),m]
     };
     for(const n of sides){
       // A higher departure angle uncovers the tyres below the rear bumper.
       const row=(y,off,width,m)=>{
         const lift=(n>0?rise:.044)*sat((shoulder-.137-y)/(shoulder-.137-sill));
         return U.map(u=>[...end(n,u,y+lift,off,width,m),y])
       };
       const ledge=row(sill+.098,.003,paintEdge-.008,.64);
       const skirt=row(sill,-.128,w-.116,.46),rim=row(sill+.044,-.026,w-.038,1.1);
       skin(ink,[skirt,rim,ledge],n<0);
       const edge=row(sill+.178,.015,paintEdge,.87),lip=row(shoulder-.12,.014,paintEdge,1.02);
       skin(clad?0x30353b:c,[ledge,edge],n<0);
       const mid=row(shoulder-.17,.007,paintEdge-.012,.77);
       skin(c,[edge,mid,lip],n<0);
       const crease=row(shoulder,-.017,paintEdge-.002,.76);
       const ridge=row(shoulder-.03,.004,paintEdge,1.06);
       skin(c,[lip,ridge,crease],n<0);
       ends.push([skirt,rim,ledge,edge,mid,lip,ridge,crease].map(r=>r.at(-1)));
       const high=row(belt-.068,n>0?-.052:-.08,w-.05,1.08);
       skin(c,[crease,row(belt-.103,-.026,paintEdge-.007,.99),high],n<0);
       const top=row(belt-.046,n>0?-.135:-.235,w-.083,.99);
       skin(c,[high,top],n<0)
     }
     const front=van?-1.755:jeep?-.72:-L*.245;
     const back=van||jeep?rear-.082:suv?rear-.19:taxi?L*.362:L*.334;
     const a=van?front+.418:jeep?front+.22:suv?front+.702:front+.706;
     const b=van||jeep?back-.073:suv?back-(type==='macan'?.683:.374):back-.683;
     const base=w-.071,top=base-(jeep?.043:van?.075:suv?.119:.138);
     const bottom=belt-.056,cap=roof-.093;
     for(const s of sides){
       const flared=jeep?.046:0;
       // Actual semicircular wheel openings, with a recessed inner liner and
       // a narrow rolled lip. The tread never sits on top of a door panel.
       const ext=arch+(suv?.043:.023),zs=[nose+endRadius];
       for(const z of [frontAxle,rearAxle]){
         const X=w+flared;
         wheel(s*(X-t/2-.022),z,r,t,s,false);
         const rim=(R,x,m)=>{
           const first=sill+(z<0?.044:0),last=sill+(z>0?.058:0);
           const pts=[[s*x,first,z-R,m]];
           for(let i=0;i<=12;i++)pts.push([s*x,r+R*Math.sin(i*Math.PI/12),z-R*Math.cos(i*Math.PI/12),m]);
           pts.push([s*x,last,z+R,m]);return pts
         };
         const inner=rim(arch,X-.186,.34),edge=rim(arch,X-.004,.71),lip=rim(ext,w-.004,.86);
         const backing=inner.slice();
         face(ink,s>0?backing:backing.reverse());
         skin(ink,[inner,edge],s>0);
         skin(suv?0x2c3035:c,[edge,rim(arch+.012,X,1.29),lip],s>0);
         const upper=lip.slice(1,-1).map(p=>[s*(paintEdge-.002),shoulder,p[2],.95]);
         skin(c,[lip.slice(1,-1),upper],s>0);
         zs.push(z-ext,z+ext)
       }
       zs.push(rear-endRadius);
       // Use identical edge vertices for the corner returns and the sides.
       // They stay joined even when a damaged bumper folds back.
       const flank=(z,y,m)=>{
         const lift=(z===zs[1]?.044:z===zs[4]?.058:0)*sat((r-y)/(r-sill));
         return [s*(w-.004-.016*sat((y-r)/(shoulder-r))),y+lift,z,m]
       };
       for(let i=0;i<3;i++){
         const rows=ends[i===2?1:0].map(([x,y,z,m,h])=>{
           const tip=[s*x,y,z,m];
           return [i===0?tip:flank(zs[i*2],h,m),i===2?tip:flank(zs[i*2+1],h,m)]
         });
         skin(clad?0x292d31:c,rows.slice(0,3),s>0);
         skin(c,rows.slice(2),s>0)
       }
       const edge=(x,y,m,p=0,q=0)=>[zs[0]+p,frontAxle,0,rearAxle,zs[5]-q].map((z,i)=>
         [s*(x+(i===1||i===3?(y>shoulder?.009:0):0)),y,z,m]);
       skin(c,[edge(paintEdge-.002,shoulder,.94,.017,.017),edge(w-.025,belt-.103,1.08,.026,.026),
         edge(w-.05,belt-.068,1.11,.08,.052),edge(w-.083,belt-.046,.97,.235,.135)],s>0);
       const seam=van?-.58:jeep?.39:.125;
       const gap=[sill+.069,r,shoulder].map(y=>[flank(seam-.004,y,1),flank(seam+.004,y,1)]);
       for(const row of gap)for(const v of row)v[0]+=s*.007;
       skin(steel,gap,s>0);
       box(suv?ink:alloy,s*(w-.017),sill+.034,0,.055,.036,zs[3]-zs[2]);
       if(jeep||van){
         box(frame,s*(w+.012),sill+.013,0,.164,.053,1.603);
         box(ink,s*(w-.009),belt-.266,.03,.038,.041,2.38)
       }
       if(taxi)box(yellow?0x153973:0xce922c,s*(w-.018),belt-.244,0,.012,yellow?.065:.022,yellow?2.7:1.69);
       if(suv&&!jeep)box(steel,s*top*.78,roof+.019,(a+b)/2,.051,.043,b-a-.34);
       for(const z of van?[-.849,.416]:jeep?[-.035]:[-.048,.817]){
         box(steel,s*(w-.018),belt-.151,z,.026,.033,.15);
         box(alloy,s*(w-.004),belt-.144,z,.013,.02,.132)
       }
     }
     // Pressed bonnet and trunk lid, tapering toward the centre of each end.
     for(const n of sides){
       const line=U.map(u=>end(n,u,belt-.046,n>0?-.135:-.235,w-.083));
       const inner=line.map(([x,y],i)=>[x,y+.036*(1-U[i]**2),n>0?back-.412:front+.238]);
       skin(c,[line,inner],n<0)
     }
     // The shoulders underlap the glazing. Dark ceramic frit and graduated
     // reflections follow the raked glass instead of a uniform blue fill.
     shell(c,[
       [bottom-.094,base-.01,front-.142,back+.043,.191],
       [bottom-.026,base,front-.046,back+.018,.188,c,.91,1.06],
       [bottom,base,front,back,.174,ink],
       [cap,top,a,b,.143,0x303f47,.2,1.08,jeep?steel:c],
       [cap+.014,top-.005,a+.014,b-.014,.14,ink],
       [roof-.025,top-.038,a+.091,b-.099,.151,jeep?steel:c],
       [roof,top-.162,a+.27,b-.267,.139,jeep?steel:c]
     ]);
     if(stripe!==null){
       // Rival livery rides the roof, bonnet, tail and lower doors, leaving
       // the glass, registration and signal faces untouched.
       for(const s of sides){
         const x=s*.098;
         box(stripe,x,roof+.004,(a+b)/2,.139,.007,b-a-.555);
         const low=belt-.041,high=low+.036;
         const pts=[[x-.068,low,nose+.235],[x+.068,low,nose+.235],[x+.068,high,front+.238],[x-.068,high,front+.238]];
         face(stripe,pts.reverse());
         box(stripe,s*(w-.002),sill+.164,(frontAxle+rearAxle)*.5,.012,.074,rearAxle-frontAxle-arch*2-.14);
         panel(stripe,x,belt-.1,rear+.015,.133,.075)
       }
     }
     if(ambulance){
       box(steel,0,roof+.042,-.634,1.13,.082,.185);
       for(const side of sides){
         box(0xf36e22,side*w,.851,.336,.019,.123,3.03);
         box(blue,side*w,.758,.336,.019,.036,3.03);
         box(white,side*(base-.019),1.325,.906,.042,.537,.581);
         box(blue,side*(base+.005),1.325,.906,.013,.402,.122);
         box(blue,side*(base+.005),1.325,.906,.013,.122,.402)
       }
       sign('AMBULANCE','#ffffff','#bd2825',0,.911,rear+.021,1.163,.159);
       sign('108','#f3fffc','#1a4b9e',0,1.467,back+.042,.514,.237);
       box(0xf27218,0,.791,rear+.019,1.189,.045,.026)
     }
     for(const s of sides){
       const line=(from,to,width,paint)=>{
         const x=s*(base+.006),u=s*(top+.006);
         const q=[[x,bottom,from+width],[x,bottom,from],[u,cap,to],[u,cap,to+width]];
         face(paint,s>0?q:q.reverse())
       };
       line(front+.168,a+.139,.038,c);
       line(front+.205,a+.176,.028,ink);
       line(van?-.634:.137,van?-.634:.079,.105,ink);
       if(van||suv)line(b-.583,b-.61,.067,ink);
       const pillar=jeep?.24:van?.073:suv?.165:.161;
       line(back-.17-pillar,b-.139-pillar,pillar,jeep?steel:c);
       line(back-.197-pillar,b-.166-pillar,.027,ink);
       box(jeep?ink:alloy,s*base,bottom+.007,(front+back)/2,.013,.014,back-front-.331);
       const headY=belt-.209,headX=s*w*.652;
       if(jeep){
         tube(ink,[headX,headY,nose+.067],[headX,headY,nose-.012],.117,.117,14);
         tube(white,[headX,headY,nose-.011],[headX,headY,nose-.02],.091,.091,14);
         lens('head',headX,headY,nose-.024,.12,.085,-1)
       }else{
         const shape=(tone,x1,x2,low,high,off)=>{
           const path=[end(-1,s*x2,headY+low+.068,off),end(-1,s*x1,headY+low,off),
             end(-1,s*(x1-.047),headY+high-.025,off),end(-1,s*x2,headY+high,off)];
           face(tone,s>0?path:path.reverse())
         };
         shape(ink,.438,.899,-.085,.079,.035);
         shape(steel,.461,.876,-.069,.065,.039);
         lampQuad('head',s<0,[end(-1,s*.841,headY+.015,.045),end(-1,s*.475,headY-.022,.045),
           end(-1,s*.468,headY+.01,.045),end(-1,s*.841,headY+.046,.045)])
       }
       box(ink,s*w*.676,sill+.21,nose+.037,w*.28,.101,.093);
       panel(alloy,s*w*.685,sill+.211,nose-.018,.135,.026,-1)
     }
     mirrors(w-.023,belt+.092,front+.342,c);
     function pane(u,v,n=1,d=0){
       const x=(base-.174+(top-base+.031)*v)*u;
       const z=n>0?back+(b-back)*v+.012:front+(a-front)*v-.012;
       return [x,bottom+(cap-bottom)*v,z+n*d]
     }
     for(const n of sides){
       const line=(v,h,x0,x1,tone,d=0)=>{
         const pts=[pane(x0,v,n,d),pane(x1,v,n,d),pane(x1,v+h,n,d),pane(x0,v+h,n,d)];
         face(tone,n>0?pts:pts.reverse())
       };
       const rail=(v,m)=>[-1,-.62,0,.62,1].map(u=>[...pane(u,v,n,-.008+.006*(1-u*u)),m]);
       skin(0x4c5960,[rail(.046,.127),rail(.394,.244),rail(.402,.451),rail(.91,1.08)],n<0);
       line(.906,.08,-1,1,ink);
       line(.002,.073,-1,1,ink);
       for(const k of sides){
         line(0,1,k<0?-1:.954,k<0?-.954:1,ink,.004);
         const u=.57*k;
         line(.056,.212,u-.167,u+.167,0x10161e,.004);
         line(.234,.02,u-.143,u+.143,0x192530,.004)
       }
       if(n>0&&!jeep){
         if(suv||van){
           tube(ink,pane(.05,.072),pane(-.526,.274),.012);
           tube(ink,pane(-.754,.277),pane(.104,.237),.012)
         }else for(let j=1;j<7;j++)line(.12+j*.108,.005,-.96,.96,0x353e45,.008)
       }else if(n<0){
         for(const k of sides)tube(ink,pane(.417*k-.337,.096,n),pane(.417*k+.229,.205,n),.011)
       }
     }
     if(jeep){
       for(let i=-3;i<=3;i++)box(ink,i*.116,belt-.244,nose,.065,.244,.047)
     }else{
       grille(nose-.019,belt-.245,w*.811,.215,4);
       box(alloy,0,belt-.139,nose-.021,w*.829,.017,.024)
     }
     if(yellow){
       pod(ink,0,roof+.071,0,.454,.141,.217,.04);
       for(const s of sides)sign('TAXI','#ffdf54','#192435',0,roof+.068,s*.111,.362,.105,s)
     }
     const plateId=taxi?(yellow?'WB 04 D 2876':g.route?.city==='Delhi'?'DL 1R T 2648':'KA 03 C 2648'):van?'KA 02 V 3012':jeep?'KA 05 M 4488':creta?'KA 04 R 9012':'KA 01 GT 2288';
     plate(nose-.011,sill+.218,plateId,taxi||van);
     if(jeep||van){
       for(const s of sides)rearStack(s*(w-.15),belt-.308,rear+.004,.106,van?.435:.286);
       box(ink,0,sill+.114,rear-.059,2*w-.063,.154,.214);
       if(jeep){
         // An external spare on a swing-out carrier distinguishes the Thar.
         tube(ink,[0,.984,rear-.036],[0,.984,Z-.043],.372,.365,24);
         tube(steel,[0,.984,Z-.05],[0,.984,Z-.025],.22,.215,20);
         tube(rubber,[0,.984,Z-.026],[0,.984,Z-.017],.195,.19,16);
         tube(0x525963,[0,.984,Z-.019],[0,.984,Z-.012],.069,.063,12);
         for(let j=0;j<5;j++){
           const a=j*tau/5,pt=(r,ang)=>[Math.cos(ang)*r,.984+Math.sin(ang)*r,Z-.009];
           face(0x727982,[pt(.052,a-.42),pt(.21,a-.197),pt(.21,a-.071),pt(.052,a+.156)]);
           face(alloy,[pt(.062,a+.102),pt(.21,a+.066),pt(.21,a+.145),pt(.062,a+.293)])
         }
         plate(rear+.053,sill+.115,plateId,false,-.47,.407)
       }else{
         box(steel,0,.655,rear,.521,.07,.074);
         plate(rear+.014,.532,plateId)
       }
     }else{
       const y=belt-.183;
       const panelStrip=(col,u1,u2,Y,h,d=0)=>{
         const pts=[u1,(u1+u2)/2,u2];
         skin(col,[Y-h*.5,Y+h*.5].map(y=>pts.map(u=>end(1,u,y,d))))
       };
       if(creta||type==='macan'){
         panelStrip(ink,-.709,.709,y,.11,.008);
         lens('red',0,y+.008,rear+.017,w*1.03,.019)
       }else panelStrip(alloy,-.409,.409,y-.045,.017,.005);
       // Contoured smoked clusters wrap into the quarters. Leave the
       // indicator dark until a driver merges and reserve hot red for braking.
       for(const s of sides){
         const cluster=(paint,u,v,lo,hi,rise,d)=>{
           d+=.02;
           const path=[end(1,s*u,y+lo,d),end(1,s*v,y+lo+rise-.012,d),
             end(1,s*v,y+hi+rise,d),end(1,s*(u-.035),y+hi,d)];
           if(typeof paint==='string')lampQuad(paint,s<0,path);
           else face(paint,s>0?path:path.reverse())
         };
         cluster(0x461620,.417,.909,-.071,.061,.021,.016);
         cluster('red',.439,.888,-.031,.044,.018,.022);
         cluster('stop',.46,.865,.018,.034,.014,.027);
         cluster('red',.661,.878,-.063,-.035,.018,.028);
         cluster(s<0?'left':'right',.62,.799,-.045,-.021,.016,.034);
         cluster(0xb0b8be,.476,.602,-.054,-.031,.015,.037);
         const wrap=y+.009;
         skin(darkRed,[[wrap-.069,wrap-.058,wrap+.007],[wrap+.071,wrap+.068,wrap+.079]].map(ys=>[
           end(1,s*.907,ys[0],.036),end(1,s*.953,ys[1],.043),
           [s*(w-.016),ys[1],rear-endRadius+.041],[s*(w-.011),ys[2],rear-.354]]),s<0);
         panel(0x6b7074,s*w*.543,y-.116,rear+.006,.118,.015);
         panelStrip(0x671121,s<0?-.785:.581,s<0?-.581:.785,sill+.278,.034,.028);
         if(suv){
           box(steel,s*w*.627,sill+rise+.067,rear-.018,.192,.054,.061);
           panel(ink,s*w*.627,sill+rise+.067,rear+.016,.158,.036)
         }
       }
       // Recess with radiused corners, stepped lip and a lower tailgate shut line.
       const edge=(x,Y,z,m)=>[[-x,Y,z,m],[x,Y,z,m]];
       const joint=y-.217;
       skin(c,[edge(.287,joint,rear+.027,.81),edge(.369,y-.052,rear+.011,.38)]);
       panelStrip(0x687076,-.626,.626,joint-.011,.008,.041);
       for(const s of sides){
         const q=[end(1,s*.616,joint-.014,.032),end(1,s*.622,joint-.014,.032),
           end(1,s*.671,y-.055,.034),end(1,s*.664,y-.055,.034)];
         face(steel,s>0?q:q.reverse())
       }
       box(alloy,0,y-.056,rear+.021,.646,.015,.013);
       face(alloy,[[-.055,y+.024,rear+.021],[0,y-.006,rear+.021],[.055,y+.024,rear+.021],[0,y+.051,rear+.021]]);
       panel(steel,0,y+.024,rear+.025,.044,.016);
       box(ink,0,sill+rise+.066,rear-.019,w*1.28,.036,.043);
       plate(rear+.023,y-.134,plateId,taxi)
     }
     if(suv||van){
       if(!jeep)box(c,0,cap+.051,b-.019,top*1.82,.051,.191);
       lens('stop',0,cap+.047,b+.082,.301,.021)
     }else{
       const q=(u,v)=>pane(u,v,1,.022);
       lampQuad('stop',false,[q(-.21,.058),q(.21,.058),q(.21,.102),q(-.21,.102)])
     }
   }
   function coach(){
     const school=type==='school',kol=!school&&g.route?.city==='Kolkata',del=!school&&g.route?.city==='Delhi';
     const w=W*.463,c=school?0xe7b433:kol?0x245d92:del?0xce3128:blue;
     const band=school?ink:kol?0xe9b942:0xe4e7e6,roof=school?3.07:3.13,b=Z-.043;
     chassis(w,.456,[-Z+1.794,Z-2.026],.303);
     shell(c,[
       [.26,w-.1,-b+.014,b-.014,.205],
       [.326,w-.026,-b,b,.157,ink],
       [.495,w,-b,b,.145,school?steel:0x193b65],
       [.538,w-.014,-b+.018,b-.018,.145,ink],
       [1.278,w,-b,b,.145,c,.66,1.11],
       [1.344,w,-b,b,.145,school?c:kol?0xe2b949:del?0xf79e82:0x94bed3],
       [1.388,w,-b,b,.145,band],
       [1.537,w,-b,b,.145,school?c:kol?0xdcae41:del?0xe2433b:0x64a5d3],
       [1.59,w,-b,b,.145,c],
       [roof-.12,w,-b,b,.145,ink],
       [roof-.026,w-.076,-b+.061,b-.061,.166,c],
       [roof,w-.154,-b+.154,b-.154,.185,school||kol?gold:0xb5d5e6]
     ]);
     const cells=school?7:8,pitch=(2*b-.52)/cells;
     // Shadowed seat backs, sliding panes, entrance steps and grab rails.
     // Keeping the narrow details on single planes avoids extra box geometry.
     const sidePanel=(s,color,y,z,h,d,offset=.023)=>{
       const x=s*(w+offset),a=z-s*d/2,b=z+s*d/2;
       face(color,[[x,y-h/2,b],[x,y-h/2,a],[x,y+h/2,a],[x,y+h/2,b]])
     };
     for(const s of sides){
       for(let i=0;i<cells;i++){
         const left=-b+.26+i*pitch,right=left+pitch-.066,x=s*(w+.005);
         const mid=(left+right)/2,span=right-left;
         const row=(y,m)=>[[x,y,left,m],[x,y,right,m]];
         skin(i%2?0x485457:0x44525b,[row(1.661,.101),row(2.046,.31),row(2.081,.46),row(roof-.203,1.07)],s>0);
         sidePanel(s,ink,2.48,mid,.034,span);
         sidePanel(s,steel,2.674,mid,.355,.025);
         if(!school&&s<0&&(i===0||i===4)){
           box(ink,s*(w+.016),.997,(left+right)/2,.034,1.35,right-left+.038);
           box(steel,s*(w+.029),1.571,(left+right)/2,.036,2.455,.048);
           for(const k of sides){
             sidePanel(s,0x213444,1.268,mid+k*.262,.654,.41,.046);
             sidePanel(s,0xad8528,1.261,mid+k*.151,.631,.026,.049);
             sidePanel(s,0x586678,.74,mid+k*.263,.032,.426,.05)
           }
           sidePanel(s,0xd9a32c,.432,mid,.039,span,.05)
         }else{
           for(const k of sides)sidePanel(s,0x161d23,1.77,mid+k*.255,.206,.325,.012);
           sidePanel(s,school?ink:0x122c49,1.018,right,.51,.013);
           sidePanel(s,alloy,1.187,left+.116,.034,.124)
         }
       }
       if(school)for(let k=0;k<3;k++)box(ink,s*(w+.013),1.773+k*.194,0,.023,.032,L-.48);
       if(school)sidePanel(s,ink,1.39,0,.041,L-.393);
       box(ink,s*w,.586,0,.023,.065,L-.42);
       for(let j=0;j<4;j++)box(gold,s*(w+.02),.61,(j/3-.5)*(L-.7),.022,.044,.158);
       // Front and rear glass. A dark gasket outlines both destination boards.
       const z=s*(b+.007),x=s*(w-.128);
       const row=(y,m)=>[[-x,y,z,m],[x,y,z,m]];
       skin(0x4a565a,[row(1.661,.106),row(1.969,.267),row(2.023,.404),row(roof-.515,1.12)]);
       if(school)box(c,0,2.083,z,.061,.951,.026);
       else{
         for(const k of sides){
           panel(0x15222e,k*.611,1.771,s*(b+.014),.421,.174,s);
           panel(0x534f39,k*.777,2.117,s*(b+.016),.019,.895,s);
           if(s<0)tube(ink,[k*.432-.374,1.711,z-.02],[k*.432+.328,1.871,z-.02],.018)
         }
         if(s>0){
           panel(ink,0,2.378,b+.021,2*w-.248,.032);
           panel(steel,0,2.119,b+.018,.029,.922);
           sign('KEEP DISTANCE','#f5e4af','#202b35',0,1.817,b+.028,.823,.103)
         }
       }
       sign(school?'SCHOOL BUS':'CITY SERVICE',school?'#161b20':'#ffbc4a',school?'#ffcc30':'#0e141e',
         0,roof-.335,s*(b+.026),1.43,.211,s);
       for(const k of sides){
         const u=k*(w-.213);
         lens(school?(k<0?'left':'right'):'red',u,roof-.322,s*(b+.023),.138,.052,s);
         if(s===1){
           rearStack(u,.941,b+.006,.122,.497);
           panel(0xa61f28,u*.857,.412,b+.012,.291,.033);
           box(rubber,k*(w-.179),.285,b-.859,.334,.276,.042)
         }else{
           box(ink,u,.782,-b,.292,.243,.075);
           lens('head',u,.81,-b-.045,.22,.118,-1)
         }
       }
     }
     if(school){
       box(ink,0,1.047,b+.005,1.177,1.105,.016);
       box(c,0,1.05,b+.023,1.126,1.081,.032);
       for(let n=0;n<4;n++)box(steel,0,1.773+n*.194,b+.021,w*2-.263,.035,.027);
       sign('EMERGENCY EXIT','#ffffff','#a01a22',0,1.458,b+.044,1.073,.133);
       sign('STOP','#ac211e','#ffcc30',.256,1.058,b+.044,.446,.169);
       face(red,[[-.568,.77,b+.046],[.025,.77,b+.046],[-.272,1.307,b+.046]]);
       face(white,[[-.48,.82,b+.048],[-.062,.82,b+.048],[-.272,1.216,b+.048]]);
       panel(ink,-.27,1.027,b+.05,.041,.159);
       panel(ink,-.27,.895,b+.05,.041,.044)
     }else{
       routeText='CITY SERVICE';
       // Recessed engine hatch, service latches and twin louvres.
       panel(ink,0,.936,b+.012,1.637,.675);
       panel(c,0,.934,b+.018,1.603,.645);
       sign(kol?'KOLKATA':del?'DTC':'BMTC','#edf4f8',del?'#a11c24':'#194880',0,1.109,b+.022,kol?1.13:.721,.178);
       for(const k of sides){
         panel(alloy,k*.642,1.129,b+.023,.131,.038);
         panel(steel,k*.642,1.129,b+.026,.106,.02);
         panel(0x0f2130,k*.391,.816,b+.023,.723,.298);
         for(let j=0;j<5;j++)panel(0x38516e,k*.391,.704+j*.052,b+.028,.704,.017)
       }
       pod(alloy,0,roof+.062,.635,1.47,.163,2.428,.11);
       for(let j=0;j<8;j++)box(steel,0,roof+.146,j*.15,.962,.012,.05)
     }
     grille(-b-.029,.985,1.296,.408,5);
     const id=school?'KA 01 S 0261':kol?'WB 04 F 1046':del?'DL 1P C 1046':'KA 57 F 1046';
     for(const s of sides)plate(s*(b+.014),.389,id,true,0,.532);
     mirrors(w,2.153,-b+.236,ink,true)
   }
   function carrier(){
     const w=W*.46,b=Z-.052,front=-Z+2.22,c=0xcb4e22,teal=0x10636a;
     chassis(w,.453,[-Z+1.103,Z-2.21,Z-1.177],.347);
     // Separate cab and load bed, with a tied tarpaulin above the side gates.
     shell(c,[
       [.393,w-.096,-b,front-.08,.142],[.612,w,-b,front-.08,.128,ink],
       [1.467,w,-b,front-.08,.128],[1.555,w,-b,front-.08,.128,white],
       [1.681,w,-b+.01,front-.08,.128],[2.56,w-.04,-b+.155,front-.08,.128,0x436780,.21,1.14],
       [2.722,w-.044,-b+.16,front-.08,.128,teal]
     ]);
     box(teal,0,2.604,-b+.087,w*1.97,.14,.334);
     grille(-b-.013,1.173,1.286,.522,6);plate(-b-.016,.537,'KA 01 T 1473');
     mirrors(w,2.066,-b+.274,ink,true);
     box(ink,0,.896,(front+b)/2,w*2,.267,b-front);
     if(tanker){
       // Stainless tank with painted hoops, filler, rear ladder and drain.
       const tank=0x80b7d5,trim=0x13629f,sy=2.07;
       tube(tank,[0,sy,front+.171],[0,sy,b-.125],1.064,1.064,18);
       for(const z of [front+.31,front+1.57,b-1.55,b-.265])
         tube(trim,[0,sy,z-.05],[0,sy,z+.05],1.081,1.081,18,false);
       tube(ink,[0,3.069,front+.898],[0,3.221,front+.898],.29,.28,10);
       for(const side of sides){
         lens('head',side*.882,.999,-b-.022,.28,.146,-1);
         box(trim,side*(w-.055),1.09,(front+b)/2,.124,.167,b-front);
         rearStack(side*.91,.763,b-.05,.22,.38);
         tube(steel,[.73+side*.133,1.245,b-.063],[.73+side*.133,2.92,b-.063],.026)
       }
       for(let j=0;j<6;j++)box(alloy,.73,1.389+j*.264,b-.06,.26,.043,.04);
       sign('ನೀರು','#ffffff','#1165a3',-.092,2.485,b-.092,.95,.33);
       sign('WATER','#0e4064','#f8f2dc',-.092,2.092,b-.092,1.21,.298);
       tube(steel,[0,1.39,b-.142],[0,1.39,b-.022],.11,.093);
       panel(ink,0,1.39,b-.014,.14,.112);
       box(steel,0,.49,b-.031,2.238,.127,.056);
       for(let j=-4;j<5;j++)panel(j%2?white:red,j*.247,.491,b+.002,.241,.101);
       plate(b-.049,.787,'KA 01 T 1473');return
     }
     box(c,0,1.619,(front+b)/2,w*2,1.312,b-front);
     shell(0x344956,[
       [2.178,w-.021,front+.027,b-.016,.103],
       [2.654,w-.024,front+.039,b-.038,.156],
       [3.138,w-.17,front+.108,b-.133,.174,0x445962],
       [3.288,w-.356,front+.202,b-.241,.228,0x536877]
     ]);
     for(const s of sides){
       lens('head',s*.882,.999,-b-.022,.28,.146,-1);
       box(teal,s*(w-.03),1.981,front-.049,.062,1.361,.107);
       for(let j=0;j<5;j++){
         const z=front+.072+j*(b-front-.141)/4;
         box(teal,s*(w+.014),1.633,z,.065,1.398,.069);
         box(gold,s*(w+.05),1.657,z,.017,1.265,.028);
         if(j<4){
           const p=[s*(w+.026),2.073,z],q=[s*(w-.146),3.153,z+.649];
           tube(0xb89f7b,p,q,.017,.017,5);
           tube(0xc7b297,q,[s*(w+.026),2.073,z+1.317],.017,.017,5)
         }
       }
       for(const y of [1.15,1.448,1.772,2.104])box(0x983e1e,s*(w+.017),y,(front+b)/2,.034,.039,b-front);
       box(teal,s*(w-.067),1.638,b,.116,1.399,.076);
       box(gold,s*(w-.066),1.639,b+.043,.023,1.348,.014);
       tube(0xcfb88b,[s*(w-.155),2.206,b+.022],[s*.473,3.24,b-.17],.018,.018,5);
       tube(0xb79e7a,[s*.187,2.226,b+.012],[s*.903,3.13,b-.125],.018,.018,5);
       box(rubber,s*.873,.588,b-.214,.474,.461,.046);
       box(steel,s*.825,.734,b,.551,.241,.073);
       lens('red',s*.925,.739,b+.043,.201,.132);
       lens('stop',s*.925,.739,b+.046,.177,.064);
       lens(s<0?'left':'right',s*.713,.739,b+.042,.159,.132);
       for(let i=0;i<4;i++){
         const x=s*(i+.5)*.232;
         face(gold,[[x-.089,1.672,b+.019],[x,1.614,b+.019],[x+.089,1.672,b+.019],[x,1.733,b+.019]]);
         panel(teal,x,1.671,b+.025,.046,.046)
       }
     }
     box(0xf6cd3e,0,1.975,b+.01,1.964,.424,.028);
     sign('ALL INDIA PERMIT','#ffefbb','#0e6064',0,1.975,b+.032,1.902,.362);
     sign('HORN   OK   PLEASE','#ffffeb','#be4521',0,1.421,b+.019,1.94,.266);
     box(white,0,1.137,b+.008,2,.073,.016);box(red,0,1.067,b+.008,2,.054,.018);
     box(red,0,.367,b-.171,2.194,.123,.112);
     for(let j=-3;j<=3;j++)panel(white,j*.318,.365,b-.112,.171,.115);
     plate(b+.012,.742,'KA 01 T 1473')
   }
   function rickshaw(){
     const w=W*.458,b=Z-.044,c=electric?0x1284aa:0x009b59;
     for(const s of sides)wheel(s*(w-.071),.757,.224,.145,s);
     wheel(0,-1.027,.225,.136,0,false);
     shell(c,[
       [.203,w-.104,-1.091,b-.016,.171],
       [.31,w,-1.139,b,.128,ink],[.419,w,-1.144,b,.137,c,.7,1.06],
       [.489,w,-1.113,b,.146]
     ]);
     if(electric){
       const seat=0x243449;
       for(const s of sides){
         for(const z of [-.873,.348,b-.069])tube(alloy,[s*(w-.029),.42,z],[s*(w-.029),1.706,z],.029);
         for(const y of [.532,.707])box(steel,s*w,y,.783,.045,.036,.996);
         box(seat,0,.591,.235+s*.454,.997,.204,.322);
         box(seat,0,.791,.235+s*.545,.997,.496,.085);
         rearStack(s*(w-.097),.564,b+.005,.107,.254);
         lens('head',s*.245,.812,-1.152,.134,.105,-1)
       }
       shell(0x85cad2,[[.402,.446,-1.144,-.864,.13],[.958,.484,-1.062,-.804,.071],
         [1.638,.493,-.917,-.799,.045,glass]]);
       box(ink,0,1.66,.133,w*2,.101,2.392);box(c,0,1.734,.131,w*2+.047,.068,2.445);
       box(steel,0,.83,b-.043,w*2,.105,.065);
       tube(ink,[0,.864,b-.232],[0,.864,b-.061],.251,.251,12);
       tube(alloy,[0,.864,b-.061],[0,.864,b-.034],.156,.156,11);
       sign('E • RICKSHAW','#d8ff8b','#114b54',0,1.516,b-.035,1.05,.17);
       sign('DL 1ER 2841','#ffffff','#18865d',0,.47,b+.004,.43,.109);
       pod(0xb26f3b,0,1.087,-.523,.344,.482,.283,.092);
       pod(ink,0,1.389,-.529,.206,.259,.23,.068);return
     }
     shell(c,[[.445,w,.236,b,.109],[.828,w,.244,b,.122],[.887,w+.018,.256,b,.125,ink]]);
     shell(gold,[[.89,w,.464,b,.116],[1.479,w,.484,b,.124,gold,.8,1.1],[1.545,w-.024,.5,b-.019,.122]]);
     shell(c,[[.429,.477,-1.243,-.813,.186],[.938,.506,-1.135,-.813,.154],
       [1.49,.49,-.923,-.816,.043,0x486784,.23,1.22]]);
     shell(gold,[[1.458,w-.017,-.942,b-.008,.13],[1.543,w,-.928,b,.147],
       [1.634,w-.087,-.816,b-.078,.151],[1.659,w-.202,-.715,b-.166,.196]]);
     // Open passenger windows, a bench seat and a driver behind the screen.
     pod(0x292833,0,.588,.449,.991,.135,.437,.057);
     box(steel,0,.83,.635,.986,.443,.143);
     pod(0xd6b37b,0,.908,-.367,.374,.506,.286,.12);
     pod(0x97634b,0,1.248,-.416,.203,.242,.217,.084);
     pod(ink,0,1.354,-.4,.216,.101,.237,.057);
     for(const s of sides){
       tube(ink,[s*.519,.815,.359],[s*.542,1.478,.309],.025);
       tube(gold,[s*.496,.887,-1.012],[s*.523,1.506,-.888],.044);
       tube(0xc19f71,[s*.164,1.047,-.386],[s*.238,.912,-.754],.069,.038);
       box(ink,s*.538,.374,.775,.224,.112,.623);
       rearStack(s*(w-.112),.589,b+.006,.079,.284);
       panel(red,s*.365,.961,b+.005,.239,.051);
       lens('head',s*.24,.708,-1.205,.117,.101,-1)
     }
     mirrors(.502,1.064,-.843,ink);
     pod(0xcd7f0b,0,1.246,b,.795,.367,.046,.02);
     panel(ink,0,1.241,b+.024,.749,.334);
     face(0x48647d,[[-.344,1.105,b+.028],[.344,1.105,b+.028],[.344,1.383,b+.028],[-.344,1.383,b+.028]],paints,null,.212,1.62);
     grille(b+.009,.661,.591,.119,3);
     sign('KA 05','#242926','#ffca24',0,.975,b+.012,.246,.094);
     plate(b+.012,.486,'KA 05 R 2841',true,0,.415);
     box(steel,0,.247,b,1.09,.052,.072)
   }
   function rider(){
     const cycle=type==='cycle',rental=type==='ebike',bag=delivery[type];
     const c=bag||(cycle?0xff6938:rental?0x14c3bc:0xa46746),helmet=bag||0xbddf2b;
     const denim=0x213454,fairing=rental?0x00b9b7:0x216796;
     if(cycle){
       // Thin rims with actual open space between the tyre and spokes.
       for(const z of [-.607,.607]){
         for(const s of sides){
           const pt=(i,r,x)=>[s*x,.336+r*Math.cos(i*tau/20),z+r*Math.sin(i*tau/20)];
           animate(detail,.336,z,'wheel',()=>{
             for(let j=0;j<10;j++){
               const q=[pt(j*2-.242,.037,0),pt(j*2,.31,.014),pt(j*2+.082,.31,.014)];
               face(steel,s>0?q:q.reverse(),detail)
             }
           });
           for(let i=0;i<20;i++){
             const q=[pt(i,.301,.021),pt(i,.336,.021),pt(i+1,.336,.021),pt(i+1,.301,.021)];
             face(ink,s>0?q:q.reverse());
             if(s>0)face(rubber,[pt(i,.336,-.021),pt(i+1,.336,-.021),pt(i+1,.336,.021),pt(i,.336,.021)])
           }
         }
         tube(steel,[-.059,.336,z],[.059,.336,z],.037)
       }
       for(const [a,b] of [[[.336,.607],[.842,.14]],[[.336,.607],[.33,.03]],
         [[.33,.03],[.842,.14]],[[.33,.03],[.776,-.421]],[[.842,.14],[.776,-.421]],
         [[.336,-.607],[1.127,-.444]]])tube(0x40b7bb,[0,...a],[0,...b],.026);
       box(ink,0,.876,.107,.165,.061,.26)
     }else{
       const axle=Z-.241;
       for(const z of [-axle,axle])wheel(0,z,.229,.121,0,false);
       box(ink,0,.267,-.183,.381,.061,.703);
       pod(fairing,0,.526,.397,.443,.393,.836,.146);
       pod(ink,0,.755,.317,.425,.123,.826,.05);
       pod(fairing,0,.622,-.552,.383,.527,.228,.091);
       tube(steel,[0,.261,-axle],[0,1.138,-.45],.044,.054);
       tube(ink,[0,.232,axle],[0,.528,.21],.101,.094);
       pod(fairing,0,1.057,-.492,.332,.174,.221,.073);
       lens('head',0,1.059,-.605,.199,.091,-1);
       for(const s of sides){
         tube(ink,[s*.234,1.086,-.456],[s*.337,1.263,-.461],.012);
         box(ink,s*.346,1.264,-.465,.104,.067,.036);
         panel(alloy,s*.346,1.266,-.443,.084,.047);
         tube(steel,[s*.095,.239,axle],[s*.115,.59,.513],.022);
         lens(s<0?'left':'right',s*.153,.638,.8,.064,.058)
       }
       if(!rental&&!bag){
         tube(steel,[.14,.29,.387],[.14,.331,.827],.058,.071,10);
         tube(ink,[.14,.331,.827],[.14,.335,.842],.04,.036,10)
       }
       box(ink,0,.402,.828,.161,.314,.053);
       box(darkRed,0,.636,.802,.261,.109,.05);
       lens('red',0,.636,.833,.227,.076);
       lens('stop',0,.644,.838,.19,.032);
       plate(.863,.469,bag?'KA 03 EV':'KA 03 BR',!bag,0,.264)
     }
     tube(ink,[-.361,1.096,-.45],[.361,1.096,-.45],.024);
     // Jacket, collar, protective helmet with visor and a wrap-around stripe.
     const rise=cycle?.091:0;
     shell(c,[[.789+rise,.183,-.073,.224,.079],[.87+rise,.204,-.113,.21,.083,ink],
       [1.046,.171,-.16,.217,.091],[1.297,.227,-.227,.148,.086,c,.76,1.1],
       [1.326,.223,-.228,.139,.085,white],[1.363,.219,-.223,.131,.081],
       [1.414,.113,-.172,.062,.071]]);
     tube(ink,[0,1.39,-.069],[0,1.554,-.079],.105);
     shell(helmet,[[1.431,.11,-.232,.042,.09],[1.484,.143,-.262,.077,.11,ink],
       [1.515,.153,-.268,.088,.117,white],[1.603,.159,-.275,.097,.13],
       [1.678,.142,-.261,.083,.119],[1.731,.093,-.223,.049,.09],[1.749,.055,-.174,.011,.048]]);
     shell(glass,[[1.522,.145,-.278,-.085,.086],[1.613,.155,-.288,-.086,.082,0x335775,.41,1.19],
       [1.65,.144,-.279,-.085,.077,ink]]);
     panel(ink,0,1.581,.098,.094,.034);
     for(const s of sides){
       const elbow=[s*.317,1.088,-.158],wrist=[s*.298,1.113,-.439];
       tube(c,[s*.174,1.319,-.041],elbow,.092,.069);
       tube(c,elbow,wrist,.068,.046);
       tube(ink,wrist,[s*.298,1.07,-.487],.061,.044);
       const leg=()=>{
         const x=s*(cycle?.129:.218),knee=[x,.714,-.244];
         tube(denim,[s*.126,.862+rise,.097],knee,.119,.086);
         tube(denim,knee,[x,.381,-.164],.083,.057);
         box(ink,x,.35,-.229,.12,.11,.242);
         box(alloy,x,.304,-.229,.127,.027,.245)
       };
       if(cycle)animate(paints,.878,.084,s*2,leg);else leg()
     }
     if(o.special==='courier'){
       box(ink,.319,1.192,-.413,.104,.176,.046);
       lens('phone',.319,1.194,-.388,.087,.148)
     }
     if(bag){
       const trim=type==='blinkit'?0x15713b:type==='zepto'?0xff5fa5:white;
       pod(c,0,1.119,.417,.562,.552,.456,.048);
       box(ink,0,1.294,.421,.571,.037,.472);
       pod(c,0,1.357,.422,.58,.101,.486,.027);
       const name=type==='swiggy'?'SWIGGY':type;
       sign(name,type==='blinkit'?'#182822':'#ffffff','#'+c.toString(16),0,1.124,.649,.502,.141);
       for(const s of sides){
         box(steel,s*.239,1.093,.643,.019,.369,.021);
         box(trim,s*.282,.968,.422,.014,.043,.388);
         box(white,s*.201,.925,.647,.09,.029,.021)
       }
       box(trim,0,1.353,.667,.413,.026,.012);
       box(trim,0,.969,.649,.386,.032,.011)
     }else{
       pod(ink,0,1.154,.221,.301,.395,.203,.078);
       pod(steel,0,1.08,.329,.233,.174,.068,.029);
       box(alloy,0,1.129,.366,.186,.014,.009)
     }
   }
   function walker(){
     const skin=0xb0714f,shirt=0xf39a1e;
     shell(shirt,[[.831,.167,-.116,.122,.066],[.944,.186,-.128,.126,.076],
       [1.336,.208,-.14,.126,.087,shirt,.8,1.12],[1.441,.132,-.096,.083,.064]]);
     tube(skin,[0,1.385,0],[0,1.55,-.021],.079,.071);
     pod(skin,0,1.594,-.044,.219,.262,.222,.103);
     pod(ink,0,1.693,-.024,.235,.117,.237,.054);
     box(skin,0,1.592,-.156,.042,.057,.051);
     pod(ink,0,1.163,.18,.305,.474,.209,.074);
     pod(steel,0,1.056,.281,.223,.199,.089,.042);
     for(const s of sides){
       const x=s*.1;
       animate(paints,.87,0,s,()=>{
         tube(0x233656,[x,.871,0],[x,.457,-.048],.094,.079);
         tube(0x233656,[x,.46,-.048],[x,.131,0],.079,.058);
         box(ink,x,.085,-.061,.124,.136,.244);
         box(white,x,.026,-.061,.13,.032,.254)
       });
       animate(paints,1.342,0,-s,()=>{
         tube(shirt,[2*x,1.346,0],[x*2.48,1.124,.036],.082,.061);
         tube(skin,[x*2.48,1.124,.036],[x*2.57,.853,-.082],.062,.043);
         tube(skin,[x*2.57,.88,-.082],[x*2.58,.772,-.09],.046)
       })
     }
   }
   // At 60+ metres, a spoke or a door seal projects to a fraction of one
   // pixel. Match the close model's silhouette, wheelbase and lamp state,
   // with no animated wheel buffers, printed text or material atlases.
   function distantBody(){
     const taxi=type==='cab',jeep=type==='thar',van=type==='van',bus=type==='bus',school=type==='school',truck=type==='truck',auto=type==='auto';
     const large=bus||school||truck,suv=jeep||['creta','q3','q5','q7','q7old','compass','cayenne','macan'].includes(type);
     const slim=Z<1.18,kol=g.route?.city==='Kolkata',del=g.route?.city==='Delhi';
     const paint=tanker?0x80b7d5:ambulance?white:electric?0x1284aa:school?0xe7b433:truck?0xcb4e22:bus?(kol?0x245d92:del?0xce3128:blue):
       auto?0x009b59:jeep?0x33383f:type==='creta'?0xe0e2dd:van?0xa9b2b9:taxi?(kol?0xf9b914:0xeaeae5):finish[type]||0x526a7e;
     const w=W*(large?.462:auto?.458:.45),r=large?.45:auto?.223:jeep?.37:suv?.344:van||taxi?.293:.314;
     const top=school?3.07:truck?3.32:bus?3.13:auto?1.79:jeep?1.84:van?1.875:suv?1.647:taxi?1.497:1.437;
     const belt=large?1.38:jeep?1.165:van?1.063:suv?1.114:taxi?.977:.95;
     const back=jeep?Z-.246:Z-.035;
     if(slim){
       const rider=delivery[type]||0x465063;
       box(ink,0,.39,0,.34,.67,L*.91);box(rider,0,1.05,.06,.53,.64,.45);
       box(ink,0,1.51,-.09,.3,.3,.35);
       if(delivery[type])box(rider,0,.97,.53,.58,.48,.4);
       lens('red',0,.61,Z-.025,.19,.096);
       lens('head',0,.73,-Z+.025,.21,.15,-1);
       return
     }
     // Tapered, indexed rings form doors, window band, shoulders and roof.
     const edge=(width,y,f,b)=>[[-width,y,b],[width,y,b],[width,y,f],[-width,y,f]];
     function band(a,b,color){
       for(let j=0;j<4;j++){const k=(j+1)%4;face(color,[a[j],a[k],b[k],b[j]],paints,null,.69,1.09)}
     }
     const floor=edge(.94*w,large?.28:.2,-Z+.11,back-.06);
     const shoulder=edge(w,belt-.11,-Z+.045,back);
     const ledge=edge(.96*w,belt,-Z+.114,back-.058);
     const upright=large||auto||jeep||van;
     const base=edge(w*.94,belt,-Z+(upright?.15:1.21),back-(upright?.12:suv?.38:.69));
     const roof=edge(w*(upright?.9:.788),top-.105,-Z+(upright?.25:1.94),back-(upright?.18:suv?.64:1.21));
     const cap=edge(w*(upright?.878:.736),top,roof[3][2]+.08,roof[0][2]-.077);
     band(floor,shoulder,paint);band(shoulder,ledge,paint);face(paint,ledge);
     band(base,roof,truck?0x10636a:auto?gold:glass);band(roof,cap,auto?gold:paint);face(auto?gold:paint,cap);
     if(bus||school){
       box(kol&&!school?0xe9b942:0xe4e7e6,0,1.2,0,2*w+.012,.235,back+Z);
       for(let i=0;i<5;i++)box(paint,0,2.11,(i-2)*L*.18,1.87*w,1.39,.11)
     }
     if(auto)box(ink,0,1.27,back-.128,.63,.31,.04);
     if(jeep)box(ink,0,.82,back,.74,.76,.35);
     for(const side of sides){
       for(const axle of [-1,1])box(rubber,side*w*.883,r*.894,axle*L*.283,w*.217,r*1.79,r*1.86);
       const x=side*w*.738,y=large?.826:belt-.231;
       lens('red',x,y,back+.018,w*.417,large?.24:.142);
       lens(side<0?'left':'right',x,y+.114,back+.024,w*.31,.072);
       lens('head',x,y,-Z+.014,w*.39,.156,-1)
     }
   }
   if(distant)distantBody();else switch(type){
     case 'bus':case 'school':coach();break;
     case 'truck':carrier();break;
     case 'auto':rickshaw();break;
     case 'person':walker();break;
     case 'bike':case 'ebike':case 'scooter':case 'cycle':
     case 'swiggy':case 'zomato':case 'zepto':case 'blinkit':rider();break;
     default:passenger()
   }
   if(ambulance){
     for(const side of sides){
       const x=side*.258;
       box(ink,x,1.99,-.634,.497,.16,.195);
       for(const n of sides)lens(side<0?'blue':'beacon',x,1.995,-.634+n*.102,.477,.127,n)
     }
   }
   // Shallow paint chips expose primer along a struck corner. Bake this
   // small tail of the same index buffer once, then reveal it on impact.
   const chips=[],cleanCount=paints.i.length,commercial=Z>3,auto=type==='auto',jeep=type==='thar';
   const exposed=!distant&&Z>=1.2;
   if(exposed){
     const w=auto?W*.458:commercial?W*.462:W*(o.car ? .47 : .445);
     const aft=Z-(jeep?.245:auto?.036:commercial?.024:.018);
     const nose=auto?1.165:Z-.009;
     for(const zone of ['front','rear','left','right']){
       const side=zone==='left'||zone==='right',n=zone==='left'||zone==='front'?-1:1;
       const y=side?(auto?.368:commercial?1.074:.552):
         auto?.635:commercial?(type==='truck'?1.303:.851):jeep?.686:.497;
       const from=paints.p.length;
       const span=side?(auto?.36:.86):auto?.112:commercial?.236:.361;
       const offset=side?0:auto?.319:commercial?.732:jeep?.56:.461;
       const point=(u,v,lift)=>side?[n*(w+.012+lift),y+v,-n*u*span]:
         [offset+n*u*span,y+v,n*((n===1?aft:nose)+lift)];
       for(let j=0;j<5;j++){
         const a=-.456+j*.024+(j%2)*.17,b=.365-j*.042+.08*Math.sin(j*3);
         const v=(j-2)*(auto?.017:.026),rise=.024*Math.cos(j*1.48);
         const dep=.0016*j;
         face(0x232930,[point(a,v,dep),point(b,v+rise,dep),point(a+.32,v+.016,dep)]);
         face(0xc3c7c9,[point(a+.12,v+.01,dep+.001),point(b,v+rise+.006,dep+.001),point(a+.22,v+.017,dep+.001)])
       }
       chips.push({zone,from,to:paints.p.length})
     }
   }
   const batches=[paints,detail];
   for(const batch of batches){
     if(!batch.p.length)continue;
     const geo=batch.geo=new T.BufferGeometry(),lit=batch===paints;
     geo.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
     geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));
     geo.setIndex(batch.i);
     if(lit)geo.setDrawRange(0,cleanCount);
     if(lit)geo.computeVertexNormals();
     else geo.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
     geo.computeBoundingSphere();
     batch.p=batch.c=batch.i=batch.uv=null;
     const mat=lit&&distant?new T.MeshLambertMaterial({vertexColors:true}):lit?new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.325,envMapIntensity:.74}):
       new T.MeshBasicMaterial({vertexColors:true,map:atlas||null,toneMapped:false});
     if(lit&&!distant&&!o.ghost&&type!=='person'&&typeof rushClearcoat!=='undefined')rushClearcoat.apply(mat,'traffic');
     if(o.ghost){
       mat.transparent=true;mat.opacity=.47;mat.depthWrite=false;
       mat.color.setHex(0x89eefb)
     }
     const mesh=new T.Mesh(geo,mat);
     mesh.name=lit?'Paint and trim':'Instruments and lighting';
     mesh.castShadow=lit&&!distant&&!o.ghost;mesh.receiveShadow=lit&&!distant;
     root.add(mesh)
   }
   for(const m of motion)m.source=m.batch.geo.attributes.position.array.slice(m.begin,m.end);
   // Fold and stain the struck panel. The same displacement field moves
   // attached lenses and signs. Clean pooled cars recover their exact shape.
   let damageState=0;
   function dent(d){
     const front=d?.front||0,rear=d?.rear||0,left=d?.left||0,right=d?.right||0;
     const mark=front+101*(rear+101*(left+101*right));
     if(mark===damageState)return;
     damageState=mark;
     for(const batch of batches){
       if(!batch.geo)continue;
       const {position,color}=batch.geo.attributes,p=position.array,c=color.array,lit=batch===paints;
       if(!batch.rest){
         batch.rest=p.slice();if(lit)batch.clean=c.slice()
       }
       p.set(batch.rest);if(lit)c.set(batch.clean);
       if(mark)for(let i=0;i<p.length;i+=3){
         const x=p[i],y=p[i+1],z=p[i+2];
         const h=sat(!exposed ? (.919-y)*2.6 : commercial ? .9-.261*y : auto ? 1.05-.499*y : (1.683-y)*1.68)*sat(y*5);
         const end=sat(1-(Z-.26-Math.abs(z))/.589)*Math.sqrt((z>0?rear:front)*.01)*h;
         const side=sat((Math.abs(x)/W-.274)*6)*Math.sqrt((x>0?right:left)*.01)*h;
         const fold=Math.cos(y*14+x*3.1);
         // On a tall flat gate use a uniform shear. It keeps the display,
         // door, painted slats and glass in their original depth order.
         const pinch=(commercial||jeep||auto||!exposed) ? .63-.22*x/W : sat(1-Math.abs(x)/W);
         p[i]-=Math.sign(x)*side*(.16+.065*Math.sin(z*5));
         p[i+1]+=end*(x*.089-.036)+.029*side*Math.cos(z*3.6);
         p[i+2]-=Math.sign(z)*end*(.46*pinch+.045*y);
         if(!lit)p[i+2]+=Math.sign(z)*end*.014;
         if(lit){
           const fade=1-sat((end+side)*(.55+.32*fold));
           c[i]*=fade;c[i+1]*=fade;c[i+2]*=fade
         }
       }
       // Keep each rotating assembly rigid. Dents affect the sheet metal
       // around an axle instead of changing the wheel's rolling radius.
       if(mark)for(const run of (lit?wheelRuns:motion)){
         if(!lit&&run.mode!=='wheel')continue;
         p.set(batch.rest.subarray(run.begin,run.end),run.begin)
       }
       if(lit){
         batch.geo.setDrawRange(0,mark?batch.geo.index.count:cleanCount);
         if(mark)for(const chip of chips){
           const strength=sat((d[chip.zone]||0)/65);
           for(let j=chip.from;j<chip.to;j+=3){
             if(Math.floor((j-chip.from)/18)/5>=strength){
               // Stow the unused flakes inside the lower body.
               p[j]*=.124;p[j+2]*=.14
             }else for(let k=j;k<j+3;k++)c[k]=batch.clean[k]
           }
         }
         color.needsUpdate=true;batch.geo.computeVertexNormals()
       }
       position.needsUpdate=true
     }
   }
   let dist=0,prior,previousSpeed,brakeUntil=-1,lastLights=-1;
   function update(o,g,dt=0){
     const now=g.time||0;
     const parked=o.kind==='bike'&&!o.elapsed;
     const speed=parked?0:Math.abs(o.speed??((o.v||0)/(o.rival?3.6:1)));
     if(prior!==o){
       prior=o;previousSpeed=speed;brakeUntil=-1;dist=0;
       // Keep registrations stable for each simulation slot. Only change
       // the painted row when a parked pool entry gains a new driver.
       if(atlas&&(o.rival||o.slot!=null)){
         const serial=o.rival?type.charCodeAt(0)*36+(type.charCodeAt(1)||0)+(o.i||0)*13:Math.abs(o.slot)*71;
         for(const [id,row] of prints)if(/^(KA|WB|DL) .* [0-9]{4}$/.test(id)){
           const n=String((+id.slice(-4)+serial)%10000).padStart(4,'0');
           const bg=['truck','school','bus','cab','van','auto'].includes(type)?'#ffcb34':'#e2e9ea';
           stamp(id.slice(0,-4)+n,'#121926',bg,row)
         }
       }
     }
     if(!distant)dent(o.damage);
     if(routeText&&atlas&&g.route&&typeof busDestination==='function'){
       const next=busDestination(g.route,o.z);
       if(next!==routeText){
         routeText=next;stamp(next,'#ffbc4a','#0e141e',prints.get('CITY SERVICE'))
       }
     }
     if(dt>0&&dt<.34&&previousSpeed-speed>dt*1.18)brakeUntil=now+.31;
     previousSpeed=speed;
     if(lamps.length){
       const stop=speed<.48||now<brakeUntil||o.brake,night=!!g.night;
       let turn=0;
       if(Math.floor(now*3)%2===0){
         const b=o.boarding,m=o.pullOut||o.merge;
         if(o.yielding)turn=Math.sign(o.yielding.target-o.yielding.home)*(o.yielding.elapsed>(o.yielding.hold||2.2)?-1:1);
         else if(o.overtake)turn=Math.sign(o.overtake.to-o.overtake.from);
         else if(b&&b.q-o.q<42)turn=b.left<.65?1:-1;
         else if(o.autoMove?.to!=null&&!o.autoMove.done)turn=Math.sign(o.autoMove.to-o.autoMove.from);
         else if(m&&m.elapsed>0)turn=Math.sign(((m.home!=null&&m.elapsed>m.seconds+m.hold)?m.home:m.to)-o.x)
       }
       const clock=g.trafficFlow?.time??now;
       const hazard=(o.incidentUntil>clock||o.cautionUntil>clock)&&Math.floor(clock*3)%2===0;
       const flash=o.flashUntil>clock,beacon=ambulance&&Math.floor(clock*5)%2===0,phone=o.special==='courier'&&o.boarding&&speed<.2;
       const state=(stop?1:0)+(night?2:0)+(turn+1)*4+(o.damage?.rear>48?12:0)+
         (hazard?32:0)+(flash?64:0)+(beacon?128:0)+(phone?256:0);
       if(lastLights!==state){
         lastLights=state;
         const attr=detail.geo.attributes.color;
         for(const lamp of lamps){
           const r=lamp.role;
           const broken=o.damage?.rear>48&&detail.geo.attributes.position.array[lamp.from]>.12;
           const col=r==='blue'?(beacon?0x5bc7ff:0x112847):r==='beacon'?(beacon?0x470d17:0xff394a):
             r==='phone'?(phone?0x7cfff6:0x20252d):r==='head'?(flash?0xffffff:night?0xfffcdd:0xd3d9dc):
             broken?0x3a1b25:r==='red'?(stop?0xff3025:night?0xef1525:0x961325):
             r==='stop'?(stop?0xff9884:night?0xff3538:0xd81e28):
             hazard||turn===(r==='left'?-1:1)?0xffc131:0x82402b;
           const c=tint(col);
           for(let j=lamp.from;j<lamp.from+12;j+=3)c.toArray(attr.array,j)
         }
         attr.needsUpdate=true
       }
     }
     if(!motion.length||Math.abs((o.z||0)-(g.dist||0))>45)return;
     dist+=speed*dt;
     const step=(o.elapsed||0)*7.7;
     for(const m of motion){
       const rolling=m.mode==='wheel';
       if(rolling&&(!dt||!speed))continue;
       const pos=m.batch.geo.attributes.position,arr=pos.array;
       const angle=rolling?-dist/m.y:m.mode*Math.sin(step)*.426;
       const cs=Math.cos(angle),sn=Math.sin(angle);
       for(let i=m.begin;i<m.end;i+=3){
         const y=m.source[i-m.begin+1]-m.y,z=m.source[i-m.begin+2]-m.z;
         if(!rolling&&Math.abs(m.mode)===2){
           const k=sat(-y*2)*Math.sign(m.mode);
           arr[i+1]=m.y+y+k*.131*Math.sin(step);
           arr[i+2]=m.z+z+k*.131*Math.cos(step)
         }else{
           arr[i+1]=m.y+y*cs-z*sn;
           arr[i+2]=m.z+y*sn+z*cs
         }
       }
       pos.needsUpdate=true
     }
   }
   update(o,g,0);
   return {root,update}
 }
 return {key,length,create}
})();
