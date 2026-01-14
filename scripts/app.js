// Головний файл додатку - ініціалізація та координація

let selectedDonorGroup = null;
let selectedDonorRh = null;
let selectedRecipientGroup = null;
let selectedRecipientRh = null;

// Змінні для екстреного режиму (глобальні для доступу з ui.js)
window.emergencyMode = false;
let emergencyTimer = null;
let emergencyTimeLeft = 10;
let emergencyRecipientGroup = null;
let emergencyRecipientRh = null;

// Ініціалізація додатку після завантаження DOM
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

// Ініціалізація додатку
function initApp() {
    // Ініціалізація canvas
    if (typeof initCanvas === 'function') {
        initCanvas();
    }
    
    // Додавання обробників подій для кнопок донора (ліва панель)
    const donorGroupButtons = document.querySelectorAll('.lab-panel-left .group-btn');
    donorGroupButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (window.emergencyMode) {
                // В екстреному режимі перевіряємо вибір одразу
                const group = this.dataset.group;
                selectedDonorGroup = group;
                
                donorGroupButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                if (typeof updateDonorDisplay === 'function') {
                    updateDonorDisplay(selectedDonorGroup, selectedDonorRh);
                }
                
                // Перевіряємо якщо обидва вибрані
                if (selectedDonorGroup && selectedDonorRh) {
                    checkEmergencySelection();
                }
            } else {
                const group = this.dataset.group;
                selectedDonorGroup = group;
                
                donorGroupButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                if (typeof updateDonorDisplay === 'function') {
                    updateDonorDisplay(selectedDonorGroup, selectedDonorRh);
                }
                
                // Оновлюємо відображення сумісності
                if (!window.emergencyMode && selectedDonorGroup && selectedDonorRh && selectedRecipientGroup && selectedRecipientRh) {
                    const donorGroup = selectedDonorGroup + selectedDonorRh;
                    const recipientGroup = selectedRecipientGroup + selectedRecipientRh;
                    if (typeof updateCompatibilityDisplay === 'function') {
                        updateCompatibilityDisplay(donorGroup, recipientGroup);
                    }
                }
            }
        });
    });
    
    const donorRhButtons = document.querySelectorAll('.lab-panel-left .rh-btn');
    donorRhButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (window.emergencyMode) {
                // В екстреному режимі перевіряємо вибір одразу
                const rh = this.dataset.rh;
                selectedDonorRh = rh;
                
                donorRhButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                if (typeof updateDonorDisplay === 'function') {
                    updateDonorDisplay(selectedDonorGroup, selectedDonorRh);
                }
                
                // Перевіряємо якщо обидва вибрані
                if (selectedDonorGroup && selectedDonorRh) {
                    checkEmergencySelection();
                }
            } else {
                const rh = this.dataset.rh;
                selectedDonorRh = rh;
                
                donorRhButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                if (typeof updateDonorDisplay === 'function') {
                    updateDonorDisplay(selectedDonorGroup, selectedDonorRh);
                }
                
                // Оновлюємо відображення сумісності
                if (!window.emergencyMode && selectedDonorGroup && selectedDonorRh && selectedRecipientGroup && selectedRecipientRh) {
                    const donorGroup = selectedDonorGroup + selectedDonorRh;
                    const recipientGroup = selectedRecipientGroup + selectedRecipientRh;
                    if (typeof updateCompatibilityDisplay === 'function') {
                        updateCompatibilityDisplay(donorGroup, recipientGroup);
                    }
                }
            }
        });
    });
    
    // Додавання обробників подій для кнопок реципієнта (права панель)
    const recipientGroupButtons = document.querySelectorAll('.lab-panel-right .group-btn');
    recipientGroupButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!window.emergencyMode) {
                const group = this.dataset.group;
                selectedRecipientGroup = group;
                
                recipientGroupButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                if (typeof updateRecipientDisplay === 'function') {
                    updateRecipientDisplay(selectedRecipientGroup, selectedRecipientRh);
                }
            }
        });
    });
    
    const recipientRhButtons = document.querySelectorAll('.lab-panel-right .rh-btn');
    recipientRhButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!window.emergencyMode) {
                const rh = this.dataset.rh;
                selectedRecipientRh = rh;
                
                recipientRhButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                if (typeof updateRecipientDisplay === 'function') {
                    updateRecipientDisplay(selectedRecipientGroup, selectedRecipientRh);
                }
            }
        });
    });
    
    // Обробка кнопки "Провести переливання"
    const transfuseBtn = document.getElementById('transfuseBtn');
    if (transfuseBtn) {
        transfuseBtn.addEventListener('click', function() {
            if (window.emergencyMode) return; // Блокуємо в екстреному режимі
            
            if (!selectedDonorGroup || !selectedDonorRh || !selectedRecipientGroup || !selectedRecipientRh) {
                // Показуємо повідомлення в статусі
                const statusElement = document.getElementById('compatibilityStatus');
                if (statusElement) {
                    statusElement.className = 'compatibility-status';
                    statusElement.style.display = 'flex';
                    const statusText = statusElement.querySelector('.status-text');
                    if (statusText) {
                        statusText.textContent = 'Будь ласка, оберіть групи крові донора та реципієнта';
                    }
                }
                return;
            }
            
            const donorGroup = selectedDonorGroup + selectedDonorRh;
            const recipientGroup = selectedRecipientGroup + selectedRecipientRh;
            const result = checkCompatibility(recipientGroup, donorGroup);
            
            if (result) {
                // Візуалізація результатів
                if (typeof updateCompatibilityDisplay === 'function') {
                    // Оновлюємо відображення донора та реципієнта
                    if (typeof updateDonorDisplay === 'function') {
                        updateDonorDisplay(selectedDonorGroup, selectedDonorRh);
                    }
                    if (typeof updateRecipientDisplay === 'function') {
                        updateRecipientDisplay(selectedRecipientGroup, selectedRecipientRh);
                    }
                    // Оновлюємо відображення сумісності (передаємо поточний стан як параметри)
                    updateCompatibilityDisplay(donorGroup, recipientGroup);
                } else if (typeof visualizeCompatibility === 'function') {
                    // Якщо updateCompatibilityDisplay недоступний, використовуємо прямий виклик
                    visualizeCompatibility(donorGroup, recipientGroup, result.compatible);
                }
            }
        });
    }
    
    // Обробка кнопки "Екстрена ситуація"
    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
        emergencyBtn.addEventListener('click', function() {
            if (window.emergencyMode) {
                // Якщо вже в режимі - виходимо
                resetEmergencyMode();
            } else {
                // Запускаємо екстрений режим
                startEmergencyMode();
            }
        });
    }
    
    // Обробка кнопки "Скинути експеримент"
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            resetEmergencyMode();
            selectedDonorGroup = null;
            selectedDonorRh = null;
            selectedRecipientGroup = null;
            selectedRecipientRh = null;
            
            // Оновлюємо UI
            if (typeof updateDonorDisplay === 'function') {
                updateDonorDisplay(null, null);
            }
            if (typeof updateRecipientDisplay === 'function') {
                updateRecipientDisplay(null, null);
            }
            if (typeof updateCompatibilityDisplay === 'function') {
                updateCompatibilityDisplay(null, null);
            }
            
            if (typeof resetSelection === 'function') {
                resetSelection();
            }
        });
    }
    
    // Адаптація canvas при зміні розміру вікна
    window.addEventListener('resize', function() {
        if (typeof initCanvas === 'function') {
            initCanvas();
            if (!window.emergencyMode && selectedDonorGroup && selectedDonorRh && selectedRecipientGroup && selectedRecipientRh) {
                const donorGroup = selectedDonorGroup + selectedDonorRh;
                const recipientGroup = selectedRecipientGroup + selectedRecipientRh;
                const result = checkCompatibility(recipientGroup, donorGroup);
                if (result && typeof visualizeCompatibility === 'function') {
                    visualizeCompatibility(donorGroup, recipientGroup, result.compatible);
                }
            }
        }
    });
}

