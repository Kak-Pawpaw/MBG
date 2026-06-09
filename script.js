// ==========================================
// 0. AUDIO ENGINE (Web Audio API)
// ==========================================
// ==========================================
// 0. AUDIO ENGINE (KUSTOM FILES)
// ==========================================
// Ganti nama file di bawah ini sesuai dengan file audio Anda!
const AUDIO_FILES = {
  bgmMenu: new Audio('bgm_menu.mp3'),     // Musik saat pilih misi
  bgmGame: new Audio('bgm_game.mp3'),     // Musik saat main
  eatBenar: new Audio('sfx_benar.mp3'),   // Suara makan buah benar
  eatSalah: new Audio('sfx_salah.mp3'),   // Suara makan buah salah (bukan target)
  eatRacun: new Audio('sfx_racun.mp3'),   // Suara makan junk food
  combo: new Audio('sfx_combo.mp3'),      // Suara saat combo
  countTick: new Audio('sfx_123.mp3'),    // Suara hitung mundur 3, 2, 1
  countGo: new Audio('sfx_go.mp3'),       // Suara saat "BUKA MULUT!"
  gameOver: new Audio('sfx_gameover.mp3'),// Suara kalah (nyawa habis / gagal)
  win: new Audio('sfx_win.mp3')           // Suara menang (waktu habis, skor tinggi)
};

// Buat musik latar (BGM) mengulang terus-menerus
AUDIO_FILES.bgmMenu.loop = true;
AUDIO_FILES.bgmGame.loop = true;

// Fungsi khusus agar SFX bisa overlap (bunyi tumpang tindih jika makan cepat)
function playSFX(audioObj) {
  if (!audioObj) return;
  const sound = audioObj.cloneNode(); 
  sound.volume = 0.8; // Atur volume SFX di sini (0.0 sampai 1.0)
  sound.play().catch(e => console.log("Audio menunggu interaksi user"));
}

const SFX = {
  benar: () => playSFX(AUDIO_FILES.eatBenar),
  salah: () => playSFX(AUDIO_FILES.eatSalah),
  racun: () => playSFX(AUDIO_FILES.eatRacun),
  combo: () => playSFX(AUDIO_FILES.combo),
  tick: () => playSFX(AUDIO_FILES.countTick),
  go: () => playSFX(AUDIO_FILES.countGo),
  gameover: () => playSFX(AUDIO_FILES.gameOver),
  win: () => playSFX(AUDIO_FILES.win),
  // Dikosongkan agar mulut buka/tutup tidak berisik, atau isi jika Anda punya suaranya
  mouthOpen: () => {}, 
  mouthClose: () => {} 
};

function startBGM(type) {
  stopBGM(); // Matikan musik sebelumnya
  if (type === 'menu') {
    AUDIO_FILES.bgmMenu.play().catch(e => {});
  } else if (type === 'game') {
    AUDIO_FILES.bgmGame.play().catch(e => {});
  }
}

function stopBGM() {
  // Gunakan try-catch agar jika audio belum siap di-reset, game tidak error/macet
  try {
    AUDIO_FILES.bgmMenu.pause();
    AUDIO_FILES.bgmMenu.currentTime = 0;
  } catch(e) {}
  
  try {
    AUDIO_FILES.bgmGame.pause();
    AUDIO_FILES.bgmGame.currentTime = 0;
  } catch(e) {}
}

// ==========================================
// 1. STARFIELD BACKGROUND
// ==========================================
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
const STARS = Array.from({length:140}, ()=>({
  x: Math.random()*1920, y: Math.random()*1080, r: Math.random()*1.5+0.3, s: Math.random()*0.4+0.1
}));
function drawBG() {
  bgCanvas.width = window.innerWidth; bgCanvas.height = window.innerHeight;
  bgCtx.clearRect(0,0,bgCanvas.width,bgCanvas.height);
  bgCtx.fillStyle='#0d1117'; bgCtx.fillRect(0,0,bgCanvas.width,bgCanvas.height);
  STARS.forEach(s=>{
    s.x += s.s; if(s.x>bgCanvas.width) s.x=0;
    bgCtx.beginPath(); bgCtx.arc(s.x,s.y,s.r,0,Math.PI*2);
    bgCtx.fillStyle=`rgba(255,255,255,${0.3+Math.random()*0.2})`; bgCtx.fill();
  });
  requestAnimationFrame(drawBG);
}
drawBG();

