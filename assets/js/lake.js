import {makeVehicles} from './lake-vehicles.js?v=paint';
import {makeLakeWater, lakeSurface} from './lake-water.js?v=underwater-spacing';
import {makeTrail} from './lake-trail.js?v=lower-water';
import {drawWoodland,drawDelivery,drawSeabed} from './lake-fieldwork.js?v=underwater-spacing';
import {makeCity} from './lake-city.js';
import {makeDiscoveries} from './lake-discoveries.js';

const width=1672, height=941;
const stage=document.querySelector('.lake-stage'), scroll=stage.parentElement;
const canvas=stage.querySelector('canvas'), plate=stage.querySelector('img');
const controls=stage.querySelector('.lake-objects');
const ctx=canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');

function sprite(name) {
    const image=new Image();
    image.src=new URL('../images/lake/'+name+'.webp',import.meta.url);
    return image;
}
function loadSprite(name) {
    const image=sprite(name);
    return image.decode().then(()=>image);
}

async function start(){
    const [fish,figures,headViews,train,crew]=await Promise.all([
        ...['trout','trail-figures','scout-shell','lake-express','studio-crew'].map(loadSprite),plate.decode()
    ]);
    const trail=makeTrail(plate,figures,headViews,sprite('meg-greeting'));
    const city=makeCity(train), surprises=makeDiscoveries(crew,plate);
    const captions=document.createElement('div');captions.className='lake-captions';
    scroll.after(captions);
    function caption(live=false){
        const line=document.createElement('p');line.className='lake-caption';
        if(live)line.setAttribute('role','status');else line.setAttribute('aria-hidden','true');
        captions.append(line);return line;
    }
    const status=caption(true),hello=caption(),hint=caption();
    hint.removeAttribute('aria-hidden');
    hint.textContent='A little world to explore. Drag a robot into the water.';
    hint.classList.add('visible');
    hello.classList.add('lake-hello');hello.textContent='Oh, hi!';
    let statusUntil=-1,swimming=null,previousChat='',woodsStart=-30,seabedStart=-30;
    function say(text){status.textContent=text;statusUntil=time+3.6;}
    const messages={
        'shark-wait':'The sub is on a delivery. Catch it when it gets back.',
        'shark-chase':'Snack spotted.',
        'shark-snack':'Just one little bite.',
        'shark-bump':'Bonk. Anyone home?',
        'rescue-start':'Rescue duty!',
        'rescue-pickup':'Tiny taxi, at your service.',
        'rescue-done':'Back on dry land.',
        'rescue-cancel':'You’ve got this!',
        'lab-start':'Science delivery.',
        'lab-arrived':'One bright idea, delivered.',
        'lab-done':'Back to bobbing.'
    };
    const sharkArt=new Image();
    sharkArt.src=new URL('../images/lake/reef-shark.png',import.meta.url);
    const sharkBiteArt=new Image();
    sharkBiteArt.src=new URL('../images/lake/reef-shark-bite.png',import.meta.url);
    await Promise.all([sharkArt.decode(),sharkBiteArt.decode()]);
    const water=makeLakeWater(fish,makeVehicles(),event=>{
        say(messages[event]);
        if(event==='lab-arrived'){surprises.next(time);water.signal(time);}
    },sharkArt,sharkBiteArt);
    const pointer={x:0,y:0,active:false};
    let time=0,last=null,frame=0,shown=false,wasWide=null;
    function local(event){
        const bounds=stage.getBoundingClientRect();
        return {x:(event.clientX-bounds.left)/bounds.width*width,y:(event.clientY-bounds.top)/bounds.height*height};
    }
    function setButton(name,x,y,w,h,act){
        const button=document.createElement('button');
        button.type='button';button.setAttribute('aria-label',name);
        button.style.left=(x/width*100)+'%';button.style.top=(y/height*100)+'%';
        button.style.width=(w/width*100)+'%';button.style.height=(h/height*100)+'%';
        button.addEventListener('click',event=>{
            const point=event.detail?local(event):{x:x+w/2,y:y+h/2};
            act?.(point,event);
            if(motion.matches){if(!button.classList.contains('lake-scout'))time+=.65;draw(0);schedule();}
        });
        controls.append(button);
        return button;
    }
    setButton('Seabed robot collecting samples',1155,850,120,52,()=>{seabedStart=time;water.shoal(time);say('Seabed survey. Tiny discoveries.');}).style.zIndex='1';
    setButton('Fish school beside the research dock',790,762,175,74,()=>{
        water.shoal(time);say('The shoal turns together.');
    });
    setButton('Woodland scouts collecting leaf samples',48,471,174,96,()=>{
        woodsStart=time;say('Leaf patrol. This one looks promising.');
    });
    setButton('Lake surface',565,493,382,133,({x,y})=>{water.ripple(x,y,time);say('The trout felt that.');});
    setButton('Timber footbridge',481,288,458,110,()=>{surprises.fish(time);say('Kingfisher on the lunch run.');});
    setButton('City sky garden',1160,119,161,113,()=>{city.fly(time);say('Sky taxis, cleared for takeoff.');});
    setButton('Elevated railway',1323,182,348,88,()=>{city.depart();say('All aboard the lake express!');});
    const scoutButtons=trail.positions.map((_,i)=>{
        const button=setButton((i?'Amber':'Silver')+' trail robot'+'. Drag to throw, or press Enter to toss into the lake.',0,0,1,1,(_,event)=>{
            if(event.detail===0){trail.toss(i);schedule();}
        });
        button.classList.add('lake-scout');
        let finger=null,press,drag=false,samples=[];
        function sample(event){
            const p=local(event),ms=event.timeStamp;
            samples=samples.filter(q=>ms-q.ms<110);samples.push({...p,ms});
            return samples.at(-1);
        }
        button.addEventListener('pointerdown',event=>{
            if(finger!==null||event.button!==0)return;
            finger=event.pointerId;drag=false;samples=[];press=sample(event);
            button.setPointerCapture(finger);
        });
        button.addEventListener('pointermove',event=>{
            if(event.pointerId!==finger)return;
            const p=sample(event);
            if(!drag&&Math.hypot(p.x-press.x,p.y-press.y)>5){
                drag=true;trail.grab(i,press);button.classList.add('held');
            }
            if(drag){trail.carry(i,p);draw(0);schedule();}
        });
        function finish(event,cancelled){
            if(event.pointerId!==finger)return;
            const id=finger;finger=null;
            if(drag){
                const p=cancelled?samples.at(-1):sample(event);
                if(!cancelled)trail.carry(i,p);
                const first=samples[0],dt=Math.max(.024,(p.ms-first.ms)/1000);
                trail.release(i,cancelled?{x:0,y:0}:{x:(p.x-first.x)/dt,y:(p.y-first.y)/dt});
            }else if(!cancelled)trail.wave(i);
            drag=false;button.classList.remove('held');
            if(button.hasPointerCapture(id))button.releasePointerCapture(id);
            draw(0);schedule();
        }
        button.addEventListener('pointerup',e=>finish(e,false));
        button.addEventListener('pointercancel',e=>finish(e,true));
        button.addEventListener('lostpointercapture',e=>finish(e,true));
        return button;
    });
    const robotButton=setButton('Big trail robot. Send the submarine to help the researchers.',0,0,1,1,()=>{
        if(water.sharkBusy||!water.missions.deliver(time)){
            say('One adventure at a time!');
        }
        schedule();
    });
    robotButton.classList.add('lake-big-robot');
    setButton('Underwater studio console',1215,659,338,146,()=>{surprises.next(time);say('Next specimen on the table.');});
    setButton('Submersible dock',1120,721,68,97,()=>{if(water.sharkBusy||!water.missions.deliver(time))say('Dock crew standing by.');});
    const subButton=setButton('Exploring submersible',0,0,145,50,()=>{water.signal(time);say('Sonar sweep. Anybody home?');});
    const sharkButton=setButton('Shark. Catch a fish and nudge the submarine.',0,0,190,65,()=>{water.sharkAdventure(time);schedule();});
    sharkButton.classList.add('lake-shark');
    stage.addEventListener('pointermove',event=>{
        if(event.pointerType==='touch')return;
        Object.assign(pointer,local(event),{active:true});
    });
    stage.addEventListener('pointerleave',()=>{pointer.active=false;});
    stage.addEventListener('click',event=>{
        if(event.target.closest('button'))return;
        const {x,y}=local(event);
        if(ctx.isPointInPath(lakeSurface,x*canvas.width/width,y*canvas.height/height)){
            water.ripple(x,y,time);
            if(motion.matches){time+=.4;draw(.4);}
        }
    });
    function draw(dt){
        ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
        ctx.clearRect(0,0,width,height);
        water.drawReflections(ctx,plate,time);
        city.draw(ctx,time,motion.matches?0:dt);
        trail.update(dt,(x,y)=>water.ripple(x,y,time),motion.matches);
        const chat=trail.chatLine;
        if(chat&&chat!==previousChat)say(chat);
        previousChat=chat;
        const candidate=trail.silverSwimmer;
        water.rescueBoat.rescue(trail.amberSwimmer,time);
        water.rescueBoat.update(dt,time);

        if(candidate&&candidate!==swimming){
            say('Behold: doggy paddle.');
        }
        swimming=candidate;
        water.missions.update(dt,time);
        water.updateShark(time);
        // Update the hit area and wet pose after the submarine moves its passenger.
        trail.update(0,()=>{},motion.matches);
        drawWoodland(ctx,trail,time,woodsStart);
        trail.draw(ctx);
        surprises.lab(ctx,time);
        water.drawSub(ctx,time);
        drawDelivery(ctx,trail,water.missions,time);
        drawSeabed(ctx,trail,time,seabedStart);
        water.drawFish(ctx,time,motion.matches?0:dt,pointer);
        surprises.bird(ctx,time,water.ripple);
        water.drawRipples(ctx,time);
        scoutButtons.forEach((button,i)=>{
            const {x,y,h,visible}=trail.positions[i];
            button.style.left=((x-h*.29)/width*100)+'%';
            button.style.top=((y-h)/height*100)+'%';
            button.style.width=(h*.58/width*100)+'%';
            button.style.height=(h*(visible??1)/height*100)+'%';
        });
        const robot=trail.robotPosition;
        robotButton.style.left=((robot.x-robot.h*.23)/width*100)+'%';
        robotButton.style.top=((robot.y-robot.h)/height*100)+'%';
        robotButton.style.width=(robot.h*.46/width*100)+'%';
        robotButton.style.height=(robot.h/height*100)+'%';
        robotButton.hidden=robot.y-robot.h>height||robot.x<0||robot.x>width;
        const greeting=trail.greetingPosition;
        hello.classList.toggle('visible',greeting.active);
        status.classList.toggle('visible',time<statusUntil&&!greeting.active);
        hint.classList.toggle('visible',time>=statusUntil&&!greeting.active);
        stage.dataset.shark=water.sharkState;
        const shark=water.sharkPose;
        sharkButton.style.left=((shark.x-95*shark.scale)/width*100)+'%';
        sharkButton.style.top=((shark.y-32*shark.scale)/height*100)+'%';
        sharkButton.style.width=(190*shark.scale/width*100)+'%';
        sharkButton.style.height=(65*shark.scale/height*100)+'%';
        stage.dataset.lakeMission=water.missions.state;
        stage.dataset.rescueBoat=water.rescueBoat.state;
        const {x,y}=water.position;
        subButton.style.left=((x-72)/width*100)+'%';
        subButton.style.top=((y-25)/height*100)+'%';
    }
    function tick(now){
        frame=0;
        const dt=last===null?0:Math.min(.12,(now-last)/1000);
        last=now;if(!motion.matches||trail.busy||water.missions.busy||water.rescueBoat.busy||water.sharkBusy||time<statusUntil||time-woodsStart<5||time-seabedStart<6)time+=dt;draw(dt);
        schedule();
    }
    function schedule(){
        if(shown&&!document.hidden&&(!motion.matches||trail.busy||water.missions.busy||water.rescueBoat.busy||water.sharkBusy||time<statusUntil||time-woodsStart<5||time-seabedStart<6)){
            if(!frame)frame=requestAnimationFrame(tick);
        }else{
            cancelAnimationFrame(frame);frame=0;last=null;
        }
    }
    function resize(){
        const rect=stage.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1);
        canvas.width=Math.max(1,Math.round(rect.width*dpr));
        canvas.height=Math.max(1,Math.round(rect.height*dpr));
        const wide=stage.clientWidth<=scroll.clientWidth+1;
        if(!wide&&wasWide!==false){
            // Keep the bridge start in view on narrow screens.
            scroll.scrollLeft=Math.max(rect.width*.045,rect.width*(778/width)-scroll.clientWidth*.8);
        }
        wasWide=wide;draw(0);
    }
    resize();
    stage.classList.add('ready');
    new ResizeObserver(resize).observe(stage);
    new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;schedule();}).observe(stage);
    document.addEventListener('visibilitychange',schedule);
    motion.addEventListener('change',schedule);
}
if(ctx)start().catch(error=>console.warn('Lake animation could not start.',error));
