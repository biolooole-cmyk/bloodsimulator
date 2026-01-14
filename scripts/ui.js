// UI управління та візуалізація для лабораторного інтерфейсу

let canvas, ctx;
let animationId = null;
let bloodCells = [];
let isAnimated = false;
let animationState = {
    compatible: true,
    time: 0,
    agglutinationProgress: 0,
    stopped: false
};
// emergencyMode управляється через app.js

// Ініціалізація canvas
function initCanvas() {
    canvas = document.getElementById('microscopeCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    
    // Адаптивний розмір canvas
    const container = canvas.parentElement;
    const maxWidth = container.clientWidth - 48;
    const maxHeight = container.clientHeight - 48;
    
    if (maxWidth < canvas.width) {
        canvas.style.width = maxWidth + 'px';
        canvas.style.height = (canvas.height * maxWidth / canvas.width) + 'px';
    }
    
    drawInitialCanvas();
}

// Початковий малюнок canvas
function drawInitialCanvas() {
    if (!ctx || !canvas) return;
    
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const lensRadius = Math.min(width, height) * 0.4;
    
    ctx.clearRect(0, 0, width, height);
    
    // Фон
    ctx.fillStyle = '#fafbfc';
    ctx.fillRect(0, 0, width, height);
    
    // Лінза мікроскопа (світла кола)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Ободок лінзи
    ctx.strokeStyle = '#e1e8ed';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Текст інструкції
    ctx.fillStyle = '#64748b';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Оберіть групи крові для візуалізації', centerX, centerY);
}

// Клас еритроцита для анімації
class Erythrocyte {
    constructor(x, y, radius, compatible) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.compatible = compatible;
        this.vx = (Math.random() - 0.5) * 1.2;
        this.vy = (Math.random() - 0.5) * 1.2;
        this.angle = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.03;
        this.time = Math.random() * Math.PI * 2;
        this.clumpForce = 0;
    }
    
    update(lensCenterX, lensCenterY, lensRadius, time, agglutinationProgress, stopped) {
        this.time += 0.02;
        
        if (this.compatible) {
            // Сумісна кров: плавний рух
            this.x += this.vx;
            this.y += this.vy;
            this.angle += this.rotationSpeed;
            
            // Невелике хвилювання для реалістичності
            this.x += Math.sin(this.time) * 0.3;
            this.y += Math.cos(this.time * 1.3) * 0.3;
            
            // Відбивання від країв лінзи
            const dx = this.x - lensCenterX;
            const dy = this.y - lensCenterY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist + this.radius > lensRadius - 5) {
                const angle = Math.atan2(dy, dx);
                this.vx = -Math.cos(angle) * 1.2;
                this.vy = -Math.sin(angle) * 1.2;
                this.x = lensCenterX + Math.cos(angle) * (lensRadius - this.radius - 5);
                this.y = lensCenterY + Math.sin(angle) * (lensRadius - this.radius - 5);
            }
        } else {
            // Несумісна кров: аглютинація
            if (stopped) {
                // Після зупинки - клітини залишаються в кластерах
                return;
            }
            
            // На початку - хаотичний рух
            this.vx *= 1.05 + agglutinationProgress * 0.5;
            this.vy *= 1.05 + agglutinationProgress * 0.5;
            
            // Додаємо випадкові сили
            this.vx += (Math.random() - 0.5) * 2 * agglutinationProgress;
            this.vy += (Math.random() - 0.5) * 2 * agglutinationProgress;
            
            // Сила зближення (аглютинація)
            this.clumpForce += agglutinationProgress * 0.02;
            const toCenterX = lensCenterX - this.x;
            const toCenterY = lensCenterY - this.y;
            const toCenterDist = Math.sqrt(toCenterX * toCenterX + toCenterY * toCenterY);
            
            if (toCenterDist > 0) {
                this.vx += (toCenterX / toCenterDist) * this.clumpForce * 0.5;
                this.vy += (toCenterY / toCenterDist) * this.clumpForce * 0.5;
            }
            
            // Зменшення швидкості з часом (клітини злипаються)
            this.vx *= (1 - agglutinationProgress * 0.1);
            this.vy *= (1 - agglutinationProgress * 0.1);
            
            this.x += this.vx;
            this.y += this.vy;
            this.angle += this.rotationSpeed * (1 + agglutinationProgress * 2);
        }
        
        // Обмеження в межах лінзи
        const dx = this.x - lensCenterX;
        const dy = this.y - lensCenterY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist + this.radius > lensRadius - 5) {
            const angle = Math.atan2(dy, dx);
            this.x = lensCenterX + Math.cos(angle) * (lensRadius - this.radius - 5);
            this.y = lensCenterY + Math.sin(angle) * (lensRadius - this.radius - 5);
        }
    }
    
    draw(glowColor) {
        // Еритроцит має форму вдавленого диска (двоувігнута форма)
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Основний градієнт
        const gradient = ctx.createRadialGradient(
            -this.radius * 0.3, 
            -this.radius * 0.3, 
            0, 
            0, 
            0, 
            this.radius
        );
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(0.5, '#dc2626');
        gradient.addColorStop(1, '#991b1b');
        
        // Зовнішнє світіння (залежно від сумісності)
        if (glowColor) {
            ctx.shadowColor = glowColor;
            ctx.shadowBlur = 15;
        }
        
        // Основний еліпс (еритроцит)
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius, this.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Вдавлення в центрі (характерна форма еритроцита)
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.ellipse(-this.radius * 0.2, -this.radius * 0.2, this.radius * 0.5, this.radius * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Додаткове вдавлення
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.ellipse(-this.radius * 0.15, -this.radius * 0.15, this.radius * 0.3, this.radius * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
        ctx.shadowBlur = 0;
    }
}

// Візуалізація сумісності з анімацією
function visualizeCompatibility(donorGroup, recipientGroup, compatible) {
    if (!ctx || !donorGroup || !recipientGroup) {
        stopAnimation();
        drawInitialCanvas();
        return;
    }
    
    // Зупиняємо попередню анімацію
    stopAnimation();
    
    // Створюємо еритроцити
    bloodCells = [];
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const lensRadius = Math.min(width, height) * 0.4;
    
    // Створюємо еритроцити всередині лінзи
    const cellCount = 25;
    for (let i = 0; i < cellCount; i++) {
        // Випадкове розміщення всередині лінзи
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * (lensRadius - 30);
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        const radius = 12 + Math.random() * 8;
        
        bloodCells.push(new Erythrocyte(x, y, radius, compatible));
    }
    
    // Ініціалізація стану анімації
    animationState = {
        compatible: compatible,
        time: 0,
        agglutinationProgress: 0,
        stopped: false
    };
    
    // Запускаємо анімацію
    startAnimation(compatible, lensRadius, centerX, centerY, false);
}

// Миттєва аглютинація для екстреного режиму
function visualizeCompatibilityInstant(donorGroup, recipientGroup, compatible) {
    if (!ctx || !donorGroup || !recipientGroup) {
        stopAnimation();
        drawInitialCanvas();
        return;
    }
    
    // Зупиняємо попередню анімацію
    stopAnimation();
    
    // Створюємо еритроцити
    bloodCells = [];
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const lensRadius = Math.min(width, height) * 0.4;
    
    // Створюємо еритроцити всередині лінзи
    const cellCount = 25;
    for (let i = 0; i < cellCount; i++) {
        // Випадкове розміщення всередині лінзи
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * (lensRadius - 30);
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        const radius = 12 + Math.random() * 8;
        
        bloodCells.push(new Erythrocyte(x, y, radius, compatible));
    }
    
    // Ініціалізація стану анімації (миттєва аглютинація)
    animationState = {
        compatible: compatible,
        time: 0,
        agglutinationProgress: 0.5, // Починаємо з напівпрогресу
        stopped: false
    };
    
    // Запускаємо анімацію з миттєвою аглютинацією
    startAnimation(compatible, lensRadius, centerX, centerY, true);
}

// Запуск анімації
function startAnimation(compatible, lensRadius, centerX, centerY, instant = false) {
    if (isAnimated) return;
    isAnimated = true;
    if (!instant) {
        animationState.time = 0;
    }
    
    function animate() {
        if (!isAnimated || !canvas || !ctx) return;
        
        const width = canvas.width;
        const height = canvas.height;
        
        animationState.time += 1;
        
        // Для несумісної крові: прогрес аглютинації
        if (!compatible) {
            if (instant) {
                // Миттєва аглютинація (екстрений режим)
                animationState.agglutinationProgress = Math.min(1, 0.5 + animationState.time / 60);
                animationState.stopped = animationState.time > 90;
            } else {
                // Перші 2 секунди - хаотичний рух
                if (animationState.time < 120) {
                    animationState.agglutinationProgress = animationState.time / 120;
                } else if (animationState.time < 180) {
                    // Наступні 1.5 секунди - сповільнення
                    animationState.agglutinationProgress = 1;
                    animationState.stopped = animationState.time > 150;
                } else {
                    // Зупинка
                    animationState.stopped = true;
                }
            }
        }
        
        // Очищення canvas
        ctx.fillStyle = '#fafbfc';
        ctx.fillRect(0, 0, width, height);
        
        // Фон лінзи з ефектом світіння
        if (compatible) {
            // Зелене світіння для сумісної крові
            const glowGradient = ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, lensRadius
            );
            glowGradient.addColorStop(0, 'rgba(16, 185, 129, 0.15)');
            glowGradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Темно-червоне/жовте світіння для несумісної крові
            const glowIntensity = Math.min(1, animationState.agglutinationProgress);
            const glowGradient = ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, lensRadius
            );
            glowGradient.addColorStop(0, `rgba(239, 68, 68, ${0.3 * glowIntensity})`);
            glowGradient.addColorStop(0.5, `rgba(245, 158, 11, ${0.2 * glowIntensity})`);
            glowGradient.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Лінза мікроскопа
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Ободок лінзи
        ctx.strokeStyle = compatible ? '#10b981' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Оновлення та малювання еритроцитів
        const glowColor = compatible ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.8)';
        
        bloodCells.forEach(cell => {
            cell.update(centerX, centerY, lensRadius, animationState.time, animationState.agglutinationProgress, animationState.stopped);
            cell.draw(glowColor);
        });
        
        // Статусний текст
        ctx.fillStyle = compatible ? '#10b981' : '#ef4444';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        
        if (compatible) {
            ctx.fillText('Сумісна кров. Переливання успішне.', centerX, height - 20);
        } else {
            ctx.fillText('Аглютинація! Несумісна кров. Смертельна небезпека.', centerX, height - 20);
        }
        
        animationId = requestAnimationFrame(animate);
    }
    
    animate();
}

