/***** Configuration you can edit *****/
    const TEACHER_NAME = 'Miss'; // change this to your teacher's name (e.g. 'Miss Fatima')
    const BALLOON_EMOJIS = ['🎈','🎉','🌟','🎂','❤'];
    const BALLOON_COUNT = 16; // default number of balloons
    //

    // apply teacher name
    document.getElementById('teacherName').textContent = TEACHER_NAME;

    // helper random
    function rand(min,max){return Math.random()*(max-min)+min}

    const container = document.getElementById('balloons');

    function makeBalloon(i){
      const el = document.createElement('div');
      el.className = 'balloon';
      const color = Math.floor(rand(1,6));
      el.setAttribute('data-color', color);

      // random size
      const size = Math.floor(rand(60,110));
      const emoji = BALLOON_EMOJIS[Math.floor(rand(0,BALLOON_EMOJIS.length))];

      const shape = document.createElement('div');
      shape.className = 'shape';
      shape.textContent = emoji;
      shape.style.width = size + 'px';
      shape.style.height = (size * 1.2) + 'px';
      shape.style.fontSize = Math.max(20, Math.floor(size/2.2)) + 'px';

      // random left start
      const left = rand(3,92);
      el.style.left = left + '%';

      // random animation duration and delay
      const dur = rand(9,18);
      const delay = rand(-6,4);
      el.style.animation = `floatUp ${dur}s linear ${delay}s forwards`;

      // add tiny sway to shape
      shape.style.animation = `sway ${rand(2.8,5.2)}s ease-in-out ${rand(0,2)}s infinite`;

      // attach string
      const string = document.createElement('div');
      string.className = 'string';

      el.appendChild(shape);
      el.appendChild(string);

      // clicking pops the balloon
      el.addEventListener('click', (e)=>{
        e.stopPropagation();
        popBalloon(el);
      });

      return el;
    }

    // pop effect + sound
    function popBalloon(el){
      if(el.classList.contains('popped')) return;
      el.classList.add('popped');
      // small particles
      const rect = el.getBoundingClientRect();
      emitTinyParticles(rect.left + rect.width/2, rect.top + rect.height/2);
      // sound via oscillator (no external file)
      try{
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(450, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);
        g.gain.setValueAtTime(0.06, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.2);
      }catch(e){/* ignore audio errors */}

      // pop animation then remove
      el.style.transition = 'transform .22s ease-out, opacity .22s ease-out';
      el.style.transform = 'scale(0.1)';
      el.style.opacity = '0';
      setTimeout(()=>el.remove(),260);
    }

    // tiny confetti when popped
    const confettiCanvas = document.getElementById('confetti');
    const cctx = confettiCanvas.getContext('2d');
    function resizeCanvas(){confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight}
    window.addEventListener('resize', resizeCanvas); resizeCanvas();

    let particles = [];
    function emitTinyParticles(x,y){
      for(let i=0;i<12;i++){
        particles.push({x,y,vx:rand(-3,3),vy:rand(-6,-1),r:rand(2,5),life:rand(40,90),col:['#ff6b6b','#ffd166','#6ee7b7','#95d1ff','#d6a4ff'][Math.floor(rand(0,5))]});
      }
    }

    function drawParticles(){
      cctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
      for(let i=particles.length-1;i>=0;i--){
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life--;
        cctx.fillStyle = p.col; cctx.beginPath(); cctx.ellipse(p.x,p.y,p.r,p.r,0,0,Math.PI*2); cctx.fill();
        if(p.life<=0 || p.y>confettiCanvas.height+40) particles.splice(i,1);
      }
      requestAnimationFrame(drawParticles);
    }
    requestAnimationFrame(drawParticles);

    // simple global confetti burst
    function burstConfetti(){
      const cx = innerWidth/2, cy = innerHeight/3;
      for(let i=0;i<200;i++){
        particles.push({x:rand(cx-200,cx+200),y:rand(cy-200,cy+200),vx:rand(-6,6),vy:rand(-10,2),r:rand(2,6),life:rand(60,180),col:['#ff6b6b','#ffd166','#6ee7b7','#95d1ff','#d6a4ff'][Math.floor(rand(0,5))]});
      }
    }

    // generate balloons
    function releaseBalloons(count=BALLOON_COUNT){
      // clear older balloons
      container.innerHTML = '';
      for(let i=0;i<count;i++){
        const b = makeBalloon(i);
        // stagger entrance slightly
        b.style.animationDelay = (rand(0,3))+'s';
        container.appendChild(b);
      }

      // auto confetti after a short while
      setTimeout(()=>burstConfetti(),600);
    }

    // buttons
    document.getElementById('regen').addEventListener('click', ()=>{
      releaseBalloons(18);
    });
    document.getElementById('confettiBtn').addEventListener('click', ()=>{
      burstConfetti();
    });

    // initial release
    releaseBalloons();

    // clicking stage space pops nearby balloon if pointer close
    document.body.addEventListener('click',(e)=>{
      // find a balloon near the click and pop it
      const bs = [...document.querySelectorAll('.balloon')];
      for(const b of bs){
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width/2);
        const dy = e.clientY - (r.top + r.height/2);
        if(Math.hypot(dx,dy) < 80){ popBalloon(b); break; }
      }
    });

    // accessibility: let user press space to burst all
    window.addEventListener('keydown', (e)=>{ if(e.code==='Space'){ e.preventDefault(); burstConfetti(); }});
