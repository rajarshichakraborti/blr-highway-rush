'use strict';
// Local metres, nose at -Z. Each pool entry owns its arrays so damage
// never bleeds to a second vehicle. Two draw calls including lamps and rims.
const roadCars3D=(()=>{
 const lengths={bus:10.2,school:8.4,truck:7.2,thar:4.1,creta:4.2,van:4.1,cab:4.1,
   auto:2.65,bike:1.85,swiggy:1.85,zomato:1.85,blinkit:1.85,zepto:1.85,
   ebike:1.75,scooter:1.98,cycle:1.91,person:.54};
 const finish={a4:0xb9c6d2,a6:0xc92c3b,q3:0xffac20,q5:0x1656b8,q7:0xdbe1e2,
   q7old:0x17243b,bmw:0x155acd,merc:0xc6c6c6,macan:0x075aba,cayenne:0x9f252c,
   compass:0x374a40,octavia:0x236049,rapid:0xd6d9e2,city:0xaf1a2e};
 const delivery={swiggy:0xff670b,zomato:0xeb1936,zepto:0x8123d9,blinkit:0xffd416};
 const ink=0x101721,rubber=0x151821,steel=0x394653,alloy=0xaab9c4,white=0xeff5f7,
   glass=0x1d344a,gold=0xffc021,red=0xe11d30,darkRed=0x711124,blue=0x1163d8;
 const typeOf=o=>o.type||o.calling||o.car?.sprite||o.car?.id||(o.opposing&&o.w>2.4?'truck':'car');
 const widthOf=o=>o.w||o.car?.width||(typeof widths!=='undefined'&&widths[typeOf(o)])||1.86;
 function key(o){return typeOf(o)+'/'+widthOf(o)+(o.ghost?'/ghost':'')}
 function length(o){return lengths[typeOf(o)]||4.6}
 const sides=[-1,1],tau=Math.PI*2;
 const sat=x=>Math.max(0,Math.min(1,x));
 const colors=new Map();
 function create(T,o,g){
   const root=new T.Group(),type=typeOf(o),W=widthOf(o),L=length(o),Z=L/2;
   root.name='Road · '+type;
   const paints={p:[],c:[],i:[]},detail={p:[],c:[],i:[],uv:[]};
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
   function wheel(x,z,r,t,side,arch=true){
     const begin=paints.p.length,out=x+side*t/2,inside=out-side*t;
     if(arch){
       const h=r*1.056;
       tube(ink,[out-side*.07,h,z],[out-side*.018,h,z],h,h,16,'end')
     }
     tube(rubber,[side?inside:x-t/2,r,z],[side?out:x+t/2,r,z],r,r,16);
     for(const s of side?[side]:sides){
       const p=x+s*t/2;
       tube(steel,[p,r,z],[p+s*.009,r,z],r*.7,r*.66,16,false);
       tube(alloy,[p+s*.008,r,z],[p+s*.015,r,z],r*.66,r*.6,16,'end');
       tube(ink,[p+s*.014,r,z],[p+s*.018,r,z],r*.52,r*.52,12,'end');
       tube(alloy,[p+s*.017,r,z],[p+s*.025,r,z],r*.20,r*.16,8,'end');
       animate(detail,r,z,'wheel',()=>{
         for(let j=0;j<6;j++){
           const at=j*tau/6;
           const point=(a,d)=>[p+s*.022,r+r*Math.cos(a)*d,z+r*Math.sin(a)*d];
           const q=[point(at-.33,.18),point(at-.02,.56),point(at+.24,.56),point(at+.29,.18)];
           face(0x9eacb5,s>0?q:q.reverse(),detail)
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
       box(c,s*(w+.071),y,z,.132,heavy?.27:.107,.116);
       panel(alloy,s*(w+.071),y,z+.061,.11,heavy?.235:.078)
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
     const suv=jeep||creta||['q3','q5','q7','q7old','compass','cayenne','macan'].includes(type);
     const c=jeep?0x283443:creta?0xe7ebe9:van?0xb3c4d1:taxi?0xf5f5f0:finish[type]||0x5685a8;
     const w=W*(o.car ? .47 : .445),r=jeep?.38:suv?.345:van?.295:.31;
     const roof=jeep?1.86:van?1.93:suv?1.69:taxi?1.48:1.43;
     const belt=jeep?1.13:van?.985:suv?1.025:.886;
     const rear=jeep?Z-.275:Z-.037,nose=-Z+.027;
     const frontAxle=van?-1.34:jeep?-1.33:-L*.302,rearAxle=van?1.26:jeep?1.23:L*.287;
     const sill=jeep?.32:suv?.25:.174,frame=jeep||van?ink:c;
     chassis(w,r,[frontAxle,rearAxle],jeep?.277:.213);
     shell(c,[
       [sill,w-.086,nose+.095,rear-.075,.2],
       [sill+.074,w-.02,nose+.006,rear,.15,ink],
       [sill+.164,w,nose,rear,.136,suv||van?steel:c,.63,.84],
       [belt-.18,w-.016,nose+.01,rear,.126,c,.72,.94],
       [belt-.091,w,nose+.025,rear-.008,.154,c,.9,1.04],
       [belt-.017,w-.048,nose+.133,rear-.082,.16,c,1.1,1.17],
       [belt,w-.104,nose+.297,rear-.147,.15]
     ]);
     // Glasshouse, with the daylight sky reflected across the upper glass.
     const front=van?-1.84:jeep?-.69:-L*.26;
     const back=van||jeep?rear-.036:suv?rear-.1:L*.317;
     const a=van?front+.35:jeep?front+.2:suv?front+.66:front+.827;
     const b=van||jeep?back-.045:suv?back-(type==='macan'?.61:.317):back-.723;
     const base=w-.073,top=base-(jeep?.029:van?.061:suv?.126:.151);
     const bottom=belt-.042,cap=roof-.102;
     shell(c,[
       [bottom-.045,base+.025,front-.061,back+.05,.16],
       [bottom,base,front,back,.134,ink],
       [cap,top,a,b,.122,0x486e8c,.102,1.36,jeep?steel:c],
       [cap+.024,top-.005,a+.018,b-.018,.12,ink],
       [roof-.018,top-.025,a+.073,b-.074,.128,jeep?steel:c],
       [roof,top-.093,a+.214,b-.139,.112,jeep?steel:c]
     ]);
     for(const s of sides){
       // Sloping A and C pillars. Windows stay flush on curved shoulders.
       const line=(from,to,width,paint)=>{
         const x=s*(base+.005),u=s*(top+.005);
         const q=[[x,bottom,from+width],[x,bottom,from],[u,cap,to],[u,cap,to+width]];
         face(paint,s>0?q:q.reverse())
       };
       line(front+.126,a+.119,.041,c);
       line(van?-.634:.16,van?-.634:.105,.092,ink);
       if(van||suv)line(b-.57,b-.563,.072,ink);
       const pillar=jeep?.24:van?.074:suv?.118:.076;
       line(back-.13-pillar,b-.122-pillar,pillar,jeep?steel:c);
       if(jeep||van){
         box(frame,s*(w-.018),sill+.03,0,.175,.075,1.73);
         box(ink,s*(w-.009),belt-.251,.03,.038,.041,2.38)
       }
       if(suv&&!jeep)box(steel,s*top*.78,roof+.019,(a+b)/2,.061,.05,b-a-.34);
       for(const z of van?[-.849,.416]:jeep?[-.035]:[-.048,.903]){
         box(ink,s*(w-.009),belt-.17,z,.034,.042,.175);
         box(alloy,s*(w+.012),belt-.162,z,.011,.021,.15)
       }
       box(suv?ink:steel,s*(w-.006),sill+.112,0,.033,.068,1.81);
       // Door shut line, reflected sill and narrow metal window surround.
       const seam=van?-.58:jeep?.39:.178;
       box(steel,s*(w-.009),(.16+sill+belt-.08)/2,seam,.022,belt-sill-.24,.011);
       box(jeep?ink:alloy,s*base,bottom-.006,(front+back)/2,.016,.019,back-front-.26);
       box(suv?ink:alloy,s*w,sill+.151,0,.034,.014,1.78);
       if(taxi){
         box(gold,s*w,belt-.203,0,.018,.062,1.84);
         for(let j=-5;j<=5;j++)box(ink,s*(w+.011),belt-.2,j*.151,.009,.062,.07)
       }
       // Front light clusters, intake surrounds and daytime strips.
       const headY=belt-.197,headX=s*w*.675;
       if(jeep){
         tube(ink,[headX,headY,nose+.06],[headX,headY,nose-.02],.117,.117,14);
         tube(white,[headX,headY,nose-.019],[headX,headY,nose-.03],.091,.091,14);
         lens('head',headX,headY,nose-.034,.12,.085,-1)
       }else{
         const shape=(tone,x1,x2,low,high,z)=>{
           const path=[[s*w*x2,headY+low+.041,z],[s*w*x1,headY+low,z],
             [s*w*(x1-.047),headY+high-.025,z],[s*w*x2,headY+high,z]];
           face(tone,s>0?path:path.reverse())
         };
         shape(ink,.446,.887,-.089,.089,nose-.013);
         shape(alloy,.474,.852,-.065,.071,nose-.018);
         lens('head',headX,headY+.01,nose-.022,w*.317,.064,-1);
         panel(white,headX,headY+.053,nose-.025,w*.342,.016,-1)
       }
       box(ink,s*w*.676,sill+.21,nose+.02,w*.28,.113,.066);
       panel(alloy,s*w*.685,sill+.211,nose-.018,.135,.026,-1)
     }
     mirrors(w-.023,belt+.092,front+.27,c);
     function pane(u,v,n=1){
       const x=(base+(top-base)*v-.143)*u;
       const z=n>0?back+(b-back)*v+.011:front+(a-front)*v-.011;
       return [x,bottom+(cap-bottom)*v,z]
     }
     for(const n of sides){
       const line=(v,h,x0,x1,tone)=>{
         const pts=[pane(x0,v,n),pane(x1,v,n),pane(x1,v+h,n),pane(x0,v+h,n)];
         face(tone,n>0?pts:pts.reverse())
       };
       line(.94,.054,-1,1,0x658096);
       line(.022,.066,-1,1,ink);
       // Window pillars bound both edges of the glass in a three-quarter view.
       for(const k of sides)line(0,1,k<0?-1:.965,k<0?-.965:1,ink);
       if(n>0&&!jeep){
         if(suv||van){
           tube(ink,pane(.05,.072),pane(-.526,.274),.014);
           tube(ink,pane(-.754,.277),pane(.104,.237),.014)
         }else for(let j=1;j<6;j++)line(.12+j*.119,.008,-.96,.96,0x364c5d)
       }else if(n<0){
         for(const k of sides)tube(ink,pane(.417*k-.337,.096,n),pane(.417*k+.229,.205,n),.013)
       }
     }
     if(jeep){
       for(let i=-3;i<=3;i++)box(ink,i*.116,belt-.244,nose,.065,.244,.047)
     }else{
       grille(nose-.006,belt-.229,w*.8,.236,4);
       box(alloy,0,belt-.121,nose-.015,w*.82,.024,.024)
     }
     if(taxi){
       pod(gold,0,roof+.071,0,.454,.141,.217,.04);
       for(const s of sides)sign('TAXI','#191f23','#ffca28',0,roof+.068,s*.111,.362,.105,s)
     }
     const plateId=taxi?'KA 03 C 2648':van?'KA 02 V 3012':jeep?'KA 05 M 4488':creta?'KA 04 R 9012':'KA 01 GT 2288';
     plate(nose-.011,sill+.218,plateId,taxi||van);
     if(jeep||van){
       for(const s of sides)rearStack(s*(w-.15),belt-.308,rear+.004,.106,van?.435:.286);
       box(ink,0,sill+.114,rear-.009,2*w-.056,.154,.115);
       if(jeep){
         // An external spare on a swing-out carrier distinguishes the Thar.
         tube(ink,[0,.984,rear-.036],[0,.984,Z-.043],.372,.365,24);
         tube(steel,[0,.984,Z-.05],[0,.984,Z-.025],.22,.215,20);
         tube(rubber,[0,.984,Z-.026],[0,.984,Z-.017],.195,.19,16);
         for(let j=0;j<5;j++){
           const a=j*tau/5,pt=(r,ang)=>[Math.cos(ang)*r,.984+Math.sin(ang)*r,Z-.005];
           face(alloy,[pt(.057,a-.51),pt(.21,a-.19),pt(.21,a+.19),pt(.057,a+.51)])
         }
         plate(rear+.053,sill+.115,plateId,false,-.47,.407)
       }else{
         box(steel,0,.655,rear,.521,.07,.074);
         plate(rear+.014,.532,plateId)
       }
     }else{
       const y=belt-.161;
       if(creta||type==='macan'){
         panel(ink,0,y,rear+.003,w*1.64,.118);
         lens('red',0,y,rear+.008,w*1.44,.032)
       }else panel(alloy,0,y-.015,rear+.008,w*.818,.033);
       // Split light bars with inset reversing lights and wrap-around lenses.
       for(const s of sides){
         const x=s*w*.637;
         const z=rear+.023;
         const path=[[s*w*.421,y-.057,z],[s*w*.91,y-.091,z],[s*w*.91,y+.106,z],[s*w*.346,y+.066,z]];
         face(darkRed,s>0?path:path.reverse());
         box(darkRed,s*w*.823,y,rear-.049,w*.147,.154,.14);
         box(darkRed,s*(w-.064),y,rear-.143,.118,.141,.181);
         lens('red',x,y+.034,rear+.035,w*.457,.061);
         lens('stop',x,y+.04,rear+.039,w*.431,.024);
         lens('red',s*w*.724,y-.022,rear+.036,w*.272,.064);
         lens(s<0?'left':'right',s*w*.775,y-.008,rear+.039,w*.095,.064);
         panel(white,s*w*.5,y-.035,rear+.038,w*.13,.028);
         box(darkRed,s*w*.681,sill+.166,rear+.014,.185,.042,.037);
         box(ink,s*w*.606,sill+.027,rear-.011,.173,.075,.083);
         panel(alloy,s*w*.606,sill+.04,rear+.036,.155,.041);
         panel(ink,s*w*.606,sill+.042,rear+.039,.132,.029)
       }
       box(steel,0,y-.114,rear+.002,.607,.149,.014);
       box(alloy,0,y-.04,rear+.012,.637,.019,.013);
       face(alloy,[[-.062,y+.042,rear+.021],[0,y+.002,rear+.021],[.062,y+.042,rear+.021],[0,y+.076,rear+.021]]);
       panel(ink,0,y+.041,rear+.025,.044,.016);
       box(ink,0,sill+.062,rear-.009,w*1.52,.043,.063);
       plate(rear+.017,y-.118,plateId,taxi)
     }
     if(suv||van){
       if(!jeep)box(c,0,cap+.048,b-.019,top*1.82,.064,.191);
       lens('stop',0,cap+.042,b+.082,.355,.029)
     }else lens('stop',0,bottom+.076,back-.045,.344,.029)
   }
   function coach(){
     const school=type==='school',w=W*.463,c=school?0xffc51c:blue;
     const band=school?ink:white,roof=school?3.07:3.13,b=Z-.043;
     chassis(w,.456,[-Z+1.794,Z-2.026],.303);
     shell(c,[
       [.26,w-.1,-b+.014,b-.014,.205],
       [.326,w-.026,-b,b,.157,ink],
       [.48,w,-b,b,.145,school?steel:0x074ca9],
       [1.44,w,-b,b,.145,c,.69,1.06],
       [1.51,w,-b,b,.145,band],
       [1.59,w,-b,b,.145,c],
       [roof-.12,w,-b,b,.145,ink],
       [roof-.026,w-.076,-b+.061,b-.061,.166,c],
       [roof,w-.154,-b+.154,b-.154,.185,school?gold:0xb5d5e6]
     ]);
     const cells=school?7:8,pitch=(2*b-.52)/cells;
     for(const s of sides){
       for(let i=0;i<cells;i++){
         const left=-b+.26+i*pitch,right=left+pitch-.066,x=s*(w+.005);
         const q=[[x,1.661,right],[x,1.661,left],[x,roof-.203,left],[x,roof-.203,right]];
         face(i%2?0x4d7186:0x436681,s>0?q:q.reverse(),paints,null,.143,1.07);
         box(steel,x,2.508,(left+right)/2,.018,.039,right-left);
         if(!school&&s<0&&(i===0||i===4)){
           box(ink,s*(w+.016),.997,(left+right)/2,.034,1.35,right-left+.038);
           box(steel,s*(w+.029),1.571,(left+right)/2,.036,2.455,.048);
           box(gold,s*(w+.039),.43,(left+right)/2,.017,.064,right-left)
         }else{
           box(c,x,1.067,right,.016,.663,.022);
           box(white,x,1.223,left+.124,.02,.055,.154)
         }
       }
       if(school)for(let k=0;k<3;k++)box(ink,s*(w+.013),1.773+k*.194,0,.023,.032,L-.48);
       box(school?ink:0xbce4eb,s*(w+.011),1.39,0,.024,.041,L-.393);
       box(ink,s*w,.586,0,.023,.065,L-.42);
       for(let j=0;j<4;j++)box(gold,s*(w+.02),.61,(j/3-.5)*(L-.7),.022,.044,.158);
       // Front and rear glass. A dark gasket outlines both destination boards.
       const z=s*(b+.007),x=s*(w-.128);
       face(0x567c99,[[-x,1.66,z],[x,1.66,z],[x,roof-.515,z],[-x,roof-.515,z]],paints,null,.139,1.24);
       if(school)box(c,0,2.083,z,.061,.951,.026);
       sign(school?'SCHOOL BUS':'CITY SERVICE',school?'#161b20':'#ffbc4a',school?'#ffcc30':'#0e141e',
         0,roof-.335,s*(b+.026),1.57,.265,s);
       for(const k of sides){
         const u=k*(w-.213);
         lens(school?(k<0?'left':'right'):'red',u,roof-.322,s*(b+.023),.21,.083,s);
         if(s===1){
           rearStack(u,.978,b+.006,.156,.603);
           panel(red,u*.849,.412,b+.012,.344,.052);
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
       sign('BMTC','#ffffff','#0757c5',0,1.101,b+.029,1.27,.371);
       grille(b+.027,.699,1.28,.224);
       pod(alloy,0,roof+.062,.635,1.47,.163,2.428,.11);
       for(let j=0;j<8;j++)box(steel,0,roof+.146,j*.15,.962,.012,.05)
     }
     grille(-b-.029,.985,1.296,.408,5);
     const id=school?'KA 01 S 0261':'KA 57 F 1046';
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
     const w=W*.458,b=Z-.044,c=0x009b59;
     for(const s of sides)wheel(s*(w-.071),.757,.224,.145,s);
     wheel(0,-1.027,.225,.136,0,false);
     shell(c,[
       [.203,w-.104,-1.091,b-.016,.171],
       [.31,w,-1.139,b,.128,ink],[.419,w,-1.144,b,.137,c,.7,1.06],
       [.489,w,-1.113,b,.146]
     ]);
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
   switch(type){
     case 'bus':case 'school':coach();break;
     case 'truck':carrier();break;
     case 'auto':rickshaw();break;
     case 'person':walker();break;
     case 'bike':case 'ebike':case 'scooter':case 'cycle':
     case 'swiggy':case 'zomato':case 'zepto':case 'blinkit':rider();break;
     default:passenger()
   }
   // Shallow paint chips expose primer along a struck corner. Bake this
   // small tail of the same index buffer once, then reveal it on impact.
   const chips=[],cleanCount=paints.i.length,commercial=Z>3,auto=type==='auto',jeep=type==='thar';
   const exposed=Z>=1.2;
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
     const mat=lit?new T.MeshStandardMaterial({vertexColors:true,metalness:.19,roughness:.43,envMapIntensity:.64}):
       new T.MeshBasicMaterial({vertexColors:true,map:atlas||null,toneMapped:false});
     if(o.ghost){
       mat.transparent=true;mat.opacity=.47;mat.depthWrite=false;
       mat.color.setHex(0x89eefb)
     }
     const mesh=new T.Mesh(geo,mat);
     mesh.name=lit?'Paint and trim':'Instruments and lighting';
     mesh.castShadow=lit&&!o.ghost;mesh.receiveShadow=lit;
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
         p[i]-=Math.sign(x)*side*(.095+.042*Math.sin(z*5));
         p[i+1]+=end*(x*.089-.036)+.029*side*Math.cos(z*3.6);
         p[i+2]-=Math.sign(z)*end*(.293*pinch+.032*y);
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
         for(const [id,row] of prints)if(/^KA .* [0-9]{4}$/.test(id)){
           const n=String((+id.slice(-4)+serial)%10000).padStart(4,'0');
           const bg=['truck','school','bus','cab','van','auto'].includes(type)?'#ffcb34':'#e2e9ea';
           stamp(id.slice(0,-4)+n,'#121926',bg,row)
         }
       }
     }
     dent(o.damage);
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
         if(b&&b.q-o.q<42)turn=b.left<.65?1:-1;
         else if(m&&m.elapsed>0)turn=Math.sign(((m.home!=null&&m.elapsed>m.seconds+m.hold)?m.home:m.to)-o.x)
       }
       const state=(stop?1:0)+(night?2:0)+(turn+1)*4+(o.damage?.rear>48?12:0);
       if(lastLights!==state){
         lastLights=state;
         const attr=detail.geo.attributes.color;
         for(const lamp of lamps){
           const r=lamp.role;
           const broken=o.damage?.rear>48&&detail.geo.attributes.position.array[lamp.from]>.12;
           const col=r==='head'?(night?0xfffcdd:0xe6f4ff):
             broken?0x3a1b25:r==='red'?(stop?0xff351f:night?0xff172b:0xb1102d):
             r==='stop'?(stop?0xffb591:night?0xff3538:0xe32030):
             turn===(r==='left'?-1:1)?0xffef7d:0xe46c0c;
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
