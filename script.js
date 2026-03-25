(() => {
    // ----------------------------------
    // CONFIGURATION & STATE
    // ----------------------------------
    const state = {
        musicPlaying: false,
        yesTeasedCount: 0,
        noClickCount: 0,
        runawayEnabled: false,
        isYesPage: document.body.contains(document.querySelector('.yes-container'))
    };

    const config = {
        gifStages: [
            "https://media.tenor.com/xWXYanIR85sAAAAi/vampurr.gif",
            "https://media.tenor.com/vk5VJbFo0Y4AAAAi/pusheen-sticker-pack-pusheen.gif",
            "https://media.tenor.com/RCRUW83iD7YAAAAi/pusheen-cat-suspicious-cat.gif",
            "https://media.tenor.com/2sRRSDtZRgoAAAAi/pushin.gif",
            "https://media.tenor.com/FY4wj4JOzr4AAAAi/pusheen-sad.gif",
            "https://media.tenor.com/FJtRi5UXT-gAAAAi/pusheen-pusheen-sad.gif",
            "https://media.tenor.com/I04wSGL7MyEAAAAi/pusheen.gif",
            "https://media.tenor.com/OwcDP41Lu_8AAAAi/fat-cat.gif"
        ],
        noMessages: [
            "no", "are u sure ma..?", "pleeassee think about it..",
            "if you say no i'll be REAAALLYYY sad :(", "please?",
            "do not do this to me...", "your last chance..",
            "oke, you can't catch me anyway :3"
        ],
        yesTeases: [
            "silly.. try saying no first.. see what happens..",
            "go on, hit no, just once..",
            "click no, i dare you"
        ]
    };

    // ----------------------------------
    // CACHED DOM ELEMENTS
    // ----------------------------------
    const dom = {};
    
    // ----------------------------------
    // HARDWARE EMOJI GENERATOR
    // ----------------------------------
    function generateHardwareEmoji(emoji, size, fontSize) {
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.font = `${fontSize}px sans-serif`;
        ctx.globalAlpha = 0.3; 
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, size / 2, size / 2);
        return canvas.toDataURL('image/png');
    }

    function injectParallaxLayers() {
        // Dynamically build Background structure
        const container = document.createElement('div');
        container.className = 'parallax-bgs';
        container.innerHTML = `
            <div class="parallax-layer-1"></div>
            <div class="parallax-layer-2"></div>
            <div class="parallax-layer-3"></div>
        `;
        document.body.insertBefore(container, document.body.firstChild);

        // Pre-compile vectors
        const tStyle = document.createElement('style');
        tStyle.innerHTML = `
            .parallax-layer-1 { background-image: url('${generateHardwareEmoji('❤️', 200, 40)}'); background-size: 200px 200px; }
            .parallax-layer-2 { background-image: url('${generateHardwareEmoji('🎁', 300, 50)}'); background-size: 300px 300px; }
            .parallax-layer-3 { background-image: url('${generateHardwareEmoji('💐', 400, 60)}'); background-size: 400px 400px; }
        `;
        document.head.appendChild(tStyle);
    }

    // ----------------------------------
    // AUDIO ENGINE
    // ----------------------------------
    function initAudio() {
        dom.music = document.getElementById('bg-music');
        dom.musicToggle = document.getElementById('music-toggle');
        
        if (!dom.music) return;
        
        dom.music.volume = 0.05;
        // Aggressively force the browser to decode the MP3 header to RAM immediately
        dom.music.load();
        
        // Exact mayapusheen audio engine lock bypass
        dom.music.play().then(() => {
            state.musicPlaying = true;
            dom.musicToggle.textContent = '🔊';
        }).catch(e => {
            console.warn("Browser blocked autoplay. Awaiting first interaction to unblock 5% volume.", e);
            
            const unlockAudio = () => {
                if (!state.musicPlaying) {
                    dom.music.volume = 0.05;
                    dom.music.play().catch(()=>{});
                    state.musicPlaying = true;
                    dom.musicToggle.textContent = '🔊';
                }
                document.removeEventListener('pointerdown', unlockAudio);
                document.removeEventListener('keydown', unlockAudio);
            };
            
            document.addEventListener('pointerdown', unlockAudio);
            document.addEventListener('keydown', unlockAudio);
        });

        // Click Handler explicitly mapped in JS, dropping inline HTML tags
        dom.musicToggle.addEventListener('click', () => {
            if (state.musicPlaying) {
                dom.music.pause();
                state.musicPlaying = false;
                dom.musicToggle.textContent = '🔇';
            } else {
                dom.music.volume = 0.05;
                dom.music.play();
                state.musicPlaying = true;
                dom.musicToggle.textContent = '🔊';
            }
        });
    }

    // ----------------------------------
    // YES PAGE ENGINE
    // ----------------------------------
    function launchConfettiEngine() {
        if (!window.confetti) return;
        const colors = ['#ff69b4', '#ff1493', '#ff85a2', '#ffb3c1', '#ff0000', '#ff6347', '#fff', '#ffdf00'];
        const duration = 6000;
        const end = Date.now() + duration;

        confetti({ particleCount: 150, spread: 100, origin: { x: 0.5, y: 0.3 }, colors });

        const interval = setInterval(() => {
            if (Date.now() > end) return clearInterval(interval);
            confetti({ particleCount: 40, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors });
            confetti({ particleCount: 40, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors });
        }, 300);
    }

    // ----------------------------------
    // MAIN PAGE ENGINE
    // ----------------------------------
    function initMainPage() {
        dom.yesBtn = document.getElementById('yes-btn');
        dom.noBtn = document.getElementById('no-btn');
        dom.catGif = document.getElementById('cat-gif');
        dom.toast = document.getElementById('tease-toast');
        dom.container = document.querySelector('.container');
        
        // Setup Yes Button Tease
        dom.yesBtn.addEventListener('click', () => {
             if (!state.runawayEnabled) {
                 const msg = config.yesTeases[state.yesTeasedCount % config.yesTeases.length];
                 state.yesTeasedCount++;
                 dom.toast.textContent = msg;
                 dom.toast.classList.add('show');
                 clearTimeout(dom.toast._timer);
                 dom.toast._timer = setTimeout(() => dom.toast.classList.remove('show'), 2500);
                 return;
             }
             
             // --- INSTANT SPA TRANSITION (0ms Audio Gap) ---
             if (dom.noBtn.parentNode) dom.noBtn.remove(); // Force-kill escaping button natively
             
             dom.container.classList.add('yes-container');
             dom.container.innerHTML = `
                <h1 class="yes-title">knew you would say yes!! 🎉</h1>
                <div class="gif-container">
                    <img id="cat-gif" src="https://media.tenor.com/zPtxGi-xH6IAAAAi/pusheen-love.gif" alt="celebrating">
                </div>
                <p class="yes-message">you lowk made me the happiest person ever :D okay i think from now on we can officially call us a couple!!</p>
             `;

             // Spark Confetti
             if (!window.confetti) {
                 const script = document.createElement('script');
                 script.src = "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js";
                 script.onload = launchConfettiEngine;
                 document.head.appendChild(script);
             } else {
                 launchConfettiEngine();
             }
        });

        // Setup No Button Logic
        const runAway = () => {
             const margin = 20;
             const btnW = dom.noBtn.offsetWidth;
             const btnH = dom.noBtn.offsetHeight;
             
             const trueBtnW = Math.min(btnW, window.innerWidth - margin * 2);
             const trueBtnH = Math.min(btnH, window.innerHeight - margin * 2);

             const maxX = Math.max(margin, window.innerWidth - trueBtnW - margin);
             const maxY = Math.max(margin, window.innerHeight - trueBtnH - margin);
             const randomX = Math.max(margin, Math.random() * maxX);
             const randomY = Math.max(margin, Math.random() * maxY);

             if (dom.noBtn.parentNode !== document.body) {
                 document.body.appendChild(dom.noBtn);
             }
             
             dom.noBtn.style.position = 'fixed';
             dom.noBtn.style.width = `${trueBtnW}px`;
             dom.noBtn.style.height = `${trueBtnH}px`;
             dom.noBtn.style.left = `${randomX}px`;
             dom.noBtn.style.top = `${randomY}px`;
             dom.noBtn.style.zIndex = '50';
        };

        dom.noBtn.addEventListener('click', () => {
             state.noClickCount++;
             const idx = Math.min(state.noClickCount, config.noMessages.length - 1);
             dom.noBtn.textContent = config.noMessages[idx];
             
             // Swap GIF
             const gIdx = Math.min(state.noClickCount, config.gifStages.length - 1);
             dom.catGif.style.opacity = '0';
             setTimeout(() => {
                 dom.catGif.src = config.gifStages[gIdx];
                 dom.catGif.style.opacity = '1';
             }, 200);

             dom.container.classList.remove('shake-it');
             void dom.container.offsetWidth; 
             dom.container.classList.add('shake-it');

             if (state.noClickCount >= config.noMessages.length - 1 && !state.runawayEnabled) {
                 state.runawayEnabled = true;
                 dom.noBtn.addEventListener('mouseover', runAway);
                 dom.noBtn.addEventListener('touchstart', runAway, { passive: true });
                 runAway();
             }
        });

        // Initialize Redaction Reveal
        const redactedWords = document.querySelectorAll('.redacted-word');
        let currentRevealIndex = 0;
        redactedWords.forEach((word, index) => {
            const revealHandler = () => {
                if (index === currentRevealIndex) {
                    word.classList.add('revealed');
                    currentRevealIndex++;
                }
            };
            word.addEventListener('mouseenter', revealHandler);
            word.addEventListener('touchstart', revealHandler, { passive: true });
        });
    }

    // ----------------------------------
    // BOOTSTRAP INIT
    // ----------------------------------
    window.addEventListener('DOMContentLoaded', () => {
        injectParallaxLayers();
        initAudio();
        if (state.isYesPage) {
            launchConfettiEngine();
        } else {
            initMainPage();
        }
    });

})();
