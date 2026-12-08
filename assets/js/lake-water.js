import {makeLakeMissions} from './lake-missions.js?v=paint2';

// Coordinates follow the background artwork. The bank and the lab roof never refract.
const reflections = new Path2D('M690 414 Q732 397 770 395 L819 395 L837 423 Q907 435 1008 419 L1083 417 Q1170 421 1283 407 L1402 406 L1536 399 L1672 390 L1672 456 Q1310 473 977 548 Q747 566 572 570 L548 535 L568 501 Q634 498 687 478 Z');
export const lakeSurface = new Path2D('M686 480 L688 417 Q750 398 809 398 L854 429 Q1010 425 1115 417 L1672 394 L1672 462 Q1230 478 956 561 L769 627 L708 704 L616 680 L547 626 L534 578 Z');

const TAU = Math.PI * 2;
function sprite(image, shape) {
    const bitmap = document.createElement('canvas');
    bitmap.width = image.naturalWidth;
    bitmap.height = image.naturalHeight;
    const ctx = bitmap.getContext('2d');
    ctx.clip(new Path2D(shape));
    ctx.drawImage(image,0,0);
    return bitmap;
}

export function makeLakeWater(fishPhoto, vehicles, announce, sharkArt, sharkBiteArt) {
    const fish = sprite(fishPhoto,'M4 12 Q9 13 14 16 Q20 14 29 12 L33 10 L35 6 L39 6 L42 10 Q58 8 67 13 Q71 15 66 16 Q63 18 53 19 L50 23 L48 23 L48 20 L37 21 L33 25 L32 24 L32 21 L26 21 L22 25 L21 24 L22 20 L14 20 Q10 26 7 27 L9 20 Z');
    const shoal = Array.from({length:20}, (_,i) => ({
        phase:i*2.39996, ox:Math.sin(i*8.19)*66, oy:Math.cos(i*4.71+.3)*22,
        size:.36+((i*13)%23)/60, offsetX:0, offsetY:0
    }));
    const ripples = [];
    let scanTime = -100;
    const position = {x:0, y:0};
    const lure = {x:0,y:0,at:-100};

    function ripple(x,y,t) {
        ripples.push({x,y,t});
        if (ripples.length>14) ripples.shift();
        Object.assign(lure,{x,y,at:t});
    }
    function signal(t) {
        scanTime = t;

    }
    function drawReflections(ctx,plate,t) {
        ctx.save(); ctx.clip(reflections); ctx.globalAlpha=.73;
        for (let y=391;y<572;y+=4) {
            const dx = 1.65*Math.sin(y*.118+t*1.7)+.7*Math.sin(t*2.3-y*.177);
            const dy = .52*Math.sin(y*.1-t*1.4);
            ctx.drawImage(plate, 517,y,plate.naturalWidth-517,4,517+dx,y+dy,1672-517,4.2);
        }
        ctx.restore();
    }
    let shoalStart=-50;
    function startShoal(t){shoalStart=t;}
    const sharkPose={x:650,y:566,face:1,scale:1};
    let preyIndex=0,sharkTrip=null, eatenUntil=-1, bumpAge=-1, sharkState='cruise';
    const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
    const blend=(a,b,u)=>a+(b-a)*ease(u);
    function fishPosition(f,i,t){
        const lane=i<12?0:1,phase=t*(lane?.105:.14)+f.phase*.032+(lane?2.1:0);
        return {lane,phase,
            x:(lane?1350:855)+Math.sin(phase)*(lane?120:60)+f.ox*.55+Math.sin(t*.33+f.phase)*12,
            y:(lane?450:560)+Math.cos(phase)*(lane?12:22)+f.oy*.45+Math.sin(phase*2+f.phase)*8};
    }
    function sharkAdventure(t){
        if(sharkTrip)return false;
        if(missions.busy){announce("shark-wait");return false;}
        eatenUntil=-1;
        const candidates=shoal.slice(0,12).map((f,i)=>({...fishPosition(f,i,t),i})).filter(p=>p.x>590&&p.x<810&&p.y<610&&Math.abs(p.x-sharkPose.x)>95);
        const nearest=candidates.sort((a,b)=>Math.hypot(a.x-sharkPose.x,a.y-sharkPose.y)-Math.hypot(b.x-sharkPose.x,b.y-sharkPose.y))[0];
        preyIndex=nearest?.i??0;
        const target=nearest??{...fishPosition(shoal[0],0,t),x:sharkPose.x>700?600:800,y:580};
        sharkTrip={start:t,from:{...sharkPose},target,ate:false,bumped:false};
        announce('shark-chase');return true;
    }
    function positionShark(t){
        const cruise={x:650+62*Math.sin(t*.075),y:552+14*Math.cos(t*.075),face:Math.cos(t*.075)<0?-1:1,scale:1};
        bumpAge=-1;
        if(!sharkTrip){Object.assign(sharkPose,cruise);sharkState='cruise';return;}
        const trip=sharkTrip,age=t-trip.start;
        const face=trip.target.x>=trip.from.x?1:-1;
        const bite={x:trip.target.x-face*65,y:trip.target.y-10};
        const bumpFace=missions.pose.x<730?-1:1;
        if(age<3){
            sharkState='chase';Object.assign(sharkPose,{x:blend(trip.from.x,bite.x,age/3),y:blend(trip.from.y,bite.y,age/3),face,scale:1});
        }else if(age<6){
            if(!trip.ate){trip.ate=true;eatenUntil=t+10;announce('shark-snack');}
            sharkState='approach';
            Object.assign(sharkPose,{x:blend(bite.x,missions.pose.x-bumpFace*130,(age-3)/3),y:blend(bite.y,missions.pose.y,(age-3)/3),face:bumpFace,scale:blend(1,1.15,(age-3)/3)});
        }else if(age<7.3){
            if(!trip.bumped){trip.bumped=true;announce('shark-bump');signal(t);}
            sharkState='bump';bumpAge=age-6;
            Object.assign(sharkPose,{x:missions.pose.x-bumpFace*(130+12*Math.sin(Math.PI*bumpAge/1.3)),y:missions.pose.y,face:bumpFace,scale:1.15});
            trip.depart={...sharkPose};
        }else if(age<10){
            sharkState='return';const from=trip.depart||sharkPose;
            Object.assign(sharkPose,{x:blend(from.x,cruise.x,(age-7.3)/2.7),y:blend(from.y,cruise.y,(age-7.3)/2.7),face:cruise.x<from.x?-1:1,scale:blend(1.15,1,(age-7.3)/2.7)});
        }else{sharkTrip=null;sharkState='cruise';Object.assign(sharkPose,cruise);}
    }
    let sharkHeading=0,sharkLast=null;
    function updateShark(t){
        const dt=sharkLast===null?0:Math.max(0,Math.min(.12,t-sharkLast));
        sharkLast=t;positionShark(t);
        const desired=sharkPose.face<0?Math.PI:0;
        const delta=Math.atan2(Math.sin(desired-sharkHeading),Math.cos(desired-sharkHeading));
        sharkHeading+=delta*(1-Math.exp(-dt*3.2));
    }
    const sharkLayer=document.createElement('canvas');
    sharkLayer.width=240;sharkLayer.height=120;
    const wetShark=sharkLayer.getContext('2d');
    function drawShark(ctx,t){
        const {x,y,scale}=sharkPose;
        const age=sharkTrip?t-sharkTrip.start:-1;
        const gape=age<0?0:ease((age-.7)/.65)*(1-ease((age-3)/.45));
        const dh=180*sharkArt.naturalHeight/sharkArt.naturalWidth;
        const strips=48;
        wetShark.clearRect(0,0,240,120);wetShark.save();wetShark.translate(120,60);
        // Caudal propulsion is mostly lateral; keep fins and the torso steady.
        const tailOffset=u=>Math.sin(t*(sharkTrip?3.8:2)-u*3)*Math.max(0,1-u/.55)**2*2.2;
        for(let i=0;i<strips;i++){
            const u=i/strips,v=(i+1)/strips;
            const dx=-93+u*180+tailOffset(u),dw=180/strips+tailOffset(v)-tailOffset(u);
            for(const [art,alpha] of [[sharkArt,1-gape],[sharkBiteArt,gape]]){
                if(alpha<=0)continue;
                wetShark.globalAlpha=alpha;
                wetShark.drawImage(art,u*art.naturalWidth,0,Math.min(art.naturalWidth/strips+1,art.naturalWidth-u*art.naturalWidth),art.naturalHeight,dx,-dh*.55,dw+.15,dh);
            }
        }
        // Water colour and moving refracted light apply only to the shark pixels.
        wetShark.globalCompositeOperation='source-atop';wetShark.globalAlpha=.27;
        wetShark.fillStyle='#087d85';wetShark.fillRect(-120,-60,240,120);
        wetShark.globalAlpha=.10;wetShark.strokeStyle='#b1dfcf';wetShark.lineWidth=1.2;
        for(let i=0;i<5;i++){
            const yy=-30+i*12+Math.sin(t*.8+i)*3;
            wetShark.beginPath();wetShark.moveTo(-110,yy);wetShark.bezierCurveTo(-45,yy+8,40,yy-6,110,yy+2);wetShark.stroke();
        }
        wetShark.restore();
        ctx.save();ctx.translate(x,y);ctx.scale(Math.cos(sharkHeading)*scale,scale);
        ctx.globalAlpha=.72;ctx.drawImage(sharkLayer,-120,-60);ctx.restore();
    }
    function drawFish(ctx,t,dt,pointer) {
        drawShark(ctx,t);
        // A small school turns together over the gravel beside the research lock.
        const age=t-shoalStart;
        const dart=age<4?18*Math.sin(Math.PI*age/4)**2:0;
        for(let i=0;i<7;i++){
            const phase=t*.30+i*.075;
            const direction=Math.cos(phase);
            const x=855+55*Math.sin(phase)+(i%3)*19;
            const y=790+Math.sin(phase*2+i*.61)*9+Math.floor(i/3)*12-dart;
            ctx.save();ctx.translate(x,y);ctx.scale(direction<0?-1:1,1);
            ctx.globalAlpha=.80;
            const length=(38+i%3*4)*(.48+.52*Math.abs(direction));
            ctx.rotate(.07*Math.sin(phase*2+i));
            ctx.drawImage(fish,-length/2,-9,length,18);ctx.restore();
        }
        for (const [i,f] of shoal.entries()) {
            if(i===preyIndex&&t<eatenUntil)continue;
            const {lane,phase,x,y}=i===preyIndex&&sharkTrip&&!sharkTrip.ate
                ?{...fishPosition(f,i,t),...sharkTrip.target}:fishPosition(f,i,t);
            const dx = x-pointer.x, dy = y-pointer.y;
            const dist = Math.hypot(dx,dy);
            const shyness = pointer.active ? Math.max(0,1-dist/116) : 0;
            const curious = Math.max(0,1-(t-lure.at)/5)*Math.max(0,1-Math.hypot(x-lure.x,y-lure.y)/270);
            const ease = 1-Math.exp(-dt*1.8);
            f.offsetX += ((dx/(dist||1)*shyness*37+(lure.x-x)*curious*.5)-f.offsetX)*ease;
            f.offsetY += ((dy/(dist||1)*shyness*28+(lure.y-y)*curious*.5)-f.offsetY)*ease;
            const direction=Math.cos(phase);
            ctx.save(); ctx.translate(x+(i===preyIndex&&sharkTrip?0:f.offsetX),y+(i===preyIndex&&sharkTrip?0:f.offsetY));
            ctx.rotate(-.12*Math.sin(phase)*direction);
            ctx.scale((direction<0?-1:1)*(.24+.76*Math.abs(direction))*f.size,f.size);
            ctx.globalAlpha=lane?.54:.78;
            // Bend the tail more than the head, retaining the actual photographed fish.
            const bend=Math.sin(t*5.2+f.phase)*2.3;
            for(let k=0;k<5;k++){
                const sx=k*14;
                ctx.drawImage(fish,sx,0,14,36,sx-36,bend*(1-k/4)**2-18,14.3,36);
            }
            ctx.restore();
        }
    }
    // X/Z is a closed horizontal patrol. Altitude and optical depth are separate
    // from heading, so a nose-on view retains the full width of the pressure hull.
    function patrol(t) {
        const a=t*.18+2.2;
        const x=1080+95*Math.cos(a);
        const z=78*Math.sin(a)-99*Math.cos(a);
        const immersion=1.4+.32*Math.sin(a+.34);
        const y=469+.11*z+1.2*Math.sin(t*.6);
        const yaw=Math.atan2(78*Math.cos(a)+99*Math.sin(a),-95*Math.sin(a));
        return {x,y,yaw,z,immersion};
    }
    const missions=makeLakeMissions(patrol,announce);
    function rescuePatrol(t){
        return {...patrol(t),x:940+40*Math.cos(t*.12),y:865+9*Math.sin(t*.12),
            yaw:Math.atan2(26*Math.cos(t*.12),-40*Math.sin(t*.12))};
    }
    const rescueBoat=makeLakeMissions(rescuePatrol,announce,true);
    function drawSub(ctx,t) {
        const wobble=bumpAge<0?0:Math.sin(bumpAge*12)*Math.exp(-bumpAge*3);
        const {yaw,z,immersion}=missions.pose, scan=t-scanTime;
        const x=missions.pose.x+wobble*9,y=missions.pose.y-wobble*3;
        const scale=.34+Math.max(0,Math.min(280,y-470))*.0008, water=.82-.00065*z;
        const bearingX=Math.cos(yaw), bearingY=Math.sin(yaw)*.35;
        const headX=x+bearingX*49*scale, headY=y+bearingY*49*scale;
        position.x=x;position.y=y;
        ctx.save();
        // A diverging pool of blue light and suspended backscatter share the
        // hull's direction, even when the sub is travelling toward the camera.
        const beamLength=(scan<4?94:65)*scale;
        const tipX=headX+bearingX*beamLength,tipY=headY+bearingY*beamLength+6;
        const glow=ctx.createLinearGradient(headX,headY,tipX,tipY+.01);
        glow.addColorStop(0,'#b9fff94a');glow.addColorStop(1,'#94eddf00');
        ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(headX,headY);
        ctx.quadraticCurveTo(tipX-9,tipY-13,tipX-bearingY*18,tipY-bearingX*13);
        ctx.lineTo(tipX+bearingY*18,tipY+bearingX*13);ctx.closePath();ctx.fill();
        const art=vehicles.sub(yaw,water,t);
        ctx.globalAlpha=.91-.04*immersion;
        ctx.drawImage(art,x-75*scale,y-37.2*scale,150*scale,74.4*scale);
        // Bubbles originate at earlier positions of the moving thruster.
        for(let i=0;i<7;i++){
            const age=(t+i*.31)%2.16, past=missions.busy?{x:x-bearingX*age*18,y:y-bearingY*age*18,yaw}:patrol(t-age);
            const px=past.x-Math.cos(past.yaw)*38*scale+Math.sin(t*2+i)*2;
            const py=past.y-Math.sin(past.yaw)*12*scale-age*(10+i*.55);
            ctx.beginPath();ctx.arc(px,py,(.68+.36*age)*scale,0,TAU);
            ctx.lineWidth=.75;ctx.strokeStyle='rgba(159,230,219,'+(.35*(1-age/2.16))+')';ctx.stroke();
        }
        ctx.restore();
        const mini=rescueBoat.pose;
        ctx.save();ctx.translate(mini.x,mini.y);
        ctx.drawImage(vehicles.sub(mini.yaw,.38,t,true),-35,-17.5,70,35);ctx.restore();
        for(const boat of [missions,rescueBoat]){
        const passenger=boat.passenger;
        if(passenger){
            const p=passenger.pos;
            ctx.save();ctx.strokeStyle='#ead4a0';ctx.lineWidth=1.6;
            ctx.beginPath();ctx.moveTo(p.x+10,p.y+2);ctx.lineTo(boat.pose.x-8,boat.pose.y);ctx.stroke();
            ctx.strokeStyle='#f7b55c';ctx.lineWidth=3;
            ctx.beginPath();ctx.ellipse(p.x,p.y+1,passenger.h*.17,passenger.h*.045,0,0,TAU);ctx.stroke();
            ctx.restore();
        }
        }
        if(scan<4){
            ctx.save();ctx.clip(lakeSurface);ctx.strokeStyle='#a5f4ed';ctx.lineWidth=1.1;
            for(let i=0;i<3;i++){
                const age=scan-i*.38;
                if(age<=0||age>2.4) continue;
                ctx.globalAlpha=.5*(1-age/2.4);
                ctx.beginPath();ctx.ellipse(x,position.y,12+age*68,6+age*34,0,0,TAU);ctx.stroke();
            }
            ctx.restore();
        }
    }
    function drawRipples(ctx,t){
        ctx.save();ctx.clip(lakeSurface);
        for(let i=ripples.length-1;i>=0;i--){
            const {x,y,t:start}=ripples[i], age=t-start;
            if(age>2.8){ripples.splice(i,1);continue;}
            for(let k=0;k<3;k++){
                const a=age-k*.24;
                if(a<=0)continue;
                ctx.lineWidth=1.6-a*.35; ctx.strokeStyle='rgba(213,255,249,'+(.65*Math.max(0,1-a/2.4))+')';
                ctx.beginPath();ctx.ellipse(x,y,3+a*40,1+a*10,0,0,TAU);ctx.stroke();
            }
        }
        ctx.restore();
    }
    return {drawReflections,drawFish,drawSub,drawRipples,ripple,signal,position,missions,rescueBoat,shoal:startShoal,sharkAdventure,updateShark,sharkPose,
        get sharkBusy(){return !!sharkTrip;},get sharkState(){return sharkState;}};
}
