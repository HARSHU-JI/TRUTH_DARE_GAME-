const playerCount = document.getElementById("playerCount");
const nameInputs = document.getElementById("nameInputs");

const setupScreen = document.getElementById("setupScreen");
const gameScreen = document.getElementById("gameScreen");

const startGame = document.getElementById("startGame");
const editPlayers = document.getElementById("editPlayers");

const playerNames = document.getElementById("playerNames");
const pointer = document.getElementById("pointer");
const spinBtn = document.getElementById("spinBtn");

const resultBox = document.getElementById("resultBox");
const selectedPlayer = document.getElementById("selectedPlayer");

const choiceResult = document.getElementById("choiceResult");
const choiceIcon = document.getElementById("choiceIcon");
const choiceTitle = document.getElementById("choiceTitle");
const choiceDescription = document.getElementById("choiceDescription");

const truthBtn = document.getElementById("truthBtn");
const dareBtn = document.getElementById("dareBtn");
const nextRound = document.getElementById("nextRound");

const instruction = document.getElementById("instruction");

const startSound = document.getElementById("startSound");
const spinSound = document.getElementById("spinSound");
const choiceSound = document.getElementById("choiceSound");

const colors = [
    "#ff315b",
    "#ff9d00",
    "#f8e34b",
    "#33df91",
    "#00d9ff",
    "#477bff",
    "#a855f7",
    "#ff42c7",
    "#ff6b35",
    "#a3ff12"
];

let players = [];
let currentPlayer = null;
let spinning = false;
let currentRotation = 180;


// =================================
// SOUND SYSTEM
// =================================

function playSound(audio) {
    audio.pause();
    audio.currentTime = 0;

    const promise = audio.play();

    if (promise !== undefined) {
        promise.catch(() => {
            console.log("Sound could not play:", audio.src);
        });
    }
}

function stopSound(audio) {
    audio.pause();
    audio.currentTime = 0;
}


// =================================
// PLAYER SETUP
// =================================

function createNameInputs() {

    const count = Number(playerCount.value);

    nameInputs.innerHTML = "";

    for (let i = 0; i < count; i++) {

        const input = document.createElement("input");

        input.type = "text";
        input.className = "name-input";
        input.placeholder = "Player " + (i + 1);
        input.maxLength = 16;
        input.value = "Player " + (i + 1);

        input.dataset.player = i;

        nameInputs.appendChild(input);
    }
}

playerCount.addEventListener("change", createNameInputs);


// Initial player inputs
createNameInputs();


// =================================
// START GAME
// =================================

startGame.addEventListener("click", () => {
    players = [];

    const inputs = nameInputs.querySelectorAll("input");

    inputs.forEach((input, index) => {
        const name = input.value.trim();

        players.push({
            name: name || "Player " + (index + 1),
            color: colors[index]
        });
    });

    if (players.length < 2 || players.length > 10) {
        alert("Please select 2 to 10 players.");
        return;
    }

    createSpinnerPlayers();
    document.getElementById("playerCountText").textContent =
        `${players.length} PLAYERS`;

    setupScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetRound();
    playSound(startSound);
});


// =================================
// CREATE PLAYER POSITIONS
// =================================

function createSpinnerPlayers() {

    playerNames.innerHTML = "";

    const count = players.length;

    // Player positions around the circle
    const radius = 39;

    players.forEach((player, index) => {

        const angle = (-90 + (index * 360 / count))
            * Math.PI / 180;

        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);

        const tag = document.createElement("div");

        tag.className = "player-tag";

        tag.id = "player-" + index;

        tag.style.left = x + "%";
        tag.style.top = y + "%";

        tag.style.setProperty(
            "--player-color",
            player.color
        );

        tag.style.setProperty(
            "--player-glow",
            player.color + "88"
        );

        tag.innerHTML = `
            <strong>${escapeHTML(player.name)}</strong>
            <small>PLAYER ${index + 1}</small>
        `;

        playerNames.appendChild(tag);

    });

}


// =================================
// HTML TEXT PROTECTION
// =================================

