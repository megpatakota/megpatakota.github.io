// Ground-space Z is foreshortened by the camera. X and height share a scale.
export const pitch = .43;
const TAU = Math.PI * 2;
const mod = (x, n) => ((x % n) + n) % n;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = u => u*u*(3-2*u);

function spline(a,b,c,d,u) {
    return b.map((p,i)=>.5*(2*p+(-a[i]+c[i])*u+
        (2*a[i]-5*p+4*c[i]-d[i])*u*u+(-a[i]+3*p-3*c[i]+d[i])*u*u*u));
}

export function route(points, closed=false) {
    const hasCrossSections=points[0].length===5;
    const samples=[{distance:0, p:points[0]}];
    const at=i=>points[closed?mod(i,points.length):clamp(i,0,points.length-1)];
    for(let i=0;i<points.length-(closed?0:1);i++) {
        for(let j=1;j<=24;j++) {
            const p=spline(at(i-1),at(i),at(i+1),at(i+2),j/24);
            const prev=samples.at(-1), dx=p[0]-prev.p[0], dz=(p[1]-prev.p[1])/pitch;
            samples.push({p,distance:prev.distance+Math.hypot(dx,dz)/((p[2]+prev.p[2])*.5)});
        }
    }
    const length=samples.at(-1).distance;
    function ground(distance, lane=0) {
        const d=closed?mod(distance,length):clamp(distance,0,length);
        let lo=0,hi=samples.length-1;
        while(hi-lo>1) {
            const m=(lo+hi)>>1;
            if(samples[m].distance<d)lo=m;else hi=m;
        }
        const a=samples[lo],b=samples[hi],u=(d-a.distance)/(b.distance-a.distance);
        const dx=b.p[0]-a.p[0],dz=(b.p[1]-a.p[1])/pitch,span=Math.hypot(dx,dz)||1;
        const fx=dx/span,fz=dz/span,h=a.p[2]+(b.p[2]-a.p[2])*u;
        const x=a.p[0]+dx*u,y=a.p[1]+dz*pitch*u;
        if(hasCrossSections){
            // The last two coordinates span the paved surface at this station.
            // Measure its width perpendicular to travel in ground space, then
            // constrain every sample, including a planted foot or a sidestep.
            const acrossX=a.p[3]+(b.p[3]-a.p[3])*u;
            const acrossY=a.p[4]+(b.p[4]-a.p[4])*u;
            const halfWidth=Math.abs(fz*acrossX-fx*acrossY/pitch);
            const fraction=clamp(lane*h/Math.max(halfWidth,1),-1,1);
            return {x:x+fraction*acrossX,y:y+fraction*acrossY,h,fx,fz};
        }
        return {x:x+fz*lane*h,y:y-fx*lane*h*pitch,h,fx,fz};
    }
    return {ground,length,closed,mark:i=>samples[i*24].distance};
}

// Every stance samples the same route position until liftoff, even on the
// curved bridge or when the two feet occupy different perspective scales.
export function gait(path,t,config) {
    const {stride,cadence,offset,lane,direction}=config;
    const distance=offset+t*cadence*stride*direction;
    const travel=path.closed?distance:mod(distance,path.length);
    const phase=travel/(stride*direction);
    const root=path.ground(travel,lane);
    const forward={x:root.fx*direction,z:root.fz*direction};
    const rightSign=config.back?-direction:direction;
    const stance=.61;
    const feet=[0,1].map(i=>{
        const p=mod(phase-i*.5,1);
        const landing=travel+(.5*stance-p)*stride*direction;
        const footLane=lane+(i?1:-1)*config.stance*rightSign;
        const a=path.ground(landing,footLane);
        const u=clamp((p-stance)/(1-stance),0,1);
        const b=u?path.ground(landing+stride*direction,footLane):a;
        const v=smooth(u);
        return {x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v,h:a.h+(b.h-a.h)*v,
            lift:Math.sin(Math.PI*u)**1.6*config.clearance,phase:p};
    });
    const alpha=path.closed?1:clamp(travel/.75,0,1)*clamp((path.length-travel)/.8,0,1);
    return {...root,forward,phase,feet,alpha};
}

