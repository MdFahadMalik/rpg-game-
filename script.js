// script.js (fixed & improved)

// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const mainMenu = document.getElementById('main-menu');
const contentArea = document.getElementById('content-area');
const combatScreen = document.getElementById('combat-screen');
const playerInfoDiv = document.getElementById('player-info');
const messagePopup = document.getElementById('message-popup');

// Player Data
let player = {};

// Game State
let currentEnemy = {};
let dungeonLevel = 1;

// Game Data
const ENEMIES = {
    1: { name: "Goblin", maxHp: 30, attack: 8, xp: 10, gold: 5 },
    2: { name: "Orc", maxHp: 50, attack: 12, xp: 25, gold: 15 },
    3: { name: "Slime King", maxHp: 80, attack: 10, xp: 50, gold: 30 },
    4: { name: "Dark Knight", maxHp: 120, attack: 18, xp: 100, gold: 50 },
    5: { name: "Dragon", maxHp: 200, attack: 25, xp: 250, gold: 150 },
    6: { name: "Dragon knight", maxHp: 300, attack: 37, xp: 500, gold: 300 },
    7: { name: "Demon lord ", maxHp: 650, attack: 35, xp: 700, gold: 600 },
    8: { name: "Demon king", maxHp: 1000, attack: 50, xp: 1200, gold: 1000 }
};

const ITEMS = {
    health_potion: { name: "Health Potion", price: 20, effect: (p) => { p.hp = Math.min(p.maxHp, p.hp + 50); logCombatMessage("You restored 50 HP.", "green"); } },
    mana_potion: { name: "Mana Potion", price: 25, effect: (p) => { p.mp = Math.min(p.maxMp, p.mp + 40); logCombatMessage("You restored 40 MP.", "cyan"); } },
    short_sword: { name: "Short Sword", price: 50, type: 'weapon', attack: 5 },
    iron_armor: { name: "Iron Armor", price: 70, type: 'armor', defense: 3 },
    magic_staff: { name: "Magic Staff", price: 100, type: 'weapon', attack: 8, effect: (p) => { p.mp += 20; logCombatMessage("You feel a surge of magical energy!", "purple"); } },
    shield: { name: "Shield", price: 80, type: 'armor', defense: 5, effect: (p) => { p.baseDefense += 2; logCombatMessage("You feel more protected with the Shield!", "blue"); } }
   ,chainmail : { name: "ChainArmour", price: 150, type: 'armor', defense: 10, effect: (p) => { p.baseDefense += 2; logCombatMessage("You feel more protected with the Shield!", "blue"); } }
    , long_sword: { name: "Long Sword", price: 50, type: 'weapon', attack: 10, effect: (p) => { p.baseAttack += 5; logCombatMessage("You feel stronger with the Long Sword!", "orange"); } },
     plate_armour: { name: "plateArmour", price: 300, type: 'armor', defense: 20, effect: (p) => { p.baseDefense += 3; logCombatMessage("You feel more protected with the plate Armour!", "blue"); } }
    , dragon_sword: { name: "Dragon Slyer", price: 500, type: 'weapon', attack: 30, effect: (p) => { p.baseAttack += 10; logCombatMessage("You feel invincible with the Dragon Sword!", "red"); } }
    , dragon_armor: { name: "Dragon Armour", price: 800, type: 'armor', defense: 35, effect: (p) => { p.baseDefense += 15; logCombatMessage("You feel invincible with the Dragon Armour!", "red"); } }
    , demon_sword: { name: "Demon Slyer", price: 700, type: 'weapon', attack: 50, effect: (p) => { p.baseAttack += 20; logCombatMessage("You feel invincible with the Demon Sword!", "red"); } }
    , demon_armor: { name: "Demon Armour", price: 750, type: 'armor', defense: 50, effect: (p) => { p.baseDefense += 25; logCombatMessage("You feel invincible with the Demon Armour!", "red"); } }    
    , demon_king_sword: { name: "Demon King Slyer", price: 1000, type: 'weapon', attack: 200, effect: (p) => { p.baseAttack += 50; logCombatMessage("You feel invincible with the Demon King Sword!", "red"); } }
    , demon_king_armor: { name: "Demon King Armour", price:1000, type: 'armor', defense: 200, effect: (p) => { p.baseDefense += 50; logCombatMessage("You feel invincible with the Demon King Armour!", "red"); } }
};

