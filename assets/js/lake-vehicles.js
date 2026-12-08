// Shared mesh renderer for two small pieces of moving scenery. Model space is
// longitudinal X, up Y, starboard Z. Camera yaw exposes both ends and both sides.
const TAU = 2 * Math.PI;
const silver=[.78,.82,.78], pearl=[.93,.91,.81], iron=[.17,.24,.26], glass=[.11,.25,.32],
    bronze=[.82,.51,.21], marine=[.16,.45,.46], lamp=[.8,1,.94];
function unit(x,y,z){const d=Math.hypot(x,y,z)||1;return [x/d,y/d,z/d];}

function buildMesh(){
    const values=[];
    function vertex(point,normal,color,gloss=.4) { values.push(...point,...normal,...color,gloss); }
    function triangle(a,b,c,color,gloss){
        const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);
        const n=unit(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);
        for(const p of [a,b,c])vertex(p,n,color,gloss);
    }
    // Revolve elliptical sections about X. Each ring describes X, height radius,
    // width radius, and an optional vertical shift for the crown of the hull.
    function shell(rings, offset, material, steps=28){
        const points=rings.map(([x,h,w,y=0],i)=>Array.from({length:steps},(_,j)=>{
            const a=j*TAU/steps, cy=Math.cos(a), sz=Math.sin(a);
            const prev=rings[Math.max(0,i-1)],next=rings[Math.min(i+1,rings.length-1)];
            const dx=next[0]-prev[0]||.001;
            const slope=((next[1]-prev[1])*cy*cy+(next[2]-prev[2])*sz*sz+((next[3]||0)-(prev[3]||0))*cy)/dx;
            return [[offset[0]+x,offset[1]+y+h*cy,offset[2]+w*sz],unit(-slope,cy,sz*h/(w||h||1))];
        }));
        for(let i=0;i<rings.length-1;i++)for(let j=0;j<steps;j++){
            const k=(j+1)%steps, a=(j+.5)*TAU/steps;
            const [color,gloss]=material((rings[i][0]+rings[i+1][0])/2,Math.cos(a),Math.sin(a));
            for(const [p,n] of [points[i][j],points[i+1][j],points[i+1][k],points[i][j],points[i+1][k],points[i][k]])vertex(p,n,color,gloss);
        }
    }
    return {shell,triangle,finish:()=>new Float32Array(values)};
}
function submersible(rescue=false){
    const paint=rescue?[1,.43,.055]:pearl, trim=rescue?[.77,.27,.045]:marine;
    const m=buildMesh();
    const body=[[-1,.02,.03],[-.95,.12,.13],[-.79,.2,.22],[-.52,.265,.28],[-.44,.28,.29],[-.39,.28,.29],
        [-.28,.29,.31],[.04,.30,.32],[.32,.295,.32],[.38,.29,.31],[.56,.26,.295],[.72,.20,.25],[.84,.11,.17],[.88,.02,.04]];
    m.shell(body,[0,0,0],(x,up)=>{
        if(x> .52 && up>-.39)return [glass,.95];
        if(x<-.80||up<-.58)return [iron,.48];
        if(x>-.44&&x<-.39||x>.32&&x<.38)return [bronze,.65];
        return [paint,.67];
    },36);
    m.shell([[-.35,.01,.02],[-.27,.09,.14],[-.09,.13,.16],[.09,.12,.16],[.24,.025,.065]],
        [0,.26,0],(x,up)=>[up>.45?glass:paint,.85]);
    for(const side of [-1,1]){
        // Convex optical ports sit proud of the pressure casing; the far port
        // becomes occluded by the bow as the vehicle turns end-on.
        m.shell([[-.12,.012,.012],[-.09,.078,.045],[0,.095,.065],[.09,.078,.045],[.12,.012,.012]],
            [.29,.025,side*.304],(x,up,out)=>[out*side>.80?glass:out*side>.38?bronze:iron,.98],24);
        m.shell([[-.025,.005,.005],[0,.026,.018],[.027,.008,.005]],
            [.31,.05,side*.361],()=>[lamp,.95],12);
        // Twin shrouded thrusters and diving planes have real lateral separation.
        m.triangle([-.7,.01,side*.18],[-.91,0,side*.57],[-.27,.015,side*.24],trim,.5);
        m.shell([[-.99,.04,.05],[-.96,.13,.13],[-.91,.135,.14],[-.85,.115,.12],[-.48,.12,.13],[-.38,.07,.09],[-.35,.018,.02]],
            [0,-.05,.40*side],(x,up)=>[x<-.96?iron:x<-.91?bronze:up>.0?paint:trim,.65],20);
        m.shell([[.55,.015,.02],[.63,.065,.06],[.70,.07,.065],[.75,.045,.05],[.765,.015,.02]],
            [0,-.05,side*.218],(x)=>[x>.70?lamp:iron,.9],16);
    }
    m.triangle([-.91,.09,0],[-.80,.40,0],[-.46,.20,0],bronze,.55);
    return m.finish();
}
function carriage(type){
    const lead=type==='nose', tail=type==='tail';
    const m=buildMesh();
    const rings=[[-1.13,.025,.03,-.08],[-1.10,.15,.17,-.005],[-1.03,.22,.22],[-.96,.23,.23],
        [-.70,.237,.24],[-.67,.237,.24],[-.29,.24,.244],[-.26,.24,.244],[.17,.24,.244],[.20,.24,.244],
        [.53,.237,.24],[.56,.236,.239],[.72,.23,.235],[.90,.215,.22],[1.04,.16,.18],[1.1,.025,.04,-.08]];
    if(lead||tail){
        rings.splice(-3,3,[.90,.208,.218,-.008],[1.1,.165,.19,-.033],[1.29,.109,.14,-.068],[1.42,.055,.08,-.092],[1.47,.014,.028,-.102]);
    }
    m.shell(rings,[0,0,0],(x,up)=>{
        if(x< -1.035||(!lead&&!tail&&x>1.04))return [iron,.48];
        if(up<-.68)return [marine,.75];
        if(up<-.46)return [bronze,.8];
        const post=[-.685,-.275,.185,.545].some(p=>Math.abs(p-x)<.012);
        if(up>-.39&&up<.71&&x>-.98&&x<(lead||tail?1.27:.975))return [post?silver:glass,.97];
        return [pearl,.78];
    },32);
    if(lead||tail){
        for(const z of [-.085,.085]){
            m.shell([[1.26,.006,.012],[1.32,.019,.027],[1.37,.014,.016],[1.39,.002,.006]],
                [0,-.087,z],()=>[lamp,.95],12);
        }
    }
    const mesh=m.finish();
    if(tail){for(let i=0;i<mesh.length;i+=10){mesh[i]*=-1;mesh[i+3]*=-1;}}
    return mesh;
}

