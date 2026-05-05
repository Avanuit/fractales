const canvas = document.getElementById('lienzoFractal');
const ctx = canvas.getContext('2d');

function dibujarRama(x, y, longitud, angulo, grosor, nivel) {
    ctx.beginPath();
    ctx.save();
    ctx.strokeStyle = '#462b07'; 
    ctx.lineWidth = grosor;
    ctx.lineCap = 'round';
    ctx.translate(x, y);
    ctx.rotate(angulo);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -longitud);
    ctx.stroke();
    
    if (nivel === 0) {
        ctx.beginPath();
        ctx.arc(0, -longitud, 5, 0, Math.PI * 2); 
        ctx.fillStyle = '#ec7de3'; 
        ctx.fill();
        ctx.restore();
        return;
    }
    
    const Longitud = longitud * 0.65; 
    const Grosor = grosor * 0.7;
    const anguloApertura = 0.6; 

    dibujarRama(0, -longitud, Longitud, anguloApertura, Grosor, nivel - 1);
    dibujarRama(0, -longitud, Longitud, 0, Grosor, nivel - 1);
    dibujarRama(0, -longitud, Longitud, -anguloApertura, Grosor, nivel - 1);
    
    ctx.restore();
}

const centroX = canvas.width / 2;
const baseInferiorY = canvas.height - 50;
const longitudInicial = 150; 
const anguloInicial = 0; 
const grosorInicial = 10;
const totalNiveles = 6; 

dibujarRama(centroX, baseInferiorY, longitudInicial, anguloInicial, grosorInicial, totalNiveles);