// Запуск екстреного режиму
function startEmergencyMode() {
    if (window.emergencyMode) return;
    
    window.emergencyMode = true;
    emergencyTimeLeft = 10;
    selectedDonorGroup = null;
    selectedDonorRh = null;
    
    // Генеруємо випадкову групу крові реципієнта
    const groups = ['O', 'A', 'B', 'AB'];
    const rhFactors = ['+', '-'];
    emergencyRecipientGroup = groups[Math.floor(Math.random() * groups.length)];
    emergencyRecipientRh = rhFactors[Math.floor(Math.random() * rhFactors.length)];
    
    // Встановлюємо вибрану групу реципієнта (блоковано)
    selectedRecipientGroup = emergencyRecipientGroup;
    selectedRecipientRh = emergencyRecipientRh;
    
    // Оновлюємо відображення реципієнта через UI функцію для синхронізації
    if (typeof updateRecipientDisplay === 'function') {
        updateRecipientDisplay(emergencyRecipientGroup, emergencyRecipientRh);
    } else {
        // Fallback якщо функція недоступна
        const recipientDisplay = document.getElementById('recipientValue');
        if (recipientDisplay) {
            recipientDisplay.textContent = emergencyRecipientGroup + emergencyRecipientRh;
        }
    }
    
    // Встановлюємо кнопки реципієнта як активні (тільки для показу)
    const recipientGroupButtons = document.querySelectorAll('.lab-panel-right .group-btn');
    const recipientRhButtons = document.querySelectorAll('.lab-panel-right .rh-btn');
    
    recipientGroupButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.disabled = true;
        btn.style.opacity = '0.6';
        btn.style.cursor = 'not-allowed';
        if (btn.dataset.group === emergencyRecipientGroup) {
            btn.classList.add('active');
        }
    });
    
    recipientRhButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.disabled = true;
        btn.style.opacity = '0.6';
        btn.style.cursor = 'not-allowed';
        if (btn.dataset.rh === emergencyRecipientRh) {
            btn.classList.add('active');
        }
    });
    
    // Скидаємо вибір донора через UI функцію для синхронізації
    if (typeof updateDonorDisplay === 'function') {
        updateDonorDisplay(null, null);
    } else {
        // Fallback якщо функція недоступна
        const donorDisplay = document.getElementById('donorValue');
        if (donorDisplay) {
            donorDisplay.textContent = '—';
        }
    }
    
    const donorGroupButtons = document.querySelectorAll('.lab-panel-left .group-btn');
    const donorRhButtons = document.querySelectorAll('.lab-panel-left .rh-btn');
    donorGroupButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    });
    donorRhButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    });
    
    // Показуємо таймер
    const timerElement = document.getElementById('emergencyTimer');
    if (timerElement) {
        timerElement.style.display = 'block';
    }
    
    // Приховуємо статус сумісності
    const statusElement = document.getElementById('compatibilityStatus');
    if (statusElement) {
        statusElement.style.display = 'none';
    }
    
    // Очищаємо canvas
    if (typeof stopAnimation === 'function') {
        stopAnimation();
    }
    if (typeof drawInitialCanvas === 'function') {
        drawInitialCanvas();
    }
    
    // Оновлюємо текст кнопки
    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
        emergencyBtn.textContent = 'Скасувати екстрену ситуацію';
    }
    
    // Запускаємо таймер
    startEmergencyTimer();
}