const vert=`attribute vec3 point, normal, tint;
attribute float gloss;
uniform vec2 yaw, pitch;
uniform float scale, aspect, water, time;
varying vec3 color;
void main(){
    vec3 p=vec3(point.x*yaw.x-point.z*yaw.y,point.y,point.x*yaw.y+point.z*yaw.x);
    vec3 n=vec3(normal.x*yaw.x-normal.z*yaw.y,normal.y,normal.x*yaw.y+normal.z*yaw.x);
    vec3 v=normalize(vec3(0.,pitch.y,pitch.x));
    vec3 light=normalize(vec3(-.43,.85,.32));
    float sky=max(0.,n.y), diffuse=max(dot(n,light),0.);
    float shine=pow(max(dot(n,normalize(light+v)),0.),mix(15.,68.,gloss));
    float fres=pow(1.-max(dot(n,v),0.),3.);
    color=tint*(.47+.21*sky+.48*diffuse)+vec3(.95,.87,.68)*shine*gloss*.74+vec3(.40,.61,.65)*fres*gloss*.38;
    // The glazing catches a narrow band of reflected sky above the treeline.
    float glazing=step(.86,gloss)*step(tint.r,.19);
    float skyline=smoothstep(-.04,.33,n.y+.10*sin(point.x*8.2));
    color+=glazing*skyline*vec3(.10,.17,.19);
    color+=step(.79,tint.r)*step(.98,tint.g)*vec3(.24,.34,.30);
    float wave=sin(point.x*13.+point.z*7.+time*1.4)+sin(point.z*12.-time+point.x*4.);
    color+=water*vec3(.10,.23,.18)*pow(max(0.,wave*.5),6.)*sky;
    color=mix(color*mix(vec3(1.),vec3(.64,.92,.88),water),vec3(.055,.44,.45),water*.32);
    float z=p.y*pitch.y+p.z*pitch.x;
    float perspective=1.-z*.055;
    gl_Position=vec4(p.x*scale/aspect,(p.y*pitch.x-p.z*pitch.y)*scale,-z*.15,perspective);
}`;
const frag='precision mediump float; varying vec3 color; void main(){ gl_FragColor=vec4(color,1.); }';