const SPELLS = {
    fireball: { name: "Fireball", cost: 15, damage: 25, effect: (target) => { target.hp -= 25; logCombatMessage(`You blast the ${target.name} with a Fireball for 25 damage!`, "orange"); } },
    heal: { name: "Heal", cost: 20, effect: (p) => { p.hp = Math.min(p.maxHp, p.hp + 40); logCombatMessage("You cast Heal, restoring 40 HP.", "lightgreen"); } }
};

// --- CORE GAME FUNCTIONS ---

function startGame() {
    const playerNameInput = document.getElementById('character-name').value;
    if (playerNameInput.trim() === "") {
        showMessage("Name Required", "Please enter a name for your hero.");
        return;
    }

    player = {
        name: playerNameInput,
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        maxHp: 300,
        hp: 100,
        maxMp: 300,
        mp: 50,
        baseAttack: 10,
        baseDefense: 5,
        gold: 50,
        inventory: [{ ...ITEMS.health_potion, quantity: 2 }],
        spells: [{ ...SPELLS.fireball }],
        equipment: { weapon: null, armor: null }
    };

    dungeonLevel = 1;
    updatePlayerInfo();
    welcomeScreen.classList.add('hidden');
    playerInfoDiv.classList.remove('hidden');
    mainMenu.classList.remove('hidden');
}

function updatePlayerInfo() {
    if (!player || !player.baseAttack) return;
    // Calculate total stats from equipment
    const weaponAttack = player.equipment.weapon ? (player.equipment.weapon.attack || 0) : 0;
    const armorDefense = player.equipment.armor ? (player.equipment.armor.defense || 0) : 0;
    player.totalAttack = player.baseAttack + weaponAttack;
    player.totalDefense = player.baseDefense + armorDefense;

    document.getElementById('player-name').textContent = player.name;
    document.getElementById('player-level').textContent = player.level;
    document.getElementById('health-text').textContent = `${player.hp}/${player.maxHp} HP`;
    document.getElementById('health-fill').style.width = `${(player.hp / player.maxHp) * 100}%`;
    document.getElementById('mana-text').textContent = `${player.mp}/${player.maxMp} MP`;
    document.getElementById('mana-fill').style.width = `${(player.mp / player.maxMp) * 100}%`;
    document.getElementById('player-gold').textContent = player.gold;
    document.getElementById('player-attack').textContent = player.totalAttack;
    document.getElementById('player-defense').textContent = player.totalDefense;
    document.getElementById('dungeon-level').textContent = dungeonLevel;
}

function backToMenu() {
    contentArea.classList.add('hidden');
    combatScreen.classList.add('hidden');
    mainMenu.classList.remove('hidden');
    updatePlayerInfo(); // Refresh stats in case they changed
}

function showContent(title, bodyHtml) {
    mainMenu.classList.add('hidden');
    document.getElementById('content-title').textContent = title;
    document.getElementById('content-body').innerHTML = bodyHtml;
    contentArea.classList.remove('hidden');
}

// --- MAIN MENU FUNCTIONS ---

function showStats() {
    const weaponName = player.equipment.weapon ? player.equipment.weapon.name : "None";
    const armorName = player.equipment.armor ? player.equipment.armor.name : "None";
    const body = `
        <ul>
            <li>Level: ${player.level}</li>
            <li>XP: ${player.xp} / ${player.xpToNextLevel}</li>
            <li>HP: ${player.hp} / ${player.maxHp}</li>
            <li>MP: ${player.mp} / ${player.maxMp}</li>
            <li>Attack: ${player.totalAttack} (Base: ${player.baseAttack})</li>
            <li>Defense: ${player.totalDefense} (Base: ${player.baseDefense})</li>
            <li>Gold: ${player.gold}</li>
            <li>Weapon: ${weaponName}</li>
            <li>Armor: ${armorName}</li>
        </ul>
    `;
    showContent('📊 Player Stats', body);
}

