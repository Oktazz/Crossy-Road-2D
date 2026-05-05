
const canvas = document.getElementById('gameCanvas')
const ctx = canvas.getContext('2d')
const scoreElement = document.getElementById('score')
const gameMusic = document.getElementById('gameMusic')
const muteButton = document.getElementById('muteButton')
const backButton = document.getElementById('backButton')
const confirmExit = document.getElementById('confirmExit')
const cancelExitButton = document.getElementById('cancelExitButton')
const confirmExitButton = document.getElementById('confirmExitButton')

// Kontrol tombol kembali dengan konfirmasi
backButton.addEventListener('click', () => {
    confirmExit.style.display = 'flex'
})

cancelExitButton.addEventListener('click', () => {
    confirmExit.style.display = 'none'
})

confirmExitButton.addEventListener('click', () => {
    window.location.href = 'index.html'
})

muteButton.addEventListener('click', () => {
    gameMusic.muted = !gameMusic.muted
    muteButton.textContent = gameMusic.muted ? '🔈' : '🔊'
});

// --- KONFIGURASI ---
const GRID = 50
const COLS = canvas.width / GRID
const ROWS = canvas.height / GRID

// --- VARIABEL GLOBAL ---
let score = 0
let gameOver = false
let obstacles = []
let powerUps = []
let sungai = []
let maxYReached = ROWS - 2  // Track posisi Y paling atas yang pernah dicapai
let slowdownActive = false
let slowdownEndTime = 0
const SLOWDOWN_DURATION = 8000 // 8 detik
const SLOWDOWN_MULTIPLIER = 0.4 // Mobil bergerak 40% dari kecepatan normal
let lastLaneType = 'land'; // 'land', 'road', 'river'

// Tracking input keys yang sedang ditekan
const keysPressed = {
    'ArrowLeft': false,
    'ArrowRight': false,
    'ArrowUp': false,
    'ArrowDown': false,
    'a': false,
    'w': false,
    'd': false,
    's': false
}

let canMove = true

// Asset images (preload dari folder assets/img)
let assetAyam = null
let assetMobil = []
let assetJagung = null
let assetKayu = null

// Sound effects
let crashSound = null;
let splashSound = null;

// Preload assets dari folder
function preloadAssets() {
    // Load ayam
    const imgAyam = new Image()
    imgAyam.src = 'assets/img/ayam.png'
    imgAyam.onload = function() {
        assetAyam = imgAyam
    }

    // Load kayu (log)
    const imgKayu = new Image()
    imgKayu.src = 'assets/img/kayu.png'
    imgKayu.onload = function() {
        assetKayu = imgKayu
    }
    
    // Load jagung (power-up)
    const imgJagung = new Image()
    imgJagung.src = 'assets/img/jagung.png'
    imgJagung.onload = function() {
        assetJagung = imgJagung
    }
    
    // Load mobil
    const mobilNames = ['mobilBiru', 'mobilHijau', 'mobilMerah', 'mobilOrange']
    mobilNames.forEach(name => {
        const imgMobil = new Image()
        imgMobil.src = `assets/img/${name}.png`
        imgMobil.onload = function() {
            assetMobil.push(imgMobil)
        }
    })

    // Load sound effects
    crashSound = new Audio('assets/sounds/crash.mp3');
    splashSound = new Audio('assets/sounds/splash.mp3');
}


