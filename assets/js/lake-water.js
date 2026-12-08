import {makeLakeMissions} from './lake-missions.js?v=20261208-play';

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

export function makeLakeWater(fishPhoto, vehicles, announce) {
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
    function drawFish(ctx,t,dt,pointer) {
        for (const [i,f] of shoal.entries()) {
            const lane = i<12?0:1;
            const phase = t*(lane?.105:.14)+f.phase*.032+(lane?2.1:0);
            const x = (lane?1135:753)+Math.sin(phase)*(lane?234:117)+f.ox+Math.sin(t*.33+f.phase)*12;
            const y = (lane?567:609)+Math.cos(phase)*(lane?29:45)+f.oy+Math.sin(phase*2+f.phase)*8;
            const dx = x-pointer.x, dy = y-pointer.y;
            const dist = Math.hypot(dx,dy);
            const shyness = pointer.active ? Math.max(0,1-dist/116) : 0;
            const curious = Math.max(0,1-(t-lure.at)/5)*Math.max(0,1-Math.hypot(x-lure.x,y-lure.y)/270);
            const ease = 1-Math.exp(-dt*1.8);
            f.offsetX += ((dx/(dist||1)*shyness*37+(lure.x-x)*curious*.5)-f.offsetX)*ease;
            f.offsetY += ((dy/(dist||1)*shyness*28+(lure.y-y)*curious*.5)-f.offsetY)*ease;
            const direction=Math.cos(phase);
            ctx.save(); ctx.translate(x+f.offsetX,y+f.offsetY);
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
        const x=772+132*Math.cos(a);
        const z=78*Math.sin(a)-99*Math.cos(a);
        const immersion=1.4+.32*Math.sin(a+.34);
        const y=550+.32*z+1.2*Math.sin(t*.6);
        const yaw=Math.atan2(78*Math.cos(a)+99*Math.sin(a),-132*Math.sin(a));
        return {x,y,yaw,z,immersion};
    }
    const missions=makeLakeMissions(patrol,announce);
    function drawSub(ctx,t) {
        const {x,y,yaw,z,immersion}=missions.pose, scan=t-scanTime;
        const scale=.54+z*.0008, water=.82-.00065*z;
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
        const passenger=missions.passenger;
        if(passenger){
            const p=passenger.pos;
            ctx.save();ctx.strokeStyle='#ead4a0';ctx.lineWidth=1.6;
            ctx.beginPath();ctx.moveTo(p.x+10,p.y+2);ctx.lineTo(x-18*scale,y);ctx.stroke();
            ctx.strokeStyle='#f7b55c';ctx.lineWidth=3;
            ctx.beginPath();ctx.ellipse(p.x,p.y+1,passenger.h*.17,passenger.h*.045,0,0,TAU);ctx.stroke();
            ctx.restore();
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
    return {drawReflections,drawFish,drawSub,drawRipples,ripple,signal,position,missions};
}