// Запуск таймера екстреної ситуації
function startEmergencyTimer() {
    const timerDisplay = document.getElementById('timerDisplay');
    if (!timerDisplay) return;
    
    function updateTimer() {
        if (!window.emergencyMode) return;
        
        timerDisplay.textContent = emergencyTimeLeft;
        
        // Додаємо візуальний ефект при малому часі
        if (emergencyTimeLeft <= 3) {
            timerDisplay.classList.add('timer-critical');
        } else {
            timerDisplay.classList.remove('timer-critical');
        }
        
        if (emergencyTimeLeft <= 0) {
            // Час вийшов - перевіряємо вибір
            checkEmergencySelection();
        } else {
            emergencyTimeLeft--;
            emergencyTimer = setTimeout(updateTimer, 1000);
        }
    }
    
    updateTimer();
}

// Перевірка вибору в екстреному режимі
function checkEmergencySelection() {
    if (!window.emergencyMode) return;
    
    // Зупиняємо таймер
    if (emergencyTimer) {
        clearTimeout(emergencyTimer);
        emergencyTimer = null;
    }
    
    if (!selectedDonorGroup || !selectedDonorRh) {
        // Не вибрано донора - показуємо аглютинацію
        showEmergencyFailure('Час вийшов! Не вибрано групу крові донора.');
        return;
    }
    
    const donorGroup = selectedDonorGroup + selectedDonorRh;
    const recipientGroup = emergencyRecipientGroup + emergencyRecipientRh;
    const result = checkCompatibility(recipientGroup, donorGroup);
    
    if (result && result.compatible) {
        // Правильний вибір
        showEmergencySuccess();
    } else {
        // Неправильний вибір - миттєва аглютинація
        showEmergencyFailure('Неправильний вибір! ' + (result ? result.reason : ''));
    }
}