// ==========================================
// 2. MISSION CONFIG & DATA
// ==========================================
const MISSIONS = [
  { id: 'mata', title: 'Mata Sehat 👁️', emoji: '👁️', nutrient: 'Vitamin A', desc: 'Makan makanan kaya Vitamin A!', color: '#e67e22', targets: ['🥕','🍠','🥭','🌽'], labelTarget: '🥕 Wortel • 🍠 Ubi Jalar • 🥭 Mangga • 🌽 Jagung Manis', fact: 'Vitamin A menjaga kornea mata tetap lembap.' },
  { id: 'imun', title: 'Imun Kuat 🛡️', emoji: '🛡️', nutrient: 'Vitamin C', desc: 'Makan makanan kaya Vitamin C!', color: '#e74c3c', targets: ['🍊','🍋','🍓','🫐'], labelTarget: '🍊 Jeruk • 🍋 Lemon • 🍓 Stroberi • 🫐 Blueberry', fact: 'Vitamin C merangsang produksi sel darah putih.' },
  { id: 'tulang', title: 'Tulang Kuat 🦴', emoji: '🦴', nutrient: 'Kalsium', desc: 'Makan makanan kaya Kalsium!', color: '#ecf0f1', targets: ['🥛','🧀','🥦','🐟'], labelTarget: '🥛 Susu Sapi • 🧀 Keju • 🥦 Brokoli • 🐟 Ikan Kembung', fact: 'Kalsium adalah mineral utama pembangun tulang.' },
  { id: 'otak', title: 'Otak Cerdas 🧠', emoji: '🧠', nutrient: 'Omega-3', desc: 'Makan makanan kaya Omega-3!', color: '#9b59b6', targets: ['🐟','🥑','🥜','🐠'], labelTarget: '🐟 Ikan Salmon • 🥑 Alpukat • 🥜 Kacang Kenari • 🐠 Ikan Tuna', fact: 'Omega-3 DHA membangun sel saraf.' },
  { id: 'kulit', title: 'Kulit Glowing ✨', emoji: '✨', nutrient: 'Vitamin E', desc: 'Makan makanan kaya Vitamin E!', color: '#f39c12', targets: ['🥑','🌻','🥬','🫒'], labelTarget: '🥑 Alpukat • 🌻 Biji Bunga Matahari • 🥬 Bayam • 🫒 Minyak Zaitun', fact: 'Vitamin E adalah antioksidan kuat pelindung sel.' },
  { id: 'energi', title: 'Energi Penuh ⚡', emoji: '⚡', nutrient: 'Karbohidrat', desc: 'Makan karbohidrat untuk energi!', color: '#f1c40f', targets: ['🍚','🍞','🌾','🥔'], labelTarget: '🍚 Nasi Merah • 🍞 Roti Gandum • 🌾 Oatmeal • 🥔 Kentang Rebus', fact: 'Karbohidrat kompleks memberi energi stabil.' },
  { id: 'otot', title: 'Otot Kuat 💪', emoji: '💪', nutrient: 'Protein', desc: 'Makan makanan kaya Protein!', color: '#c0392b', targets: ['🥚','🍗','🥩','🦐'], labelTarget: '🥚 Telur Rebus • 🍗 Daging Ayam • 🥩 Daging Sapi • 🦐 Udang', fact: 'Protein berfungsi memperbaiki jaringan tubuh dan membangun massa otot.' },
  { id: 'darah', title: 'Darah Sehat 🩸', emoji: '🩸', nutrient: 'Zat Besi', desc: 'Makan makanan kaya Zat Besi!', color: '#8e44ad', targets: ['🥬','🫘','🥩','🍎'], labelTarget: '🥬 Bayam • 🫘 Kacang Merah • 🥩 Daging Merah • 🍎 Apel', fact: 'Zat besi membantu sel darah merah mengangkut oksigen ke seluruh tubuh.' }
];

