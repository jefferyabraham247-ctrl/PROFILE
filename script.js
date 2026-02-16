document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);

    // Elements
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');
    const loader = document.querySelector('.loader-wrapper');
    const loaderText = document.querySelector('.loader-text');
    const loaderProgress = document.querySelector('.loader-progress');
    const card = document.querySelector('.profile-card');
    const video = document.getElementById('bg-video');
    
    // Music Player Elements
    const playPauseBtn = document.getElementById('play-pause');
    const playIcon = playPauseBtn.querySelector('.play-icon');
    const pauseIcon = playPauseBtn.querySelector('.pause-icon');
    const progressFill = document.querySelector('.progress-fill');
    const volumeSlider = document.getElementById('volume-slider');
    const trackName = document.getElementById('current-track-name');
    const trackItems = document.querySelectorAll('.track-item');
    const visualizerBars = document.querySelectorAll('.bar');

    // State
    let isPlaying = false;
    let currentTrackIndex = 0;

    // --- 1. Custom Cursor ---
    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        // Dot follows instantly
        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        // Outline follow with delay (GSAP)
        gsap.to(cursorOutline, {
            duration: 0.5,
            left: posX,
            top: posY,
            ease: 'power3.out'
        });
    });

    // Cursor hover effects
    const interactiveElements = document.querySelectorAll('button, a, .track-item, input');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            gsap.to(cursorOutline, { scale: 1.5, borderColor: '#00ff88', duration: 0.3 });
            gsap.to(cursorDot, { scale: 2, duration: 0.3 });
        });
        el.addEventListener('mouseleave', () => {
            gsap.to(cursorOutline, { scale: 1, borderColor: '#00ff88', duration: 0.3 });
            gsap.to(cursorDot, { scale: 1, duration: 0.3 });
        });
    });

    // --- 2. Loader & Entrance ---
    const tl = gsap.timeline();

    tl.to(loaderText, { opacity: 1, scale: 1, duration: 1.2, ease: 'back.out(1.7)' })
      .to(loaderProgress, { width: '100%', duration: 1.5, ease: 'power2.inOut' }, '-=0.5')
      .to(loader, { yPercent: -100, duration: 1, ease: 'power4.inOut' })
      .to(card, { opacity: 1, y: 0, rotateX: 0, duration: 1.5, ease: 'expo.out' }, '-=0.3')
      .from('.profile-img-container', { scale: 0, duration: 0.8, ease: 'back.out(1.7)' }, '-=1')
      .from('.name, .tagline', { opacity: 0, y: 20, stagger: 0.2, duration: 0.8 }, '-=0.8')
      .from('.social-btn', { opacity: 0, scale: 0, stagger: 0.1, duration: 0.5, ease: 'back.out(1.7)' }, '-=0.5')
      .from('.music-player, .track-selection', { opacity: 0, y: 30, duration: 0.8 }, '-=0.4');

    // --- 3. 3D Tilt Effect ---
    window.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 1024) return; // Disable on mobile

        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        
        const xPos = (clientX / innerWidth) - 0.5;
        const yPos = (clientY / innerHeight) - 0.5;

        gsap.to(card, {
            duration: 0.5,
            rotationY: xPos * 10,
            rotationX: -yPos * 10,
            ease: 'power2.out'
        });
    });

    // --- 4. Music Player & Visualizer ---
    function togglePlay() {
        isPlaying = !isPlaying;
        if (isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            gsap.to(card, { boxShadow: '0 0 50px rgba(0, 255, 136, 0.2)', duration: 0.5 });
            startVisualizer();
            video.play();
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            gsap.to(card, { boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)', duration: 0.5 });
            stopVisualizer();
            video.pause();
        }
    }

    playPauseBtn.addEventListener('click', togglePlay);

    // Visualizer Logic (Mocked height animation)
    let visualizerInterval;
    function startVisualizer() {
        visualizerInterval = setInterval(() => {
            visualizerBars.forEach(bar => {
                const height = Math.random() * 35 + 5;
                gsap.to(bar, { height: height, duration: 0.15 });
            });
        }, 150);
    }

    function stopVisualizer() {
        clearInterval(visualizerInterval);
        visualizerBars.forEach(bar => {
            gsap.to(bar, { height: 5, duration: 0.5 });
        });
    }

    // Progress Bar Mock
    let progress = 0;
    setInterval(() => {
        if (isPlaying && progress < 100) {
            progress += 0.1;
            progressFill.style.width = `${progress}%`;
        }
    }, 100);

    // --- 5. Track Switching ---
    function switchTrack(index) {
        trackItems.forEach(item => item.classList.remove('active'));
        trackItems[index].classList.add('active');
        
        const newTrackName = trackItems[index].querySelector('.track-name').textContent;
        const newVideoSrc = trackItems[index].dataset.video;

        // Transition name
        gsap.to(trackName, { opacity: 0, x: -20, duration: 0.3, onComplete: () => {
            trackName.textContent = newTrackName;
            gsap.to(trackName, { opacity: 1, x: 0, duration: 0.3 });
        }});

        // Transition video
        gsap.to(video, { opacity: 0, duration: 0.5, onComplete: () => {
            video.src = newVideoSrc;
            video.play();
            gsap.to(video, { opacity: 1, duration: 0.5 });
        }});

        progress = 0;
        progressFill.style.width = '0%';
        currentTrackIndex = index;
    }

    trackItems.forEach((item, index) => {
        item.addEventListener('click', () => switchTrack(index));
    });

    document.getElementById('next').addEventListener('click', () => {
        let nextIndex = (currentTrackIndex + 1) % trackItems.length;
        switchTrack(nextIndex);
    });

    document.getElementById('prev').addEventListener('click', () => {
        let prevIndex = (currentTrackIndex - 1 + trackItems.length) % trackItems.length;
        switchTrack(prevIndex);
    });

});
