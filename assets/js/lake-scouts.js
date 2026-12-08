// All navigation uses contact points in the photograph, before canvas scaling.
// Separate walkable and swimmable regions share only the two rocky shore exits.
const point=([x,y])=>({x,y});
const polygon=vertices=>vertices.map(point);
const path=polygon([[373,474],[414,460],[468,459],[454,486],[434,508],[385,550],[369,578],[356,588],
    [327,601],[308,632],[282,676],[302,719],[339,760],[424,808],[460,858],
    [445,911],[314,916],[270,874],[184,832],[116,801],[67,756],[63,714],
    [87,666],[126,622],[174,587],[212,549],[248,524],[299,498]]);
const water=polygon([[509,525],[551,504],[632,487],[703,478],[722,453],[855,451],
    [895,472],[884,525],[801,564],[741,612],
    // Follow the outside of the lab, leaving the roof and windows out of the water.
    [786,654],[886,697],[1004,757],[1140,827],[1395,854],[1640,873],
    [1640,916],[997,916],[887,882],[784,827],[685,768],[622,700],[555,685],
    [510,657],[484,614],[481,566]]);
const exits=[
    {wet:point([514,530]), ledges:polygon([[502,521],[483,510],[465,505],[448,492],[432,483],[410,481]])},
    {wet:point([514,648]), ledges:polygon([[500,643],[484,634],[463,630],[436,615],[405,603],[370,588],[338,580],[305,574]])}
];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const mix=(a,b,u)=>a+(b-a)*u;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const between=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
const smooth=u=>u*u*(3-2*u);
function nearestSegment(p,a,b){
    const dx=b.x-a.x,dy=b.y-a.y;
    return between(a,b,clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1));
}
function inside(p,poly){
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
        const a=poly[i],b=poly[j];
        if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
    }
    return inside;
}
function project(p,poly){
    if(inside(p,poly))return {...p};
    let best=poly[0],d=Infinity;
    poly.forEach((a,i)=>{
        const q=nearestSegment(p,a,poly[(i+1)%poly.length]),gap=dist(q,p);
        if(gap<d){best=q;d=gap;}
    });
    return best;
}
function visible(a,b,poly){
    const n=Math.ceil(dist(a,b)/7);
    for(let i=1;i<n;i++){
        const p=between(a,b,i/n);
        if(!inside(p,poly)&&dist(p,project(p,poly))>.25)return false;
    }
    return true;
}
// Shortest paths on a visibility graph bend at the banks and flagstone edges.
function chart(poly) {
    const links=poly.map((a,i)=>poly.flatMap((b,j)=>j!==i&&visible(a,b,poly)?[j]:[]));
    return (start,goal)=>{
        if(visible(start,goal,poly))return [goal];
        const nodes=[...poly,start,goal],end=nodes.length-1,begin=end-1;
        const edges=links.map(row=>row.slice());
        edges.push([],[]);
        for(let i=0;i<poly.length;i++)for(const j of [begin,end]){
            if(visible(nodes[i],nodes[j],poly)){edges[i].push(j);edges[j].push(i);}
        }
        const cost=nodes.map(()=>Infinity),parent=[],done=new Set();
        cost[begin]=0;
        for(;;){
            let k=-1;
            for(let i=0;i<nodes.length;i++)if(!done.has(i)&&cost[i]<(k<0?Infinity:cost[k]))k=i;
            if(k<0)throw new Error('Disconnected lake shore navigation');
            if(k===end)break;
            done.add(k);
            for(const j of edges[k]){
                const d=cost[k]+dist(nodes[k],nodes[j]);
                if(d<cost[j]){cost[j]=d;parent[j]=k;}
            }
        }
        const result=[];
        for(let i=end;i!==begin;i=parent[i])result.unshift(nodes[i]);
        return result;
    };
}
// If traffic occupies the original route, include the actual clearance ellipses
// in the visibility graph. A scout can go around either side of another scout.
function aroundTraffic(start,goal,poly,obstacles){
    const stretch=p=>({x:p.x,y:p.y/.43});
    const discs=obstacles.map(o=>({...stretch(o),r:o.r})).filter(o=>
        dist(stretch(start),o)<340||dist(stretch(goal),o)<170);
    const free=p=>discs.every(o=>dist(stretch(p),o)>=o.r+.25);
    if(!free(goal))return [];
    const nodes=[start,goal,...poly.filter(free)];
    for(const o of discs)for(let i=0;i<12;i++){
        const angle=i*Math.PI/6,r=o.r+7;
        const p={x:o.x+r*Math.cos(angle),y:(o.y+r*Math.sin(angle))*.43};
        if(inside(p,poly)&&free(p))nodes.push(p);
    }
    const price=nodes.map(()=>Infinity),parent=[],done=new Set();
    price[0]=0;
    for(;;){
        let k=-1,best=Infinity;
        nodes.forEach((p,i)=>{
            const score=price[i]+dist(p,goal);
            if(!done.has(i)&&score<best){k=i;best=score;}
        });
        if(k<0)return [];
        if(k===1)break;
        done.add(k);
        for(let j=1;j<nodes.length;j++){
            if(done.has(j))continue;
            const a=nodes[k],b=nodes[j],cost=price[k]+dist(a,b);
            if(cost>=price[j])continue;
            const A=stretch(a),B=stretch(b);
            if(discs.some(o=>dist(o,nearestSegment(o,A,B))<Math.min(o.r+.12,dist(A,o))-.001))continue;
            if(!visible(a,b,poly))continue;
            price[j]=cost;parent[j]=k;
        }
    }
    const route=[];
    for(let i=1;i!==0;i=parent[i])route.unshift(nodes[i]);
    return route;
}
const swimRoute=chart(water),walkRoute=chart(path);
const routeLength=(p,waypoints)=>waypoints.reduce((sum,q,i)=>sum+dist(i?waypoints[i-1]:p,q),0);
const sizeAt=y=>clamp(64+(y-457)*.151,62,134);
function bounded(p){
    // The entire foreground water is reachable; landing still projects onto
    // the bank or water outline so a robot cannot land inside the building.
    return {x:clamp(p.x,55,1640),y:clamp(p.y,451,916)};
}