const ALL_FOOD = ['🥕','🍠','🥭','🌽','🍊','🍋','🍓','🫐','🥛','🧀','🥦','🐟','🐠','🥑','🥜','🌻','🥬','🫒','🍚','🍞','🌾','🥔','🥚','🍗','🥩','🦐','🫘','🍎'];
const JUNK = ['🍔','🍟','🍕','🧁','🥤','🍩','🍫','🦠','💊'];

// ==========================================
// 3. GAME STATE
// ==========================================
let gState = {
  phase: 'intro', mission: null, score: 0, lives: 3, timeLeft: 60, combo: 0,
  mouthOpen: false, prevMouthOpen: false, 
  mouthX: 0, mouthY: 0, // <-- Tambahan variabel koordinat
  entities: [], particles: [],
  timerInterval: null, spawnInterval: null, animId: null,
};

const gc = document.getElementById('gameCanvas');
const gx = gc.getContext('2d');
function resizeCanvas() { gc.width = window.innerWidth; gc.height = window.innerHeight; }
resizeCanvas(); window.addEventListener('resize', resizeCanvas);

// ==========================================
// 4. MEDIAPIPE FACE MESH
// ==========================================
const MOUTH_TOP = 13, MOUTH_BOT = 14, LEFT_INNER = 308, RIGHT_INNER = 78;
const OPEN_RATIO = 0.06;

let faceMesh = null, camApi = null;