const ayam = {
    x:  Math.floor(COLS / 2),
    y: ROWS - 2,
    w: GRID - 10,
    h: GRID - 10,
    color: '#f1c40f',

    draw: function() {
        if (assetAyam) {
            ctx.drawImage(assetAyam, this.x * GRID, this.y * GRID, GRID, GRID)
        } else {
            ctx.fillStyle = this.color
            ctx.fillRect(this.x * GRID + 5, this.y * GRID + 5, this.w, this.h)
        }
    },

    move: function(dir) {
        if (gameOver) {
            resetGame()
            return
        }

        // Hanya gerakan jika dapat bergerak dan bukan penahan tombol
        if (!canMove) {
            return
        }

        if (dir === 'left' && this.x > 0) {
            this.x--
            canMove = false
        }
        if (dir === 'right' && this.x < COLS - 1) {
            this.x++
            canMove = false
        }
        if (dir === 'down' && this.y < ROWS - 1) {
            this.y++
            canMove = false
        }

        // logika map unlimited - hanya maju (up) yang bisa menambah skor
        if (dir === 'up') {
            // KONDISI 1: Ayam masih di area bawah/tengah (Aman)
            if (this.y > Math.floor(ROWS / 2)) {
                this.y--
                
                // Logika scoring normal
                if (this.y < maxYReached) {
                    maxYReached = this.y
                    score++
                    scoreElement.textContent = score
                }
            } 
            // KONDISI 2: Ayam sudah di batas atas (Endless Mode)
            else {
                updateMap() 
                score++
                scoreElement.textContent = score
            }

            canMove = false
        }
    }
}

// --- CLASS POWER-UP ---
class PowerUp {
    constructor(rowY, colX) {
        this.gridX = colX
        this.gridY = rowY
        this.w = GRID - 5
        this.h = GRID - 5
        this.color = '#FFD700' // Warna emas sebagai fallback
    }

    draw() {
        if (assetJagung) {
            ctx.drawImage(assetJagung, this.gridX * GRID, this.gridY * GRID, GRID, GRID)
        } else {
            // Fallback - gambar bujur sangkar emas jika asset belum siap
            ctx.fillStyle = this.color
            ctx.fillRect(this.gridX * GRID + 5, this.gridY * GRID + 5, this.w, this.h)
        }
    }
}

class Mobil{
    constructor(rowY){
        this.gridY = rowY
        // random kecepatan
        this.speed = (Math.random() * 4 + 2) * (Math.random() < 0.5 ? 1 : -1)

        // ukuran mobil
        this.width = GRID * 2 - 5
        this.height = GRID - 5

        // posisi awal mobil
        this.x = this.speed > 0 ? -this.width : canvas.width + this.width

        // pilih asset mobil random index (0-3)
        this.assetIndex = Math.floor(Math.random() * 4)
    }

    update(){
        let currentSpeed = this.speed
        // Terapkan slowdown jika efek aktif
        if (slowdownActive && Date.now() < slowdownEndTime) {
            currentSpeed = this.speed * SLOWDOWN_MULTIPLIER
        }
        
        this.x += currentSpeed

        // reset posisi mobil saat keluar layar
        if(this.speed > 0 && this.x > canvas.width){
            this.x = -this.width - (Math.random() * 100)
        } else if(this.speed < 0 && this.x < -this.width){
            this.x = canvas.width + (Math.random() * 100)
        }
    }

    draw(){
        // jalan aspal
        ctx.fillStyle = '#555' // warna abu-abu untuk aspal
        ctx.fillRect(0, this.gridY * GRID, canvas.width, GRID) // gambar jalan aspal

        // garis jalan
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, this.gridY * GRID, canvas.width, 2)
        ctx.fillRect(0, (this.gridY + 1) * GRID - 2, canvas.width, 2)

        // gambar mobil dengan asset
        if (assetMobil.length > this.assetIndex && assetMobil[this.assetIndex]) {
            const mobilImage = assetMobil[this.assetIndex]
            
            // Flip horizontal jika speed negatif (bergerak ke kiri)
            if (this.speed > 0) {
                ctx.save()
                ctx.scale(-1, 1)
                ctx.drawImage(mobilImage, -(this.x + this.width), this.gridY * GRID, this.width, this.height)
                ctx.restore()
            } else {
                ctx.drawImage(mobilImage, this.x, this.gridY * GRID, this.width, this.height)
            }
        } else {
            // fallback warna jika asset belum siap
            ctx.fillStyle = '#3498db'
            ctx.fillRect(this.x, this.gridY * GRID + 5, this.width, this.height)
        }
    }
}

class Kayu {
    constructor(rowY, speed, startX) {
        this.gridY = rowY;
        this.speed = speed;
        this.width = GRID * 3; // Kayu lebih panjang
        this.height = GRID - 5;
        this.x = startX;
    }

