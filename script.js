const fichas = document.querySelectorAll('.ficha');
const zonaMar = document.getElementById('zona-mar');
const zonaSuelo = document.getElementById('zona-suelo');
const feedback = document.getElementById('mensaje-feedback');
const barraMar = document.getElementById('barra-mar');
const barraSuelo = document.getElementById('barra-suelo');
const pantallaFin = document.getElementById('pantalla-fin');
const pantallaInicio = document.getElementById('pantalla-inicio');
const btnSonido = document.getElementById('btn-sonido');
const btnMusica = document.getElementById('btn-musica');

let sonidoActivado = true;
let musicaActivada = false;
let loopMusica = null;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// 1. Sonidos de efectos (Acierto, Error, Fin)
function reproducir(tipo) {
    if (!sonidoActivado) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (tipo === 'correcto') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (tipo === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
    } else if (tipo === 'victoria') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.setValueAtTime(600, now + 0.2);
        osc.frequency.setValueAtTime(800, now + 0.4);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
    } else if (tipo === 'derrota') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.6);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
    }
}

// 2. Música Ambiental de Fondo (Bucle de notas suaves estilo arcade)
function iniciarMusicaFondo() {
    if (loopMusica) return;
    const notas = [261.63, 329.63, 392.00, 523.25]; // Acorde relajante
    let index = 0;

    loopMusica = setInterval(() => {
        if (!musicaActivada) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        osc.frequency.setValueAtTime(notas[index], now);
        gain.gain.setValueAtTime(0.02, now); // Volumen bajo para que sea ambiental
        gain.gain.linearRampToValueAtTime(0, now + 0.8);

        osc.start(now);
        osc.stop(now + 0.8);

        index = (index + 1) % notas.length;
    }, 1000); // Toca una nota cada 1 segundo
}

window.toggleSonido = function() {
    sonidoActivado = !sonidoActivado;
    btnSonido.innerText = sonidoActivado ? '🔊 Efectos' : '🔇 Mudo';
    btnSonido.style.background = sonidoActivado ? '#546e7a' : '#c62828';
};

window.toggleMusica = function() {
    musicaActivada = !musicaActivada;
    btnMusica.innerText = musicaActivada ? '🎵 Música: ON' : '🎵 Música: OFF';
    btnMusica.style.background = musicaActivada ? '#2e7d32' : '#546e7a';
};

window.iniciarJuego = function() {
    pantallaInicio.classList.add('oculto');
    if (audioCtx.state === 'suspended') audioCtx.resume();
    musicaActivada = true;
    iniciarMusicaFondo();
    // Actualiza visualmente el botón de música
    if(btnMusica) {
        btnMusica.innerText = '🎵 Música: ON';
        btnMusica.style.background = '#2e7d32';
    }
};

let saludMar = 30;
let saludSuelo = 30;
let fichaActiva = null;
let isDragging = false;
let offsetX, offsetY;
let startX, startY; 

fichas.forEach(ficha => {
    ficha.dataset.initLeft = ficha.style.left;
    ficha.dataset.initTop = ficha.style.top;
    ficha.addEventListener('touchstart', iniciarArrastre, { passive: false });
    ficha.addEventListener('mousedown', iniciarArrastre);
    ficha.ondragstart = () => false; 
});

document.addEventListener('touchmove', mover, { passive: false });
document.addEventListener('mousemove', mover);
document.addEventListener('touchend', soltar);
document.addEventListener('mouseup', soltar);

function iniciarArrastre(e) {
    if (e.target.classList.contains('ficha')) {
        isDragging = true;
        fichaActiva = e.target;
        startX = fichaActiva.style.left;
        startY = fichaActiva.style.top;
        const rect = fichaActiva.getBoundingClientRect();
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        offsetX = clientX - rect.left;
        offsetY = clientY - rect.top;
        fichaActiva.style.zIndex = 100; 
        fichaActiva.style.cursor = 'grabbing';
        fichaActiva.style.background = '#37474f'; 
    }
}

function mover(e) {
    if (!isDragging || !fichaActiva) return;
    e.preventDefault(); 
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    fichaActiva.style.left = (clientX - offsetX) + 'px';
    fichaActiva.style.top = (clientY - offsetY) + 'px';
}

