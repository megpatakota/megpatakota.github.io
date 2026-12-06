import {route, gait, drawWalker} from './lake-walk.js';
import {makeScout} from './lake-scouts.js';
import {rigs} from './lake-rigs.js';

// Ground points follow the centre of the planks, then the flagstones. The
// bridge posts provide a height reference even where the deck rises in the image.
const trail=route([
    [1148,363,61],[1060,366,64],[988,365,67],[955,359,70],
    [906,346,73],[841,341,79],[778,341,84],[714,347,89],
    [649,360,96],[593,373,101],[540,387,107],[491,407,112],
    [445,431,119],[393,457,129],[335,497,141],[280,552,155],
    [232,611,177],[200,657,195],[180,696,208],[191,742,227],
    [228,790,246],[278,836,264],[326,882,283],[378,937,301],
    [425,1020,320],[469,1180,337],[529,1400,346]
]);

// These outlines are traced on a 2x view of the near parapet, with its origin
// at (410,270) on the photograph. Gaps expose the walker and the far railing.
const nearTimber = new Path2D([
    'M357 129 Q362 119 374 118 L399 110 L404 125 L374 140 Q363 151 357 140Z',
    'M420 108 Q497 84 565 66 Q638 47 726 40 Q795 38 846 44 Q916 49 958 68 Q1026 84 1121 122 L1125 134 Q1119 139 1109 134 Q1030 101 948 83 Q862 57 734 58 Q649 63 582 83 Q494 103 423 130Z',
    'M426 175 Q499 145 564 122 Q641 95 721 88 Q786 83 843 93 Q931 97 1001 126 L1121 158 L1125 172 L1117 174 Q1023 145 950 122 Q839 93 732 106 Q650 111 576 136 Q491 166 429 190Z',
    'M379 111 Q382 102 398 100 L422 96 L433 102 L433 246 Q419 255 394 260 L381 257Z',
    'M558 73 Q563 65 580 64 L590 67 L593 190 L581 217 L571 221 L568 169Z',
    'M715 47 L719 40 Q733 35 742 40 L743 162 L738 181 L729 186 L724 176Z',
    'M823 51 L831 44 L845 45 L851 52 L856 169 L851 179 L840 178 L836 151Z',
    'M927 71 Q937 63 948 66 L953 72 L955 184 L949 192 L938 190Z',
    'M1076 108 Q1087 101 1099 104 L1103 110 L1101 192 L1093 207 L1085 204Z',
    // Lip and girder hide any part of a shoe below the boards.
    'M423 243 Q510 209 581 187 Q667 156 736 148 Q843 134 939 153 Q1017 164 1097 192 L1095 225 Q1021 209 935 193 Q835 177 751 190 Q654 206 578 235 L489 269 L421 273Z'
].join(' '));
const timber=new Path2D();
timber.addPath(nearTimber,new DOMMatrix([.5,0,0,.5,410,270]));
const boulder=new Path2D('M0 783 Q61 782 107 809 Q209 837 243 870 Q264 900 277 941 H0Z');

const pedestrian={path:trail,stride:.48,cadence:.82,stance:.051,clearance:.031,sway:1.05};
const walkers=[
    {...pedestrian,rig:rigs.meg,offset:trail.mark(17)+.14,direction:1,lane:-.185,neck:63},
    {...pedestrian,rig:rigs.robot,offset:trail.mark(12),direction:-1,lane:.185,neck:56,back:true,cadence:.85},
    {...pedestrian,rig:rigs.visitorMan,offset:trail.mark(15),direction:-1,lane:.185,neck:56,back:true,soles:[396,393]},
    {...pedestrian,rig:rigs.visitorWoman,offset:trail.mark(5),direction:1,lane:-.185,neck:54,soles:[398,384]}
];
function scout(points,offset,cadence) {
    return {path:route(points,true),rig:rigs.scout,offset,stride:.36,cadence,
        direction:1,lane:0,stance:.052,clearance:.035,sway:1.1,scout:true,neck:125};
}
const scouts=[
    scout([[352,811,119],[364,813,120],[378,824,123],[389,836,126],[391,842,127],
        [382,841,126],[366,830,123],[352,816,120]],.26,.72),
    scout([[286,622,81],[300,607,78],[309,599,77],[312,602,77],[303,615,79],
        [292,632,82],[283,641,83],[280,637,83]],.15,.76)
];
const bankRope=new Path2D('M453 440 Q431 475 393 509 L391 515 Q429 486 456 444Z M389 513 Q377 537 349 560 L351 565 Q380 544 393 518Z M363 572 Q376 610 403 630 L405 637 Q375 616 359 577Z M415 645 Q458 682 503 686 L506 680 Q465 677 419 639Z M518 691 Q563 735 607 760 L615 760 Q558 721 525 684Z M353 564 Q362 558 373 564 L370 669 L353 670Z M399 615 Q414 607 424 616 L423 704 L405 700Z M493 657 Q513 649 525 657 L531 752 L502 745Z');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const mod=(x,n)=>((x%n)+n)%n;
const groundGap=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)/.43);
function bodyRadius(actor,h){return h*(actor.scout ? .15 : .121);}
function actorPosition(a){
    if(a.scout&&a.scout.mode!=='walk'){
        if(a.scout.mode==='held'||a.scout.mode==='air')return a.scout.reservation;
        return {...a.scout.pos,h:a.scout.h};
    }
    return a.pose.alpha>.08?a.pose:null;
}