function escapeHTML(text) {

    return text.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


// =================================
// SPINNER SYSTEM
// =================================

spinBtn.addEventListener("click", spin);

function spin() {

    if (spinning) return;

    spinning = true;

    spinBtn.disabled = true;

    resultBox.classList.add("hidden");
    choiceResult.classList.add("hidden");

    instruction.textContent = "SPINNER IS CHOOSING...";

    // Remove old selected player
    document.querySelectorAll(".player-tag").forEach(tag => {
        tag.classList.remove("selected");
    });


    // RANDOM PLAYER
    const randomIndex = Math.floor(
        Math.random() * players.length
    );

    currentPlayer = randomIndex;


    // Target angle for selected player
    const targetAngle =
        180 + (randomIndex * 360 / players.length);


    // Smooth multiple rotations
    const currentMod =
        ((currentRotation % 360) + 360) % 360;

    const targetMod =
        ((targetAngle % 360) + 360) % 360;

    const extraRotation =
        (targetMod - currentMod + 360) % 360;

    const totalRotation =
        currentRotation + (360 * 6) + extraRotation;

    currentRotation = totalRotation;


    // Play spinning sound
    playSound(spinSound);


    // Rotate ONLY POINTER
    pointer.style.transition =
        "transform 5s cubic-bezier(0.12, 0.75, 0.08, 1)";

    pointer.style.transform =
        `translateX(-50%) rotate(${totalRotation}deg)`;


    // Wait for animation
    setTimeout(() => {

        stopSound(spinSound);

spinning = false;
spinBtn.disabled = false;

showWinner(randomIndex);
playSound(choiceSound);

if (typeof navigator.vibrate === "function") {
    navigator.vibrate([150, 80, 250]);
}
    }, 5100);

}


// =================================
// SHOW WINNER
// =================================

function showWinner(index) {

    const player = players[index];

    document.querySelectorAll(".player-tag").forEach(tag => {
        tag.classList.remove("selected");
    });

    const winnerTag = document.getElementById(
        "player-" + index
    );

    winnerTag.classList.add("selected");

    selectedPlayer.textContent = player.name;

    resultBox.classList.remove("hidden");

    instruction.textContent =
        "LUCK HAS CHOSEN YOUR PLAYER!";

}


// =================================
// TRUTH BUTTON
// =================================

truthBtn.addEventListener("click", () => {

    if (currentPlayer === null) return;

    playSound(choiceSound);

    resultBox.classList.add("hidden");

    choiceResult.classList.remove("hidden");

    choiceIcon.textContent = "?";

    choiceTitle.textContent = "TRUTH!";

    choiceDescription.textContent =
        players[currentPlayer].name +
        ", ANSWER HONESTLY!";

});


// =================================
// DARE BUTTON
// =================================

dareBtn.addEventListener("click", () => {

    if (currentPlayer === null) return;

    playSound(choiceSound);

    resultBox.classList.add("hidden");

    choiceResult.classList.remove("hidden");

    choiceIcon.textContent = "⚡";

    choiceTitle.textContent = "DARE!";

    choiceDescription.textContent =
        players[currentPlayer].name +
        ", COMPLETE YOUR CHALLENGE!";

});


// =================================
// NEXT ROUND
// =================================

nextRound.addEventListener("click", () => {

    resetRound();

});

function resetRound() {

    resultBox.classList.add("hidden");

    choiceResult.classList.add("hidden");

    instruction.textContent =
        "PRESS SPIN AND LET FATE DECIDE";

    spinBtn.disabled = false;

    currentPlayer = null;

}


// =================================
// EDIT PLAYERS
// =================================

editPlayers.addEventListener("click", () => {

    if (spinning) return;

    stopSound(spinSound);

    // Preserve existing names
    const oldPlayers = [...players];

    playerCount.value = oldPlayers.length;

    createNameInputs();

    const inputs = nameInputs.querySelectorAll("input");

    inputs.forEach((input, index) => {
        input.value = oldPlayers[index].name;
    });

    gameScreen.classList.add("hidden");
    setupScreen.classList.remove("hidden");

    resetRound();

});

startSound.loop = true;
startSound.volume = 0.12; // 0થી 1 સુધી; અહીં લગભગ 12%