    update() {
        this.x += this.speed;

        // Reset posisi kayu saat keluar layar
        if (this.speed > 0 && this.x > canvas.width) {
            this.x = -this.width - (Math.random() * 200);
        } else if (this.speed < 0 && this.x < -this.width) {
            this.x = canvas.width + (Math.random() * 200);
        }
    }

    draw() {
        if (assetKayu) {
            ctx.drawImage(assetKayu, this.x, this.gridY * GRID, this.width, this.height);
        } else {
            // Fallback warna jika asset belum siap
            ctx.fillStyle = '#8B4513'; // Coklat
            ctx.fillRect(this.x, this.gridY * GRID + 2.5, this.width, this.height);
        }
    }
}

class Sungai {
    constructor(rowY) {
        this.gridY = rowY;
        this.kayu = [];
        const speed = (Math.random() * 1 + 0.5) * (Math.random() < 0.5 ? 1 : -1);

        // Buat beberapa kayu di sungai
        for (let i = 0; i < 3; i++) {
            const startX = (i * (canvas.width / 3)) + (Math.random() * 100);
            this.kayu.push(new Kayu(this.gridY, speed, startX));
        }
    }

    update() {
        this.kayu.forEach(k => k.update());
    }

    draw() {
        // Gambar air sungai
        ctx.fillStyle = '#3498db'; // Warna biru untuk air
        ctx.fillRect(0, this.gridY * GRID, canvas.width, GRID);

        // Gambar kayu
        this.kayu.forEach(k => k.draw());
    }
}

let lastLaneWasRiver = false;

// ... (rest of the file is the same until initObstacles)

function initObstacles(){
    obstacles = []
    powerUps = []
    sungai = []
    lastLaneWasRiver = false;
    lastLaneType = 'land'; // Ensure player starts on land


    // tambahkan rintangan di beberapa baris
    for(let i = 1; i < ROWS - 3; i++){
        let laneTypeRoll = Math.random();
        if (laneTypeRoll < 0.3 && lastLaneType !== 'river') { // 30% chance for river, no consecutive rivers
            sungai.push(new Sungai(i));
            lastLaneType = 'river';
        } else if (laneTypeRoll < 0.7 && lastLaneType !== 'road') { // 40% chance for road, no consecutive roads
            obstacles.push(new Mobil(i));
            lastLaneType = 'road';
        } else { // 30% chance for land
            // Just an empty land row, no obstacles or rivers
            lastLaneType = 'land';
        }
        
        // 5% chance untuk menambahkan power-up di baris ini (jarang sekali)
        if(Math.random() < 0.05){
            const randomCol = Math.floor(Math.random() * COLS)
            powerUps.push(new PowerUp(i, randomCol))
        }
    }
}

function updateMap(){
    // 1. Geser semua mobil dan sungai ke bawah
    obstacles.forEach(mobil => mobil.gridY++);
    sungai.forEach(s => {
        s.gridY++;
        s.kayu.forEach(k => k.gridY++);
    });

    // 2. Geser semua power-ups ke bawah
    powerUps.forEach(powerUp => powerUp.gridY++);

    // 3. Hapus rintangan yang sudah keluar layar bawah
    obstacles = obstacles.filter(mobil => mobil.gridY < ROWS);
    sungai = sungai.filter(s => s.gridY < ROWS);
    
    // 4. Hapus power-ups yang sudah keluar layar bawah
    powerUps = powerUps.filter(powerUp => powerUp.gridY < ROWS);

    // 5. Generate lajur baru di paling atas (Baris 0)
    let laneTypeRoll = Math.random();
    if (laneTypeRoll < 0.3 && lastLaneType !== 'river') { // 30% chance for river, no consecutive rivers
        sungai.push(new Sungai(0));
        lastLaneType = 'river';
    } else if (laneTypeRoll < 0.7 && lastLaneType !== 'road') { // 40% chance for road, no consecutive roads
        obstacles.push(new Mobil(0));
        lastLaneType = 'road';
    } else { // 30% chance for land
        // Just an empty land row, no obstacles or rivers
        lastLaneType = 'land';
    }
    
    // 6. Generate power-up baru di paling atas (Baris 0)
    if(Math.random() < 0.05){
        const randomCol = Math.floor(Math.random() * COLS)
        powerUps.push(new PowerUp(0, randomCol))
    }
}