// The same photographed joints support the paddle, airborne tuck and bank climb.
// Foot placements are measured along the direction actually travelled.
function excursionPose(a){
    const p=a.scout.presentation(), heading=p.heading;
    const swim=p.immersion,air=p.mode==='held'||p.mode==='air';
    const climb=p.mode==='climb'?clamp(1-p.age/3.2,0,1):0;
    const stride=a.config.stride;
    const travel=swim>0?p.clock*.29:p.walked;
    const track={closed:true,ground(d,lane){
        const s=(d-travel)*p.h,side=lane*p.h;
        return {x:p.x+s*heading.x+side,y:p.y+(s*heading.z)*.43,h:p.h,fx:heading.x,fz:heading.z};
    }};
    const pose=gait(track,0,{...a.config,offset:travel});
    const bob=swim*(Math.sin(p.clock*4.4)*1.1);
    pose.y+=bob;pose.feet.forEach(f=>{
        f.y+=bob;
        if(air)f.lift+=.055;
        if(climb)f.lift+=climb*.057*Math.max(0,Math.sin(f.phase*Math.PI*2));
    });
    return {...pose,yaw:a.scout.yaw,tilt:p.tilt,offGround:air||swim>.01,air:air?1:0,
        surfaceAge:p.age,climb,paddle:swim*(1-climb),immersion:swim,level:p.groundY,
        elevation:p.elevation,mode:p.mode};
}
let swimLayer;
function drawScout(c,atlas,headViews,config,p){
    const paint=()=>drawWalker(c,atlas,headViews,config.rig,p,config);
    if(p.mode==='air'){
        const shadowScale=1/(1+p.elevation/55);
        c.save();c.fillStyle='rgba(39,45,38,'+.14*shadowScale+')';
        c.beginPath();c.ellipse(p.x,p.level,p.h*.18*shadowScale,p.h*.041*shadowScale,0,0,Math.PI*2);c.fill();c.restore();
    }
    if(!p.immersion){paint();return;}
    const level=p.level;
    // Composite the wet body once. Optical depth increases continuously below
    // the surface, so there is no second hard edge across the submerged limbs.
    if(!swimLayer){
        swimLayer=document.createElement('canvas');swimLayer.width=224;swimLayer.height=320;
    }
    const wet=swimLayer.getContext('2d'),scale=224/(p.h*1.10);
    const x=p.x-p.h*.55,top=p.y-1.19*p.h,waterline=clamp((level-top)*scale,0,319);
    wet.setTransform(1,0,0,1,0,0);wet.clearRect(0,0,224,320);
    wet.save();wet.setTransform(scale,0,0,scale,-x*scale,-top*scale);
    drawWalker(wet,atlas,headViews,config.rig,p,config);wet.restore();
    wet.save();wet.beginPath();wet.rect(0,waterline,224,320);wet.clip();
    wet.globalCompositeOperation='source-atop';
    wet.fillStyle='rgba(39,120,123,'+(.51*p.immersion)+')';wet.fillRect(0,waterline,224,320);
    wet.globalCompositeOperation='destination-in';
    const fog=wet.createLinearGradient(0,waterline,0,waterline+Math.max(1,p.h*.33*scale));
    fog.addColorStop(0,'rgba(0,0,0,'+(1-p.immersion*.56)+')');
    fog.addColorStop(1,'rgba(0,0,0,'+(1-p.immersion)+')');
    wet.fillStyle=fog;wet.fillRect(0,waterline,224,320);wet.restore();
    c.drawImage(swimLayer,x,top,224/scale,320/scale);
    if(p.mode==='swim'&&p.surfaceAge<.48){
        const u=p.surfaceAge/.48;
        c.save();c.fillStyle='rgba(206,239,228,'+(.85*(1-u))+')';
        for(let i=0;i<9;i++){
            const a=i*2.4,r=(.18+.05*(i%4))*p.h*u;
            c.beginPath();c.ellipse(p.x+Math.cos(a)*r,level+Math.sin(a)*r*.23-p.h*.23*4*u*(1-u),
                1.1-u*.4,1.9-u,Math.cos(a)*u,0,Math.PI*2);c.fill();
        }
        c.restore();
    }
    if(p.mode==='climb')return;
    c.save();c.globalAlpha=p.immersion;
    for(let i=0;i<2;i++){
        const u=mod(p.phase*.55+i*.5,1),r=(.16+u*.27)*p.h;
        c.strokeStyle='rgba(207,244,234,'+((1-u)*.63)+')';c.lineWidth=1.25-u*.7;
        c.beginPath();c.ellipse(p.x-p.forward.x*u*p.h*.20,level+2-p.forward.z*u*4,r,r*.20,0,.12,Math.PI*.97);c.stroke();
    }
    c.restore();
}

