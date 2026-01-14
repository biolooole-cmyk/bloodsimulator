// Логіка груп крові та сумісності - алгоритмічна реалізація

// Отримання антигенів групи крові на основі назви групи (O, A, B, AB)
function getBloodGroupAntigens(group) {
    switch (group) {
        case 'O':
            return []; // Група O не має антигенів
        case 'A':
            return ['A'];
        case 'B':
            return ['B'];
        case 'AB':
            return ['A', 'B'];
        default:
            return [];
    }
}

// Отримання антитіл групи крові на основі назви групи (O, A, B, AB)
function getBloodGroupAntibodies(group) {
    switch (group) {
        case 'O':
            return ['anti-A', 'anti-B']; // Група O має обидва антитіла
        case 'A':
            return ['anti-B'];
        case 'B':
            return ['anti-A'];
        case 'AB':
            return []; // Група AB не має антитіл
        default:
            return [];
    }
}

// Отримання антигенів з урахуванням резус-фактора
function getAntigens(group, rh) {
    const groupAntigens = getBloodGroupAntigens(group);
    const antigens = [...groupAntigens];
    
    // Додаємо резус-антиген якщо Rh+
    if (rh === '+') {
        antigens.push('Rh');
    }
    
    return antigens;
}

// Отримання антитіл з урахуванням резус-фактора
function getAntibodies(group, rh) {
    const groupAntibodies = getBloodGroupAntibodies(group);
    const antibodies = [...groupAntibodies];
    
    // Додаємо anti-Rh якщо Rh-
    if (rh === '-') {
        antibodies.push('anti-Rh');
    }
    
    return antibodies;
}

// Отримання інформації про групу крові (комбінований формат, наприклад "A+")
function getBloodGroupInfo(bloodGroup) {
    if (!bloodGroup || bloodGroup.length < 2) {
        return null;
    }
    
    // Розділяємо групу та резус (наприклад "A+" -> "A", "+")
    const rh = bloodGroup.slice(-1);
    const group = bloodGroup.slice(0, -1);
    
    if (!['O', 'A', 'B', 'AB'].includes(group) || !['+', '-'].includes(rh)) {
        return null;
    }
    
    return {
        group: group,
        rh: rh,
        antigens: getAntigens(group, rh),
        antibodies: getAntibodies(group, rh)
    };
}

// Перевірка, чи викликає антитіло аглютинацію з антигеном
function causesAgglutination(antibody, antigen) {
    // anti-A реагує з антигеном A
    if (antibody === 'anti-A' && antigen === 'A') {
        return true;
    }
    // anti-B реагує з антигеном B
    if (antibody === 'anti-B' && antigen === 'B') {
        return true;
    }
    // anti-Rh реагує з антигеном Rh
    if (antibody === 'anti-Rh' && antigen === 'Rh') {
        return true;
    }
    return false;
}

// Перевірка сумісності груп крові (реципієнт, донор)
// Повертає об'єкт {compatible: boolean, reason: string, agglutination: string[]}
function checkCompatibility(recipientGroup, donorGroup) {
    if (!recipientGroup || !donorGroup) {
        return null;
    }
    
    const recipient = getBloodGroupInfo(recipientGroup);
    const donor = getBloodGroupInfo(donorGroup);
    
    if (!recipient || !donor) {
        return null;
    }
    
    const recipientAntibodies = recipient.antibodies;
    const donorAntigens = donor.antigens;
    
    // Перевіряємо кожне антитіло реципієнта на реакцію з антигенами донора
    const agglutinationReactions = [];
    
    for (const antibody of recipientAntibodies) {
        for (const antigen of donorAntigens) {
            if (causesAgglutination(antibody, antigen)) {
                agglutinationReactions.push({ antibody: antibody, antigen: antigen });
            }
        }
    }
    
    // Якщо є хоча б одна реакція аглютинації - несумісність
    if (agglutinationReactions.length > 0) {
        const reactions = agglutinationReactions.map(r => 
            `${r.antibody} + ${r.antigen}`
        ).join(', ');
        
        return {
            compatible: false,
            reason: `Аглютинація: ${reactions}. Переливання небезпечне!`,
            agglutination: agglutinationReactions.map(r => r.antigen),
            agglutinationReactions: agglutinationReactions,
            recipient: recipient,
            donor: donor
        };
    }
    
    // Якщо немає реакцій - сумісність
    return {
        compatible: true,
        reason: 'Немає реакцій аглютинації. Переливання безпечне.',
        agglutination: [],
        agglutinationReactions: [],
        recipient: recipient,
        donor: donor
    };
}