// Зупинка анімації
function stopAnimation() {
    isAnimated = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    bloodCells = [];
    animationState = {
        compatible: true,
        time: 0,
        agglutinationProgress: 0,
        stopped: false
    };
}

// Оновлення відображення вибору донора (тільки DOM, без збереження стану)
function updateDonorDisplay(group, rh) {
    const displayText = group && rh ? group + rh : '—';
    const displayElement = document.getElementById('donorValue');
    if (displayElement) {
        displayElement.textContent = displayText;
    }
}

// Оновлення відображення вибору реципієнта (тільки DOM, без збереження стану)
function updateRecipientDisplay(group, rh) {
    const displayText = group && rh ? group + rh : '—';
    const displayElement = document.getElementById('recipientValue');
    if (displayElement) {
        displayElement.textContent = displayText;
    }
}

// Оновлення відображення сумісності (приймає параметри з app.js - single source of truth)
function updateCompatibilityDisplay(donorGroup, recipientGroup) {
    // У екстреному режимі не показуємо підказки сумісності
    if (window.emergencyMode) {
        return;
    }
    
    const statusElement = document.getElementById('compatibilityStatus');
    const explanationElement = document.getElementById('educationalExplanation');
    const explanationContent = document.getElementById('explanationContent');
    
    if (!statusElement) return;
    
    if (!donorGroup || !recipientGroup) {
        statusElement.className = 'compatibility-status';
        statusElement.querySelector('.status-text').textContent = 'Оберіть групи крові для перевірки сумісності';
        
        // Приховуємо пояснення
        if (explanationElement) {
            explanationElement.style.display = 'none';
        }
        
        stopAnimation();
        drawInitialCanvas();
        return;
    }
    
    const result = checkCompatibility(recipientGroup, donorGroup);
    
    if (!result) {
        return;
    }
    
    // Візуалізація на canvas
    visualizeCompatibility(donorGroup, recipientGroup, result.compatible);
    
    // Оновлення статусу
    if (result.compatible) {
        statusElement.className = 'compatibility-status compatible';
        statusElement.querySelector('.status-text').textContent = 'Сумісні: ' + result.reason;
    } else {
        statusElement.className = 'compatibility-status incompatible';
        statusElement.querySelector('.status-text').textContent = 'Несумісні: ' + result.reason;
    }
    
    // Показуємо освітнє пояснення
    if (explanationElement && explanationContent && typeof generateEducationalExplanation === 'function') {
        const explanation = generateEducationalExplanation(recipientGroup, donorGroup, result);
        if (explanation) {
            explanationContent.textContent = explanation;
            explanationElement.style.display = 'block';
        } else {
            explanationElement.style.display = 'none';
        }
    }
}

// Скидання вибору (тільки UI, стан керується в app.js)
function resetSelection() {
    // Скидання кнопок
    document.querySelectorAll('.lab-panel-left .group-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.lab-panel-left .rh-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.lab-panel-right .group-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.lab-panel-right .rh-btn').forEach(btn => btn.classList.remove('active'));
    
    // Оновлення відображення (без стану)
    updateDonorDisplay(null, null);
    updateRecipientDisplay(null, null);
}

// Функція setEmergencyMode видалена - emergencyMode керується через window.emergencyMode в app.js