export function makeScout(home,index){
    let mode='walk',pos={...home},height=home.h,yaw=0,age=0,clock=0;
    let grip,flight,exit,queue=[],immersion=0,elevation=0,walked=0,tilt=0,salute=0;
    let heading={x:0,z:1},airTarget=null,detour=[],replan=0;
    const normal=(a,b)=>{
        const dx=b.x-a.x,dz=(b.y-a.y)/.43,n=Math.hypot(dx,dz);
        if(n>.001)heading={x:dx/n,z:dz/n};
    };
    function turn(dt){
        const target=Math.atan2(heading.x,heading.z);
        const delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
        yaw+=clamp(delta*(1-Math.exp(-dt*6)),-dt*3,dt*3);
    }
    function track(p,dt){
        pos={x:p.x,y:p.y};height=p.h;heading=p.forward;
        if(clock===0)yaw=Math.atan2(heading.x,heading.z);
        turn(dt);clock+=dt;salute=Math.max(0,salute-dt);
    }
    function grab(pointer){
        grip={dx:pos.x-pointer.x,dy:pos.y-elevation+height*.53*immersion-pointer.y};
        pos.y=pos.y-elevation+height*.53*immersion;
        elevation=immersion=0;detour=[];replan=0;mode='held';tilt=0;age=0;airTarget=null;
    }
    function carry(p){
        if(mode!=='held')return;
        const q=bounded({x:p.x+grip.dx,y:p.y+grip.dy},home);
        tilt=clamp((q.x-pos.x)*.012,-.20,.20);
        pos=q;
    }
    function release(v,clear=()=>true,preset){
        if(mode!=='held')return;
        const speed=Math.hypot(v.x,v.y),k=Math.min(1,580/(speed||1));
        const aim=bounded(preset??{x:pos.x+v.x*k*.31,y:pos.y+v.y*k*.20+14},home);
        let dry=project(aim,path),wet=project(aim,water);
        const landsWet=dist(wet,aim)<dist(dry,aim);
        let goal=landsWet?wet:dry;
        // Reserve a clear landing site, including when dropped on another walker.
        const region=landsWet?water:path;
        if(!clear(goal,sizeAt(goal.y))){
            let found=false;
            for(let r=12;r<=120&&!found;r+=12)for(let i=0;i<16;i++){
                const a=i*Math.PI/8,p=project({x:goal.x+r*Math.cos(a),y:goal.y+r*.6*Math.sin(a)},region);
                if(clear(p,sizeAt(p.y))){goal=p;found=true;break;}
            }
        }
        const duration=.46+Math.min(.47,dist(pos,goal)/460);
        normal(pos,goal);flight={from:{...pos},goal,wet:landsWet,h:height,duration,
            arc:24+Math.min(70,speed*.095)+Math.min(18,dist(pos,goal)*.10),bank:tilt};
        age=0;mode='air';airTarget={...goal,h:sizeAt(goal.y)};
    }
    function startSwim(neighbours){
        mode='swim';age=0;
        const routes=exits.map(e=>swimRoute(pos,e.wet));
        const cost=routes.map((r,i)=>routeLength(pos,r)+(neighbours.some(n=>n.gate===exits[i])?1000:0));
        exit=exits[cost[0]<=cost[1]?0:1];
        // Surface, paddle a short arc into open water, then find the nearer exit.
        const buoy=project({x:pos.x+58,y:pos.y+(index?14:-16)},water);
        const bend=project({x:buoy.x+13,y:buoy.y+22},water);
        queue=[...swimRoute(pos,buoy),...swimRoute(buoy,bend),...swimRoute(bend,exit.wet)];
    }
    function startReturn(){
        mode='return';age=0;queue=walkRoute(pos,project(home,path));
    }
    function step(dt,clear,splash,obstacles){
        if(mode==='walk')return;
        age+=dt;clock+=dt;salute=Math.max(0,salute-dt);
        if(mode==='held'){tilt*=Math.exp(-dt*5);return;}
        if(mode==='rescue'){immersion=1;return;}
        if(mode==='air'){
            const u=Math.min(1,age/flight.duration);
            pos=between(flight.from,flight.goal,u);height=mix(flight.h,sizeAt(pos.y),u);
            elevation=4*flight.arc*u*(1-u);tilt=flight.bank*(1-u)+heading.x*.16*Math.sin(Math.PI*u);
            turn(dt);
            if(u>=1){
                airTarget=null;
                if(flight.wet){splash(pos.x,pos.y);startSwim(obstacles());}
                else startReturn();
            }
            return;
        }
        if(mode==='swim')immersion=1-Math.exp(-age*7);
        if(mode==='climb'){
            immersion=Math.max(0,1-age/1.35);
            // Once the scout reaches the paving it can steer around walkers.
            if(!immersion&&inside(pos,path))startReturn();
        }
        replan=Math.max(0,replan-dt);
        const goal=detour[0]??queue[0],gap=dist(pos,goal),speed=mode==='swim'?46:mode==='climb'?31:height*.36;
        const advance=Math.min(gap,speed*dt);
        let q=between(pos,goal,advance/(gap||1));
        if(!clear(q,height,pos)){
            if(mode==='climb'||replan>0)return;
            replan=.40+index*.09;
            const region=mode==='swim'?water:path;
            const destination=queue.at(-1);
            const revised=aroundTraffic(pos,destination,region,obstacles());
            if(revised.length){
                detour=revised.slice(0,-1);
                queue=[destination];
            }
            return;
        }
        normal(pos,q);walked+=Math.hypot(q.x-pos.x,(q.y-pos.y)/.43)/height;
        pos=q;height=sizeAt(pos.y);turn(dt);
        if(dist(pos,goal)>.09)return;
        if(detour.length){detour.shift();return;}
        queue.shift();
        if(queue.length)return;
        if(mode==='swim'){mode='climb';age=0;queue=exit.ledges.slice();}
        else if(mode==='climb'){immersion=0;startReturn();}
        else {mode='walk';pos={...home};height=home.h;immersion=0;}
    }
    return {
        get mode(){return mode;},get gate(){return (mode==='swim'||mode==='climb')?exit:null;},get pos(){return pos;},get h(){return height;},
        get reservation(){return airTarget;},get yaw(){return yaw;},
        get raised(){return Math.sin(Math.PI*clamp(salute/1.6,0,1))**.7;},
        wave(){salute=1.6;},grab,carry,release,step,track,
        beginRescue(){
            if(mode!=='swim')return false;
            mode='rescue';age=0;immersion=1;detour=[];return true;
        },
        get rescueRoute(){return swimRoute(pos,exit.wet);},
        towTo(p,dt){normal(pos,p);pos={...p};height=sizeAt(pos.y);turn(dt);},
        finishRescue(){mode='climb';age=0;queue=exit.ledges.slice();},
        presentation(){
            return {x:pos.x,y:pos.y-elevation+height*.53*immersion,h:height,groundY:pos.y,immersion,
                tilt,heading,clock,walked,age,mode,elevation};
        }
    };
}