export function makeTrail(photo,atlas,headViews) {
    const actors=[...walkers,...scouts].map((config,i)=>{
        const first=gait(config.path,0,config);
        const lane=config.lane-(config.scout?0:.12*clamp((first.y-455)/120,0,1));
        const pose=gait(config.path,0,{...config,lane});
        const bot=config.scout?makeScout(pose,i-walkers.length):null;
        bot?.track(pose,0);
        return {config,pose,scout:bot,home:pose,clock:0,speed:1,lane};
    });
    const bots=actors.slice(walkers.length);
    const positions=bots.map(a=>({...a.pose}));
    function clear(a,q,h,from){
        return actors.every(b=>{
            if(a===b)return true;
            const p=actorPosition(b);
            if(!p)return true;
            const limit=bodyRadius(a,h)+bodyRadius(b,p.h),gap=groundGap(p,q);
            return gap>=limit||!!(from&&gap>=groundGap(p,from)+.00001);
        });
    }
    function advanceWalker(a,dt){
        const cfg=a.config,p=a.pose,v=cfg.stride*cfg.cadence;
        const travel=cfg.offset+a.clock*v*cfg.direction;
        const centreLane=cfg.scout?0:-.12*clamp((p.y-455)/120,0,1);
        let lane=centreLane+cfg.lane;
        // Give a scout a berth on the wide flagstones. On the bridge the two
        // directions have assigned lanes, both within the parapets.
        if(!cfg.scout&&p.y>480){
            const centre=cfg.path.ground(mod(travel,cfg.path.length));
            for(const b of bots){
                if(b.scout.mode==='walk')continue;
                const q=actorPosition(b);
                if(!q)continue;
                const dx=(q.x-p.x)/p.h,dz=(q.y-p.y)/(.43*p.h);
                const ahead=dx*p.forward.x+dz*p.forward.z;
                if(ahead<-.18||ahead>1.04)continue;
                const across=((q.x-centre.x)*centre.fz-(q.y-centre.y)/.43*centre.fx)/p.h;
                const clearance=.19+q.h/p.h*.16;
                if(Math.abs(across-lane)<clearance)
                    lane=cfg.lane>0
                        ?clamp(across+(across>lane?-1:1)*clearance,centreLane+.13,centreLane+.38)
                        :clamp(across+(across>lane?-1:1)*clearance,centreLane-.38,centreLane-.13);
            }
        }
        const newLane=a.lane+(lane-a.lane)*(1-Math.exp(-dt*3.6));
        const lookTime=.52;
        const d=travel+cfg.direction*v*lookTime;
        const ahead=cfg.path.ground(cfg.path.closed?d:mod(d,cfg.path.length),newLane);
        let speed=1;
        for(const b of actors){
            if(a===b)continue;
            const q=actorPosition(b);
            if(!q)continue;
            const radius=bodyRadius(a,p.h)+bodyRadius(b,q.h),gap=groundGap(ahead,q);
            if(gap<groundGap(p,q)&&gap<radius+p.h*.13)
                speed=Math.min(speed,clamp((groundGap(p,q)-radius)/(p.h*.19),.10,1));
        }
        a.speed+=(speed-a.speed)*(1-Math.exp(-dt*5));
        const nextClock=a.clock+dt*a.speed;
        const next=gait(cfg.path,nextClock,{...cfg,lane:newLane});
        if(next.alpha<.08||clear(a,next,next.h,p)){
            a.clock=nextClock;a.pose=next;a.lane=newLane;
        }else if(Math.abs(newLane-a.lane)>.0001){
            const aside=gait(cfg.path,a.clock,{...cfg,lane:newLane});
            if(clear(a,aside,aside.h,p)){a.lane=newLane;a.pose=aside;}
        }
        a.scout?.track(a.pose,dt);
    }
    function advance(dt,splash,manualOnly){
        for(const a of actors){
            if(!a.scout||a.scout.mode==='walk'){
                const nearExcursion=manualOnly&&bots.some(b=>b!==a&&b.scout.mode!=='walk'&&groundGap(b.scout.pos,a.pose)<a.pose.h*.75);
                if(!manualOnly||nearExcursion)advanceWalker(a,dt);
                else a.scout?.track(a.pose,dt);
                continue;
            }
            a.scout.step(dt,(q,h,from)=>clear(a,q,h,from),splash,()=>actors.flatMap(b=>{
                const q=actorPosition(b);
                return a!==b&&q?[{...q,gate:b.scout?.gate,r:bodyRadius(a,a.scout.h)+bodyRadius(b,q.h)+1.8}]:[];
            }));
            if(a.scout.mode==='walk'){
                a.clock=0;a.speed=.45;a.pose=a.home;a.scout.track(a.home,dt);
            }
        }
    }
    function update(dt,splash,manualOnly=false){
        // Fixed-size substeps keep narrow shoreline contacts stable at low FPS.
        const n=Math.ceil(dt*40);
        for(let i=0;i<n;i++)advance(dt/n,splash,manualOnly);
        bots.forEach((a,i)=>{
            const p=a.scout.mode==='walk'?a.pose:excursionPose(a);
            Object.assign(positions[i],{x:p.x,y:p.y,h:p.h,visible:p.immersion?1-.53*p.immersion:1});
        });
    }
    function draw(c){
        const ordered=actors.map(a=>{
            const pose=!a.scout?a.pose:a.scout.mode==='walk'?
                {...a.pose,yaw:a.scout.yaw,salute:a.scout.raised}:excursionPose(a);
            return {a,pose,depth:pose.level??pose.y};
        }).sort((a,b)=>a.depth-b.depth);
        for(const {a,pose} of ordered){
            if(a.scout)drawScout(c,atlas,headViews,a.config,pose);
            else drawWalker(c,atlas,headViews,a.config.rig,pose,a.config);
            if(pose.mode==='climb'){
                c.save();c.clip(bankRope);
                c.drawImage(photo,342,435,279,327,342,435,279,327);c.restore();
            }
        }
        c.save();c.clip(timber);c.drawImage(photo,580,285,398,130,580,285,398,130);c.restore();
        c.save();c.clip(boulder);c.drawImage(photo,0,765,287,176,0,765,287,176);c.restore();
    }
    return {positions,draw,update,
        get busy(){return bots.some(a=>a.scout.mode!=='walk'||a.scout.raised>0);},
        grab(i,p){bots[i].scout.grab(p);},carry(i,p){bots[i].scout.carry(p);},
        release(i,v,dest){
            const a=bots[i];a.scout.release(v,(q,h)=>clear(a,q,h),dest);
        },
        wave(i){bots[i].scout.wave();},
        toss(i){
            const a=bots[i];a.scout.grab(a.scout.pos);
            a.scout.release({x:210,y:-180},(q,h)=>clear(a,q,h),{x:628+i*32,y:565+i*28});
        }
    };
}