function solveKnee(hip,ankle,thigh,shin,forward,side) {
    const axis=ankle.map((v,i)=>v-hip[i]);
    const length=Math.hypot(...axis)||1;
    const dir=axis.map(v=>v/length);
    const along=(thigh*thigh-shin*shin+length*length)/(2*length);
    const bend=Math.sqrt(Math.max(0,thigh*thigh-along*along));
    // Project the forward knee pole onto the plane normal to the hip/ankle line.
    const pole=[forward.x+side*.045,0,forward.z];
    const dot=pole.reduce((v,n,i)=>v+n*dir[i],0);
    const normal=pole.map((v,i)=>v-dot*dir[i]);
    const magnitude=Math.hypot(...normal)||1;
    return hip.map((v,i)=>v+along*dir[i]+bend*normal[i]/magnitude);
}
const project=p=>[p[0],pitch*p[2]-p[1]];
const boneLength=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

function piece(c,atlas,rect) {
    const [x,y,w,h,left,top]=rect;
    c.drawImage(atlas,x,y,w,h,left,top,w,h);
}
// Rigid texture sections rotate about measured joint centres. The length
// visible on screen is the projection of a fixed 3-D bone; width is retained.
function bone(c,atlas,rect,a,b,start,end,width=1) {
    const src=boneLength(a,b),dst=boneLength(start,end);
    if(src<.01||dst<.01)return;
    const ux=(b[0]-a[0])/src,uy=(b[1]-a[1])/src;
    const vx=(end[0]-start[0])/src,vy=(end[1]-start[1])/src;
    const nx=(end[1]-start[1])/dst*width,ny=(start[0]-end[0])/dst*width;
    const xx=vx*ux+nx*uy,xy=vx*uy-nx*ux;
    const yx=vy*ux+ny*uy,yy=vy*uy-ny*ux;
    c.save();c.transform(xx,yx,xy,yy,start[0]-xx*a[0]-xy*a[1],start[1]-yx*a[0]-yy*a[1]);
    piece(c,atlas,rect);c.restore();
}
function shadow(c,x,y,rx,ry,opacity) {
    c.save();c.translate(x,y);c.scale(rx,ry);
    const fade=c.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'rgba(40,35,25,'+opacity+')');fade.addColorStop(1,'rgba(40,35,25,0)');
    c.fillStyle=fade;c.fillRect(-1,-1,2,2);c.restore();
}

// Frames baked from KayKit Character Animations 1.1, Waving, retargeted to the
// MakeHuman HM08 right arm. Both assets are CC0. Anchor is the shoulder joint.
// https://kaylousberg.com/game-assets/character-animations
// https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data
const greetingFrames=76, greetingFps=24;
function drawGreeting(c,sheet,time) {
    const frame=clamp(Math.round(time*greetingFps),0,greetingFrames-1);
    const w=116,h=198;
    c.drawImage(sheet,frame%10*w,Math.floor(frame/10)*h,w,h,-89,-55,w,h);
}

