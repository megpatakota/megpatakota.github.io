// Small, interruptible trips share one submarine. No timers survive a hidden tab.

export function makeLakeMissions(patrol,announce=()=>{},repeatRescues=false) {
    let job=null,pose=patrol(0),rescued=false;
    const waypoint=p=>({x:p.x+32,y:p.y+13});
    function start(type,t){pose={...patrol(t),...pose};job={type,phase:'approach',wait:0};}
    function returning(){job={type:'return',phase:'return'};}
    function move(target,dt,speed=100){
        const dx=target.x-pose.x,dy=target.y-pose.y,gap=Math.hypot(dx,dy);
        if(gap<.2)return true;
        const step=Math.min(gap,dt*speed),yaw=Math.atan2(dy/.35,dx);
        const angle=Math.atan2(Math.sin(yaw-pose.yaw),Math.cos(yaw-pose.yaw));
        pose.yaw+=angle*(1-Math.exp(-dt*7));
        pose.x+=dx/gap*step;pose.y+=dy/gap*step;
        pose.z+=(0-pose.z)*(1-Math.exp(-dt*2));
        return step===gap;
    }
    return {
        get busy(){return !!job;},
        get state(){return job?job.type+':'+job.phase:'patrol';},
        get pose(){return pose;},
        get unloading(){return job?.phase==='research'?job.wait:null;},
        get passenger(){return job?.type==='rescue'&&job.phase==='tow'?job.scout:null;},
        rescue(scout,t){
            if(!scout||scout.mode!=='swim'||(rescued&&!repeatRescues))return false;
            if(job&&!(repeatRescues&&job.type==='return'))return false;
            if(!scout.beginRescue())return false;
            rescued=true;start('rescue',t);job.scout=scout;
            announce('rescue-start');return true;
        },
        deliver(t){
            if(job)return false;
            start('lab',t);
            job.route=[{x:910,y:598},{x:1040,y:656},{x:1122,y:748}];
            announce('lab-start');return true;
        },
        update(dt,t){
            if(!job){pose=patrol(t);return;}
            if(job.type==='return'){
                const target=patrol(t);
                if(move(target,dt,115)){pose=target;job=null;}
                return;
            }
            if(job.type==='rescue'){
                const scout=job.scout;
                // Picking a robot up again cancels the rescue cleanly.
                if(scout.mode!=='rescue'){returning();announce('rescue-cancel');return;}
                if(job.phase==='approach'){
                    if(move(waypoint(scout.pos),dt,140)){
                        job.phase='tow';job.route=scout.rescueRoute.map(waypoint);
                        announce('rescue-pickup');
                    }
                }else{
                    const target=job.route[0];
                    if(!target){scout.finishRescue();returning();announce('rescue-done');return;}
                    const reached=move(target,dt,76);
                    scout.towTo({x:pose.x-32,y:pose.y-13},dt);
                    if(reached)job.route.shift();
                }
                return;
            }
            if(job.phase==='approach'){
                if(move(job.route[0],dt,125)){
                    job.route.shift();
                    if(!job.route.length){job.phase='research';job.wait=0;announce('lab-arrived');}
                }
            }else{
                job.wait+=dt;
                if(job.wait>=5){returning();announce('lab-done');}
            }
        }
    };
}
