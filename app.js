import * as THREE from 'three';
import CONFIG from './config.js';

if (typeof window !== 'undefined' && window.__nexora_initialized) {
    console.log('Nexora already initialized — skipping duplicate app.js load.');
} else {
    if (typeof window !== 'undefined') window.__nexora_initialized = true;

    // ── THREE.JS SCENE ────────────────────────────────────────────────
    const container = document.getElementById('threejs-container');
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0.2, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const bluePoint = new THREE.PointLight(0x3b82f6, 4, 20);
    bluePoint.position.set(3, 3, 5);
    scene.add(bluePoint);

    const rimLight = new THREE.PointLight(0x1d4ed8, 2, 15);
    rimLight.position.set(-4, 1, -3);
    scene.add(rimLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 0.6);
    topLight.position.set(0, 8, 5);
    scene.add(topLight);

    // ── AGENT MODEL ───────────────────────────────────────────────────
    const agentGroup = new THREE.Group();

    const armorMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e8, metalness: 0.6, roughness: 0.2 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x1a2030, metalness: 0.8, roughness: 0.3 });
    const glowMat  = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 1.8 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x050a14, roughness: 0.05, metalness: 0.1 });

    // Head (ovoid helmet)
    const headGeom = new THREE.SphereGeometry(1, 40, 40);
    headGeom.scale(1, 1.15, 0.9);
    const head = new THREE.Mesh(headGeom, armorMat);
    agentGroup.add(head);

    // Visor (front dark face panel)
    const visorGeom = new THREE.SphereGeometry(0.91, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.52);
    visorGeom.scale(1, 0.88, 1.08);
    const visor = new THREE.Mesh(visorGeom, visorMat);
    visor.position.z = 0.04;
    visor.rotation.x = -0.12;
    head.add(visor);

    // Eyes — crescent-shaped glowing
    const eyeGeom = new THREE.SphereGeometry(0.1, 16, 8);
    const leftEye = new THREE.Mesh(eyeGeom, glowMat);
    leftEye.scale.set(1.6, 0.45, 0.7);
    leftEye.position.set(-0.32, 0.14, 0.86);
    head.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, glowMat);
    rightEye.scale.set(1.6, 0.45, 0.7);
    rightEye.position.set(0.32, 0.14, 0.86);
    head.add(rightEye);

    // Ear disc / headphone rings
    const earDiscGeom = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 32);
    const leftDisc = new THREE.Mesh(earDiscGeom, armorMat);
    leftDisc.rotation.z = Math.PI / 2;
    leftDisc.position.set(-1.02, 0, 0);
    head.add(leftDisc);

    const rightDisc = new THREE.Mesh(earDiscGeom, armorMat);
    rightDisc.rotation.z = Math.PI / 2;
    rightDisc.position.set(1.02, 0, 0);
    head.add(rightDisc);

    const earRingGeom = new THREE.TorusGeometry(0.18, 0.035, 8, 32);
    const leftEarRing = new THREE.Mesh(earRingGeom, glowMat);
    leftEarRing.position.set(-1.14, 0, 0);
    leftEarRing.rotation.y = Math.PI / 2;
    head.add(leftEarRing);

    const rightEarRing = new THREE.Mesh(earRingGeom, glowMat);
    rightEarRing.position.set(1.14, 0, 0);
    rightEarRing.rotation.y = Math.PI / 2;
    head.add(rightEarRing);

    // Neck
    const neckGeom = new THREE.CylinderGeometry(0.22, 0.32, 0.55, 16);
    const neck = new THREE.Mesh(neckGeom, darkMat);
    neck.position.y = -1.12;
    agentGroup.add(neck);

    // Torso
    const torsoGeom = new THREE.CylinderGeometry(0.75, 0.65, 1.3, 16);
    const torso = new THREE.Mesh(torsoGeom, armorMat);
    torso.position.y = -2.15;
    agentGroup.add(torso);

    // Chest glow triangle
    const chestGlowGeom = new THREE.TorusGeometry(0.18, 0.06, 8, 3);
    const chestGlow = new THREE.Mesh(chestGlowGeom, glowMat);
    chestGlow.position.set(0, -1.75, 0.65);
    chestGlow.rotation.z = Math.PI;
    agentGroup.add(chestGlow);

    // Shoulder pads
    const shoulderGeom = new THREE.SphereGeometry(0.4, 16, 12);
    const leftShoulder = new THREE.Mesh(shoulderGeom, armorMat);
    leftShoulder.position.set(-0.95, -1.7, 0);
    leftShoulder.scale.set(1.1, 0.8, 0.9);
    agentGroup.add(leftShoulder);

    const rightShoulder = new THREE.Mesh(shoulderGeom, armorMat);
    rightShoulder.position.set(0.95, -1.7, 0);
    rightShoulder.scale.set(1.1, 0.8, 0.9);
    agentGroup.add(rightShoulder);

    // Floating orbit ring
    const orbitRingGeom = new THREE.TorusGeometry(2.2, 0.025, 12, 80);
    const orbitRingMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.25 });
    const orbitRing = new THREE.Mesh(orbitRingGeom, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.y = -1.2;
    scene.add(orbitRing);

    // Floating particles
    const particleCount = 60;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleGeo = new THREE.BufferGeometry();
    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.8 + Math.random() * 2.5;
        particlePositions[i * 3]     = Math.cos(angle) * radius;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 4;
        particlePositions[i * 3 + 2] = Math.sin(angle) * radius - 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0x3b82f6, size: 0.04, transparent: true, opacity: 0.6 });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    agentGroup.position.y = -0.3;
    scene.add(agentGroup);

    // ── RESIZE ────────────────────────────────────────────────────────
    const ro = new ResizeObserver(() => {
        if (!container.clientWidth || !container.clientHeight) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
    ro.observe(container);

    // ── INTERACTION ───────────────────────────────────────────────────
    let mouseX = 0;
    let mouseY = 0;
    let talking = false;

    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) - 0.5;
        mouseY = (e.clientY / window.innerHeight) - 0.5;
    });

    // ── ANIMATION LOOP ────────────────────────────────────────────────
    function animate() {
        window.__nexora_animFrame = requestAnimationFrame(animate);
        const t = Date.now() * 0.001;

        agentGroup.position.y = -0.3 + Math.sin(t * 0.8) * 0.12;

        head.rotation.y += (mouseX * 0.5 - head.rotation.y) * 0.08;
        head.rotation.x += (mouseY * 0.25 - head.rotation.x) * 0.08;

        orbitRing.rotation.z = t * 0.2;

        particles.rotation.y = t * 0.05;

        if (!talking && Math.random() < 0.008) {
            leftEye.scale.y = 0.05;
            rightEye.scale.y = 0.05;
            setTimeout(() => {
                leftEye.scale.y = 0.45;
                rightEye.scale.y = 0.45;
            }, 120);
        }

        if (talking) {
            glowMat.emissiveIntensity = 2 + Math.sin(t * 14) * 1;
            head.rotation.z = Math.sin(t * 10) * 0.018;
            const blink = 0.35 + Math.abs(Math.sin(t * 12)) * 0.55;
            leftEye.scale.y = blink;
            rightEye.scale.y = blink;
        } else {
            glowMat.emissiveIntensity = 1.4 + Math.sin(t * 1.5) * 0.4;
        }

        renderer.render(scene, camera);
    }
    animate();

    // ── TTS ───────────────────────────────────────────────────────────
    const ttsAudio = new Audio();

    function speakText(text) {
        const url = `${CONFIG.TTS_API_URL}?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(CONFIG.VOICE_NAME)}`;
        ttsAudio.src = url;
        ttsAudio.playbackRate = CONFIG.SPEECH_SPEED;
        ttsAudio.play().catch(() => {});
        talking = true;
        ttsAudio.onended = () => { talking = false; };
    }

    // ── CHAT UI ───────────────────────────────────────────────────────
    const messagesDiv = document.getElementById('messages');
    const chatInput   = document.getElementById('chat-input');
    const sendBtn     = document.getElementById('send-btn');
    let isRequestInFlight = false;

    const AGENT_AVATAR_SVG = `
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="20" r="20" fill="#0f1929"/>
            <ellipse cx="20" cy="18" rx="9" ry="10" fill="#1a2744"/>
            <ellipse cx="20" cy="18" rx="7" ry="8" fill="#070d1a"/>
            <ellipse cx="16.5" cy="17" rx="2.2" ry="1.1" fill="#3b82f6"/>
            <ellipse cx="23.5" cy="17" rx="2.2" ry="1.1" fill="#3b82f6"/>
            <rect x="16" y="28" width="8" height="3.5" rx="1.75" fill="#1a2744"/>
        </svg>`;

    const USER_AVATAR_SVG = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
        </svg>`;

    function createAgentRow(bubbleHTML, cards = []) {
        const row = document.createElement('div');
        row.className = 'message-row';
        row.innerHTML = `
            <div class="agent-avatar-icon">${AGENT_AVATAR_SVG}</div>
            <div class="message-content">
                ${bubbleHTML ? `<div class="bubble agent-bubble">${bubbleHTML}</div>` : ''}
                ${cards.length ? renderCards(cards) : ''}
            </div>`;
        return row;
    }

    function createUserRow(text) {
        const row = document.createElement('div');
        row.className = 'message-row user-row';
        row.innerHTML = `
            <div class="message-content">
                <div class="bubble user-bubble">${escapeHtml(text)}</div>
            </div>
            <div class="user-avatar-icon">${USER_AVATAR_SVG}</div>`;
        return row;
    }

    function createTypingRow() {
        const row = document.createElement('div');
        row.className = 'message-row typing-row';
        row.id = 'typing-row';
        row.innerHTML = `
            <div class="agent-avatar-icon">${AGENT_AVATAR_SVG}</div>
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>`;
        return row;
    }

    function renderCards(cards) {
        const arrowSVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
        return `<div class="action-cards">${cards.map(c => `
            <button class="action-card" data-query="${escapeAttr(c.title)}">
                <div class="action-card-icon">${c.iconSVG}</div>
                <div class="action-card-text">
                    <div class="action-card-title">${escapeHtml(c.title)}</div>
                    <div class="action-card-subtitle">${escapeHtml(c.subtitle)}</div>
                </div>
                <div class="action-card-arrow">${arrowSVG}</div>
            </button>`).join('')}
        </div>`;
    }

    function escapeHtml(str) {
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function escapeAttr(str) {
        return String(str).replace(/"/g, '&quot;');
    }

    function scrollBottom() {
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    // ── INITIAL GREETING ──────────────────────────────────────────────
    const INITIAL_CARDS = [
        {
            title: 'Create a personalized plan',
            subtitle: "I'll build a plan tailored to your habits and goals.",
            iconSVG: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
        },
        {
            title: 'Optimize your daily routine',
            subtitle: "Let's find what's wasting your time.",
            iconSVG: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`
        },
        {
            title: 'See your productivity insights',
            subtitle: 'Get insights and track what matters.',
            iconSVG: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>`
        }
    ];

    const greeting = createAgentRow('How can I help you grow today?', INITIAL_CARDS);
    messagesDiv.appendChild(greeting);

    // Card click handler (delegated)
    messagesDiv.addEventListener('click', (e) => {
        const card = e.target.closest('.action-card');
        if (!card) return;
        const query = card.dataset.query;
        if (query) handleSend(query);
    });

    // ── AI LOGIC ──────────────────────────────────────────────────────
    function extractReply(payload) {
        if (payload == null) return '';
        if (typeof payload === 'string') return payload.trim();
        if (Array.isArray(payload)) {
            for (const item of payload) { const t = extractReply(item); if (t) return t; }
            return '';
        }
        if (typeof payload === 'object') {
            for (const key of ['reply','text','message','output','body','response','result','answer']) {
                if (key in payload) { const t = extractReply(payload[key]); if (t) return t; }
            }
            for (const v of Object.values(payload)) { const t = extractReply(v); if (t) return t; }
        }
        return '';
    }

    async function getAIResponse(userText) {
        if (isRequestInFlight) return `Please wait while ${CONFIG.AGENT_NAME} finishes thinking.`;
        isRequestInFlight = true;
        sendBtn.disabled = true;
        chatInput.disabled = true;

        const typingRow = createTypingRow();
        messagesDiv.appendChild(typingRow);
        scrollBottom();

        try {
            const res = await fetch(CONFIG.AI_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: userText })
            });
            const data = await res.json().catch(async () => {
                const raw = await res.text();
                console.error('Non-JSON AI response:', raw);
                throw new Error('Invalid JSON response from AI service.');
            });
            const reply = extractReply(data);
            return reply || 'I could not parse the response. Please try again.';
        } catch (e) {
            console.error('AI request failed', e);
            return 'Sorry, I could not reach the AI service. Please check your connection and try again.';
        } finally {
            const tr = document.getElementById('typing-row');
            if (tr) tr.remove();
            isRequestInFlight = false;
            sendBtn.disabled = false;
            chatInput.disabled = false;
        }
    }

    async function handleSend(forcedText = null) {
        const text = (forcedText || chatInput.value).trim();
        if (!text || isRequestInFlight) return;

        if (!forcedText) chatInput.value = '';
        messagesDiv.appendChild(createUserRow(text));
        scrollBottom();

        const reply = await getAIResponse(text);
        messagesDiv.appendChild(createAgentRow(escapeHtml(reply)));
        scrollBottom();
        speakText(reply);
    }

    sendBtn.addEventListener('click', () => handleSend());
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleSend(); }
    });

    // ── SPEECH RECOGNITION ────────────────────────────────────────────
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        let recording = false;
        recognition.onresult = (e) => handleSend(e.results[0][0].transcript);
        recognition.onend = () => { recording = false; };
    }

    // ── CLEANUP ───────────────────────────────────────────────────────
    window.addEventListener('unload', () => {
        if (window.__nexora_animFrame) cancelAnimationFrame(window.__nexora_animFrame);
        window.__nexora_initialized = false;
        ro.disconnect();
    });

    console.log('Nexora initialized.');
}
