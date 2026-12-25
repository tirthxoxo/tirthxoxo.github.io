
(function(){
  "use strict";
  var scene=document.getElementById("scene"),
      wrap=document.getElementById("ghostWrap"),
      bubble=document.getElementById("bubble"),
      nameTag=document.getElementById("nameTag"),
      fxLayer=document.getElementById("fxLayer"),
      statusPill=document.getElementById("statusPill"),
      statusText=document.getElementById("statusText"),
      hint=document.getElementById("hint"),
      scrim=document.getElementById("scrim"),
      sheet=document.getElementById("settingsSheet"),sideMenu=document.getElementById("sideMenu"),
      modal=document.getElementById("helpModal"),
      reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* stars + fireflies */
  var i,s;
  for(i=0;i<80;i++){
    s=document.createElement("span");s.className="star";
    var sz=(Math.random()*2.2+1).toFixed(1);
    s.style.cssText="left:"+(Math.random()*100)+"%;top:"+(Math.random()*62)+"%;width:"+sz+"px;height:"+sz+"px;--d:"+(2.2+Math.random()*3.4)+"s;animation-delay:"+(-Math.random()*4)+"s";
    scene.insertBefore(s,scene.firstChild);
  }
  for(i=0;i<10;i++){
    s=document.createElement("span");s.className="firefly";
    s.style.cssText="left:"+(4+Math.random()*92)+"%;top:"+(52+Math.random()*30)+"%;--d:"+(7+Math.random()*7)+"s;--x:"+((Math.random()*140-70)|0)+"px;--y:"+(-(30+Math.random()*80)|0)+"px;animation-delay:"+(-Math.random()*8)+"s";
    scene.appendChild(s);
  }

  var LINES=[
    "Boo! Scared you? I am only a little bit spooky.",
    "I float, therefore I am cute.",
    "The moon told me you are doing great today.",
    "Ghosts do not need sleep, but naps are lovely.",
    "That creak in the night? That was me saying hello.",
    "I practiced my scary face. This is it. Adorable, right?",
    "You plus me equals the best haunting ever.",
    "I guard your dreams. No nightmares allowed.",
    "Floating is just walking, but fancier.",
    "If you hear giggling at midnight, it is probably me.",
    "I am not lost. I am exploring your screen.",
    "Cookies disappear near me. A complete mystery.",
    "Being see-through makes hide and seek very hard.",
    "You are my favourite human. Do not tell the moon.",
    "A little sparkle makes everything better.",
    "I came, I saw, I floated away.",
    "Homework is scarier than me, honestly.",
    "Tap me again. I like the hearts.",
    "Every great ghost needs a great friend. That is you.",
    "Shhh... I am listening to the stars.",
    "I polished my glow today. Notice anything?",
    "Somewhere, a star is jealous of your smile.",
    "I do not chase dreams. I float beside them.",
    "Your screen is my favourite haunted house.",
    "Bad day? I brought extra sparkle, just in case.",
    "I tried being scary once. I apologised immediately.",
    "You work hard. I float hard. We are a team.",
    "The night is quiet, but we make it friendly.",
    "If wishes were stars, I would collect them for you.",
    "I am small, round, and emotionally supportive.",
    "A ghost a day keeps the gloom away.",
    "I saved you a seat on this moonbeam.",
    "Your kindness glows brighter than me.",
    "Let us make today a little bit magical.",
    "I checked under the bed. Only dust bunnies. Friendly ones.",
    "Floating tip: worries are lighter when shared.",
    "You are doing better than you think. Ghost promise.",
    "I hum lullabies only I can hear. They are lovely.",
    "Every pixel here is safer with me around.",
    "Time flies. I float. We both get there.",
    "A little rest makes the glow stronger.",
    "I believe in you, and I am very hard to scare.",
    "Some ghosts haunt houses. I haunt with compliments.",
    "Drink some water. Even ghosts approve of hydration."
  ];
  var CLICK_LINES=["Hehe, that tickles!","More hearts, please!","You found my happy button.","Boop received. Boop returned."];
  var BOO_LINES=["BOO! ...Was that scary? A little?","Boo! Okay, now hug.","Surprise! It is only me, your favourite ghost."];
  var WAVE_LINES=["Hello hello! I see you!","Hi there, favourite human!","Waving with my whole ghost heart."];
  var SLEEP_LINES=["Five more minutes... ghost minutes.","Dreaming of floating marshmallows.","Shhh, recharging my sparkle."];
  var WAKE_LINES=["I am awake! Did you miss me?","Best nap ever. Now, adventures!","Yawn... hello again!"];
  var FEED_LINES=["Yum! Strawberry cloud candy, my favourite!","Sweet! You always know what a ghost needs.","Mmm, tastes like moonlight and sugar.","Thank you! My glow feels extra sparkly now.","One candy for me, one big smile for you."];
  var PLAY_LINES=["Catch it, catch it!","Great bounce! Again, again!","I am chasing it with my whole ghost heart.","Boing! That one was perfect.","You and I make the best play team."];
  var WATER_LINES=["Gentle nudge: time for a glass of water.","Hydration check, favourite human. Sip some water.","Your ghost prescribes water and a tiny smile."];
  var BREAK_LINES=["Eye break time. Look far away for a moment.","Stretch break! Even ghosts wiggle sometimes.","Rest your eyes a little. I will guard the screen."];

  var saved={};
  try{saved=JSON.parse(localStorage.getItem("bhootu-settings")||"{}")||{}}catch(e){saved={}}
  function saveSettings(){
    try{localStorage.setItem("bhootu-settings",JSON.stringify({
      name:petName,lines:customLines,speed:speed,
      size:+document.getElementById("sizeRange").value,
      autoTalk:autoTalk,wandering:wandering,soundOn:soundOn,
      mood:mood,accessory:accessory,day:themeDay,water:waterOn,breaks:breakOn,
      snow:snowOn,annoy:annoyOn,chase:chaseOn,lively:livelyOn,tasks:tasks,memory:memoryLog
    }))}catch(e){}
  }
  var petName=(typeof saved.name==="string"&&saved.name.trim())?saved.name.trim().slice(0,18):"Bhootu",
      customLines=Array.isArray(saved.lines)?saved.lines.filter(function(l){return typeof l==="string"&&l.trim()}).slice(0,30):[],
      speed=(+saved.speed>=15&&+saved.speed<=140)?+saved.speed:55, sleeping=false,
      autoTalk=saved.autoTalk!==false, wandering=saved.wandering!==false, soundOn=saved.soundOn!==false,
      mood=(+saved.mood>=20&&+saved.mood<=100)?+saved.mood:72,
      accessory=(["bow","hat","glasses"].indexOf(saved.accessory)>=0)?saved.accessory:"none",
      themeDay=saved.day===true, waterOn=saved.water===true, breakOn=saved.breaks===true,
      x=0,y=0,targetX=null,pauseUntil=0,dragging=false,vx=0,targetDeadline=0,
      bubbleTimer=null,lastLineText="",audioCtx=null,flashTimers={},
      sceneW=0,sceneH=0,cachedPetW=158,cachedPetH=170,bottomReserve=242,
      lastBubbleShift=null,lastBubbleBelow=null;

  /* Cached measurements: the animation loop never reads layout, so it stays at 60fps. */
  function measure(){
    sceneW=scene.clientWidth;sceneH=scene.clientHeight;
    cachedPetW=wrap.offsetWidth||cachedPetW;
    cachedPetH=wrap.offsetHeight||cachedPetH;
    var ui=document.querySelector(".bottom-ui");
    bottomReserve=(ui?ui.offsetHeight:190)+52;
  }
  function petW(){return cachedPetW}
  function petH(){return cachedPetH}
  function groundY(){
    return Math.max(64,sceneH-bottomReserve-petH());
  }
  function maxX(){return Math.max(4,sceneW-petW()-4)}
  function clampPos(){
    x=Math.max(4,Math.min(maxX(),x));
    y=Math.max(64,Math.min(Math.max(64,groundY()),y));
    /* A wander target left outside the new bounds (fullscreen/resize/rotation)
       used to strand Bhootu pushing at the edge forever. Always re-clamp it. */
    if(targetX!==null)targetX=Math.max(4,Math.min(maxX(),targetX));
  }
  function place(){
    wrap.style.transform="translate3d("+(x+(typeof peekOffset==="number"?peekOffset:0)).toFixed(1)+"px,"+y.toFixed(1)+"px,0)";
    var center=x+petW()/2,half=Math.min(138,sceneW/2-8);
    var desired=Math.max(half,Math.min(sceneW-half,center));
    var shift=Math.round((desired-center)*2)/2;
    if(shift!==lastBubbleShift){lastBubbleShift=shift;bubble.style.setProperty("--bs",shift+"px");}
    var below=y<150;
    if(below!==lastBubbleBelow){lastBubbleBelow=below;bubble.classList.toggle("below",below);}
  }
  function pickTarget(far){
    var lo=14,hi=Math.max(lo+10,sceneW-petW()-28),t,tries=0;
    do{t=lo+Math.random()*(hi-lo);tries++}
    while(far&&hi-lo>180&&Math.abs(t-x)<130&&tries<14);
    targetX=Math.max(4,Math.min(maxX(),t));
    targetDeadline=performance.now()+Math.abs(targetX-x)/Math.max(18,speed)*1000+5000;
  }
  function resetPos(){
    measure();
    x=Math.max(10,(sceneW-petW())/2);
    y=groundY();
    targetX=null;vx=0;place();
  }
  /* Re-measure, re-clamp everything and make sure Bhootu visibly keeps moving.
     Called on fullscreen enter/exit, resize, rotation and tab return. */
  function recalcBounds(kick){
    if(typeof applySize==="function")applySize();
    measure();clampPos();
    if(kick&&!sleeping&&wandering&&!reduced&&!dragging){
      pauseUntil=0;pickTarget(true);
    }
    place();ensureLoop();
  }

  /* soft pop sounds */
  function tone(freq,dur,type,vol,slideTo){
    if(!soundOn)return;
    try{
      if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==="suspended"){var rp=audioCtx.resume();if(rp&&rp.catch)rp.catch(function(){});}
      var o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
      o.type=type||"sine";o.frequency.setValueAtTime(freq,t);
      if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
      g.gain.setValueAtTime(vol||0.06,t);
      g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
      o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+dur+0.02);
    }catch(e){}
  }

  function pickLine(pool){
    var all=pool||LINES.concat(customLines);
    if(!all.length)return "";
    var n,tries=0;
    do{n=(Math.random()*all.length)|0;tries++}while(all.length>1&&all[n]===lastLineText&&tries<12);
    lastLineText=all[n];return all[n];
  }
  function say(text,ms){
    if(!text)return;
    bubble.textContent=text;
    bubble.classList.add("show");
    if(!sleeping)wrap.classList.add("talking");
    clearTimeout(bubbleTimer);
    bubbleTimer=setTimeout(function(){
      bubble.classList.remove("show");
      wrap.classList.remove("talking");
    },ms||3600);
  }
  function setStatus(text,isSleep){
    statusText.textContent=text;
    statusPill.classList.toggle("sleeping",!!isSleep);
  }

  /* hearts + sparkles */
  function burst(kind,count){
    if(reduced)count=Math.min(count||12,4);
    var rect=wrap.getBoundingClientRect(),srect=scene.getBoundingClientRect();
    var cx=rect.left-srect.left+rect.width/2,cy=rect.top-srect.top+rect.height*0.42;
    var glyphs=kind==="hearts"?["♥","♥","♡"]:["✦","✧","★"];
    var colors=kind==="hearts"?["#ff5d8f","#ff8fab","#ffb3c9","#ff4d7e"]:["#ffd166","#fff3b0","#9d8cff","#7bf1c8"];
    for(var j=0;j<(count||12);j++){
      var el=document.createElement("span");
      el.className="fx";
      el.textContent=glyphs[(Math.random()*glyphs.length)|0];
      el.style.left=cx+"px";el.style.top=cy+"px";
      el.style.color=colors[(Math.random()*colors.length)|0];
      el.style.fontSize=(14+Math.random()*20)+"px";
      fxLayer.appendChild(el);
      var dx=(Math.random()*2-1)*120,dy=-(50+Math.random()*130),rot=(Math.random()*2-1)*70;
      var anim=el.animate([
        {transform:"translate(-50%,-50%) scale(.4)",opacity:0},
        {transform:"translate(calc(-50% + "+(dx*0.55)+"px),calc(-50% + "+(dy*0.6)+"px)) scale(1.15) rotate("+(rot*0.6)+"deg)",opacity:1,offset:0.35},
        {transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) scale(.8) rotate("+rot+"deg)",opacity:0}
      ],{duration:1050+Math.random()*650,easing:"cubic-bezier(.22,.8,.36,1)"});
      (function(node,a){
        var done=false;
        function clean(){if(!done){done=true;node.remove();}}
        a.onfinish=clean;a.oncancel=clean;
        setTimeout(clean,2200); /* never leak particle nodes if WAAPI is interrupted */
      })(el,anim);
    }
  }

  function flashClass(cls,ms){
    wrap.classList.remove(cls);
    void wrap.offsetWidth;
    wrap.classList.add(cls);
    clearTimeout(flashTimers[cls]);
    flashTimers[cls]=setTimeout(function(){wrap.classList.remove(cls)},ms);
  }


  /* expressions + mood */
  var currentExpr="",exprTimer=null;
  function setExpression(name,ms){
    if(sleeping&&name!=="sleepy")return;
    ["happy","love","surprised","sleepy"].forEach(function(c){wrap.classList.remove("expr-"+c)});
    currentExpr=name||"";
    if(name)wrap.classList.add("expr-"+name);
    clearTimeout(exprTimer);
    if(name&&ms)exprTimer=setTimeout(function(){
      wrap.classList.remove("expr-"+name);if(currentExpr===name)currentExpr="";
    },ms);
  }
  var moodFill=document.getElementById("moodFill"),moodText=document.getElementById("moodText"),
      moodPill=document.getElementById("moodPill");
  function renderMood(){
    mood=Math.max(20,Math.min(100,Math.round(mood)));
    moodFill.style.width=mood+"%";
    var label=mood>=85?"Loved":mood>=65?"Happy":mood>=45?"Content":mood>=30?"Sleepy":"Needs love";
    moodText.textContent=label;
    moodPill.setAttribute("aria-label",petName+" mood: "+label+", "+mood+" percent");
    if(typeof updateLifePanel==="function")updateLifePanel();
  }
  function addMood(d){mood+=d;renderMood();saveSettings();}
  setInterval(function(){addMood(sleeping?3:-1);},60000);
  renderMood();

  /* eyes follow cursor / finger */
  var eyeQueued=false,eyeX=0,eyeY=0;
  scene.addEventListener("pointermove",function(e){
    if(sleeping||currentExpr==="love"||currentExpr==="happy")return;
    var sr=scene.getBoundingClientRect();
    var cx=x+petW()/2,cy=y+petH()*0.45;
    var dx=(e.clientX-sr.left)-cx,dy=(e.clientY-sr.top)-cy;
    var dist=Math.sqrt(dx*dx+dy*dy)||1;
    var mag=Math.min(1,dist/260);
    eyeX=(dx/dist)*5*mag;eyeY=(dy/dist)*3.6*mag;
    if(wrap.classList.contains("face-left"))eyeX=-eyeX;
    if(!eyeQueued){eyeQueued=true;requestAnimationFrame(function(){
      eyeQueued=false;
      wrap.style.setProperty("--eye-x",eyeX.toFixed(1)+"px");
      wrap.style.setProperty("--eye-y",eyeY.toFixed(1)+"px");
    });}
  },{passive:true});
  scene.addEventListener("pointerleave",function(){
    wrap.style.setProperty("--eye-x","0px");wrap.style.setProperty("--eye-y","0px");
  });

  /* feed candy */
  var feedBusy=false;
  function doFeed(){
    if(sleeping){wake();return;}
    if(feedBusy)return;feedBusy=true;
    var candy=document.createElement("div");candy.className="candy";
    scene.appendChild(candy);
    var sx=sceneW/2-17,sy=sceneH-bottomReserve+26;
    var tx=x+petW()/2-17,ty=y+petH()*0.5-17;
    var mx=(sx+tx)/2,my=Math.min(sy,ty)-110;
    tone(740,0.18,"sine",0.045,990);
    var anim=candy.animate([
      {transform:"translate("+sx+"px,"+sy+"px) rotate(-14deg) scale(.7)",opacity:0},
      {transform:"translate("+mx+"px,"+my+"px) rotate(16deg) scale(1.08)",opacity:1,offset:.55},
      {transform:"translate("+tx+"px,"+ty+"px) rotate(0deg) scale(.25)",opacity:1}
    ],{duration:reduced?250:820,easing:"cubic-bezier(.3,.7,.4,1)"});
    var done=false;
    function finish(){
      if(done)return;done=true;candy.remove();feedBusy=false;
      setExpression("love",2100);flashClass("happy",600);burst("hearts",12);
      say(pickLine(FEED_LINES),3200);addMood(8);
      tone(1046,0.15,"sine",0.05,1568);
      setTimeout(function(){tone(1318,0.18,"sine",0.045,1760)},120);
    }
    anim.onfinish=finish;anim.oncancel=finish;setTimeout(finish,1400);
  }

  /* play ball */
  var ball=document.getElementById("ball"),ballScore=document.getElementById("ballScore"),
      ballOn=false,bx=0,by=0,bvx=0,bvy=0,score=0,ballRaf=null,ballLast=0,ballTouch=0;
  function ballGround(){return Math.max(90,sceneH-bottomReserve-petH()*0.16-28);}
  function ballPlace(){ball.style.transform="translate3d("+bx.toFixed(1)+"px,"+by.toFixed(1)+"px,0) rotate("+(bx*0.9).toFixed(1)+"deg)";}
  function ballFrame(now){
    if(!ballOn)return;
    ballRaf=requestAnimationFrame(ballFrame);
    var dt=Math.min(0.04,(now-ballLast)/1000||0.016);ballLast=now;
    if(now-ballTouch>26000){stopBall(true);return;}
    bvy+=1500*dt;bx+=bvx*dt;by+=bvy*dt;
    var g=ballGround();
    if(by>=g){by=g;if(Math.abs(bvy)>150){bvy*=-0.72;tone(320,0.09,"sine",0.025,220);}else{bvy=0;bvx*=Math.pow(0.12,dt);if(Math.abs(bvx)<4)bvx=0;}}
    if(bx<6){bx=6;bvx=Math.abs(bvx)*0.8;}
    if(bx>sceneW-62){bx=sceneW-62;bvx=-Math.abs(bvx)*0.8;}
    ballPlace();
  }
  function stopBall(quiet){
    ballOn=false;if(ballRaf)cancelAnimationFrame(ballRaf);ballRaf=null;
    ball.classList.remove("show");
    if(!quiet&&score>0)say("Great game! We bounced it "+score+" times.",3200);
    score=0;ballScore.textContent="0";
  }
  function bounceBall(fromTap){
    bvy=-(560+Math.random()*220);
    bvx=(Math.random()*2-1)*260;
    ballTouch=performance.now();
    if(fromTap){
      score++;ballScore.textContent=score;addMood(2);
      setExpression("happy",1500);flashClass("happy",550);
      tone(880+Math.min(score,12)*45,0.13,"sine",0.05,1320);
      if(!sleeping&&wandering&&!reduced){
        pauseUntil=0;targetX=Math.max(4,Math.min(maxX(),bx-petW()/2+28));
        targetDeadline=performance.now()+6000;ensureLoop();
      }
      if(score%10===0){setExpression("love",2200);burst("hearts",16);say(score+" bounces! We are champions!",3400);addMood(5);}
      else if(score%4===0)say(pickLine(PLAY_LINES),2400);
    }
  }
  function doPlay(){
    if(sleeping){wake();return;}
    if(ballOn){bounceBall(true);return;}
    measure();
    ballOn=true;score=0;ballScore.textContent="0";
    bx=Math.max(10,Math.min(sceneW-66,x+petW()+30));by=Math.max(80,y-90);
    bvx=0;bvy=0;ballTouch=performance.now();ballLast=performance.now();
    ball.classList.add("show");ballPlace();
    setExpression("surprised",1100);
    say("Tap the ball to bounce it. I will chase it!",3400);
    addMood(3);tone(660,0.16,"sine",0.05,990);
    ballRaf=requestAnimationFrame(ballFrame);
  }
  ball.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();if(ballOn)bounceBall(true);});
  document.getElementById("feedBtn").addEventListener("click",doFeed);
  document.getElementById("playBtn").addEventListener("click",doPlay);

  /* day / night */
  var themeBtn=document.getElementById("themeBtn"),themeLbl=document.getElementById("themeLbl");
  function applyTheme(announce){
    document.body.classList.toggle("day",themeDay);
    themeBtn.setAttribute("aria-pressed",String(themeDay));
    themeBtn.setAttribute("aria-label",themeDay?"Switch to night scene":"Switch to day scene");
    themeLbl.textContent=themeDay?"Night":"Day";
    var tc=document.querySelector('meta[name="theme-color"]');
    if(tc)tc.setAttribute("content",themeDay?"#a8dcff":"#0b1026");
    if(announce&&!sleeping){
      setExpression("happy",1800);
      say(themeDay?"Good morning! The sun suits my glow, right?":"Night again. My favourite kind of sparkle.",3400);
      burst("sparkles",10);
    }
  }
  themeBtn.addEventListener("click",function(){themeDay=!themeDay;applyTheme(true);addMood(1);saveSettings();});
  applyTheme(false);

  /* accessories */
  function applyAccessory(announce){
    ["bow","hat","glasses"].forEach(function(a){wrap.classList.toggle("acc-"+a,accessory===a)});
    Array.prototype.forEach.call(document.querySelectorAll(".acc-btn"),function(b){
      b.setAttribute("aria-pressed",String(b.getAttribute("data-acc")===accessory));
    });
    if(announce&&!sleeping){
      setExpression("happy",1800);burst("sparkles",10);addMood(3);
      say(accessory==="bow"?"How is my bow? Extra cute, I hope.":
          accessory==="hat"?"A fine hat for a fine ghost.":
          accessory==="glasses"?"Now I can read the stars clearly.":
          "Back to classic ghost style.",3200);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll(".acc-btn"),function(b){
    b.addEventListener("click",function(){accessory=b.getAttribute("data-acc");applyAccessory(true);saveSettings();});
  });
  applyAccessory(false);

  /* reminders */
  var nextWater=waterOn?performance.now()+30*60000:0,
      nextBreak=breakOn?performance.now()+45*60000:0;
  var waterToggle=document.getElementById("waterToggle"),breakToggle=document.getElementById("breakToggle");
  waterToggle.setAttribute("aria-pressed",String(waterOn));
  breakToggle.setAttribute("aria-pressed",String(breakOn));
  waterToggle.addEventListener("click",function(){
    waterOn=!waterOn;waterToggle.setAttribute("aria-pressed",String(waterOn));
    nextWater=waterOn?performance.now()+30*60000:0;saveSettings();
    if(waterOn&&!sleeping)say("Water reminder on. I will nudge you in 30 minutes.",3400);
  });
  breakToggle.addEventListener("click",function(){
    breakOn=!breakOn;breakToggle.setAttribute("aria-pressed",String(breakOn));
    nextBreak=breakOn?performance.now()+45*60000:0;saveSettings();
    if(breakOn&&!sleeping)say("Break reminder on. I will nudge you in 45 minutes.",3400);
  });
  setInterval(function(){
    var now=performance.now();
    if(waterOn&&nextWater&&now>=nextWater){
      if(sleeping){nextWater=now+5*60000;}
      else{nextWater=now+30*60000;setExpression("happy",2000);say(pickLine(WATER_LINES),5200);burst("sparkles",8);tone(784,0.2,"sine",0.05,1046);}
    }
    if(breakOn&&nextBreak&&now>=nextBreak){
      if(sleeping){nextBreak=now+5*60000;}
      else{nextBreak=now+45*60000;setExpression("happy",2000);say(pickLine(BREAK_LINES),5200);burst("sparkles",8);tone(659,0.2,"sine",0.05,880);}
    }
  },15000);

  /* saveable photo card */
  function wrapText(ctx,text,cx,yy,maxW,lh){
    var words=text.split(" "),line="",lines=[];
    words.forEach(function(w){
      var t=line?line+" "+w:w;
      if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w;}else line=t;
    });
    if(line)lines.push(line);
    lines.slice(0,3).forEach(function(l,i){ctx.fillText(l,cx,yy+i*lh);});
    return Math.min(lines.length,3);
  }
  function saveCard(){
    try{
      var c=document.createElement("canvas");c.width=1080;c.height=1350;
      var g=c.getContext("2d");
      var grad=g.createLinearGradient(0,0,0,1350);
      if(themeDay){grad.addColorStop(0,"#7ec3f7");grad.addColorStop(.55,"#c9ecff");grad.addColorStop(1,"#fff3d6");}
      else{grad.addColorStop(0,"#070b22");grad.addColorStop(.55,"#1d2560");grad.addColorStop(1,"#2a2a63");}
      g.fillStyle=grad;g.fillRect(0,0,1080,1350);
      if(!themeDay){
        g.fillStyle="#ffffff";
        for(var i=0;i<130;i++){g.globalAlpha=.25+Math.random()*.75;g.beginPath();
          g.arc(Math.random()*1080,Math.random()*820,Math.random()*2.4+.8,0,7);g.fill();}
        g.globalAlpha=1;
      }
      g.save();g.shadowColor=themeDay?"rgba(255,205,90,.8)":"rgba(255,224,150,.7)";g.shadowBlur=70;
      g.fillStyle=themeDay?"#ffd166":"#ffe9a8";
      g.beginPath();g.arc(880,215,92,0,7);g.fill();g.restore();
      g.fillStyle=themeDay?"#4da866":"#0d1338";
      g.beginPath();g.ellipse(240,1420,720,300,0,Math.PI,0);g.fill();
      g.fillStyle=themeDay?"#2f7d4c":"#0a0f2e";
      g.beginPath();g.ellipse(920,1460,640,280,0,Math.PI,0);g.fill();
      /* ghost */
      g.save();g.shadowColor="rgba(190,225,255,.9)";g.shadowBlur=55;
      var bg=g.createRadialGradient(470,430,60,540,640,430);
      bg.addColorStop(0,"#ffffff");bg.addColorStop(.6,"#f2f6ff");bg.addColorStop(1,"#c9d8ff");
      g.fillStyle=bg;g.beginPath();
      g.moveTo(315,880);g.lineTo(315,560);
      g.bezierCurveTo(315,380,415,285,540,285);
      g.bezierCurveTo(665,285,765,380,765,560);
      g.lineTo(765,880);
      g.quadraticCurveTo(720,825,675,880);g.quadraticCurveTo(630,935,585,880);
      g.quadraticCurveTo(540,825,495,880);g.quadraticCurveTo(450,935,405,880);
      g.quadraticCurveTo(360,825,315,880);g.closePath();g.fill();g.restore();
      g.fillStyle="rgba(255,158,184,.85)";
      g.beginPath();g.ellipse(432,655,42,25,0,0,7);g.fill();
      g.beginPath();g.ellipse(648,655,42,25,0,0,7);g.fill();
      if(currentExpr==="love"){
        g.fillStyle="#ff5d8f";g.font="84px sans-serif";g.textAlign="center";
        g.fillText("♥",472,628);g.fillText("♥",608,628);
      }else if(sleeping){
        g.strokeStyle="#232946";g.lineWidth=13;g.lineCap="round";
        g.beginPath();g.arc(472,600,30,.15*Math.PI,.85*Math.PI);g.stroke();
        g.beginPath();g.arc(608,600,30,.15*Math.PI,.85*Math.PI);g.stroke();
      }else{
        g.fillStyle="#232946";
        g.beginPath();g.ellipse(472,600,25,37,0,0,7);g.fill();
        g.beginPath();g.ellipse(608,600,25,37,0,0,7);g.fill();
        g.fillStyle="#fff";
        g.beginPath();g.arc(481,585,9,0,7);g.fill();
        g.beginPath();g.arc(617,585,9,0,7);g.fill();
      }
      g.strokeStyle="#232946";g.lineWidth=14;g.lineCap="round";
      g.beginPath();g.arc(540,655,42,.18*Math.PI,.82*Math.PI);g.stroke();
      if(accessory==="bow"){
        g.fillStyle="#ff5d8f";
        g.beginPath();g.moveTo(665,360);g.lineTo(585,320);g.lineTo(585,405);g.closePath();g.fill();
        g.beginPath();g.moveTo(665,360);g.lineTo(750,320);g.lineTo(750,405);g.closePath();g.fill();
        g.fillStyle="#ff4d7e";g.beginPath();g.arc(665,362,27,0,7);g.fill();
      }else if(accessory==="hat"){
        g.fillStyle="#6d5df6";g.fillRect(430,205,220,105);
        g.fillStyle="#8b7bff";g.beginPath();g.ellipse(540,318,165,30,0,0,7);g.fill();
        g.fillStyle="#ffd166";g.beginPath();g.arc(650,205,26,0,7);g.fill();
      }else if(accessory==="glasses"){
        g.strokeStyle="#232946";g.lineWidth=12;
        g.beginPath();g.arc(472,600,64,0,7);g.stroke();
        g.beginPath();g.arc(608,600,64,0,7);g.stroke();
        g.beginPath();g.moveTo(536,592);g.lineTo(544,592);g.stroke();
      }
      g.textAlign="center";
      g.fillStyle=themeDay?"#232946":"#eef1ff";
      g.font="800 86px 'Baloo 2',sans-serif";
      g.fillText(petName,540,1055);
      g.font="700 40px Nunito,sans-serif";
      g.fillStyle=themeDay?"#46507a":"#cdd8ff";
      var line=bubble.classList.contains("show")&&bubble.textContent?bubble.textContent:"Your friendly little ghost.";
      wrapText(g,line,540,1125,860,52);
      g.font="700 34px Nunito,sans-serif";
      g.fillText("Mood: "+moodText.textContent+" · "+mood+"%",540,1272);
      g.font="700 30px Nunito,sans-serif";g.globalAlpha=.75;
      g.fillText("Bhootu by Tirth Darji",540,1322);g.globalAlpha=1;
      var a=document.createElement("a");
      a.download=petName.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-card.png";
      a.href=c.toDataURL("image/png");
      document.body.appendChild(a);a.click();a.remove();
      if(!sleeping){setExpression("love",1800);say("Your card is saved. Looking adorable, as always.",3400);}
      addMood(2);
    }catch(e){
      if(!sleeping)say("Oh no, the card did not save. Please try once more.",3600);
    }
  }
  document.getElementById("cardBtn").addEventListener("click",saveCard);
  document.getElementById("cardBtnSheet").addEventListener("click",function(){closePanels();setTimeout(saveCard,220);});

  /* actions */
  function doTalk(line){ if(sleeping){wake();return;} setExpression("happy",1500); say(line||pickLine()); addMood(1); tone(660,0.16,"sine",0.045,880); }
  function doWave(){
    if(sleeping){wake();return;}
    flashClass("waving",1750);setExpression("happy",1900);say(pickLine(WAVE_LINES));addMood(2);tone(880,0.18,"sine",0.05,1174);
  }
  function doBoo(){
    if(sleeping){wake();return;}
    flashClass("booing",900);setExpression("surprised",1700);say(pickLine(BOO_LINES));burst("sparkles",14);addMood(3);
    tone(392,0.34,"triangle",0.08,784);
  }
  function doHearts(withLine){
    if(sleeping){wake();return;}
    flashClass("happy",600);setExpression("love",2100);burst("hearts",15);addMood(5);
    if(withLine)say(pickLine(CLICK_LINES),2600);
    tone(1046,0.14,"sine",0.05,1568);
    setTimeout(function(){tone(1318,0.16,"sine",0.04,1760)},110);
  }
  function doSleepToggle(){ sleeping?wake():sleep(); }
  function sleep(){
    sleeping=true;wrap.classList.add("sleeping");wrap.classList.add("blanket-on");wrap.classList.remove("dancing","sitting","inspecting","peeking");if(typeof stopDance==="function")stopDance(true);wrap.classList.remove("talking");setExpression("sleepy",0);
    targetX=null;vx=0;
    document.getElementById("sleepLbl").textContent="Wake";
    setStatus(petName+" is sleeping",true);
    say(pickLine(SLEEP_LINES),3000);tone(523,0.4,"sine",0.04,262);
    if(typeof setActivity==="function")setActivity("Sleeping under a blanket");
  }
  function wake(){
    if(typeof cancelFocus==="function"&&!focusEnding)cancelFocus(false);
    sleeping=false;wrap.classList.remove("sleeping");wrap.classList.remove("blanket-on");setExpression("happy",2000);addMood(4);
    document.getElementById("sleepLbl").textContent="Sleep";
    setStatus(petName+" is awake",false);
    flashClass("happy",600);say(pickLine(WAKE_LINES));burst("sparkles",10);
    tone(784,0.2,"sine",0.05,1046);
    pauseUntil=performance.now()+600;targetX=null;ensureLoop();
    if(typeof setActivity==="function")setActivity("Watching you work");
  }

  document.getElementById("talkBtn").addEventListener("click",function(){doTalk()});
  document.getElementById("waveBtn").addEventListener("click",doWave);
  document.getElementById("booBtn").addEventListener("click",doBoo);
  document.getElementById("sleepBtn").addEventListener("click",doSleepToggle);
  document.getElementById("heartsBtn").addEventListener("click",function(){doHearts(true)});

  Array.prototype.forEach.call(document.querySelectorAll(".dock-btn"),function(btn){
    btn.addEventListener("click",function(){
      var act=btn.getAttribute("data-act");
      if(act==="talk")doTalk();
      else if(act==="sparkle"){if(sleeping)wake();else{burst("sparkles",16);flashClass("happy",600);setExpression("happy",1600);addMood(2);tone(1568,0.16,"sine",0.045,2093);}}
      else if(act==="hearts")doHearts(true);
      else if(act==="boo")doBoo();
      else if(act==="sleep")doSleepToggle();
      else if(act==="fullscreen")toggleFullscreen();
      else if(act==="settings")openPanel(sheet);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".desk-icon"),function(btn){
    if(btn.id==="folderIcon")return;
    btn.addEventListener("click",function(){
      if(sleeping)wake();else doTalk(btn.getAttribute("data-line"));
    });
  });

  /* drag + tap + double tap */
  var dragOffX=0,dragOffY=0,downX=0,downY=0,downT=0,moved=false,lastTap=0,tapTimer=null,activePointer=null;
  wrap.addEventListener("contextmenu",function(e){e.preventDefault();});
  wrap.addEventListener("pointerdown",function(e){
    if(activePointer!==null)return; /* ignore a second finger mid-drag */
    activePointer=e.pointerId;
    dragging=true;moved=false;vx=0;
    downX=e.clientX;downY=e.clientY;downT=performance.now();
    var sr=scene.getBoundingClientRect();
    dragOffX=(e.clientX-sr.left)-x;dragOffY=(e.clientY-sr.top)-y;
    try{wrap.setPointerCapture(e.pointerId)}catch(err){}
    wrap.classList.add("dragging");
    hint.classList.add("gone");
  });
  wrap.addEventListener("pointermove",function(e){
    if(!dragging||e.pointerId!==activePointer)return;
    if(Math.abs(e.clientX-downX)+Math.abs(e.clientY-downY)>7)moved=true;
    if(moved){
      var sr=scene.getBoundingClientRect();
      x=(e.clientX-sr.left)-dragOffX;y=(e.clientY-sr.top)-dragOffY;
      clampPos();place();
    }
  });
  function endDrag(e){
    if(!dragging||e.pointerId!==activePointer)return;
    dragging=false;activePointer=null;wrap.classList.remove("dragging");
    var now=performance.now();
    if(!moved&&now-downT<450){
      if(now-lastTap<380){ lastTap=0; clearTimeout(tapTimer); doTalk(); }
      else{ lastTap=now; clearTimeout(tapTimer); tapTimer=setTimeout(function(){doHearts(true)},300); }
    }else if(moved){
      pauseUntil=now+1400;targetX=null;
      if(!sleeping&&Math.random()<0.6)say("Wheee! New spot, same cute ghost.",2400);
    }
  }
  wrap.addEventListener("pointerup",endDrag);
  wrap.addEventListener("pointercancel",function(e){
    if(e.pointerId!==activePointer)return;
    dragging=false;activePointer=null;wrap.classList.remove("dragging");
    pauseUntil=performance.now()+800;targetX=null;ensureLoop();
  });
  wrap.addEventListener("keydown",function(e){
    if(e.key==="Enter"||e.key===" "){e.preventDefault();doHearts(true);}
    if(e.key==="ArrowLeft"){e.preventDefault();x-=26;wrap.classList.add("face-left");clampPos();place();}
    if(e.key==="ArrowRight"){e.preventDefault();x+=26;wrap.classList.remove("face-left");clampPos();place();}
  });

  /* wandering: one rAF loop, transform-only, velocity eased in/out so
     starts, stops and turns are smooth instead of snapping. The next frame
     is scheduled first, so an error can never kill the loop. */
  var lastFrame=performance.now(),rafId=null,loopRunning=false,lastFrameWall=performance.now();
  function ensureLoop(){
    if(loopRunning)return;
    loopRunning=true;lastFrame=performance.now();
    rafId=requestAnimationFrame(frame);
  }
  function frame(now){
    rafId=requestAnimationFrame(frame);
    lastFrameWall=performance.now();
    var dt=(now-lastFrame)/1000;lastFrame=now;
    if(!(dt>0))return;
    if(dt>0.05)dt=0.05; /* tab was hidden / fullscreen switched: no teleport jump */
    if(dragging||sleeping||reduced)return;
    if(typeof peekOffset==="number"&&peekOffset!==peekTarget){
      peekOffset+=(peekTarget-peekOffset)*Math.min(1,dt*3.4);
      if(Math.abs(peekTarget-peekOffset)<0.6)peekOffset=peekTarget;
      place();
    }
    if(state==="chase"&&now<stateUntil&&lastPointerT){
      targetX=Math.max(4,Math.min(maxX(),pointerX-petW()/2));
      targetY=Math.max(64,Math.min(groundY(),pointerY-petH()*0.55));
      targetDeadline=now+4000;
    }
    if(state!=="wander"&&state!=="dance"&&now>=stateUntil&&typeof backToWander==="function"){backToWander("Floating around your screen");return;}
    if((state==="watch"||state==="dance"||state==="inspectHold")&&now<stateUntil){vx=0;return;}
    if(!wandering&&state!=="chase"&&state!=="perch"&&state!=="inspect"&&state!=="files")return;
    if(now<pauseUntil){vx=0;return;}
    if(targetX===null){pickTarget(false);return;}
    var dist=targetX-x,adist=Math.abs(dist);
    var distY=(targetY===null?groundY():targetY)-y;
    if((adist<5&&Math.abs(distY)<7)||now>targetDeadline){
      /* arrived (or stalled against a bound): rest a moment, then wander on */
      vx=0;targetX=null;
      if(Math.random()<0.6)pauseUntil=now+900+Math.random()*2200;
      return;
    }
    var dir=dist>0?1:-1;
    /* ease out near the target, ease in from rest */
    var desired=dir*speed*(state==="chase"?2.1:state==="files"?1.4:1)*Math.max(0.22,Math.min(1,adist/110));
    vx+=(desired-vx)*Math.min(1,dt*3.2);
    x+=vx*dt;
    if(Math.abs(vx)>8)wrap.classList.toggle("face-left",vx<0);
    var gy=targetY===null?groundY():targetY;
    y+=(gy-y)*Math.min(1,dt*(state==="chase"?3.4:2.1));
    clampPos();place();
  }
  /* Watchdog: if rAF ever stalls while the page is visible (some mobile
     webviews pause it across a fullscreen switch), restart the loop. */
  setInterval(function(){
    if(document.hidden)return;
    if(performance.now()-lastFrameWall>1600){
      if(rafId!==null)cancelAnimationFrame(rafId);
      loopRunning=false;lastFrameWall=performance.now();
      pauseUntil=0;if(targetX!==null)pickTarget(true);
      ensureLoop();
    }
  },900);

  /* blinking + auto chatter */
  (function blink(){
    setTimeout(function(){
      if(!sleeping&&!currentExpr){wrap.classList.add("blinking");setTimeout(function(){wrap.classList.remove("blinking")},130);}
      blink();
    },2400+Math.random()*3200);
  })();
  (function chatter(){
    setTimeout(function(){
      if(autoTalk&&!sleeping&&!dragging&&!bubble.classList.contains("show")&&!sheet.classList.contains("open")&&!modal.classList.contains("open")&&!sideMenu.classList.contains("open")&&state!=="dance"){
        say(pickLine());
        if(Math.random()<0.3)burst("sparkles",6);
      }
      chatter();
    },11000+Math.random()*7000);
  })();

  /* panels */
  var lastFocus=null;
  function openPanel(el){
    var opener=document.activeElement;
    closePanels();
    lastFocus=opener;
    el.classList.add("open");el.setAttribute("aria-hidden","false");
    scrim.classList.add("open");
    var c=el.querySelector("[data-close]");if(c)c.focus();
  }
  function closePanels(){
    var wasOpen=sheet.classList.contains("open")||modal.classList.contains("open")||sideMenu.classList.contains("open");
    [sheet,modal,sideMenu].forEach(function(el){el.classList.remove("open");el.setAttribute("aria-hidden","true")});
    scrim.classList.remove("open");
    if(wasOpen&&lastFocus&&lastFocus.focus)lastFocus.focus();
    lastFocus=null;
  }
  document.getElementById("settingsBtn").addEventListener("click",function(){openPanel(sheet)});
  document.getElementById("helpBtn").addEventListener("click",function(){openPanel(modal)});
  scrim.addEventListener("click",closePanels);
  Array.prototype.forEach.call(document.querySelectorAll("[data-close]"),function(b){
    b.addEventListener("click",closePanels);
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closePanels()});

  /* fullscreen, with an immersive fallback for webviews/iframes that block
     the Fullscreen API (the tap must never look dead, and Bhootu must keep
     floating either way). Note: some browsers return undefined instead of a
     Promise from requestFullscreen/exitFullscreen, so never chain .catch
     blindly — that used to throw. */
  var fsBtn=document.getElementById("fsBtn"),immersive=false,fsWanted=false;
  function isFullscreen(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
  function updateFsBtn(){
    var on=isFullscreen()||immersive;
    fsBtn.setAttribute("aria-pressed",String(on));
    fsBtn.setAttribute("aria-label",on?"Exit fullscreen":"Toggle fullscreen");
    var lbl=fsBtn.querySelector(".lbl");if(lbl)lbl.textContent=on?"Exit full":"Fullscreen";
  }
  function enterImmersive(){
    if(immersive)return;
    immersive=true;document.documentElement.classList.add("immersive");
    updateFsBtn();
    requestAnimationFrame(function(){recalcBounds(true);});
    if(!sleeping)say("Fullscreen mode! Watch me float everywhere.",3000);
  }
  function exitImmersive(){
    immersive=false;document.documentElement.classList.remove("immersive");
    updateFsBtn();
    requestAnimationFrame(function(){recalcBounds(true);});
  }
  function toggleFullscreen(){
    if(immersive){exitImmersive();return;}
    if(isFullscreen()){
      fsWanted=false;
      try{
        var xp=(document.exitFullscreen||document.webkitExitFullscreen).call(document);
        if(xp&&xp.catch)xp.catch(function(){});
      }catch(e){}
      return;
    }
    var el=document.documentElement;
    var req=el.requestFullscreen||el.webkitRequestFullscreen;
    if(!req||document.fullscreenEnabled===false){enterImmersive();return;}
    fsWanted=true;
    try{
      var p=req.call(el);
      if(p&&p.catch)p.catch(function(){if(fsWanted)enterImmersive();});
    }catch(e){enterImmersive();return;}
    /* Some webviews silently ignore the request: fall back if nothing happened. */
    setTimeout(function(){if(fsWanted&&!isFullscreen()&&!immersive)enterImmersive();},650);
  }
  fsBtn.addEventListener("click",toggleFullscreen);
  document.getElementById("helpFsBtn").addEventListener("click",function(){closePanels();toggleFullscreen();});
  function onFullscreenChange(){
    fsWanted=isFullscreen();
    updateFsBtn();
    /* Bounds changed under Bhootu: re-measure, un-stick the target, keep moving. */
    requestAnimationFrame(function(){recalcBounds(true);});
    setTimeout(function(){recalcBounds(false);},280);
    if(isFullscreen()&&!sleeping)say("Fullscreen! Now I can float everywhere.",3000);
  }
  document.addEventListener("fullscreenchange",onFullscreenChange);
  document.addEventListener("webkitfullscreenchange",onFullscreenChange);

  /* settings */
  var nameInput=document.getElementById("nameInput"),
      linesInput=document.getElementById("linesInput"),
      speedRange=document.getElementById("speedRange"),
      sizeRange=document.getElementById("sizeRange"),
      speedVal=document.getElementById("speedVal"),
      sizeVal=document.getElementById("sizeVal");
  function speedLabel(v){return v<35?"· dreamy":v<75?"· gentle":v<110?"· zippy":"· zoomies"}
  function sizeLabel(v){return v<120?"· pocket":v<175?"· classic":"· jumbo"}
  function applySpeed(){speed=+speedRange.value;speedVal.textContent=speedLabel(speed)}
  function applySize(){
    /* Cap the effective size on short screens so Bhootu never hides behind the dock. */
    var wanted=+sizeRange.value,cap=wanted;
    if(scene.clientHeight&&scene.clientHeight<560)
      cap=Math.max(88,Math.min(wanted,Math.floor(scene.clientHeight*0.36)));
    document.documentElement.style.setProperty("--pet-size",cap+"px");
    sizeVal.textContent=sizeLabel(wanted);
    measure();clampPos();place();
  }
  nameInput.value=petName;nameTag.textContent=petName;
  linesInput.value=customLines.join("\n");
  speedRange.value=speed;
  if(+saved.size>=92&&+saved.size<=228)sizeRange.value=+saved.size;
  else if(window.innerWidth<=640)sizeRange.value=126;
  document.getElementById("autoTalkToggle").setAttribute("aria-pressed",String(autoTalk));
  document.getElementById("wanderToggle").setAttribute("aria-pressed",String(wandering));
  document.getElementById("soundToggle").setAttribute("aria-pressed",String(soundOn));
  setStatus(petName+" is awake",false);
  applySpeed();applySize();
  nameInput.addEventListener("input",function(){
    petName=nameInput.value.trim()||"Bhootu";
    nameTag.textContent=petName;
    setStatus(petName+(sleeping?" is sleeping":" is awake"),sleeping);
    renderMood();saveSettings();
  });
  nameInput.addEventListener("blur",function(){nameInput.value=petName});
  linesInput.addEventListener("input",function(){
    customLines=linesInput.value.split("\n").map(function(l){return l.trim()}).filter(Boolean).slice(0,30);
    saveSettings();
  });
  speedRange.addEventListener("input",function(){applySpeed();saveSettings()});
  sizeRange.addEventListener("input",function(){applySize();saveSettings()});
  document.getElementById("testLineBtn").addEventListener("click",function(){
    closePanels();setTimeout(function(){doTalk()},180);
  });
  function bindToggle(id,fn){
    var b=document.getElementById(id);
    b.addEventListener("click",function(){
      var on=b.getAttribute("aria-pressed")!=="true";
      b.setAttribute("aria-pressed",String(on));fn(on);saveSettings();
    });
  }
  bindToggle("autoTalkToggle",function(on){autoTalk=on});
  bindToggle("wanderToggle",function(on){wandering=on;targetX=null;vx=0;if(on)recalcBounds(true);});
  bindToggle("soundToggle",function(on){soundOn=on;if(on)tone(880,0.15,"sine",0.05,1174)});

  /* Every size/visibility change re-measures, re-clamps and resumes motion. */
  var resizeQueued=false;
  function onResize(){
    if(resizeQueued)return;resizeQueued=true;
    requestAnimationFrame(function(){resizeQueued=false;recalcBounds(false);});
  }
  window.addEventListener("resize",onResize);
  window.addEventListener("orientationchange",function(){setTimeout(function(){recalcBounds(true)},120);});
  if(window.visualViewport)window.visualViewport.addEventListener("resize",onResize);
  if(window.ResizeObserver){
    var ro=new ResizeObserver(onResize);
    ro.observe(scene);
    var bu=document.querySelector(".bottom-ui");if(bu)ro.observe(bu);
  }
  document.addEventListener("visibilitychange",function(){
    if(!document.hidden){pauseUntil=0;lastFrameWall=performance.now();recalcBounds(true);}
  });
  window.addEventListener("pageshow",function(){recalcBounds(true);});
  window.addEventListener("focus",function(){ensureLoop();});
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&immersive)exitImmersive();
  });
  var motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  function onMotionChange(){reduced=motionQuery.matches;if(!reduced)recalcBounds(true);}
  if(motionQuery.addEventListener)motionQuery.addEventListener("change",onMotionChange);
  window.addEventListener("load",function(){recalcBounds(false);});

  /* ================= desktop-pet life: state machine, menu, diary =================
     Bhootu decides on its own like a real desktop pet: wander, sit and watch,
     perch on edges, peek and hide, chase your cursor, inspect the screen,
     play with files, dance, and nap under a blanket on a focus break. */
  var state="wander",stateUntil=0,activityText="Watching you work",
      targetY=null,peekOffset=0,peekTarget=0,
      pointerX=0,pointerY=0,lastPointerT=0,
      snowOn=saved.snow===true,annoyOn=saved.annoy===true,
      chaseOn=saved.chase===true,livelyOn=saved.lively!==false,
      danceOn=false,danceTimer=null,noteTimer=null,melodyTimer=null,
      focusUntil=0,focusTick=null,focusEnding=false,
      tasks=Array.isArray(saved.tasks)?saved.tasks.filter(function(t){return t&&typeof t.text==="string"}).slice(0,30):[],
      memoryLog=Array.isArray(saved.memory)?saved.memory.filter(function(m){return m&&typeof m.text==="string"}).slice(0,40):[],
      lastAnnoy=0,lastMemoryAt=0;

  var WATCH_LINES=["I will sit here and watch you work. You are doing well.","Watching you work is my favourite show.","Take your time. I am happily watching.","You type, I float. Perfect teamwork."];
  var PERCH_LINES=["Best seat in the house. I can see everything from here.","Perching is just floating with confidence.","Look at me, king of the dock."];
  var PEEK_LINES=["Peekaboo. You almost lost me.","Hiding... but not very well. I glow.","Can you still see me? I can see you."];
  var INSPECT_LINES=["Inspecting your screen. Everything looks friendly.","Checking the icons. All present and correct.","Hmm, interesting. Very tidy work, human.","Inspection complete: you are doing great."];
  var CHASE_LINES=["Got you! Almost. Come back here!","Chasing your cursor is my favourite sport.","You are fast, but I float faster."];
  var DANCE_LINES=["Music mode! Dance with me!","Wiggle wiggle. Ghosts have the best moves.","This beat was made for floating."];
  var FILE_LINES=["One folder, two folders... I tidied nothing, but I had fun.","Your files wanted to play. I said yes.","Paper plane practice. Do not tell anyone."];
  var ANNOY_LINES=["Poke. Still here.","Hello. Hello. Hello. Okay, one hello was enough.","Gentle poke delivery, just for you.","Are we working, or are we poking ghosts?","Boop. That is all. Carry on."];
  var SNOW_LINES=["Snow day! I built snow friends for us.","Brrr. Even ghosts love snow days.","Catch a snowflake on your tongue. I will watch."];

  function moodLabel(){return mood>=85?"loved":mood>=65?"happy":mood>=45?"content":mood>=30?"sleepy":"in need of love";}
  function updateLifePanel(){
    var lm=document.getElementById("lifeMood"),la=document.getElementById("lifeActivity"),
        ms=document.getElementById("menuSub"),dm=document.getElementById("dayMood");
    var feel="Feeling "+moodLabel();
    var act=(typeof activityText==="string"&&activityText)?activityText:"Watching you work";
    if(lm)lm.textContent=feel;
    if(la)la.textContent=act;
    if(ms)ms.textContent=feel+" · "+act.toLowerCase();
    if(dm)dm.textContent=feel+". "+act+". Mood "+mood+"%.";
    var mt=document.getElementById("menuTitle");if(mt)mt.textContent=petName+"'s corner";
  }
  function setActivity(text){activityText=text;updateLifePanel();}

  /* memory diary */
  function renderMemory(){
    var list=document.getElementById("memoryList"),empty=document.getElementById("memoryEmpty");
    if(!list)return;
    list.innerHTML="";
    memoryLog.slice().reverse().forEach(function(m){
      var li=document.createElement("li"),t=document.createElement("time");
      t.textContent=m.when||"";li.appendChild(t);
      li.appendChild(document.createTextNode(m.text));
      list.appendChild(li);
    });
    if(empty)empty.style.display=memoryLog.length?"none":"block";
  }
  function logMemory(text){
    var now=Date.now();
    if(now-lastMemoryAt<2500&&memoryLog.length&&memoryLog[memoryLog.length-1].text===text)return;
    lastMemoryAt=now;
    var d=new Date();
    memoryLog.push({when:d.toLocaleDateString([],{month:"short",day:"numeric"})+" · "+
      d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),text:text});
    if(memoryLog.length>40)memoryLog=memoryLog.slice(-40);
    renderMemory();saveSettings();
  }
  document.getElementById("memoryClear").addEventListener("click",function(){
    memoryLog=[];renderMemory();saveSettings();
    if(!sleeping)say("Diary cleared. Let us make new memories.",3000);
  });

  /* tasks */
  function renderTasks(){
    var list=document.getElementById("taskList"),empty=document.getElementById("taskEmpty");
    list.innerHTML="";
    tasks.forEach(function(t,idx){
      var li=document.createElement("li");if(t.done)li.className="done";
      var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!t.done;
      cb.setAttribute("aria-label","Mark done: "+t.text);
      cb.addEventListener("change",function(){
        t.done=cb.checked;renderTasks();saveSettings();
        if(t.done){logMemory("Finished a task together: "+t.text);
          if(!sleeping){setExpression("love",2000);burst("hearts",12);say("Task done! I knew you could do it.",3200);addMood(4);}}
      });
      var sp=document.createElement("span");sp.className="t-text";sp.textContent=t.text;
      var del=document.createElement("button");del.className="task-del";del.textContent="✕";
      del.setAttribute("aria-label","Delete task: "+t.text);
      del.addEventListener("click",function(){tasks.splice(idx,1);renderTasks();saveSettings();});
      li.appendChild(cb);li.appendChild(sp);li.appendChild(del);list.appendChild(li);
    });
    empty.style.display=tasks.length?"none":"block";
  }
  document.getElementById("taskForm").addEventListener("submit",function(e){
    e.preventDefault();
    var inp=document.getElementById("taskInput"),v=inp.value.trim();
    if(!v)return;
    tasks.push({text:v.slice(0,80),done:false});inp.value="";
    renderTasks();saveSettings();logMemory("Added a task: "+v.slice(0,80));
    if(!sleeping)say("Task noted. I will cheer you on.",3000);
  });

  /* pointer tracking for chase + watch */
  scene.addEventListener("pointermove",function(e){
    var sr=scene.getBoundingClientRect();
    pointerX=e.clientX-sr.left;pointerY=e.clientY-sr.top;lastPointerT=performance.now();
    if(chaseOn&&!sleeping&&!dragging&&state!=="dance"&&!focusUntil){
      if(state!=="chase")startChase(60000,true);
      else stateUntil=performance.now()+60000;
    }
  },{passive:true});

  function clearStateClasses(){
    wrap.classList.remove("sitting","inspecting","peeking");
    peekTarget=0;
  }
  function setState(name,durMs,activity){
    state=name;stateUntil=performance.now()+(durMs||6000);
    if(activity)setActivity(activity);
    ensureLoop();
  }
  function goTo(tx,ty){
    targetX=Math.max(4,Math.min(maxX(),tx));
    targetY=(ty===null||ty===undefined)?null:Math.max(64,Math.min(groundY(),ty));
    targetDeadline=performance.now()+9000;pauseUntil=0;ensureLoop();
  }
  function backToWander(activity){
    clearStateClasses();targetY=null;
    setState("wander",0,activity||"Floating around your screen");
    pauseUntil=performance.now()+700;targetX=null;
  }

  function startWatch(announce){
    if(sleeping)return;
    clearStateClasses();wrap.classList.add("sitting");
    targetX=x;targetY=y;vx=0;
    if(lastPointerT)wrap.classList.toggle("face-left",pointerX<x+petW()/2);
    setState("watch",9000+Math.random()*6000,"Watching you work");
    setExpression("happy",2200);
    if(announce!==false&&Math.random()<0.75)say(pickLine(WATCH_LINES),3600);
  }
  function startPerch(announce){
    if(sleeping)return;
    clearStateClasses();measure();
    var spots=[
      {x:sceneW*0.5-petW()/2+(Math.random()*2-1)*sceneW*0.22,y:sceneH-bottomReserve-petH()+62,what:"Perched on the dock edge"},
      {x:Math.min(sceneW-petW()-16,190),y:96,what:"Perched by the mood card"},
      {x:sceneW-petW()-26,y:150,what:"Perched near the moon"}
    ];
    if(sceneW>640)spots.push({x:86,y:150,what:"Perched on the desktop icons"});
    var s=spots[(Math.random()*spots.length)|0];
    goTo(s.x,s.y);
    setState("perch",11000,s.what);
    if(announce!==false&&Math.random()<0.7)say(pickLine(PERCH_LINES),3400);
  }
  function startPeek(announce){
    if(sleeping)return;
    clearStateClasses();wrap.classList.add("peeking");
    var left=Math.random()<0.5;
    goTo(left?4:maxX(),groundY()-40-Math.random()*90);
    peekTarget=left?-petW()*0.52:petW()*0.52;
    wrap.classList.toggle("face-left",!left);
    setState("peek",6500,"Peeking from the edge");
    if(announce!==false)say(pickLine(PEEK_LINES),3400);
    setTimeout(function(){if(state==="peek")backToWander("Floating around your screen");},6600);
  }
  function startInspect(announce){
    if(sleeping)return;
    clearStateClasses();wrap.classList.add("inspecting");measure();
    var spots=sceneW>640?
      [{x:96,y:210},{x:96,y:330},{x:sceneW-petW()-70,y:130},{x:sceneW*0.55,y:110}]:
      [{x:24,y:190},{x:sceneW-petW()-24,y:170},{x:sceneW*0.4,y:120}];
    var s=spots[(Math.random()*spots.length)|0];
    goTo(s.x,s.y);
    setState("inspect",8000,"Inspecting your screen");
    setExpression("surprised",1400);
    if(announce!==false)say(pickLine(INSPECT_LINES),3800);
    setTimeout(function(){
      if(state==="inspect"){setState("inspectHold",2600,"Inspecting your screen");burst("sparkles",7);}
    },4200);
  }
  function startChase(durMs,quiet){
    if(sleeping)return;
    clearStateClasses();
    setState("chase",durMs||8000,"Chasing your cursor");
    setExpression("happy",1800);
    if(!quiet)say(pickLine(CHASE_LINES),3200);
  }
  function playWithFiles(announce){
    if(sleeping){wake();return;}
    clearStateClasses();measure();
    var fx=sceneW>640?86:Math.max(16,sceneW*0.14),fy=sceneW>640?400:groundY()-30;
    goTo(fx,fy);
    setState("files",7000,"Playing with your files");
    setExpression("happy",2200);flashClass("happy",600);
    if(announce!==false)say(pickLine(FILE_LINES),3600);
    logMemory("Played with the files and folders.");
    var sx=sceneW>640?70:sceneW*0.16,sy=sceneW>640?430:sceneH-bottomReserve+10;
    for(var j=0;j<(reduced?3:8);j++){
      (function(j){
        setTimeout(function(){
          var pg=document.createElement("div");pg.className="paper";scene.appendChild(pg);
          var dx=(Math.random()*2-1)*220,dy=-(90+Math.random()*190),rot=(Math.random()*2-1)*160;
          var a=pg.animate([
            {transform:"translate("+sx+"px,"+sy+"px) rotate(0deg)",opacity:0},
            {transform:"translate("+(sx+dx*0.6)+"px,"+(sy+dy)+"px) rotate("+(rot*0.6)+"deg)",opacity:1,offset:.55},
            {transform:"translate("+(sx+dx)+"px,"+(sy+dy*0.25)+"px) rotate("+rot+"deg)",opacity:0}
          ],{duration:1500+Math.random()*700,easing:"cubic-bezier(.25,.7,.35,1)"});
          var done=false;function clean(){if(!done){done=true;pg.remove();}}
          a.onfinish=clean;a.oncancel=clean;setTimeout(clean,2600);
        },j*150);
      })(j);
    }
    tone(740,0.16,"sine",0.04,1108);
  }

  /* music dance */
  function noteBurst(){
    var rect=wrap.getBoundingClientRect(),srect=scene.getBoundingClientRect();
    var cx=rect.left-srect.left+rect.width/2,cy=rect.top-srect.top+rect.height*0.3;
    ["♪","♫","♩"].forEach(function(g,i){
      var el=document.createElement("span");el.className="fx";el.textContent=g;
      el.style.left=cx+"px";el.style.top=cy+"px";
      el.style.color=["#ffd166","#ff8fab","#7bf1c8"][i];
      el.style.fontSize=(20+Math.random()*14)+"px";
      fxLayer.appendChild(el);
      var dx=(Math.random()*2-1)*130,dy=-(80+Math.random()*90);
      var a=el.animate([
        {transform:"translate(-50%,-50%) scale(.5)",opacity:0},
        {transform:"translate(calc(-50% + "+dx*0.6+"px),calc(-50% + "+dy*0.65+"px)) scale(1.2) rotate(12deg)",opacity:1,offset:.4},
        {transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) scale(.9) rotate(-10deg)",opacity:0}
      ],{duration:1500,easing:"ease-out"});
      var done=false;function clean(){if(!done){done=true;el.remove();}}
      a.onfinish=clean;a.oncancel=clean;setTimeout(clean,2000);
    });
  }
  var MELODY=[523,587,659,784,659,587,523,587,659,880,784,659,587,523];
  function playMelody(step){
    if(!danceOn)return;
    tone(MELODY[step%MELODY.length],0.34,"triangle",0.055);
    if(step%2===0)tone(MELODY[step%MELODY.length]/2,0.4,"sine",0.03);
    melodyTimer=setTimeout(function(){playMelody(step+1);},340);
  }
  function startDance(){
    if(sleeping){wake();return;}
    if(danceOn){stopDance(false);return;}
    clearStateClasses();danceOn=true;
    wrap.classList.add("dancing");
    document.getElementById("danceBtn").setAttribute("aria-pressed","true");
    targetX=x;targetY=y;vx=0;
    setState("dance",18000,"Dancing to music");
    setExpression("love",2600);burst("sparkles",14);noteBurst();
    say(soundOn?pickLine(DANCE_LINES):"Silent dance party. The beat is in my heart.",3600);
    addMood(6);logMemory("Had a little dance party.");
    noteTimer=setInterval(noteBurst,reduced?1600:780);
    playMelody(0);
    danceTimer=setTimeout(function(){stopDance(false);},18000);
  }
  function stopDance(quiet){
    if(!danceOn)return;
    danceOn=false;wrap.classList.remove("dancing");
    document.getElementById("danceBtn").setAttribute("aria-pressed","false");
    clearTimeout(danceTimer);clearInterval(noteTimer);clearTimeout(melodyTimer);
    if(state==="dance")backToWander("Floating around your screen");
    if(!quiet&&!sleeping)say("What a dance. My glow is out of breath.",3200);
  }
  document.getElementById("danceBtn").addEventListener("click",startDance);

  /* snow day */
  function applySnow(announce){
    document.body.classList.toggle("snowing",snowOn);
    var layer=document.getElementById("snowLayer");
    layer.innerHTML="";
    if(snowOn){
      var n=reduced?24:70;
      for(var j=0;j<n;j++){
        var f=document.createElement("span");f.className="flake";
        var sz=3+Math.random()*6;
        f.style.cssText="left:"+(Math.random()*100)+"%;width:"+sz+"px;height:"+sz+"px;opacity:"+(0.5+Math.random()*0.5)+
          ";--sway:"+((Math.random()*2-1)*70)+"px;animation-duration:"+(5+Math.random()*7)+"s;animation-delay:"+(-Math.random()*10)+"s";
        layer.appendChild(f);
      }
    }
    document.getElementById("snowBtn").setAttribute("aria-pressed",String(snowOn));
    if(announce&&!sleeping){
      setExpression("happy",2000);
      say(snowOn?pickLine(SNOW_LINES):"Snow day over. The snow friends say goodbye.",3600);
      if(snowOn){addMood(4);logMemory("Made it snow and built snow friends.");}
    }
  }
  function toggleSnow(){snowOn=!snowOn;applySnow(true);saveSettings();}
  document.getElementById("snowBtn").addEventListener("click",toggleSnow);

  /* gentle annoy mode */
  function annoyPoke(){
    if(sleeping||dragging||danceOn)return;
    clearStateClasses();measure();
    goTo(sceneW/2-petW()/2+(Math.random()*2-1)*sceneW*0.18,groundY()-30);
    setState("annoy",6000,"Gently poking you");
    flashClass("happy",600);setExpression("happy",1800);
    say(pickLine(ANNOY_LINES),3400);tone(988,0.14,"sine",0.04,1318);
    lastAnnoy=performance.now();
  }
  var annoyBtn=document.getElementById("annoyBtn");
  annoyBtn.setAttribute("aria-pressed",String(annoyOn));
  annoyBtn.addEventListener("click",function(){
    annoyOn=!annoyOn;annoyBtn.setAttribute("aria-pressed",String(annoyOn));saveSettings();
    if(annoyOn){lastAnnoy=performance.now()-20000;logMemory("Turned on gentle annoy mode.");
      if(!sleeping)say("Annoy mode on. Expect gentle pokes.",3200);}
    else if(!sleeping)say("Annoy mode off. I shall behave. Mostly.",3200);
  });

  /* focus break: blanket nap for 5 minutes, then a gentle wake */
  function fmtClock(ms){
    var s=Math.max(0,Math.ceil(ms/1000));
    return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2);
  }
  function renderFocus(){
    var btn=document.getElementById("focusBtn"),txt=document.getElementById("focusText");
    if(focusUntil){
      var left=focusUntil-Date.now();
      btn.textContent="Wake Bhootu now · "+fmtClock(left)+" left";
      txt.textContent="Bhootu is napping under its blanket. Break ends in "+fmtClock(left)+". Rest your eyes too.";
      setActivity("Napping on your focus break · "+fmtClock(left));
    }else{
      btn.textContent="Start 5-minute break";
      txt.textContent="Bhootu naps under a blanket for 5 minutes, then wakes you gently. Rest your eyes too.";
    }
  }
  function cancelFocus(announce){
    if(!focusUntil)return;
    focusUntil=0;clearInterval(focusTick);focusTick=null;renderFocus();
    if(announce&&!sleeping)say("Break cancelled. Back to work, gently.",3000);
  }
  function startFocus(){
    if(focusUntil){cancelFocus(false);wake();return;}
    stopDance(true);
    focusUntil=Date.now()+5*60000;
    if(!sleeping)sleep();
    wrap.classList.add("blanket-on");
    setActivity("Napping on your focus break · 5:00");
    say("Focus break. I will nap under my blanket for 5 minutes.",4200);
    logMemory("Started a 5-minute focus break nap.");
    renderFocus();
    clearInterval(focusTick);
    focusTick=setInterval(function(){
      if(!focusUntil){clearInterval(focusTick);return;}
      if(Date.now()>=focusUntil){
        focusEnding=true;cancelFocus(false);
        wake();focusEnding=false;
        say("Break over. Eyes rested? Let us shine again.",4600);
        setExpression("love",2400);burst("hearts",14);addMood(6);
        logMemory("Woke up from the focus break, fresh and glowy.");
        setActivity("Watching you work");
      }else renderFocus();
    },500);
  }
  document.getElementById("focusBtn").addEventListener("click",function(){closePanels();setTimeout(startFocus,200);});

  /* behaviour toggles */
  var livelyBtn=document.getElementById("livelyBtn"),chaseBtn=document.getElementById("chaseBtn");
  livelyBtn.setAttribute("aria-pressed",String(livelyOn));
  chaseBtn.setAttribute("aria-pressed",String(chaseOn));
  livelyBtn.addEventListener("click",function(){
    livelyOn=!livelyOn;livelyBtn.setAttribute("aria-pressed",String(livelyOn));saveSettings();
    if(!livelyOn)backToWander("Floating quietly");
    else if(!sleeping)say("Lively brain on. I have plans.",3000);
  });
  chaseBtn.addEventListener("click",function(){
    chaseOn=!chaseOn;chaseBtn.setAttribute("aria-pressed",String(chaseOn));saveSettings();
    if(chaseOn){startChase(60000,false);logMemory("Started chasing your cursor.");}
    else{backToWander("Floating around your screen");
      if(!sleeping)say("Chase over. You win this round.",3000);}
  });

  /* autonomous brain */
  setInterval(function(){
    var now=performance.now();
    if(sleeping||dragging||danceOn||focusUntil)return;
    if(sheet.classList.contains("open")||modal.classList.contains("open")||sideMenu.classList.contains("open"))return;
    if(annoyOn&&now-lastAnnoy>42000){annoyPoke();return;}
    if(chaseOn){if(state!=="chase")startChase(60000,true);return;}
    if(!livelyOn||reduced)return;
    if(now<stateUntil)return;
    if(!wandering){if(state==="wander")startWatch();return;}
    if(state!=="wander"){backToWander("Floating around your screen");return;}
    var roll=Math.random();
    if(roll<0.30){/* keep wandering, maybe far */
      setState("wander",7000+Math.random()*6000,"Floating around your screen");
      if(wandering&&targetX===null)pickTarget(true);
    }
    else if(roll<0.50)startWatch();
    else if(roll<0.63)startPerch();
    else if(roll<0.73)startPeek();
    else if(roll<0.85)startInspect();
    else if(roll<0.93&&lastPointerT&&now-lastPointerT<30000)startChase(8000,false);
    else playWithFiles(false);
  },4000);

  /* side menu */
  document.getElementById("menuBtn").addEventListener("click",function(){openPanel(sideMenu);});
  Array.prototype.forEach.call(document.querySelectorAll(".menu-tab"),function(tab){
    tab.addEventListener("click",function(){
      var pane=tab.getAttribute("data-pane");
      Array.prototype.forEach.call(document.querySelectorAll(".menu-tab"),function(t){
        t.setAttribute("aria-selected",String(t===tab));
      });
      Array.prototype.forEach.call(document.querySelectorAll(".menu-pane"),function(pn){
        pn.classList.toggle("active",pn.getAttribute("data-pane")===pane);
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-menu-act]"),function(btn){
    btn.addEventListener("click",function(){
      var act=btn.getAttribute("data-menu-act");
      closePanels();
      setTimeout(function(){
        if(act==="talk"){doTalk();logMemory("Had a little chat.");}
        else if(act==="wave")doWave();
        else if(act==="boo"){doBoo();logMemory("Practised the big BOO.");}
        else if(act==="hearts"){doHearts(true);logMemory("Collected a shower of hearts.");}
        else if(act==="feed")doFeed();
        else if(act==="play")doPlay();
        else if(act==="dance")startDance();
        else if(act==="watch")startWatch();
        else if(act==="perch")startPerch();
        else if(act==="peek")startPeek();
        else if(act==="inspect")startInspect();
        else if(act==="files")playWithFiles(true);
        else if(act==="wander")backToWander("Floating around your screen");
        else if(act==="theme")themeBtn.click();
        else if(act==="snow")toggleSnow();
        else if(act==="sparkle"){if(sleeping)wake();else{burst("sparkles",16);flashClass("happy",600);setExpression("happy",1600);}}
        else if(act==="settings")openPanel(sheet);
        else if(act==="card")saveCard();
        else if(act==="guide")openPanel(modal);
      },190);
    });
  });
  document.getElementById("folderIcon").addEventListener("click",function(){playWithFiles(true);});

  /* diary hooks for the classic actions */
  document.getElementById("feedBtn").addEventListener("click",function(){if(!sleeping)logMemory("Ate a strawberry cloud candy.");});
  document.getElementById("playBtn").addEventListener("click",function(){if(!sleeping)logMemory("Played with the bouncing ball.");});
  document.getElementById("heartsBtn").addEventListener("click",function(){if(!sleeping)logMemory("Collected a shower of hearts.");});
  document.getElementById("sleepBtn").addEventListener("click",function(){
    logMemory(sleeping?"Went for a cosy blanket nap.":"Woke up from a nap.");
  });

  /* init life layer */
  var dayDate=document.getElementById("dayDate");
  if(dayDate)dayDate.textContent=new Date().toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"});
  renderMemory();renderTasks();applySnow(false);renderFocus();updateLifePanel();
  if(annoyOn)lastAnnoy=performance.now()-20000;


  resetPos();
  ensureLoop();
  setTimeout(function(){say("Hello! I am "+petName+", your friendly ghost. Tap me!",4200);doWaveSilent();},650);
  function doWaveSilent(){flashClass("waving",1750)}
  setTimeout(function(){hint.classList.add("gone")},9000);
})();