// --- CEK TABRAKAN ---
function cekTabrakan(){
    // Cek tabrakan dengan mobil
    obstacles.forEach(mobil => {
        if(
            ayam.x * GRID < mobil.x + mobil.width &&
            ayam.x * GRID + ayam.w > mobil.x &&
            ayam.y === mobil.gridY
        ){
            if (!gameOver) {
                crashSound.play();
                gameOver = true
            }
        }
    })

    // Cek interaksi dengan sungai
    cekSungai();
}

function cekSungai() {
    let onLog = false;
    let currentSpeed = 0;

    for (const s of sungai) {
        if (ayam.y === s.gridY) {
            for (const k of s.kayu) {
                if (
                    ayam.x * GRID < k.x + k.width &&
                    ayam.x * GRID + ayam.w > k.x
                ) {
                    onLog = true;
                    currentSpeed = k.speed;
                    break;
                }
            }

            if (onLog) {
                // Gerakkan ayam bersama kayu
                ayam.x += currentSpeed / GRID;

                // Batasi pergerakan ayam agar tidak keluar layar
                if (ayam.x * GRID < 0) ayam.x = 0;
                if ((ayam.x + 1) * GRID > canvas.width) ayam.x = COLS-1;

            } else {
                // Ayam di air dan tidak di atas kayu
                if (!gameOver) {
                    splashSound.play();
                    gameOver = true;
                }
            }
            break; 
        }
    }
}


// --- CEK PENGAMBILAN POWER-UP ---
function cekPowerUp(){
    powerUps = powerUps.filter(powerUp => {
        // Cek jika ayam mengambil power-up
        if(
            ayam.x * GRID < powerUp.gridX * GRID + GRID &&
            ayam.x * GRID + ayam.w > powerUp.gridX * GRID &&
            ayam.y * GRID < powerUp.gridY * GRID + GRID &&
            ayam.y * GRID + ayam.h > powerUp.gridY * GRID
        ){
            // Aktifkan efek slowdown
            slowdownActive = true
            slowdownEndTime = Date.now() + SLOWDOWN_DURATION
            return false // Hapus power-up yang diambil
        }
        return true // Simpan power-up yang tidak diambil
    })
}

// --- GAME OVER ---
function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2);
    
    ctx.font = '20px Arial';
    ctx.fillText('Tekan tombol WASD / panah untuk restart', canvas.width/2, canvas.height/2 + 40);
}

// --- Gambar Bar Durasi Power-Up ---
function drawPowerUpBar() {
    if (!slowdownActive) return;

    const now = Date.now();
    const timeLeft = slowdownEndTime - now;
    const maxTime = SLOWDOWN_DURATION;
    
    // Jika waktu habis, jangan gambar apa-apa
    if (timeLeft <= 0) return;

    // Hitung persentase lebar bar (0.0 sampai 1.0)
    const percentage = timeLeft / maxTime;
    
    // Konfigurasi Bar
    const barWidth = 300;
    const barHeight = 20;
    const x = (canvas.width / 2) - (barWidth / 2); // Posisi tengah horizontal
    const y = 80; // Sedikit di bawah skor
    
    // 1. Gambar Border Hitam (Kotak Luar)
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 4, y - 4, barWidth + 8, barHeight + 8);

    // 2. Gambar Background Bar (Abu-abu tua/Kosong)
    ctx.fillStyle = '#444';
    ctx.fillRect(x, y, barWidth, barHeight);

    // 3. Gambar Isi Bar (Kuning Jagung)
    // Tambahkan efek kedip-kedip jika waktu tinggal < 2 detik
    if (timeLeft < 2000 && Math.floor(now / 100) % 2 === 0) {
        ctx.fillStyle = '#ffcccc'; // Merah pucat (Warning)
    } else {
        ctx.fillStyle = '#f1c40f'; // Kuning Normal
    }
    
    ctx.fillRect(x, y, barWidth * percentage, barHeight);

    // 4. Tambahkan Teks "SLOW MOTION"
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Press Start 2P"'; // Pakai font pixel
    ctx.textAlign = 'center';
    ctx.fillText('SLOW MOTION', canvas.width / 2, y - 10);
    
    // 5. Tambahkan Ikon Jagung Kecil di kiri bar (Opsional, visual saja)
    if (assetJagung) {
        ctx.drawImage(assetJagung, x - 40, y - 15, 30, 30);
    }
}