// Показ успіху в екстреному режимі
function showEmergencySuccess() {
    window.emergencyMode = false;
    
    // Встановлюємо звичайний режим (emergencyMode тепер глобальна)
    
    // Приховуємо таймер
    const timerElement = document.getElementById('emergencyTimer');
    if (timerElement) {
        timerElement.style.display = 'none';
    }
    
    // Візуалізація сумісності
    const donorGroup = selectedDonorGroup + selectedDonorRh;
    const recipientGroup = emergencyRecipientGroup + emergencyRecipientRh;
    const result = checkCompatibility(recipientGroup, donorGroup);
    
    // Показуємо статус сумісності
    const statusElement = document.getElementById('compatibilityStatus');
    if (statusElement) {
        statusElement.style.display = 'flex';
        statusElement.className = 'compatibility-status compatible';
        statusElement.querySelector('.status-text').textContent = 'Сумісна кров! Переливання успішне в екстреній ситуації.';
    }
    
    // Візуалізація на canvas
    if (result) {
        if (typeof visualizeCompatibility === 'function') {
            visualizeCompatibility(donorGroup, recipientGroup, result.compatible);
        }
        
        // Показуємо освітнє пояснення
        const explanationElement = document.getElementById('educationalExplanation');
        const explanationContent = document.getElementById('explanationContent');
        if (explanationElement && explanationContent && typeof generateEducationalExplanation === 'function') {
            const explanation = generateEducationalExplanation(recipientGroup, donorGroup, result);
            if (explanation) {
                explanationContent.textContent = explanation;
                explanationElement.style.display = 'block';
            }
        }
    } else {
        if (typeof visualizeCompatibility === 'function') {
            visualizeCompatibility(donorGroup, recipientGroup, true);
        }
    }
    
    // Оновлюємо текст кнопки
    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
        emergencyBtn.textContent = 'Екстрена ситуація';
    }
    
    // Розблоковуємо кнопки реципієнта
    unblockRecipientButtons();
}

// Показ невдачі в екстреному режимі (миттєва аглютинація)
function showEmergencyFailure(message) {
    window.emergencyMode = false;
    
    // Встановлюємо звичайний режим (emergencyMode тепер глобальна)
    
    // Приховуємо таймер
    const timerElement = document.getElementById('emergencyTimer');
    if (timerElement) {
        timerElement.style.display = 'none';
    }
    
    // Миттєва аглютинація - візуалізація з максимальною силою
    const donorGroup = selectedDonorGroup + selectedDonorRh;
    const recipientGroup = emergencyRecipientGroup + emergencyRecipientRh;
    const result = checkCompatibility(recipientGroup, donorGroup);
    
    // Показуємо статус сумісності
    const statusElement = document.getElementById('compatibilityStatus');
    if (statusElement) {
        statusElement.style.display = 'flex';
        statusElement.className = 'compatibility-status incompatible';
        statusElement.querySelector('.status-text').textContent = message + ' Смертельна небезпека!';
    }
    
    // Запускаємо візуалізацію несумісності з миттєвою аглютинацією
    if (typeof visualizeCompatibilityInstant === 'function') {
        visualizeCompatibilityInstant(donorGroup, recipientGroup, false);
    } else if (typeof visualizeCompatibility === 'function') {
        visualizeCompatibility(donorGroup, recipientGroup, false);
    }
    
    // Показуємо освітнє пояснення
    const explanationElement = document.getElementById('educationalExplanation');
    const explanationContent = document.getElementById('explanationContent');
    if (explanationElement && explanationContent && typeof generateEducationalExplanation === 'function' && result) {
        const explanation = generateEducationalExplanation(recipientGroup, donorGroup, result);
        if (explanation) {
            explanationContent.textContent = explanation;
            explanationElement.style.display = 'block';
        }
    }
    
    // Оновлюємо текст кнопки
    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
        emergencyBtn.textContent = 'Екстрена ситуація';
    }
    
    // Розблоковуємо кнопки реципієнта
    unblockRecipientButtons();
}

// Розблоковування кнопок реципієнта
function unblockRecipientButtons() {
    const recipientGroupButtons = document.querySelectorAll('.lab-panel-right .group-btn');
    const recipientRhButtons = document.querySelectorAll('.lab-panel-right .rh-btn');
    
    recipientGroupButtons.forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    });
    
    recipientRhButtons.forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    });
}

// Скидання екстреного режиму
function resetEmergencyMode() {
    window.emergencyMode = false;
    emergencyRecipientGroup = null;
    emergencyRecipientRh = null;
    emergencyTimeLeft = 10;
    
    // Встановлюємо звичайний режим (emergencyMode тепер глобальна)
    
    if (emergencyTimer) {
        clearTimeout(emergencyTimer);
        emergencyTimer = null;
    }
    
    // Приховуємо таймер
    const timerElement = document.getElementById('emergencyTimer');
    if (timerElement) {
        timerElement.style.display = 'none';
    }
    
    const timerDisplay = document.getElementById('timerDisplay');
    if (timerDisplay) {
        timerDisplay.classList.remove('timer-critical');
    }
    
    // Показуємо статус сумісності
    const statusElement = document.getElementById('compatibilityStatus');
    if (statusElement) {
        statusElement.style.display = 'flex';
    }
    
    // Приховуємо пояснення
    const explanationElement = document.getElementById('educationalExplanation');
    if (explanationElement) {
        explanationElement.style.display = 'none';
    }
    
    // Оновлюємо текст кнопки
    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
        emergencyBtn.textContent = 'Екстрена ситуація';
    }
    
    // Розблоковуємо кнопки реципієнта
    unblockRecipientButtons();
}
