import {route, gait, drawWalker} from './lake-walk.js?v=paint';
import {makeScout} from './lake-scouts.js?v=lower-water';
import {rigs} from './lake-rigs.js';

// Cross-sections measured on the photograph, inset for the width of a shoe.
// On the far approach and the bridge the visible edges run across the frame.
const deck=[
    // x, far edge y, near edge y, figure height
    [1158,343,351,61],[1124,349,358,62],[1080,357,367,64],
    [1032,363,372,65],[988,364,372,67],[955,357,364,70],
    [906,344,352,73],[841,336,343,79],[778,335,344,84],
    [714,341,350,89],[649,353,365,96],[593,366,379,101],
    [569,374,387,104]
].map(([x,back,front,h])=>[x,(back+front)/2,h,0,(front-back)/2]);

// On the near bank the sections run left to right. The right-hand margin
// at the two bends gives the patrolling scouts room to pass on the paving.
const flagstones=[
    // y, left and right shoe-centre limits, figure height
    [425,472,519,118],[436,452,493,122],[445,435,478,125],[455,410,467,129],
    [475,376,446,135],[495,350,427,141],[515,321,408,147],
    [535,297,395,152],[555,275,380,157],[575,248,347,165],
    [595,222,299,172],[605,214,281,175],[615,197,269,178],[635,178,259,187],
    [655,154,267,194],[675,134,272,202],[695,122,273,210],
    [715,110,285,217],[735,113,314,223],[755,114,343,233],
    [775,126,367,240],[795,146,357,248],[815,179,331,256],
    [835,210,338,265],[855,235,379,273],[875,260,454,280],
    [895,281,518,288],[915,298,553,294],[941,312,565,302],
    [1020,330,631,320],[1180,365,682,337],[1400,420,735,346],[1800,490,798,346]
].map(([y,left,right,h])=>[(left+right)/2,y,h,(right-left)/2,0]);

const landingSections=[
    // Rotate the cross-sections through the diagonal bridge landing.
    [552,391,108,8,7],[538,401,111,15,5],[521,413,115,22,3]
];
const firstStone=deck.length+landingSections.length;
const trail=route([...deck,...landingSections,...flagstones]);
const stoneAt=y=>trail.mark(firstStone+flagstones.findIndex(section=>section[1]===y));
// The bridge opens onto a two-way stretch at its near landing.
const bridgeEntrance=stoneAt(425);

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

