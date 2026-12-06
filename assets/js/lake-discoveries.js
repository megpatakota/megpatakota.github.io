const TAU = Math.PI*2;
// Each model is a set of connected curves in the table's own three-dimensional space.
function models(){
    const fish=[], bridge=[], orbit=[];
    for(let i=0;i<11;i++){
        const x=-.94+i*.18, r=Math.sin(Math.PI*i/12)**.8*(.76+.18*x);
        fish.push(Array.from({length:25},(_,j)=>{
            const a=j/24*TAU;return [x,.32*r*Math.sin(a),.2*r*Math.cos(a)];
        }));
    }
    for(let j=0;j<6;j++){
        const a=j*TAU/6;
        fish.push(Array.from({length:12},(_,i)=>{
            const x=-.94+i*.18,r=Math.sin(Math.PI*i/12)**.8*(.76+.18*x);return [x,.32*r*Math.sin(a),.2*r*Math.cos(a)];
        }));
    }
    fish.push([[-.86,0,0],[-1.28,.29,0],[-1.16,0,0],[-1.28,-.22,0],[-.86,0,0]]);
    for(const z of [-.22,.22]){
        for(const h of [0,.12,.32]){
            bridge.push(Array.from({length:19},(_,i)=>{const x=(i-9)/9;return [x,.16*(1-x*x)+h-.17,z];}));
        }
        for(let i=-4;i<=4;i++){const x=i/4,y=.16*(1-x*x)-.17;bridge.push([[x,y,z],[x,y+.32,z]]);}
    }
    for(let i=-8;i<=8;i++){const x=i/8,y=.16*(1-x*x)-.17;bridge.push([[x,y,-.22],[x,y,.22]]);}
    for(let k=0;k<3;k++)orbit.push(Array.from({length:61},(_,i)=>{
        const a=i*TAU/60, b=k*Math.PI/3;
        return [.91*Math.cos(a)*Math.cos(b)-.22*Math.sin(a)*Math.sin(b),.51*Math.sin(a),.91*Math.cos(a)*Math.sin(b)+.22*Math.sin(a)*Math.cos(b)];
    }));
    return [fish,bridge,orbit];
}

export function makeDiscoveries(crew,photo){
    const designs=models();
    let slide=0, change=-100, dive=-100, splashed=true;
    // Operators live behind the glass and behind the real desks. The touch
    // display and the model on the far bench each have their own work cycle.
    const interior=new Path2D('M1220 666 L1612 681 L1645 706 L1645 804 L1626 822 L1225 785 L1204 762 L1204 691Z');
    const furniture=new Path2D('M1207 770 L1302 778 L1300 800 L1217 789Z M1560 778 L1640 788 L1640 812 L1624 823 L1560 814Z M1545 677 L1554 677 L1555 818 L1545 817Z');
    function studio(c,t){
        c.save();c.clip(interior);
        const gesture=(1-Math.cos(t*.94))*.5, inspect=(1-Math.cos(t*.63+.4))*.5;
        c.save();c.translate(1211,694);c.scale(.36,.36);
        c.globalAlpha=.90;
        c.drawImage(crew,0,0,97,300,0,0,97,300);
        c.translate(48,97);c.rotate(-.16+gesture*.32);c.translate(-48,-97);
        c.drawImage(crew,97,0,97,300,0,0,97,300);c.restore();

        c.save();c.translate(1562,710);c.scale(.36,.36);
        c.globalAlpha=.92;
        // Tilt the upper body around the pelvis. The shoes stay on the floor.
        c.drawImage(crew,194,135,143,165,0,135,143,165);
        c.translate(89,136);c.transform(1,0,inspect*.060,1,0,0);c.translate(-89,-136);
        c.drawImage(crew,194,0,143,137,0,0,143,137);c.restore();

        const tap=gesture**5;
        c.strokeStyle='rgba(151,228,225,'+(.14+.6*tap)+')';c.lineWidth=.8;
        c.beginPath();c.arc(1249,723,2+tap*4,0,TAU);c.stroke();
        for(let i=0;i<4;i++){
            c.fillStyle='rgba(178,232,218,'+(.14+tap*.32)+')';
            c.fillRect(1257,720+3*i,5+7*(.5+.5*Math.sin(i*3+t*.7)),.8);
        }
        c.save();c.clip(furniture);c.drawImage(photo,1200,660,455,170,1200,660,455,170);c.restore();
        c.restore();
    }
    function lab(c,t){
        studio(c,t);
        const yaw=t*.28, cs=Math.cos(yaw), sn=Math.sin(yaw);
        const grow=Math.min(1,.23+Math.max(0,t-change)*2.9);
        const cx=1430,cy=750+Math.sin(t*.8)*1.4;
        c.save();
        const light=c.createRadialGradient(cx,cy+6,1,cx,cy,34);
        light.addColorStop(0,'#edb06526');light.addColorStop(1,'#ffd09b00');c.fillStyle=light;c.fillRect(cx-36,cy-35,72,71);
        c.lineWidth=.86;
        designs[slide].forEach((line,k)=>{
            c.strokeStyle=(k%3===0?'#ffdf9caa':'#fbb854a8');c.beginPath();
            line.forEach(([x,y,z],i)=>{
                const a=cx+(x*cs-z*sn)*34*grow, b=cy-y*47*grow+(x*sn+z*cs)*7*grow;
                if(i===0)c.moveTo(a,b);else c.lineTo(a,b);
            });c.stroke();
        });
        c.restore();
    }
    function bird(c,t,splash){
        const age=t-dive, inFlight=age>=0&&age<3.9;
        let x=612,y=308,tilt=-.1;
        if(inFlight){
            const u=age/3.9;
            const arc=Math.sin(Math.PI*u);
            x+=arc*124+Math.sin(u*TAU)*39;
            y+=arc**2*167-Math.sin(u*TAU)*18;
            tilt=Math.cos(u*Math.PI)*.83;
            if(u>.49&&!splashed){splash(x,y,t);splashed=true;}
        }
        c.save();c.translate(x,y);c.rotate(tilt);
        c.fillStyle='#1d5d67';c.beginPath();c.ellipse(0,0,5.6,3.25,-.2,0,TAU);c.fill();
        c.fillStyle='#c78346';c.beginPath();c.ellipse(2,1.1,2.8,2.3,0,0,TAU);c.fill();
        c.fillStyle='#326f80';c.beginPath();c.arc(4,-2,2.7,0,TAU);c.fill();
        c.fillStyle='#3d4440';c.beginPath();c.moveTo(5,-3);c.lineTo(13,-2.5);c.lineTo(5,-1.5);c.fill();
        c.fillStyle='#318098';c.beginPath();c.moveTo(-5,2);c.lineTo(-10,3);c.lineTo(-4,-1);c.fill();
        if(inFlight){c.beginPath();c.ellipse(-1,-2,2.6,1+Math.abs(Math.sin(age*18))*5.7,-.7,0,TAU);c.fill();}
        c.restore();
    }
    return {
        lab, bird, next(t){slide=(slide+1)%designs.length;change=t;},
        fish(t){if(t-dive>=3.9){dive=t;splashed=false;}}
    };
}
