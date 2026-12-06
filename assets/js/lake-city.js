// The distant boats are behind the shore and bridge. Each channel has its own mask.
const channel = new Path2D('M310 295 L562 295 L540 306 L458 334 L422 350 L399 319 L345 323 Z M898 296 L1672 297 L1672 354 L1586 344 L1501 332 L1454 346 L1383 333 L1335 325 L1260 337 L1220 331 L1125 343 L1077 335 L984 341 L962 321 Z');
const rail = [[1195,271],[1220,267.5],[1260,264],[1300,260],[1340,256.7],[1380,251],[1420,244.7],[1460,237.8],[1500,229.7],[1540,221.4],[1580,211.3],[1620,197.7],[1665,180.8],[1705,164],[1850,103]];
function railHeight(x) {
    let i=0;
    while(i<rail.length-2 && rail[i+1][0]<x) i++;
    const [ax,ay]=rail[i], [bx,by]=rail[i+1];
    const before=rail[Math.max(0,i-1)], after=rail[Math.min(rail.length-1,i+2)];
    const u=Math.min(1,Math.max(0,(x-ax)/(bx-ax))), v=1-u;
    const entry=(by-before[1])/(bx-before[0])*(bx-ax);
    const exit=(after[1]-ay)/(after[0]-ax)*(bx-ax);
    return v*v*(1+2*u)*ay+u*u*(3-2*u)*by+u*v*(v*entry-u*exit);
}
function triangle(c,points,color) {
    c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
    for(const p of points.slice(1)) c.lineTo(...p);
    c.closePath();c.fill();
}
function boat(c,x,y,s,dir,sailing,t) {
    c.save();c.translate(x,y);c.scale(dir*s,s);
    // Broken highlights in the wake narrow to the stern.
    for(let i=0;i<7;i++){
        const k=(i/7+t*.28)%1; c.strokeStyle='rgba(239,250,232,'+(1-k)*.58+')';
        c.lineWidth=.85;c.beginPath();
        c.moveTo(-13-39*k,1+3.6*k);c.quadraticCurveTo(-9-28*k,1+1.6*k,-14,0);
        c.stroke();
    }
    c.translate(0,Math.sin(t*1.5+x*.013)*.33);
    triangle(c,[[-15,-2],[16,-2],[11,1],[-11,1]],'#e7dfc4');
    triangle(c,[[-14,0],[13,0],[9,2],[-10,2]],'#394f50');
    if(sailing){
        triangle(c,[[-2,-22],[-3,-4],[-14,-4]],'#f2e6cd');
        triangle(c,[[0,-19],[0,-4],[10,-4]],'#c88758');
        c.fillStyle='#786453';c.fillRect(-2,-23,.8,21);
    }else{
        triangle(c,[[-9,-6],[6,-6],[11,-2],[-11,-2]],'#e4d6b9');
        c.fillStyle='#415a60';c.fillRect(-8,-5,12,1.8);
        c.fillStyle='#bd7651';c.fillRect(-9,-7,16,.9);
    }
    c.restore();
}
function tram(c,distance,train){
    const point=d=>1195+922*Math.expm1(d*.0009);
    const xs=[point(distance-111),point(distance-55.5),point(distance)];
    const half=train.naturalWidth/2, height=train.naturalHeight;
    const scaleY=(xs[2]-xs[0])/train.naturalWidth;
    c.save();
    // The station facade conceals the entrance at the far end of the line.
    c.beginPath();c.rect(1263,90,450,185);c.clip();
    for(let i=0;i<2;i++){
        const x=xs[i], y=railHeight(x), dx=xs[i+1]-x;
        c.save();
        c.transform(dx/half,(railHeight(xs[i+1])-y)/half,0,scaleY,x,y);
        c.drawImage(train,i*half,0,half,height,0,-height+1,half+.5,height);
        c.restore();
    }
    c.restore();
}
function airTaxi(c,t,offset,launch) {
    const age=t-launch-offset;
    if(age<0||age>12)return;
    const u=age/12;
    const x=1213+Math.sin(Math.PI*u)*110+u*70, y=181-Math.sin(Math.PI*u)*53+2*u;
    c.save();c.translate(x,y);c.fillStyle='#49656a';c.beginPath();c.ellipse(0,0,3.7,1.4,0,0,Math.PI*2);c.fill();
    c.fillStyle='#eee0ac';c.fillRect(-2,-1.5,3,1);c.fillStyle='#bc764d';c.fillRect(2,0,1.3,1);
    c.restore();
}
export function makeCity(train){
    let railTime=160, express=0, launch=-100;
    return {
        depart(){express=5;}, fly(t){launch=t;},
        draw(c,t,dt){
            railTime=(railTime+dt*(20+express*8))%696;express=Math.max(0,express-dt);
            tram(c,railTime,train);
            c.save();c.clip(channel);
            boat(c,260+(t*10+748)%1460,315,.89,1,false,t);
            boat(c,1720-(t*6.5+454)%1470,308,.76,-1,true,t);
            boat(c,290+(t*4.4+65)%1430,305,.46,1,true,t);
            c.restore();
            // Commuters on the elevated garden link and a lift in its glass tower.
            for(let i=0;i<5;i++){
                const x=1216+(i*13+t*(i%2?1.6:-1.3)+30000)%59;
                c.fillStyle=i%2?'#827a65':'#4f6667';c.fillRect(x,178,1.3,3.2);
            }
            const lift=(1-Math.cos(t*.22))*.5;
            c.fillStyle='#90a8a7';c.fillRect(1281+lift*9,155+lift*79,3,4);
            c.fillStyle='#fff3c0';c.fillRect(1281+lift*9,155+lift*79,2,.9);
            for(let i=0;i<4;i++)airTaxi(c,t,i*.6,launch);
        }
    };
}