async function requestCamera() {
  const camVideo = document.getElementById('camVideo');
  const errEl = document.getElementById('cam-error');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480}});
    camVideo.srcObject = stream;

    faceMesh = new FaceMesh({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}` });
    faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    faceMesh.onResults(onFaceResults);

    camApi = new Camera(camVideo, { onFrame: async () => { await faceMesh.send({ image: camVideo }); }, width: 640, height: 480 });
    camApi.start();
    showScreen('screen-mission'); buildMissionGrid(); startBGM('menu');
  } catch(e) { errEl.style.display = 'block'; console.error(e); }
}

function onFaceResults(results) {
  if (!results.multiFaceLandmarks || !results.multiFaceLandmarks.length) return;
  const lm = results.multiFaceLandmarks[0];
  
  // Ambil titik landmark untuk kalkulasi buka/tutup
  const top = lm[MOUTH_TOP], bot = lm[MOUTH_BOT];
  const mh = Math.abs(bot.y - top.y);
  const mw = Math.abs(lm[RIGHT_INNER].x - lm[LEFT_INNER].x);
  const ratio = mh / (mw || 0.01);

  // Kalkulasi koordinat tengah mulut di layar (X dibalik karena efek mirror video)
  const mouthCenterX = (top.x + bot.x) / 2;
  const mouthCenterY = (top.y + bot.y) / 2;
  gState.mouthX = (1 - mouthCenterX) * gc.width;
  gState.mouthY = mouthCenterY * gc.height;

  const isOpen = ratio > OPEN_RATIO;
  const ms = document.getElementById('mouth-status');
  const lbl = document.getElementById('mouth-label');

  if (isOpen !== gState.mouthOpen) {
    if (isOpen) { SFX.mouthOpen(); ms.className='open';  lbl.textContent='😮 Mulut Terbuka – Siap!'; }
    else        { SFX.mouthClose(); ms.className='closed'; lbl.textContent='😋 Mulut Tertutup – Makan!'; }
  }

  gState.prevMouthOpen = gState.mouthOpen;
  gState.mouthOpen = isOpen;

  if (gState.phase === 'playing' && gState.prevMouthOpen && !gState.mouthOpen) {
    tryEat();
  }
}

function tryEat() {
  if (gState.entities.length === 0) return;
  
  const catchRadius = 70; // Jarak toleransi area tangkapan mulut

  gState.entities = gState.entities.filter(e => {
    if (e.eaten) return false;
    
    // Hitung jarak (distance) antara makanan dan mulut
    const dx = e.x - gState.mouthX;
    const dy = e.y - gState.mouthY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Cek apakah makanan bersentuhan dengan mulut saat ditutup
    if (distance < catchRadius + (e.size / 2)) {
      handleEat(e);
      return false; // Hapus makanan yang berhasil digigit dari layar
    }
    
    return true; // Biarkan makanan lain tetap jatuh
  });
}

// ==========================================
// 5. ENTITY SYSTEM
// ==========================================
class FoodEntity {
  constructor(mission) {
    this.size = 50 + Math.random() * 20;
    this.x = Math.random() * gc.width;
    this.y = -this.size;
    
    // Progress: 0.0 di awal, 1.0 di akhir
    const timeProgress = (60 - gState.timeLeft) / 60;
    
    // Pengali kecepatan (1x di awal, 2.5x di akhir)
    const speedMult = 1 + (timeProgress * 1.5);
    
    // Kecepatan dasar diturunkan agar detik awal pelan dan bisa dinikmati
    this.vx = (Math.random() - 0.5) * 1.5 * speedMult;
    this.vy = (1.5 + Math.random() * 1.5) * speedMult; 
    
    this.rotation = 0; 
    this.rotSpeed = (Math.random() - 0.5) * 0.06;
    this.alpha = 1; 
    this.eaten = false;

    const isJunk = Math.random() < 0.22;
    if (isJunk) {
      this.emoji = JUNK[Math.floor(Math.random() * JUNK.length)];
      this.isTarget = false; 
      this.isJunk = true;
    } else {
      const allPool = [...ALL_FOOD];
      this.emoji = allPool[Math.floor(Math.random() * allPool.length)];
      this.isTarget = mission.targets.includes(this.emoji);
      this.isJunk = false;
    }
    this.glow = this.isTarget ? mission.color : (this.isJunk ? '#e74c3c' : 'transparent');
  }
  
  update() {
    this.x += this.vx; this.y += this.vy; this.rotation += this.rotSpeed;
    if (this.x < 0) { this.x = 0; this.vx *= -1; }
    if (this.x > gc.width) { this.x = gc.width; this.vx *= -1; }
    return this.y < gc.height + 120 && this.alpha > 0.01;
  }

  draw(ctx) {
    ctx.save(); ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y); ctx.rotate(this.rotation);
    if (this.isTarget) { ctx.shadowColor = this.glow; ctx.shadowBlur = 22; }
    else if (this.isJunk) { ctx.shadowColor = '#ff3333'; ctx.shadowBlur = 16; }
    ctx.font = `${this.size}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.emoji, 0, 0);
    if (this.isTarget) { ctx.beginPath(); ctx.arc(0,0,this.size*0.7,0,Math.PI*2); ctx.strokeStyle = this.glow+'88'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
  }
}