const pedestrian={path:trail,stride:.48,stance:.051,clearance:.031,sway:1.05};
const walkers=[
    {...pedestrian,rig:rigs.meg,offset:trail.mark(8),direction:1,lane:-.15,neck:63,cadence:.82},
    {...pedestrian,rig:rigs.robot,offset:stoneAt(815),direction:-1,lane:.15,neck:56,back:true,cadence:.85}
];
function scout(points,offset,cadence) {
    return {path:route(points,true),rig:rigs.scout,offset,stride:.36,cadence,
        direction:1,lane:0,stance:.052,clearance:.035,sway:1.1,scout:true,neck:125};
}
const scouts=[
    scout([[397,811,119],[409,813,120],[423,824,123],[434,836,126],[436,842,127],
        [427,841,126],[411,830,123],[397,816,120]],.26,.72),
    scout([[300,622,81],[318,608,78],[328,601,77],[330,604,77],[319,615,79],
        [304,632,82],[295,641,83],[292,637,83]],.15,.76)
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
    return a.pose;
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

const greetingStart=stoneAt(715);

// Bake the painted finish once, retaining texture, dark faceplates and highlights.
function amberFinish(image){
    const canvas=document.createElement('canvas');
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const context=canvas.getContext('2d');
    context.drawImage(image,0,0);
    const pixels=context.getImageData(0,0,canvas.width,canvas.height);
    for(let i=0;i<pixels.data.length;i+=4){
        if(!pixels.data[i+3])continue;
        const light=.30*pixels.data[i]+.59*pixels.data[i+1]+.11*pixels.data[i+2];
        pixels.data[i]=light*1.30;
        pixels.data[i+1]=light*.96+Math.max(0,light-185)*.35;
        pixels.data[i+2]=light*.49+Math.max(0,light-170)*.65;
    }
    context.putImageData(pixels,0,0);
    return canvas;
}

export function makeTrail(photo,atlas,headViews,greeting=null) {
    const amberBody=amberFinish(atlas),amberHead=amberFinish(headViews);
    const actors=[...walkers,...scouts].map((config,i)=>{
        const lane=config.lane;
        const pose=gait(config.path,0,config);
        const bot=config.scout?makeScout(pose,i-walkers.length):null;
        bot?.track(pose,0);
        return {config,pose,scout:bot,home:pose,clock:0,speed:1,lane};
    });
    let chatLeft=0, chatted=false;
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
        let lane=cfg.lane;
        // Steer around a returning scout within the available paving.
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
                        ?clamp(across+(across>lane?-1:1)*clearance,.13,.28)
                        :clamp(across+(across>lane?-1:1)*clearance,-.28,-.13);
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
        if(chatLeft>0&&!cfg.scout)speed*=.13;
        a.speed+=(speed-a.speed)*(1-Math.exp(-dt*5));
        const nextClock=a.clock+dt*a.speed;
        // Meg re-enters from the far shore. Start her next pass while the tall
        // robot is still offscreen in the foreground, with enough time for
        // her to clear the crest. Neither walker has to queue on the bridge.
        if(cfg===walkers[0]&&mod(travel,trail.length)+dt*a.speed*v>=trail.length){
            const robot=actors[1],r=robot.config,robotPace=r.stride*r.cadence;
            const robotDistance=mod(r.offset-robot.clock*robotPace,trail.length);
            const timeToClear=(bridgeEntrance+.65)/v;
            if((robotDistance-bridgeEntrance)/robotPace<timeToClear)return;
        }
        const next=gait(cfg.path,nextClock,{...cfg,lane:newLane});
        if(clear(a,next,next.h,p)){
            a.clock=nextClock;a.pose=next;a.lane=newLane;
        }else if(Math.abs(newLane-a.lane)>.0001){
            const aside=gait(cfg.path,a.clock,{...cfg,lane:newLane});
            if(clear(a,aside,aside.h,p)){a.lane=newLane;a.pose=aside;}
        }
        a.scout?.track(a.pose,dt);
    }
    function advance(dt,splash,manualOnly){
        const [meg,robot]=actors;
        if(meg.pose.y<360)chatted=false;
        if(!manualOnly&&!chatted&&meg.pose.y>375&&Math.abs(meg.pose.y-robot.pose.y)<38&&Math.abs(meg.pose.x-robot.pose.x)<85){
            chatted=true;chatLeft=5.4;
        }
        chatLeft=Math.max(0,chatLeft-dt);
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
            if(a.scout){
                const amber=a===bots[1];
                drawScout(c,amber?amberBody:atlas,amber?amberHead:headViews,a.config,pose);
            }
            else {
                const cfg=a.config;
                // Derive time from the distance walked so the greeting repeats on each pass.
                const seconds=cfg===walkers[0] ? (pose.phase-greetingStart/cfg.stride)/cfg.cadence : -1;
                let walkingPose=pose;
                if(chatLeft>0){
                    const isMeg=cfg===walkers[0],other=actors[isMeg?1:0].pose;
                    const age=5.4-chatLeft;
                    const attention=Math.min(1,age/.55,chatLeft/.65);
                    const toward=Math.tanh((other.x-pose.x)/18);
                    const reply=Math.max(0,1-Math.abs(age-3.5)/.8);
                    walkingPose={...pose,headTurn:attention*toward,
                        headTilt:attention*(toward*.095+.06*Math.sin(age*4)),
                        salute:isMeg?0:.46*reply};
                }
                drawWalker(c,atlas,headViews,cfg.rig,walkingPose,cfg,greeting,seconds);
            }
            if(pose.mode==='climb'){
                c.save();c.clip(bankRope);
                c.drawImage(photo,342,435,279,327,342,435,279,327);c.restore();
            }
        }
        c.save();c.clip(timber);c.drawImage(photo,580,285,398,130,580,285,398,130);c.restore();
        c.save();c.clip(boulder);c.drawImage(photo,0,765,287,176,0,765,287,176);c.restore();
    }
    return {positions,draw,update,
        get silverSwimmer(){return bots[0].scout.mode==='swim'?bots[0].scout:null;},
        get amberSwimmer(){return bots[1].scout.mode==='swim'?bots[1].scout:null;},
        get chatLine(){
            if(chatLeft>2.7)return 'Meg: “Any samples for the lab?”';
            if(chatLeft>0)return 'Robot: “One very interesting leaf.”';
            return '';
        },
        drawHelper(c,x,y,height,clock,face=1,amber=false){
            const cfg=scouts[0],pose=gait(cfg.path,clock,cfg);
            c.save();c.translate(x,y);c.scale(face*height/pose.h,height/pose.h);c.translate(-pose.x,-pose.y);
            drawWalker(c,amber?amberBody:atlas,amber?amberHead:headViews,cfg.rig,{...pose,yaw:.9},cfg);c.restore();
        },
        get robotPosition(){return actors[1].pose;},
        get greetingPosition(){
            const {pose,config}=actors[0];
            const seconds=(pose.phase-greetingStart/config.stride)/config.cadence;
            return {x:pose.x,y:pose.y-pose.h-18,active:seconds>.25&&seconds<3.1};
        },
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
