const canvas = document.getElementById('lienzoFractal');
const ctx = canvas.getContext('2d');

function dibujarFractal(x, y, longitud, angulo, grosor, nivel, variableAngle) {
    ctx.beginPath();
    ctx.save();
    
    ctx.strokeStyle = '#FFFFFF'; 
    ctx.fillStyle = '#FFFFFF'; 
    ctx.lineWidth = grosor;
    ctx.lineCap = 'round';
    
    ctx.translate(x, y);
    ctx.rotate(angulo);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -longitud);
    ctx.stroke();

    if (nivel === 0) {
        ctx.beginPath();
        ctx.arc(0, -longitud, 3, 0, Math.PI * 2); 
        ctx.fill();
        ctx.restore();
        return;
    }
    
    const nuevaLongitud = longitud * 0.74; 
    const nuevoGrosor = grosor * 0.7; 
    const nuevoNivel = nivel - 1;
    
    dibujarFractal(0, -longitud, nuevaLongitud, variableAngle, nuevoGrosor, nuevoNivel, variableAngle);
    dibujarFractal(0, -longitud, nuevaLongitud, -variableAngle, nuevoGrosor, nuevoNivel, variableAngle);
    ctx.restore();
}

function animar() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const tiempo = Date.now() * 0.001; 
    const factorSinusoidal = Math.sin(tiempo);
    const anguloMin = 0; 
    const anguloMax = 1.047; 
    const anguloAperturaActual = ((factorSinusoidal + 1) / 2) * (anguloMax - anguloMin) + anguloMin;
    const centroX = canvas.width / 2;
    const baseInferiorY = canvas.height - 50;
    const longitudInicial = 150; 
    const anguloInicial = 0; 
    const grosorInicial = 14;
    const totalNiveles = 10; 

    dibujarFractal(centroX, baseInferiorY, longitudInicial, anguloInicial, grosorInicial, totalNiveles, anguloAperturaActual);
    
    requestAnimationFrame(animar);
}

animar();