class Particle {
  constructor(x,y,color,emoji='') {
    this.x=x; this.y=y; this.vx=(Math.random()-0.5)*14; this.vy=(Math.random()-1)*14;
    this.life=1; this.decay=0.018+Math.random()*0.02;
    this.color=color; this.size=Math.random()*6+2; this.emoji=emoji; this.emojiSize=Math.random()*20+14;
  }
  update() { this.x+=this.vx; this.vy+=0.4; this.y+=this.vy; this.life-=this.decay; return this.life>0; }
  draw(ctx) {
    ctx.save(); ctx.globalAlpha=this.life;
    if (this.emoji) { ctx.font=this.emojiSize+'px serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(this.emoji,this.x,this.y); }
    else { ctx.fillStyle=this.color; ctx.beginPath(); ctx.arc(this.x,this.y,this.size,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  }
}

// ==========================================
// 6. EAT LOGIC & VISUAL EFFECTS
// ==========================================
function handleEat(e) {
  const cx = gc.width/2, cy = gc.height*0.72;
  
  if (e.isJunk) {
    // Makan Racun / Junk Food
    SFX.racun(); 
    loseLife(); spawnParticles(cx,cy,'#e74c3c',12,'💥'); flash('#e74c3c');
    gState.combo=0; showMissionFlash('💀 Junk Food! -1 Nyawa', '#e74c3c');
    
  } else if (e.isTarget) {
    // Makan Benar
    gState.combo++; const bonus = gState.combo>1 ? gState.combo*5 : 0;
    const pts = 20 + bonus; gState.score += pts;
    
    SFX.benar(); 
    if (gState.combo>1) { SFX.combo(); showCombo(gState.combo); }
    
    spawnParticles(cx,cy,'#2ecc71',14,'⭐'); flash('#2ecc71'); showMissionFlash(`+${pts} 😋`, '#2ecc71');
    updateHUD();
    
  } else {
    // Makan Salah (Buah sehat tapi bukan target misinya)
    gState.combo=0; 
    SFX.salah(); 
    loseLife(); spawnParticles(cx,cy,'#e67e22',10,'❌');
    flash('#e67e22'); showMissionFlash('❌ Makanan Salah! -1 Nyawa', '#e67e22');
  }
}

function loseLife() {
  gState.lives--; updateHUD(); shakeScreen();
  if (gState.lives<=0) endGame('lose');
}

function spawnParticles(x,y,color,n,emoji='') { for(let i=0;i<n;i++) gState.particles.push(new Particle(x,y,color,i<3?emoji:'')); }
function flash(color) { const el = document.getElementById('flash'); el.style.background = color; el.style.opacity='0.35'; setTimeout(()=>el.style.opacity='0',150); }

let shakeTimeout=0;
function shakeScreen() {
  const w=document.getElementById('game-wrapper'); w.style.transform='translateX(-10px)';
  clearTimeout(shakeTimeout); shakeTimeout=setTimeout(()=>w.style.transform='',120);
  setTimeout(()=>w.style.transform='translateX(8px)',60); setTimeout(()=>w.style.transform='',120);
}

let comboTimeout=0;
function showCombo(n) {
  const el=document.getElementById('combo-banner');
  const labels=['','','DOUBLE!','TRIPLE!','QUAD!','PENTA!','ULTRA!','LEGENDARY!'];
  el.textContent=(labels[n]||`×${n} COMBO!`); el.classList.add('show');
  clearTimeout(comboTimeout); comboTimeout=setTimeout(()=>el.classList.remove('show'),900);
}

let mfTimeout=0;
function showMissionFlash(text, color) {
  const el=document.getElementById('mission-flash'); el.textContent=text; el.style.color=color;
  el.style.transition='none'; el.style.opacity='1'; el.style.transform='translate(-50%,-50%) scale(1)';
  clearTimeout(mfTimeout);
  mfTimeout=setTimeout(()=>{ el.style.transition='opacity 0.4s, transform 0.4s'; el.style.opacity='0'; el.style.transform='translate(-50%,-60%) scale(0.8)'; },700);
}

// ==========================================
// 7. GAME LOOP
// ==========================================
function gameLoop() {
  gx.clearRect(0,0,gc.width,gc.height);
  if (gState.phase==='playing') {
    gx.save(); gx.globalAlpha = 0.55; gx.font = "16px 'Nunito',sans-serif"; gx.fillStyle = gState.mouthOpen ? '#2ecc71' : '#ffffff'; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillText(gState.mouthOpen ? '😮 Buka — siap makan!' : '😋 Tutup mulut untuk makan!', gc.width / 2, gc.height - 30); gx.restore();

    gState.entities = gState.entities.filter(e=>{ const alive = e.update(); if(alive) e.draw(gx); return alive; });
    gState.particles = gState.particles.filter(p=>{ const alive = p.update(); if(alive) p.draw(gx); return alive; });

    // (di dalam function gameLoop() > if (gState.phase==='playing'))
    
    // Indikator visual mulut saat terbuka (Hitbox Catcher)
    if (gState.mouthOpen) {
      gx.save();
      gx.beginPath();
      gx.arc(gState.mouthX, gState.mouthY, 70, 0, Math.PI * 2);
      gx.fillStyle = 'rgba(46, 204, 113, 0.25)'; // Area hijau transparan
      gx.fill();
      gx.lineWidth = 3;
      gx.strokeStyle = '#2ecc71'; // Garis tepi hijau
      gx.stroke();
      gx.restore();
    }
  }
  gState.animId = requestAnimationFrame(gameLoop);
}

// ==========================================
// 8. FLOW MANAGEMENT
// ==========================================
function buildMissionGrid() {
  const grid=document.getElementById('mission-select-grid'); grid.innerHTML='';
  MISSIONS.forEach(m=>{
    const card=document.createElement('div'); card.className='mission-card';
    card.innerHTML=`<div class="mc-emoji">${m.emoji}</div><div class="mc-title">${m.title}</div><div class="mc-desc">${m.nutrient}</div>`;
    card.onclick=()=>selectMission(m); grid.appendChild(card);
  });
}

function selectMission(m) {
  gState.mission=m;
  document.getElementById('mission-target-emoji').textContent=m.emoji;
  document.getElementById('mission-title').textContent=m.title;
  document.getElementById('mission-desc').innerHTML=`<strong>Makan:</strong><br><span style="font-size:15px;line-height:2">${m.labelTarget}</span>`;
  startCountdown();
}

function startCountdown() {
  showScreen('screen-countdown');
  let n=3; 
  const numEl=document.getElementById('countdown-num');
  const lblEl=document.getElementById('countdown-label');
  
  lblEl.textContent=gState.mission.title+' – Siap?'; 
  numEl.textContent=n; 
  
  // Hentikan BGM Menu dan mainkan tick pertama
  stopBGM(); 
  SFX.tick();

  const iv=setInterval(()=>{
    n--;
    if(n>0) { 
      numEl.textContent=n; 
      SFX.tick(); // Bunyi angka 2 dan 1
    }
    else if(n===0) { 
      numEl.textContent='😮'; 
      lblEl.textContent='BUKA MULUT – SIAP!'; 
      SFX.go(); // Bunyi spesifik saat "GO"
    }
    else { 
      clearInterval(iv); 
      startPlaying(); 
    }
  },1000);
}

function startPlaying() {
  // PENTING: Bersihkan timer dan frame lama agar kecepatan tidak dobel/menumpuk saat restart!
  clearInterval(gState.timerInterval);
  clearInterval(gState.spawnInterval);
  cancelAnimationFrame(gState.animId);

  // Reset semua variabel kembali ke pengaturan awal
  gState.score=0; gState.lives=3; gState.timeLeft=60; 
  gState.combo=0; gState.entities=[]; gState.particles=[]; gState.phase='playing';
  showScreen(null); updateHUD(); startBGM('game'); 
  
  gState.spawnInterval = setInterval(() => {
    if(gState.phase !== 'playing') return;
    
    // Progress: 0.0 (saat detik 60) -> 1.0 (saat detik 0)
    const timeProgress = (60 - gState.timeLeft) / 60; 
    
    // 1. BASE SPAWN: Awalnya murni 1 buah per interval, perlahan naik jadi 4 buah
    const rate = 1 + Math.floor(timeProgress * 3); 
    for(let i=0; i < rate; i++) { 
      setTimeout(() => gState.entities.push(new FoodEntity(gState.mission)), i * 300); 
    }

    // 2. MEKANIK BURST: Peluang 0% di awal game, jadi detik awal dipastikan aman.
    // Perlahan naik hingga 50% menjelang akhir game.
    const burstChance = timeProgress * 0.5; 
    
    if (burstChance > 0 && Math.random() < burstChance) {
       const burstCount = 2 + Math.floor(timeProgress * 3); 
       for(let j=0; j < burstCount; j++) {
          let food = new FoodEntity(gState.mission);
          food.emoji = gState.mission.targets[Math.floor(Math.random() * gState.mission.targets.length)];
          food.isTarget = true;
          food.isJunk = false;
          food.glow = gState.mission.color;
          gState.entities.push(food);
       }
    }
  }, 1000);

  gState.timerInterval = setInterval(()=>{
    if(gState.phase!=='playing') return;
    gState.timeLeft--; updateHUD();
    if(gState.timeLeft<=10) SFX.tick();
    if(gState.timeLeft<=0) endGame('time');
  }, 1000);
  
  gameLoop();
}

function endGame(reason) {
  gState.phase='results'; stopBGM(); clearInterval(gState.timerInterval); clearInterval(gState.spawnInterval);
  const s=gState.score; let grade,gradeColor,title,desc;
  if(reason==='lose'){ grade='F'; gradeColor='#e74c3c'; title='💀 Misi Gagal!'; desc='Tubuhmu terlalu banyak makan yang salah. Coba lagi!'; SFX.gameover(); }
  else {
    SFX.win();
    if(s>=500){ grade='S'; title='🏆 SEMPURNA!'; desc='Luar biasa! Kamu master nutrisi sejati!'; }
    else if(s>=350){ grade='A'; title='🎉 Hebat!'; desc='Kamu berhasil misi dengan sangat baik!'; }
    else if(s>=200){ grade='B'; title='👍 Bagus!'; desc='Lumayan! Terus tingkatkan pola makanmu.'; }
    else if(s>=80){ grade='C'; title='😅 Cukup'; desc='Perlu latihan lebih banyak!'; }
    else { grade='D'; title='😬 Perlu Belajar'; desc='Pelajari lagi kandungan gizi makanan.'; }
  }
  document.getElementById('results-title').textContent=title;
  const gradeEl=document.getElementById('results-grade'); gradeEl.textContent=grade; gradeEl.className='grade '+grade;
  document.getElementById('results-desc').innerHTML=`${desc}<br><br><em style="color:#aaa;font-size:14px">💡 ${gState.mission.fact}</em>`;
  document.getElementById('results-score').textContent=`Skor: ${s} Poin`;
  setTimeout(()=>showScreen('results-screen'),400);
}

function replayMission() { selectMission(gState.mission); }

function updateHUD() {
  document.getElementById('hud-score').textContent='Skor: '+gState.score;
  let hearts=''; for(let i=0;i<gState.lives;i++) hearts+='❤️'; for(let i=gState.lives;i<3;i++) hearts+='🖤';
  document.getElementById('hud-lives').textContent=hearts;
  const m=Math.floor(gState.timeLeft/60), s=gState.timeLeft%60; document.getElementById('hud-timer').textContent=`⏱ ${m}:${s<10?'0':''}${s}`;
}

const SCREENS = { 'intro': 'screen-intro', 'camera-check': 'screen-camera-check', 'mission': 'screen-mission', 'countdown': 'screen-countdown', 'results': 'results-screen' };
function showScreen(id) { Object.values(SCREENS).forEach(sid=>{ document.getElementById(sid).style.display='none'; }); if(id) document.getElementById(id).style.display='flex'; }
showScreen('screen-intro');

// ==========================================
// FITUR FULLSCREEN
// ==========================================
function toggleFullScreen() {
  const btn = document.getElementById('btn-fullscreen');
  
  if (!document.fullscreenElement) {
    // Meminta browser untuk masuk mode fullscreen pada seluruh elemen HTML
    document.documentElement.requestFullscreen().then(() => {
      btn.textContent = "✖ Keluar Fullscreen";
    }).catch(err => {
      console.warn(`Gagal mengaktifkan fullscreen: ${err.message}`);
    });
  } else {
    // Keluar dari mode fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen().then(() => {
        btn.textContent = "🔲 Fullscreen";
      });
    }
  }
}