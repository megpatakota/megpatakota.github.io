// Movement is in the painted scene's original 1672 × 941 coordinates.
function sampleCase(ctx,x,y,size){
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    ctx.fillStyle='#a35e32';ctx.fillRect(-7,-5,14,10);
    ctx.fillStyle='#f4cd8d';ctx.fillRect(-7,-5,14,2);ctx.fillRect(-2,-5,3,10);
    ctx.restore();
}

export function drawWoodland(ctx,trail,time,started){
    const sinceTap=time-started;
    const age=sinceTap<5?sinceTap:(time+8)%18;
    // The collector makes a short round trip to the sorter when the trees are tapped.
    const trip=age<5?Math.sin(Math.PI*age/5)**2:0;
    const x=88+86*trip,y=540+16*trip;
    trail.drawHelper(ctx,x,y,59,trip>0?time:0,1,true);
    trail.drawHelper(ctx,192,560,53,0,-1);
    sampleCase(ctx,174,560,1.4);
    const leafX=age<2.5?x+14:174,leafY=age<2.5?y-26:551;
    ctx.save();ctx.fillStyle='#df9a40';ctx.beginPath();
    ctx.ellipse(leafX,leafY,9,4,-.55,0,2*Math.PI);ctx.fill();ctx.restore();
}

export function drawDelivery(ctx,trail,mission,time){
    const {x,y}=mission.pose;
    if(mission.state==='lab:approach'){
        trail.drawHelper(ctx,x-10,y-4,23,0);
        sampleCase(ctx,x+3,y-5,.7);
        return;
    }
    if(mission.unloading===null)return;
    const progress=Math.min(1,mission.unloading/4);
    // The courier passes behind the lock, then appears through the lab window.
    const px=1112+progress*168,py=744+progress*40;
    ctx.save();
    ctx.beginPath();ctx.rect(1080,690,81,110);ctx.rect(1208,691,95,115);ctx.clip();
    trail.drawHelper(ctx,px,py,27,time);
    sampleCase(ctx,px+7,py-10,.7);ctx.restore();
}

export function drawSeabed(ctx,trail,time,started){
    const active=time-started<6,phase=time*.22;
    const x=1210+40*Math.sin(phase),y=893+3*Math.cos(phase);
    ctx.save();
    const beam=ctx.createRadialGradient(x+14,y-15,1,x+28,y-6,45);
    beam.addColorStop(0,active?'rgba(181,241,221,.35)':'rgba(181,241,221,.12)');beam.addColorStop(1,'rgba(181,241,221,0)');
    ctx.fillStyle=beam;ctx.beginPath();ctx.ellipse(x+28,y-6,45,17,0,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.84;trail.drawHelper(ctx,x,y,43,time*.45,Math.cos(phase)<0?-1:1);
    sampleCase(ctx,x+18,y-2,.85);
    for(let i=0;i<6;i++){
        const age=(time*.45+i*.41)%2.5;
        ctx.strokeStyle='rgba(186,230,221,'+(.45*(1-age/2.5))+')';ctx.lineWidth=.8;
        ctx.beginPath();ctx.arc(x-8+Math.sin(time+i)*3,y-35-age*18,1+age*.65,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
}