// Генерація освітнього пояснення результату переливання
function generateEducationalExplanation(recipientGroup, donorGroup, result) {
    if (!result || !result.recipient || !result.donor) {
        return '';
    }
    
    const recipient = result.recipient;
    const donor = result.donor;
    
    if (result.compatible) {
        // Пояснення для сумісної крові
        let explanation = `Реципієнт з групою крові ${recipientGroup} має антитіла: ${recipient.antibodies.length > 0 ? recipient.antibodies.join(', ') : 'немає'}. `;
        explanation += `Донор з групою крові ${donorGroup} має антигени: ${donor.antigens.length > 0 ? donor.antigens.join(', ') : 'немає'}. `;
        explanation += `Оскільки антитіла реципієнта не реагують з антигенами донора, переливання є безпечним. Аглютинація не відбувається.`;
        return explanation;
    } else {
        // Пояснення для несумісної крові
        let explanation = '';
        
        if (result.agglutinationReactions && result.agglutinationReactions.length > 0) {
            const reactions = result.agglutinationReactions;
            const reactionDescriptions = reactions.map(reaction => {
                const antibodyName = reaction.antibody === 'anti-A' ? 'антитіла проти антигену A' : 
                                    reaction.antibody === 'anti-B' ? 'антитіла проти антигену B' : 
                                    'антитіла проти резус-фактора';
                const antigenName = reaction.antigen === 'A' ? 'антиген A' :
                                   reaction.antigen === 'B' ? 'антиген B' :
                                   'резус-антиген';
                return `${antibodyName} реципієнта реагують з ${antigenName} донора`;
            });
            
            explanation = `У реципієнта з групою крові ${recipientGroup} є ${recipient.antibodies.join(', ')}. `;
            explanation += `Донор з групою крові ${donorGroup} має антигени ${donor.antigens.join(', ')}. `;
            explanation += `${reactionDescriptions.join(', ')}, що викликає аглютинацію еритроцитів. `;
            explanation += `Ця реакція є небезпечною для життя та може призвести до гемолізу.`;
        } else {
            explanation = `Кров донора та реципієнта несумісна. Переливання викликає аглютинацію та є небезпечним.`;
        }
        
        return explanation;
    }
}

// Отримати список всіх можливих груп крові
function getAllBloodGroups() {
    const groups = ['O', 'A', 'B', 'AB'];
    const rhFactors = ['+', '-'];
    const allGroups = [];
    
    for (const group of groups) {
        for (const rh of rhFactors) {
            allGroups.push(group + rh);
        }
    }
    
    return allGroups;
}

// Отримати список сумісних груп крові для реципієнта
function getCompatibleDonors(recipientGroup) {
    if (!recipientGroup) {
        return [];
    }
    
    const compatible = [];
    const allGroups = getAllBloodGroups();
    
    for (const group of allGroups) {
        const result = checkCompatibility(recipientGroup, group);
        if (result && result.compatible) {
            compatible.push(group);
        }
    }
    
    return compatible;
}

// Отримати список груп крові, яким може донорувати дана група
function getCompatibleRecipients(donorGroup) {
    if (!donorGroup) {
        return [];
    }
    
    const compatible = [];
    const allGroups = getAllBloodGroups();
    
    for (const group of allGroups) {
        const result = checkCompatibility(group, donorGroup);
        if (result && result.compatible) {
            compatible.push(group);
        }
    }
    
    return compatible;
}

// Отримати текстовий опис групи крові (українською) - динамічно
function getBloodGroupDescription(bloodGroup) {
    const info = getBloodGroupInfo(bloodGroup);
    if (!info) {
        return null;
    }
    
    const groupNames = {
        'O': 'Група O',
        'A': 'Група A',
        'B': 'Група B',
        'AB': 'Група AB'
    };
    
    const rhNames = {
        '+': 'Резус-позитивна',
        '-': 'Резус-негативна'
    };
    
    const name = `${groupNames[info.group]}, ${rhNames[info.rh]}`;
    
    // Формуємо опис на основі антигенів та антитіл
    let description = '';
    if (info.antigens.length === 0) {
        description = 'Не містить антигенів.';
    } else {
        description = `Містить антигени: ${info.antigens.join(', ')}. `;
    }
    
    if (info.antibodies.length === 0) {
        description += 'Не має антитіл.';
    } else {
        description += `Має антитіла: ${info.antibodies.join(', ')}.`;
    }
    
    // Додаткові характеристики
    let characteristics = '';
    if (bloodGroup === 'O-') {
        characteristics = ' Універсальний донор.';
    } else if (bloodGroup === 'AB+') {
        characteristics = ' Універсальний реципієнт.';
    }
    
    const compatibleDonors = getCompatibleDonors(bloodGroup);
    const compatibleRecipients = getCompatibleRecipients(bloodGroup);
    
    return {
        name: name,
        info: description + characteristics,
        canReceive: compatibleDonors,
        canDonate: compatibleRecipients,
        antigens: info.antigens,
        antibodies: info.antibodies
    };
}