export function drawWalker(c,atlas,headViews,rig,pose,config,greeting=null,greetingTime=-1) {
    if(pose.alpha<=0)return;
    const {forward,feet,phase}=pose, h=pose.h/400, wave=phase*TAU;
    // The support hip carries the load. Pelvis height follows the reach of
    // both legs, so neither the knee nor the cuff has to stretch to the shoe.
    const spread=.75+.25*Math.abs(forward.z);
    const sideZ=-forward.x*(config.back?-1:1);
    const sway=-Math.sin(wave)*config.sway;
    const hipRest=rig.hips[0][1];
    const hipPoints=rig.hips.map(([x])=>[(x-rig.center)*spread+sway,0,(x-rig.center)*sideZ*.34]);
    const legs=feet.map((f,i)=>{
        const soleX=(f.x-pose.x)/h,soleZ=(f.y-pose.y)/(h*pitch);
        const shoeScale=clamp(f.h/pose.h,.86,1.15);
        const lift=f.lift*400;
        const p=f.phase;
        let roll=0;
        if(p<.13)roll=-.11*(1-smooth(p/.13));
        else if(p>.46&&p<=.61)roll=.23*smooth((p-.46)/.15);
        else if(p>.61)roll=.23-.34*smooth((p-.61)/.39);
        const sole=config.soles?.[i]??397;
        const angle=forward.x*roll, boot=(sole-rig.ankles[i][1])*shoeScale;
        const ankle=[soleX+Math.sin(angle)*boot,lift+Math.cos(angle)*boot,soleZ];
        const thigh=boneLength(rig.hips[i],rig.knees[i]);
        const shin=boneLength(rig.knees[i],rig.ankles[i]);
        const reach=thigh+shin-1;
        const horizontal=Math.hypot(ankle[0]-hipPoints[i][0],ankle[2]-hipPoints[i][2]);
        return {ankle,sole,soleX,soleZ,shoeScale,lift,thigh,shin,angle,
            maxHeight:ankle[1]+Math.sqrt(Math.max(0,reach*reach-horizontal*horizontal))};
    });
    // Leave a little knee flexion in reserve. A straight support leg used to
    // force the head down twice per stride at the reach limit.
    const pelvis=Math.min(397-hipRest-(config.scout?11:12),...legs.map(l=>l.maxHeight));
    const part=rig.pieces;
    c.save();c.translate(pose.x,pose.y);c.scale(h,h);c.globalAlpha*=pose.alpha;
    if(pose.tilt)c.rotate(pose.tilt);
    if(!pose.offGround){
    shadow(c,3,1,63,12,.22);
    legs.forEach(l=>shadow(c,l.soleX,pitch*l.soleZ,20+l.lift*.25,4+l.lift*.12,.39/(1+l.lift*.09)));
    }
    function leg(i) {
        const l=legs[i],hip=hipPoints[i];hip[1]=pelvis;
        const knee=solveKnee(hip,l.ankle,l.thigh,l.shin,forward,i?1:-1);
        bone(c,atlas,part['thigh'+i],rig.hips[i],rig.knees[i],project(hip),project(knee));
        bone(c,atlas,part['shin'+i],rig.knees[i],rig.ankles[i],project(knee),project(l.ankle));
        c.save();c.translate(l.soleX,pitch*l.soleZ-l.lift);
        c.rotate(l.angle);c.scale(l.shoeScale,l.shoeScale);
        c.translate(-rig.ankles[i][0],-l.sole);piece(c,atlas,part['shoe'+i]);c.restore();
    }
    const order=legs[0].soleZ>legs[1].soleZ?[1,0]:[0,1];
    leg(order[0]);leg(order[1]);
    const lean=.006*Math.sin(wave)+(pose.climb??0)*forward.x*.12;
    const shoulderPoint=i=>{
        const [x,y]=rig.shoulders[i],dx=x-rig.center,dy=y-hipRest;
        return [sway+dx*spread-dy*lean,-pelvis+dy+dx*(sideZ*.34*pitch+lean)];
    };
    function arm(i) {
        const shoulder=shoulderPoint(i);
        const hand = part['hand'+i];
        const upper = boneLength(rig.shoulders[i],rig.elbows[i]) * (hand ? .95 : 1);
        const lower = boneLength(rig.elbows[i],rig.wrists[i]) * (rig.forearmScale?.[i] ?? 1);
        const armPhase = TAU * feet[i].phase;
        const swing = -.25 * Math.cos(armPhase);
        // The forearm follows the shoulder and folds slightly on the forward swing.
        const foreSwing = hand
            ? .28 - .34 * Math.cos(armPhase - .20)
            : swing + .22;
        const reach=upper*Math.sin(swing),foreReach=lower*Math.sin(foreSwing);
        const elbow=[shoulder[0]+forward.x*reach+(i?3:-3),shoulder[1]+upper*Math.cos(swing)+pitch*forward.z*reach];
        const wrist=[elbow[0]+forward.x*foreReach,elbow[1]+lower*Math.cos(foreSwing)+pitch*forward.z*foreReach];
        const reachArm=(pose.salute&&i===1?pose.salute:0)+(pose.air??0)*.40;
        const paddle=pose.paddle??0;
        const side=i?1:-1;
        elbow[0]+=side*(reachArm*upper*.62+paddle*upper*.60);
        elbow[1]-=upper*(reachArm*.79+paddle*.65);
        wrist[0]+=side*(reachArm*lower*.93+paddle*lower*(.55+.30*Math.cos(wave+i*Math.PI)));
        wrist[1]-=lower*(reachArm*2.1+paddle*(1.36+.58*Math.sin(wave+i*Math.PI)));
        if(pose.climb){
            // Reach over the lip, flex the elbow and pull past the planted hand.
            const grip=(.65+.35*Math.cos(wave+i*Math.PI))*pose.climb;
            elbow[0]+=forward.x*upper*.38*grip;
            elbow[1]-=upper*.91*grip;
            wrist[0]+=forward.x*lower*.80*grip;
            wrist[1]-=(upper+lower)*1.04*grip;
        }
        if (hand) {
            // Keep the relaxed outward angle of the photographed arms.
            const elbowOffset = (rig.elbows[i][0] - rig.shoulders[i][0]) * spread;
            elbow[0] += elbowOffset - side * 3;
            const inwardArc = 5 * Math.sin(foreSwing) * Math.abs(forward.z);
            wrist[0] += (rig.wrists[i][0] - rig.shoulders[i][0]) * spread - side * (3 + inwardArc);
        }
        if(i===0 && greetingTime>=0 && greetingTime<=(greetingFrames-1)/greetingFps && greeting?.naturalWidth){
            // Match the walking wrist as the baked arm takes over and hands it back.
            const edge=Math.min(greetingTime,(greetingFrames-1)/greetingFps-greetingTime);
            const align=1-smooth(clamp(edge/.32,0,1));
            const restX=-12,restY=97;
            c.save();c.translate(shoulder[0],shoulder[1]);
            c.transform(1,0,align*(wrist[0]-shoulder[0]-restX)/restY,
                1+align*(wrist[1]-shoulder[1]-restY)/restY,0,0);
            drawGreeting(c,greeting,greetingTime);
            c.restore();return;
        }
        bone(c,atlas,part['upperArm'+i],rig.shoulders[i],rig.elbows[i],shoulder,elbow);
        bone(c,atlas,part['forearm'+i],rig.elbows[i],rig.wrists[i],elbow,wrist);
        if (hand) {
            const [wx, wy] = rig.wrists[i];
            const restAngle = Math.atan2(wx - rig.elbows[i][0], wy - rig.elbows[i][1]);
            const armAngle = Math.atan2(wrist[0] - elbow[0], wrist[1] - elbow[1]);
            const followThrough = .09 * Math.sin(armPhase - .20) * forward.x;
            c.save();
            c.translate(wrist[0], wrist[1]);
            c.rotate(restAngle - armAngle + followThrough);
            c.scale(.92, rig.handScaleY[i]);
            c.translate(-wx, -wy);
            piece(c, atlas, hand);
            c.restore();
        }
    }
    const rearArm=sideZ<0?1:0;
    arm(rearArm);
    c.save();c.transform(spread,sideZ*.34*pitch+lean,-lean,1,sway,-pelvis);
    c.translate(-rig.center,-hipRest);piece(c,atlas,part.body);c.restore();
    const neck=config.neck;
    const neckOffset=neck-hipRest;
    c.save();c.translate(sway-lean*neckOffset,-pelvis+neckOffset);
    c.rotate(lean*.25+(pose.headTilt||0));
    if(pose.headTurn)c.transform(1-.09*Math.abs(pose.headTurn),0,.045*pose.headTurn,1,2.5*pose.headTurn,0);
    if(config.scout) {
        const yaw=pose.yaw??Math.atan2(forward.x,forward.z);
        const view=mod(Math.round(yaw*144/TAU),144),cell=(headViews.naturalWidth||headViews.width)/12;
        c.drawImage(headViews,(view%12)*cell,Math.floor(view/12)*cell,cell,cell,-74,-136,148,142);
    }else{
        c.translate(-rig.center,-neck);
        piece(c,atlas,part.head);
    }
    c.restore();
    arm(1-rearArm);c.restore();
}