function showInventory() {
    let body = '<ul>';
    if (player.inventory.length > 0) {
        player.inventory.forEach((item, index) => {
            const qty = item.quantity || 1;
            body += `<li>${item.name} (x${qty}) 
            <button onclick="useItemFromInventory(${index})">Use</button>
            <button onclick="equipItem(${index})">Equip</button>
            </li>`;
        });
    } else {
        body += '<li>Your inventory is empty.</li>';
    }
    body += '</ul>';
    showContent('🎒 Inventory', body);
}

function useItemFromInventory(itemIndex) {
    const item = player.inventory[itemIndex];
    if (!item) return;
    if (item.type === 'weapon' || item.type === 'armor') {
         showMessage("Equip Item", "This is equipment. Use the 'Equip' button.");
         return;
    }
    // Apply effect
    if (typeof item.effect === 'function') {
        item.effect(player);
    }
    // Feedback for out-of-combat use
    showMessage("Item Used", `You used ${item.name}.`);
    // decrement
    if (typeof item.quantity === 'number') {
        item.quantity--;
        if (item.quantity <= 0) player.inventory.splice(itemIndex, 1);
    } else {
        // if no quantity field, remove it (consumed)
        player.inventory.splice(itemIndex, 1);
    }
    updatePlayerInfo();
    showInventory(); // Refresh view
}

function equipItem(itemIndex) {
    const item = player.inventory[itemIndex];
    if (!item || !item.type) {
        showMessage("Cannot Equip", "This item cannot be equipped.");
        return;
    }

    // Unequip current item of the same type
    if (player.equipment[item.type]) {
        const currentItem = player.equipment[item.type];
        // put old equipment back to inventory (quantity = 1)
        addToInventory(currentItem, 1);
    }

    // Equip new item
    player.equipment[item.type] = { ...item }; // clone
    player.inventory.splice(itemIndex, 1);
    showMessage("Equipped", `You have equipped the ${item.name}.`);
    updatePlayerInfo();
    showInventory(); // Refresh view
}

function showSpells() {
    let body = '<ul>';
    if (player.spells.length > 0) {
        player.spells.forEach(spell => {
            body += `<li>${spell.name} (Cost: ${spell.cost} MP, Damage: ${spell.damage || 'N/A'})</li>`;
        });
    } else {
        body += '<li>You do not know any spells.</li>';
    }
    body += '</ul>';
    showContent('✨ Spells', body);
}

function explore() {
    const outcome = Math.random();
    if (outcome < 0.5) {
        startCombat(createEnemy(dungeonLevel));
    } else if (outcome < 0.8) {
        const foundGold = getRandomInt(5, 20) * dungeonLevel;
        player.gold += foundGold;
        showMessage("Treasure!", `You found a small chest containing ${foundGold} gold!`);
        updatePlayerInfo();
    } else {
         addToInventory(ITEMS.health_potion, 1);
         showMessage("Found Item!", "You found a Health Potion on the ground.");
    }
}

function rest() {
    player.hp = player.maxHp;
    player.mp = player.maxMp;
    showMessage("Rested", "You feel fully refreshed. HP and MP restored!");
    updatePlayerInfo();
}

function showShop() {
    let body = '<h4>Welcome to the Shop!</h4><ul>';
    Object.keys(ITEMS).forEach(key => {
        const item = ITEMS[key];
        body += `<li>${item.name} - ${item.price} Gold <button onclick="buyItem('${key}')">Buy</button></li>`;
    });
    body += '</ul>';
    showContent('🏪 Shop', body);
}

function buyItem(itemKey) {
    const item = ITEMS[itemKey];
    if (player.gold >= item.price) {
        player.gold -= item.price;
        addToInventory(item, 1);
        showMessage("Purchase Successful", `You bought a ${item.name}.`);
        updatePlayerInfo();
    } else {
        showMessage("Not Enough Gold", "You can't afford that item.");
    }
}

function addToInventory(itemToAdd, quantity = 1) {
    // Prefer matching by name
    const existingItem = player.inventory.find(i => i.name === itemToAdd.name);
    if (existingItem && (!itemToAdd.type || (itemToAdd.type !== 'weapon' && itemToAdd.type !== 'armor'))) {
        existingItem.quantity = (existingItem.quantity || 1) + quantity;
    } else {
        // push a copy with proper quantity
        player.inventory.push({ ...itemToAdd, quantity: quantity });
    }
}

