document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP plugins
    gsap.registerPlugin(TextPlugin);

    // Elements
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');
    const loader = document.querySelector('.loader-wrapper');
    const loaderText = document.querySelector('.loader-text');
    const loaderProgress = document.querySelector('.loader-progress');
    const frame = document.querySelector('.ultra-frame');
    const video = document.getElementById('bg-video');
    const clock = document.getElementById('real-time');

    // Music Elements
    const playBtn = document.getElementById('play-pause');
    const trackName = document.getElementById('current-track');
    const progressFill = document.querySelector('.p-fill');
    const listItems = document.querySelectorAll('.list-item');
    const visualizerBars = document.querySelectorAll('.visualizer-bar-group span');

    // State
    let isPlaying = false;
    let currentTrack = 0;

    // --- 1. Custom Cursor ---
    window.addEventListener('mousemove', (e) => {
        const { clientX: x, clientY: y } = e;

        gsap.to(cursorDot, { x, y, duration: 0, ease: 'none' });
        gsap.to(cursorOutline, { x: x - 20, y: y - 20, duration: 0.3, ease: 'power2.out' });

        // Frame Tilt Effect
        const xPos = (x / window.innerWidth - 0.5) * 20;
        const yPos = (y / window.innerHeight - 0.5) * 20;
        gsap.to(frame, {
            rotationY: xPos,
            rotationX: -yPos,
            duration: 0.5,
            ease: 'power2.out'
        });
    });

    // --- 2. Entrance Animation ---
    const tl = gsap.timeline();

    tl.to(loaderProgress, { width: '100%', duration: 2, ease: 'power4.inOut' })
        .to(loaderText, { text: "AUTHENTICATED", duration: 0.5 }, "-=0.5")
        .to(loader, { yPercent: -100, duration: 1, ease: 'expo.inOut' })
        .from(frame, { scale: 0.8, opacity: 0, duration: 1.2, ease: 'expo.out' }, "-=0.5")
        .from('.bento-box', {
            opacity: 0,
            y: 30,
            stagger: 0.1,
            duration: 0.8,
            ease: 'back.out(1.7)'
        }, "-=0.8")
        .from('.frame-edge', {
            width: 0, height: 0,
            stagger: 0.1,
            duration: 0.5
        }, "-=0.5");

    // Static text glitch for RONALDO
    gsap.from('#main-name', {
        opacity: 0,
        duration: 0.1,
        repeat: 10,
        yoyo: true,
        onComplete: () => {
            gsap.set('#main-name', { opacity: 1 });
        }
    });

    // --- 3. Music Logic ---
    function togglePlay() {
        isPlaying = !isPlaying;
        if (isPlaying) {
            playBtn.textContent = 'PAUSE';
            playBtn.style.background = '#fff';
            playBtn.style.color = '#000';
            startVisualizer();
            video.play();
        } else {
            playBtn.textContent = 'PLAY';
            playBtn.style.background = 'var(--primary)';
            playBtn.style.color = '#000';
            stopVisualizer();
            video.pause();
        }
    }

    playBtn.addEventListener('click', togglePlay);

    function startVisualizer() {
        gsap.to(visualizerBars, {
            height: () => Math.random() * 25 + 5,
            duration: 0.15,
            repeat: -1,
            yoyo: true,
            stagger: 0.05
        });
    }

    function stopVisualizer() {
        gsap.killTweensOf(visualizerBars);
        gsap.to(visualizerBars, { height: 4, duration: 0.3 });
    }

    // --- 4. Utilities ---
    // Clock
    setInterval(() => {
        const now = new Date();
        clock.textContent = now.toTimeString().split(' ')[0];
    }, 1000);

    // Track Switching
    function changeTrack(index) {
        listItems.forEach(item => item.classList.remove('active'));
        listItems[index].classList.add('active');

        const name = listItems[index].querySelector('.title').textContent;

        gsap.to(trackName, {
            opacity: 0, x: -10, duration: 0.2, onComplete: () => {
                trackName.textContent = name;
                gsap.to(trackName, { opacity: 1, x: 0, duration: 0.2 });
            }
        });

        currentTrack = index;
    }

    listItems.forEach((item, i) => {
        item.addEventListener('click', () => changeTrack(i));
    });

    // Interactive Hover States
    const targets = document.querySelectorAll('button, a, .list-item');
    targets.forEach(t => {
        t.addEventListener('mouseenter', () => {
            gsap.to(cursorOutline, { scale: 1.5, borderColor: '#ff0055', duration: 0.3 });
        });
        t.addEventListener('mouseleave', () => {
            gsap.to(cursorOutline, { scale: 1, borderColor: '#00ff88', duration: 0.3 });
        });
    });
});