// Reset game
function resetGame() {
    score = 0;
    scoreElement.textContent = score;
    gameOver = false;
    canMove = true; // reset ability to move
    maxYReached = ROWS - 2; // reset maksimal Y yang dicapai
    slowdownActive = false; // reset slowdown effect
    slowdownEndTime = 0;
    ayam.x = Math.floor(COLS / 2);
    ayam.y = ROWS - 2;
    powerUps = [];
    sungai = [];
    lastLaneType = 'land';
    initObstacles();
    // mulai ulang loop permainan
    requestAnimationFrame(gameLoop);
}

// Ambil username dari localStorage
function saveScore() {
    const username = localStorage.getItem("currentUsername");
    if (!username) return; // jika tidak ada username, abaikan

    let leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");

    // Push data baru
    leaderboard.push({
        username: username,
        score: score
    });

    // Urutkan dari skor tertinggi → skor terendah
    leaderboard.sort((a, b) => b.score - a.score);

    // Ambil hanya 5 besar
    leaderboard = leaderboard.slice(0, 5);

    // Simpan ulang ke localStorage
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
}

// --- GAME LOOP ---
function gameLoop(){
    if(gameOver){
        drawGameOver()
        saveScore()
        return
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Gambar dan update mobil
    obstacles.forEach(mobil => {
        mobil.update()
        mobil.draw()
    })

    // Gambar dan update sungai
    sungai.forEach(s => {
        s.update()
        s.draw()
    })

    // gambar dan cek power-ups
    powerUps.forEach(powerUp => {
        powerUp.draw()
    })
    
    cekPowerUp()

    ayam.draw()

    drawPowerUpBar()

    cekTabrakan()
    
    // Perbarui status slowdown (matikan jika waktu habis)
    if (slowdownActive && Date.now() >= slowdownEndTime) {
        slowdownActive = false
    }

    requestAnimationFrame(gameLoop)
}

// Kontrol keyboard - Track mana key yang ditekan
window.addEventListener('keydown', e => {
    const key = e.key.toLowerCase();
    
    // Update keysPressed state
    if (key === 'arrowleft' || key === 'a') keysPressed['left'] = true;
    if (key === 'arrowright' || key === 'd') keysPressed['right'] = true;
    if (key === 'arrowup' || key === 'w') keysPressed['up'] = true;
    if (key === 'arrowdown' || key === 's') keysPressed['down'] = true;
    
    // Hanya gerakan jika ini adalah keypress baru (bukan repeat dari holding)
    if (!e.repeat) {
        switch (e.key) {
            case 'ArrowLeft': case 'a':
                ayam.move('left')
                break
            case 'ArrowRight': case 'd':
                ayam.move('right')
                break
            case 'ArrowUp': case 'w':
                ayam.move('up')
                break
            case 'ArrowDown': case 's':
                ayam.move('down')
                break
        }
    }
})

// Track key release
window.addEventListener('keyup', e => {
    const key = e.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') keysPressed['left'] = false;
    if (key === 'arrowright' || key === 'd') keysPressed['right'] = false;
    if (key === 'arrowup' || key === 'w') keysPressed['up'] = false;
    if (key === 'arrowdown' || key === 's') keysPressed['down'] = false;
    
    // Reset canMove untuk memungkinkan gerakan berikutnya saat key dilepas
    if (!keysPressed['left'] && !keysPressed['right'] && !keysPressed['up'] && !keysPressed['down']) {
        canMove = true;
    }
})

// Preload assets sebelum game dimulai
preloadAssets()
initObstacles()
gameLoop()