function enterDungeon() {
    startCombat(createEnemy(dungeonLevel));
}

// --- COMBAT FUNCTIONS ---

function createEnemy(level) {
    const enemyData = ENEMIES[level] || ENEMIES[Object.keys(ENEMIES).length]; // Get highest if level exceeds
    return { ...enemyData, hp: enemyData.maxHp };
}

function startCombat(enemy) {
    currentEnemy = enemy;
    mainMenu.classList.add('hidden');
    combatScreen.classList.remove('hidden');
    document.getElementById('combat-log').innerHTML = '';
    logCombatMessage(`A wild ${currentEnemy.name} appears!`);
    updateCombatUI();
}

function updateCombatUI() {
    // Player
    updatePlayerInfo();
    // Enemy
    document.getElementById('enemy-name').textContent = currentEnemy.name;
    document.getElementById('enemy-health-text').textContent = `${currentEnemy.hp}/${currentEnemy.maxHp} HP`;
    document.getElementById('enemy-health-fill').style.width = `${(currentEnemy.hp / currentEnemy.maxHp) * 100}%`;
    document.getElementById('enemy-stats').textContent = `Attack: ${currentEnemy.attack}`;
}

function logCombatMessage(message, color = 'white') {
    const log = document.getElementById('combat-log');
    if (!log) return;
    log.innerHTML += `<p style="color: ${color}; margin: 4px 0;">${message}</p>`;
    log.scrollTop = log.scrollHeight;
}

function playerAttack() {
    const damage = Math.max(1, player.totalAttack - (currentEnemy.defense || 0));
    currentEnemy.hp -= damage;
    logCombatMessage(`You attack the ${currentEnemy.name} for ${damage} damage.`);
    endPlayerTurn();
}

function showCombatSpells() {
    const selectionDiv = document.getElementById('spell-selection');
    selectionDiv.innerHTML = '';
    player.spells.forEach((spell, index) => {
        selectionDiv.innerHTML += `<button onclick="castSpell(${index})">${spell.name} (${spell.cost} MP)</button>`;
    });
    selectionDiv.classList.toggle('hidden');
    document.getElementById('item-selection').classList.add('hidden');
}

function castSpell(spellIndex) {
    const spell = player.spells[spellIndex];
    if (!spell) return;
    if (player.mp >= spell.cost) {
        player.mp -= spell.cost;
        // decide target: spells with damage field target enemy, others target player
        if (spell.damage) spell.effect(currentEnemy);
        else spell.effect(player);
        document.getElementById('spell-selection').classList.add('hidden');
        endPlayerTurn();
    } else {
        logCombatMessage("Not enough MP to cast this spell!", "yellow");
    }
}

function showCombatItems() {
    const selectionDiv = document.getElementById('item-selection');
    selectionDiv.innerHTML = '';
     player.inventory.forEach((item, index) => {
        if (!item.type) { // Only show consumable items
            const qty = item.quantity || 1;
            selectionDiv.innerHTML += `<button onclick="useCombatItem(${index})">${item.name} (x${qty})</button>`;
        }
    });
    selectionDiv.classList.toggle('hidden');
    document.getElementById('spell-selection').classList.add('hidden');
}

function useCombatItem(itemIndex) {
    const item = player.inventory[itemIndex];
    if (!item) return;
    if (typeof item.effect === 'function') {
        item.effect(player);
    }
    // decrement
    if (typeof item.quantity === 'number') {
        item.quantity--;
        if (item.quantity <= 0) player.inventory.splice(itemIndex, 1);
    } else {
        player.inventory.splice(itemIndex, 1);
    }
    document.getElementById('item-selection').classList.add('hidden');
    endPlayerTurn();
}

function tryFlee() {
    const chance = Math.random();
    if (chance > 0.5) {
        logCombatMessage("You successfully fled the battle!", "green");
        setTimeout(backToMenu, 800);
        return;
    } else {
        logCombatMessage("You failed to flee!", "red");
        // Failed flee -> enemy gets an immediate swing
        enemyTurn();
        updateCombatUI();
        if (checkCombatEnd()) return;
    }
}