function soltar(e) {
    if (!isDragging || !fichaActiva) return;
    isDragging = false;
    fichaActiva.style.cursor = 'grab';
    fichaActiva.style.background = '#546e7a'; 

    const rectFicha = fichaActiva.getBoundingClientRect();
    const rectMar = zonaMar.getBoundingClientRect();
    const rectSuelo = zonaSuelo.getBoundingClientRect();
    
    let colisionMar = (rectFicha.left < rectMar.right && rectFicha.right > rectMar.left && rectFicha.top < rectMar.bottom && rectFicha.bottom > rectMar.top);
    let colisionSuelo = (rectFicha.left < rectSuelo.right && rectFicha.right > rectSuelo.left && rectFicha.top < rectSuelo.bottom && rectFicha.bottom > rectSuelo.top);
    let tipo = fichaActiva.getAttribute('data-tipo');
    let nombreFicha = fichaActiva.innerText;

    if (colisionMar) {
        if (tipo === 'azul') {
            saludMar = Math.min(100, saludMar + 15);
            feedback.innerHTML = `¡Bien! ${nombreFicha} es biotecnología azul.`;
            reproducir('correcto');
            fichaActiva.style.display = 'none';
        } else if (tipo === 'marron') {
            feedback.innerHTML = `Error: ${nombreFicha} pertenece al suelo árido.`;
            reproducir('error');
            devolverFicha();
        } else if (tipo === 'trampa') {
            saludMar = Math.max(0, saludMar - 20);
            feedback.innerHTML = `¡Contaminación! ${nombreFicha} daña el mar.`;
            reproducir('error');
            fichaActiva.style.display = 'none';
        }
    } else if (colisionSuelo) {
        if (tipo === 'marron') {
            saludSuelo = Math.min(100, saludSuelo + 15);
            feedback.innerHTML = `¡Bien! ${nombreFicha} es biotecnología marrón.`;
            reproducir('correcto');
            fichaActiva.style.display = 'none';
        } else if (tipo === 'azul') {
            feedback.innerHTML = `Error: ${nombreFicha} necesita agua para vivir.`;
            reproducir('error');
            devolverFicha();
        } else if (tipo === 'trampa') {
            saludSuelo = Math.max(0, saludSuelo - 20);
            feedback.innerHTML = `¡Deterioro! ${nombreFicha} arruinó el terreno.`;
            reproducir('error');
            fichaActiva.style.display = 'none';
        }
    } else {
        devolverFicha(); 
    }

    barraMar.style.width = saludMar + '%';
    barraSuelo.style.width = saludSuelo + '%';
    fichaActiva.style.zIndex = 10;
    fichaActiva = null;

    evaluarFinDeJuego();
}

function devolverFicha() {
    fichaActiva.style.left = startX;
    fichaActiva.style.top = startY;
}

function evaluarFinDeJuego() {
    let fichasActivas = Array.from(fichas).filter(f => f.style.display !== 'none').length;

    if (saludMar <= 0 || saludSuelo <= 0) {
        mostrarModal("¡Ecosistema Colapsado!", "Se tomaron malas decisiones. La región no se recuperó.", 'derrota');
    } else if (saludMar >= 100 && saludSuelo >= 100) {
        mostrarModal("¡Misión Cumplida!", "¡Excelente trabajo! Has restaurado todo el ecosistema.", 'victoria');
    } else if (fichasActivas === 0) {
        mostrarModal("¡Recursos Agotados!", "Te quedaste sin opciones y el ecosistema no alcanzó el 100%.", 'derrota');
    }
}

function mostrarModal(titulo, texto, tipoSonido) {
    document.getElementById('titulo-fin').innerText = titulo;
    document.getElementById('texto-fin').innerText = texto;
    pantallaFin.classList.remove('oculto');
    reproducir(tipoSonido);
}

window.reiniciarJuego = function() {
    saludMar = 30;
    saludSuelo = 30;
    barraMar.style.width = '30%';
    barraSuelo.style.width = '30%';
    feedback.innerHTML = "¡Identifica la biotecnología correcta!";
    
    fichas.forEach(ficha => {
        ficha.style.display = 'flex';
        ficha.style.left = ficha.dataset.initLeft;
        ficha.style.top = ficha.dataset.initTop;
    });
    
    pantallaFin.classList.add('oculto');
};