function renderer(){
    const canvas=document.createElement('canvas');canvas.width=234;canvas.height=116;
    let gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
        const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null;
        gl.attachShader(program,shader);
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    const buffers=new Map(), uniforms={};
    for(const key of ['yaw','pitch','scale','aspect','water','time'])uniforms[key]=gl.getUniformLocation(program,key);
    const attrs=['point','normal','tint','gloss'].map(name=>gl.getAttribLocation(program,name));
    return (mesh,yaw,pitch,zoom,water,time)=>{
        if(gl.isContextLost())return null;
        if(!buffers.has(mesh)){
            const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);buffers.set(mesh,buffer);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers.get(mesh));
        attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,i*12);});
        gl.uniform2f(uniforms.yaw,Math.cos(yaw),Math.sin(yaw));gl.uniform2f(uniforms.pitch,Math.cos(pitch),Math.sin(pitch));
        gl.uniform1f(uniforms.scale,zoom);gl.uniform1f(uniforms.aspect,canvas.width/canvas.height);gl.uniform1f(uniforms.water,water);gl.uniform1f(uniforms.time,time);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,mesh.length/10);
        return canvas;
    };
}
// Software projection keeps the same geometry when the browser disables WebGL.
function software(mesh,yaw,pitch,zoom,water){
    const canvas=document.createElement('canvas');canvas.width=234;canvas.height=116;
    const c=canvas.getContext('2d'), polys=[];
    const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    for(let i=0;i<mesh.length;i+=30){
        const points=[];let z=0,light=0;
        for(let k=i;k<i+30;k+=10){
            const x=mesh[k]*co-mesh[k+2]*si, side=mesh[k]*si+mesh[k+2]*co;
            const depth=side*cp+mesh[k+1]*sp, size=58*zoom/(1-depth*.055);
            points.push([117+x*size,58-(mesh[k+1]*cp-side*sp)*size]);z+=depth;
            light+=Math.max(0,-.43*(mesh[k+3]*co-mesh[k+5]*si)+.85*mesh[k+4]+.32*(mesh[k+3]*si+mesh[k+5]*co));
        }
        const tint=[0,1,2].map((_,k)=>(mesh[i+6+k]*(.54+.47*light/3)*(1-water*.32)*[1-.32*water,1-.08*water,1-.12*water][k]+[.055,.44,.45][k]*water*.32)*255);
        polys.push({points,z,color:'rgb('+tint.join(',')+')'});
    }
    polys.sort((a,b)=>a.z-b.z);
    for(const p of polys){c.fillStyle=c.strokeStyle=p.color;c.lineWidth=.45;c.beginPath();c.moveTo(...p.points[0]);c.lineTo(...p.points[1]);c.lineTo(...p.points[2]);c.closePath();c.fill();c.stroke();}
    return canvas;
}

export function makeVehicles(){
    const render=renderer(), hull=submersible(), rescueHull=submersible(true), cars=new Map(), cache=new Map();
    function stamp(mesh,yaw,pitch,zoom,water,time,key){
        if(key&&cache.has(key))return cache.get(key);
        const image=render?.(mesh,yaw,pitch,zoom,water,time)||software(mesh,yaw,pitch,zoom,water);
        if(!key)return image;
        const copy=document.createElement('canvas');copy.width=image.width;copy.height=image.height;
        copy.getContext('2d').drawImage(image,0,0);cache.set(key,copy);return copy;
    }
    return {
        sub(yaw,water,time,rescue=false){
            // A fallback turntable is sampled around the entire vertical axis.
            const bin=Math.round(yaw*40/TAU);
            return stamp(rescue?rescueHull:hull,render?yaw:bin*TAU/40,.35,1.64,water,time,render?null:(rescue?'amber':'sub')+bin);
        },
        train(type,yaw){
            if(!cars.has(type))cars.set(type,carriage(type));
            const bin=Math.round(yaw*25);
            return stamp(cars.get(type),bin/25,.28,1.31,0,0,type+bin);
        }
    };
}