function endPlayerTurn() {
    updateCombatUI();
    if (checkCombatEnd()) return;

    // Disable buttons during enemy turn
    document.querySelectorAll('.combat-actions button').forEach(b => b.disabled = true);

    setTimeout(() => {
        // Enemy attacks
        enemyTurn();
        updateCombatUI();
        if (checkCombatEnd()) return;
        // Re-enable buttons
        document.querySelectorAll('.combat-actions button').forEach(b => b.disabled = false);
    }, 700);
}

function enemyTurn() {
    const damage = Math.max(1, currentEnemy.attack - player.totalDefense);
    player.hp -= damage;
    logCombatMessage(`The ${currentEnemy.name} attacks you for ${damage} damage.`, "red");
}

function checkCombatEnd() {
    if (currentEnemy.hp <= 0) {
        winCombat();
        return true;
    }
    if (player.hp <= 0) {
        player.hp = 0;
        loseCombat();
        return true;
    }
    return false;
}

function winCombat() {
    logCombatMessage(`You have defeated the ${currentEnemy.name}!`, "lime");
    player.xp += currentEnemy.xp;
    player.gold += currentEnemy.gold;
    logCombatMessage(`You gained ${currentEnemy.xp} XP and ${currentEnemy.gold} Gold.`, "cyan");

    if (player.xp >= player.xpToNextLevel) {
        levelUp();
    }

    // Increase dungeon level if you beat the current tier enemy (optional)
    if (ENEMIES[dungeonLevel] && currentEnemy.name === ENEMIES[dungeonLevel].name) {
        dungeonLevel = Math.min(Object.keys(ENEMIES).length, dungeonLevel + 1);
        logCombatMessage(`You feel stronger and can now face enemies in Dungeon Level ${dungeonLevel}.`, 'gold');
    }

    setTimeout(backToMenu, 1200);
}

function levelUp() {
    player.level++;
    player.xp = player.xp - player.xpToNextLevel;
    player.xpToNextLevel = Math.floor(player.xpToNextLevel * 1.5);
    player.maxHp += 15;
    player.maxMp += 10;
    player.hp = player.maxHp;
    player.mp = player.maxMp;
    player.baseAttack += 3;
    player.baseDefense += 2;
    logCombatMessage(`LEVEL UP! You are now level ${player.level}!`, "yellow");
}

function loseCombat() {
    logCombatMessage("You have been defeated... GAME OVER.", "red");
    setTimeout(() => {
        // Reset to welcome screen (simpler)
        combatScreen.classList.add('hidden');
        playerInfoDiv.classList.add('hidden');
        welcomeScreen.classList.remove('hidden');
    }, 1500);
}

// --- SAVE/LOAD ---

function showSaveLoad() {
    const body = `
        <button onclick="saveGame()">Save Game</button>
        <button onclick="loadGame()">Load Game</button>
    `;
    showContent('💾 Save/Load Game', body);
}

function saveGame() {
    try {
        const gameState = {
            player: player,
            dungeonLevel: dungeonLevel
        };
        localStorage.setItem('rpgAdventureSave', JSON.stringify(gameState));
        showMessage("Game Saved", "Your progress has been saved successfully.");
    } catch (e) {
        showMessage("Save Error", "Could not save the game. Your browser might not support local storage or it's full.");
    }
}

function loadGame() {
    try {
        const savedState = localStorage.getItem('rpgAdventureSave');
        if (savedState) {
            const gameState = JSON.parse(savedState);
            player = gameState.player;
            dungeonLevel = gameState.dungeonLevel || 1;
            updatePlayerInfo();
            showMessage("Game Loaded", "Your progress has been restored.");
            backToMenu(); // Go to main menu after loading
        } else {
            showMessage("Load Error", "No saved game found.");
        }
    } catch (e) {
        showMessage("Load Error", "Could not load the saved data. It might be corrupted.");
    }
}

// --- UTILITY FUNCTIONS ---

function showMessage(title, text) {
    document.getElementById('popup-title').textContent = title;
    document.getElementById('popup-message').textContent = text;
    messagePopup.classList.remove('hidden');
}

function closePopup() {
    messagePopup.classList.add('hidden');
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

