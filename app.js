(function () {
  'use strict';

  var STORAGE_KEY = 'secret-lab-state-v1';
  var CARDS = Array.isArray(window.SECRET_CARDS) ? window.SECRET_CARDS : [];
  var CARD_TYPES = window.CARD_TYPES || {};
  var CARD_BY_ID = {};
  var CARD_INDEX = {};

  CARDS.forEach(function (card, index) {
    CARD_BY_ID[card.id] = card;
    CARD_INDEX[card.id] = index;
  });

  function byId(id) {
    return document.getElementById(id);
  }

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function pad2(number) {
    return number < 10 ? '0' + number : String(number);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function safeRandom() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        return buffer[0] / 4294967296;
      }
    } catch (error) {}
    return Math.random();
  }

  function randomBetween(min, max) {
    return min + safeRandom() * (max - min);
  }

  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReducedMotion() {
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function defaultState() {
    return {
      version: 1,
      entered: false,
      favorites: [],
      recentDraws: [],
      currentCardId: null,
      mood: null,
      discoveries: {
        bunny: false,
        bunnyStage: 0,
        star: false,
        starStage: 0,
        bowFound: false,
        bowStage: 0,
        envelope: false
      },
      letterRead: false
    };
  }

  function loadState() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return base;

      base.entered = parsed.entered === true;
      base.letterRead = parsed.letterRead === true;
      base.currentCardId = CARD_BY_ID[parsed.currentCardId] ? parsed.currentCardId : null;
      base.mood = ({ sakura: true, mint: true, galaxy: true, cream: true })[parsed.mood] ? parsed.mood : null;

      if (Array.isArray(parsed.favorites)) {
        parsed.favorites.forEach(function (id) {
          if (CARD_BY_ID[id] && base.favorites.indexOf(id) === -1) base.favorites.push(id);
        });
      }

      if (Array.isArray(parsed.recentDraws)) {
        parsed.recentDraws.forEach(function (id) {
          if (CARD_BY_ID[id] && base.recentDraws.indexOf(id) === -1) base.recentDraws.push(id);
        });
        base.recentDraws = base.recentDraws.slice(-12);
      }

      var savedDiscoveries = parsed.discoveries || {};
      base.discoveries.bunny = savedDiscoveries.bunny === true;
      base.discoveries.bunnyStage = Math.max(0, Math.min(3, parseInt(savedDiscoveries.bunnyStage, 10) || 0));
      base.discoveries.star = savedDiscoveries.star === true;
      base.discoveries.starStage = Math.max(0, Math.min(2, parseInt(savedDiscoveries.starStage, 10) || 0));
      base.discoveries.bowFound = savedDiscoveries.bowFound === true;
      base.discoveries.bowStage = Math.max(0, Math.min(3, parseInt(savedDiscoveries.bowStage, 10) || 0));
      base.discoveries.envelope = savedDiscoveries.envelope === true;
    } catch (error) {}
    return base;
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {}
  }

  /* ---------- DOM references ---------- */

  var html = document.documentElement;
  var body = document.body;
  var app = byId('app');
  var entry = byId('entry');
  var entrySoundBtn = byId('entrySoundBtn');
  var giftScene = byId('giftScene');
  var giftButterflies = byId('giftButterflies');
  var openGiftBtn = byId('openGiftBtn');

  var musicBtn = byId('musicBtn');
  var favoritesBtn = byId('favoritesBtn');
  var favCount = byId('favCount');
  var discoveryBtn = byId('discoveryBtn');
  var footerDiscoveryBtn = byId('footerDiscoveryBtn');
  var discoveryCount = byId('discoveryCount');
  var progressDots = all('.progress-dots i');

  var todayDate = byId('todayDate');
  var dailyDateStamp = byId('dailyDateStamp');
  var letterDate = byId('letterDate');

  var rabbitButton = byId('rabbitButton');
  var rabbitSvg = rabbitButton.querySelector('.rabbit-svg');
  var rabbitBubble = byId('rabbitBubble');
  var starSticker = byId('starSticker');
  var bowSticker = byId('bowSticker');
  var hiddenEnvelope = byId('hiddenEnvelope');

  var oracleCard = byId('oracleCard');
  var cardScene = byId('cardScene');
  var cardCover = oracleCard.querySelector('.card-face--cover');
  var cardContent = byId('cardContent');
  var drawBtn = byId('drawBtn');
  var drawBtnText = byId('drawBtnText');
  var favoriteCurrentBtn = byId('favoriteCurrentBtn');
  var favoriteCurrentText = byId('favoriteCurrentText');
  var oracleStatus = byId('oracleStatus');
  var dailyContent = byId('dailyContent');
  var dailyCard = dailyContent.closest('.daily-card');
  var dailyFavBtn = byId('dailyFavBtn');
  var dailyFavText = byId('dailyFavText');

  var moodLayout = document.querySelector('.mood-layout');
  var moodStage = byId('moodStage');
  var moodCaptionEyebrow = byId('moodCaptionEyebrow');
  var moodCaption = byId('moodCaption');
  var moodResult = byId('moodResult');
  var moodOptions = all('.mood-option');

  var letterNookCard = byId('letterNookCard');
  var openLetterBtn = byId('openLetterBtn');
  var openLetterBtnText = byId('openLetterBtnText');

  var whisperCard = byId('whisperCard');
  var whisperIconUse = whisperCard.querySelector('.whisper-card__icon use');
  var whisperLabel = byId('whisperLabel');
  var whisperTitle = byId('whisperTitle');
  var whisperText = byId('whisperText');
  var whisperSteps = byId('whisperSteps');
  var whisperHint = byId('whisperHint');
  var whisperCloseBtn = byId('whisperCloseBtn');

  var modalLayer = byId('modalLayer');
  var favoritesSheet = byId('favoritesSheet');
  var discoveriesSheet = byId('discoveriesSheet');
  var favoritesSub = byId('favoritesSub');
  var favoritesBody = byId('favoritesBody');
  var discoveriesSub = byId('discoveriesSub');
  var discoveryList = byId('discoveryList');
  var replayEntryBtn = byId('replayEntryBtn');

  var letterLayer = byId('letterLayer');
  var letterSheet = byId('letterSheet');
  var letterBody = byId('letterBody');
  var skipTypingBtn = byId('skipTypingBtn');
  var closeLetterBtn = byId('closeLetterBtn');

  var toast = byId('toast');
  var fxCanvas = byId('fxCanvas');

  /* ---------- Toast ---------- */

  var toastTimer = null;

  function showToast(message, duration) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, typeof duration === 'number' ? duration : 2500);
  }

  /* ---------- Canvas particle effects ---------- */

  var fx = {
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    particles: [],
    running: false,
    lastTime: 0,
    frameId: 0
  };

  function resizeFx() {
    if (!fxCanvas) return;
    fx.dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = window.innerWidth;
    fx.height = window.innerHeight;
    fxCanvas.width = Math.round(fx.width * fx.dpr);
    fxCanvas.height = Math.round(fx.height * fx.dpr);
    if (!fx.ctx) {
      try {
        fx.ctx = fxCanvas.getContext('2d');
      } catch (error) {
        fx.ctx = null;
      }
    }
    if (fx.ctx) fx.ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
  }

  function drawParticleShape(ctx, particle) {
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.globalAlpha = Math.max(0, Math.min(1, 1 - Math.pow(particle.life / particle.ttl, 2.8)));
    ctx.fillStyle = particle.color;

    if (particle.shape === 'petal') {
      ctx.beginPath();
      ctx.ellipse(0, 0, particle.size * 1.25, particle.size * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha *= 0.45;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-particle.size * 0.35, -particle.size * 0.15, particle.size * 0.35, particle.size * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (particle.shape === 'star') {
      ctx.beginPath();
      var outer = particle.size * 1.35;
      var inner = particle.size * 0.38;
      for (var i = 0; i < 8; i += 1) {
        var radius = i % 2 === 0 ? outer : inner;
        var angle = (Math.PI / 4) * i;
        var px = Math.cos(angle) * radius;
        var py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (particle.shape === 'ribbon') {
      var w = particle.size * 1.7;
      var h = particle.size * 0.62;
      var r = Math.min(w, h) / 2;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + r, -h / 2);
      ctx.lineTo(w / 2 - r, -h / 2);
      ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, 0);
      ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      ctx.lineTo(-w / 2 + r, h / 2);
      ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, 0);
      ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, particle.size * 0.78, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function runFxFrame(timestamp) {
    if (!fx.running || !fx.ctx) return;
    var delta = Math.min((timestamp - fx.lastTime) / 1000 || 0.016, 0.034);
    fx.lastTime = timestamp;
    fx.ctx.clearRect(0, 0, fx.width, fx.height);

    for (var i = fx.particles.length - 1; i >= 0; i -= 1) {
      var particle = fx.particles[i];
      particle.life += delta;
      if (particle.life >= particle.ttl || particle.y > fx.height + 60) {
        fx.particles.splice(i, 1);
        continue;
      }
      particle.vy += particle.gravity * delta;
      particle.vx *= Math.pow(0.986, delta * 60);
      particle.vy *= Math.pow(0.992, delta * 60);
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.rotation += particle.spin * delta;
      drawParticleShape(fx.ctx, particle);
    }

    if (fx.particles.length) {
      fx.frameId = window.requestAnimationFrame(runFxFrame);
    } else {
      fx.running = false;
      fx.ctx.clearRect(0, 0, fx.width, fx.height);
    }
  }

  function spawnBurst(x, y, options) {
    if (prefersReducedMotion() || !fxCanvas) return;
    if (!fx.ctx || fx.width !== window.innerWidth || fx.height !== window.innerHeight) resizeFx();
    if (!fx.ctx) return;

    options = options || {};
    var count = options.count || 32;
    var palette = options.palette || ['#e58aa8', '#f2b6c7', '#d7b678', '#c9bbe6', '#bddcd2', '#fff5ee'];
    var shapes = options.shapes || ['petal', 'star', 'ribbon', 'dot'];
    var maxSpeed = options.speed || 285;
    var lift = options.lift || 64;
    var gravity = typeof options.gravity === 'number' ? options.gravity : 310;

    for (var i = 0; i < count; i += 1) {
      var angle = safeRandom() * Math.PI * 2;
      var speed = randomBetween(maxSpeed * 0.26, maxSpeed);
      var shape = shapes[Math.floor(safeRandom() * shapes.length)];
      var size = shape === 'dot' ? randomBetween(2.4, 4.8) : randomBetween(4.2, 8.2);
      fx.particles.push({
        x: x + randomBetween(-3, 3),
        y: y + randomBetween(-4, 4),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - lift,
        gravity: gravity,
        rotation: safeRandom() * Math.PI * 2,
        spin: randomBetween(-6.5, 6.5),
        size: size,
        shape: shape,
        color: palette[Math.floor(safeRandom() * palette.length)],
        life: 0,
        ttl: randomBetween(0.75, 1.45)
      });
    }

    if (fx.particles.length > 160) fx.particles.splice(0, fx.particles.length - 160);

    if (!fx.running) {
      fx.running = true;
      fx.lastTime = performance.now();
      fx.frameId = window.requestAnimationFrame(runFxFrame);
    }
  }

  function clearFx() {
    fx.particles.length = 0;
    fx.running = false;
    if (fx.frameId) window.cancelAnimationFrame(fx.frameId);
    if (fx.ctx) fx.ctx.clearRect(0, 0, fx.width, fx.height);
  }

  /* ---------- Procedural music box ---------- */

  var NOTE_OFFSETS = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

  function noteFrequency(name) {
    var match = /^([A-G]#?)(\d)$/.exec(name);
    if (!match) return 440;
    var semitone = NOTE_OFFSETS[match[1]];
    var octave = parseInt(match[2], 10);
    var midi = (octave + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  var MUSIC_MELODY = [
    ['E5', 0.16], ['G5', 0.11], ['C6', 0.18], ['B5', 0.13],
    ['G5', 0.12], ['E5', 0.13], ['D5', 0.12], ['G5', 0.11],
    ['C6', 0.17], ['E6', 0.13], ['D6', 0.14], ['C6', 0.14],
    ['A5', 0.13], ['C6', 0.13], ['G5', 0.13], [null, 0],
    ['D5', 0.13], ['F5', 0.11], ['A5', 0.15], ['G5', 0.12],
    ['F5', 0.12], ['D5', 0.12], ['E5', 0.12], ['G5', 0.12],
    ['C6', 0.17], ['B5', 0.13], ['G5', 0.12], ['E5', 0.12],
    ['D5', 0.12], ['C5', 0.13], ['G4', 0.15], [null, 0]
  ];
  var MUSIC_BASS = ['C4', 'G3', 'F3', 'G3'];
  var MUSIC_STEP = 0.38;

  var music = {
    ctx: null,
    master: null,
    playing: false,
    timer: null,
    nextNoteTime: 0,
    noteIndex: 0,
    unsupported: false,

    ensureContext: function () {
      if (this.ctx) return true;
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        this.unsupported = true;
        return false;
      }
      try {
        this.ctx = new AudioCtor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.ctx.destination);
        return true;
      } catch (error) {
        this.unsupported = true;
        return false;
      }
    },

    playTone: function (frequency, velocity, when, decay) {
      if (!this.ctx || !this.master) return;
      var fundamental = this.ctx.createOscillator();
      var overtone = this.ctx.createOscillator();
      var fundamentalGain = this.ctx.createGain();
      var overtoneGain = this.ctx.createGain();

      fundamental.type = 'triangle';
      overtone.type = 'sine';
      fundamental.frequency.setValueAtTime(frequency, when);
      overtone.frequency.setValueAtTime(frequency * 2.005, when);

      var totalDecay = Math.max(0.8, decay || 1.9);
      fundamentalGain.gain.setValueAtTime(0.0001, when);
      fundamentalGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity), when + 0.014);
      fundamentalGain.gain.exponentialRampToValueAtTime(0.0001, when + totalDecay);

      overtoneGain.gain.setValueAtTime(0.0001, when);
      overtoneGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, velocity * 0.32), when + 0.009);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, when + totalDecay * 0.52);

      fundamental.connect(fundamentalGain);
      overtone.connect(overtoneGain);
      fundamentalGain.connect(this.master);
      overtoneGain.connect(this.master);

      var stopAt = when + totalDecay + 0.08;
      fundamental.start(when);
      overtone.start(when);
      fundamental.stop(stopAt);
      overtone.stop(stopAt);
    },

    scheduler: function () {
      if (!this.playing || !this.ctx) return;
      if (this.nextNoteTime < this.ctx.currentTime - 0.15) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      var horizon = this.ctx.currentTime + 0.55;
      while (this.nextNoteTime < horizon) {
        var step = this.noteIndex % MUSIC_MELODY.length;
        var melodyNote = MUSIC_MELODY[step];
        if (melodyNote[0]) {
          this.playTone(noteFrequency(melodyNote[0]), melodyNote[1], this.nextNoteTime, 1.85);
        }
        if (step % 8 === 0) {
          var bassNote = MUSIC_BASS[(step / 8) % MUSIC_BASS.length];
          this.playTone(noteFrequency(bassNote), 0.085, this.nextNoteTime, 2.7);
        }
        this.nextNoteTime += MUSIC_STEP;
        this.noteIndex += 1;
      }
    },

    setPlaying: function (shouldPlay) {
      if (shouldPlay) {
        if (!this.ensureContext()) return false;
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (error) {}
        }
        this.playing = true;
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.setTargetAtTime(0.12, this.ctx.currentTime, 0.06);
        this.nextNoteTime = this.ctx.currentTime + 0.08;
        this.noteIndex = 0;
        if (this.timer) window.clearInterval(this.timer);
        var self = this;
        this.scheduler();
        this.timer = window.setInterval(function () { self.scheduler(); }, 110);
        return true;
      }

      this.playing = false;
      if (this.timer) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      if (this.ctx && this.master) {
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.055);
        var context = this.ctx;
        window.setTimeout(function () {
          if (!music.playing && context && context.state === 'running') {
            try { context.suspend(); } catch (error) {}
          }
        }, 320);
      }
      return true;
    },

    chime: function (notes) {
      if (!this.playing || !this.ctx) return;
      var when = this.ctx.currentTime + 0.03;
      (notes || ['G5', 'C6', 'E6']).forEach(function (note, index) {
        music.playTone(noteFrequency(note), 0.12, when + index * 0.105, 1.45);
      });
    }
  };

  function updateMusicUI() {
    var isOn = music.playing;
    var iconId = isOn ? '#i-sound-on' : '#i-sound-off';
    var label = isOn ? '关闭背景音乐' : '打开背景音乐';

    [entrySoundBtn, musicBtn].forEach(function (button) {
      if (!button) return;
      button.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      button.setAttribute('aria-label', label);
      var use = button.querySelector('use');
      if (use) use.setAttribute('href', iconId);
    });

    var entryLabel = entrySoundBtn && entrySoundBtn.querySelector('span');
    if (entryLabel) entryLabel.textContent = isOn ? '音乐 开' : '音乐';
    var topLabel = musicBtn && musicBtn.querySelector('.icon-btn__label');
    if (topLabel) topLabel.textContent = isOn ? '音乐 开' : '音乐';
  }

  function toggleMusic() {
    var shouldPlay = !music.playing;
    var success = music.setPlaying(shouldPlay);
    if (!success) {
      showToast('这个浏览器暂时不支持播放背景音乐');
      return;
    }
    updateMusicUI();
    showToast(shouldPlay ? '背景音乐已打开 · 是很轻的八音盒' : '背景音乐已关闭');
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      clearFx();
      if (music.ctx && music.ctx.state === 'running') {
        try { music.ctx.suspend(); } catch (error) {}
      }
      return;
    }
    resizeFx();
    if (music.playing && music.ctx) {
      try { music.ctx.resume(); } catch (error) {}
      music.nextNoteTime = music.ctx.currentTime + 0.08;
    }
  }

  /* ---------- Dates & daily card ---------- */

  var WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  function getDateKey(date) {
    var current = date || new Date();
    return current.getFullYear() + '-' + pad2(current.getMonth() + 1) + '-' + pad2(current.getDate());
  }

  function hashString(text) {
    var hash = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function getDailyCard() {
    if (!CARDS.length) return null;
    var index = hashString(getDateKey() + '·secret-lab-daily-v1') % CARDS.length;
    return CARDS[index];
  }

  function initDateText() {
    var now = new Date();
    var month = now.getMonth() + 1;
    var day = now.getDate();
    var monthName = month === 12 ? '冬' : (month >= 3 && month <= 5 ? '春' : (month >= 6 && month <= 8 ? '夏' : '秋'));
    if (todayDate) todayDate.textContent = month + '月' + day + '日 · ' + WEEKDAYS[now.getDay()];
    if (dailyDateStamp) dailyDateStamp.textContent = pad2(month) + '.' + pad2(day);
    if (letterDate) letterDate.textContent = monthName + ' · 宜开心';
  }

  /* ---------- Whisper system (rabbit / star / bow) ---------- */

  var WHISPERS = {
    bunny: {
      label: 'Yuyu Says',
      title: '研究员柚柚的悄悄话',
      icon: '#i-bunny',
      messages: [
        '研究员柚柚：今日好运正在派送中，请保持可爱。',
        '柚柚歪了歪头：你刚刚点我，是不是说明今天心情还不错？',
        '柚柚递来一张便签：手账屋今日只接待一位特别嘉宾。'
      ],
      hint: '再点一下柚柚，它好像还有别的便签。',
      lastHint: '柚柚把便签都交给你啦。'
    },
    star: {
      label: 'Star Note',
      title: '星星贴纸的悄悄话',
      icon: '#i-star',
      messages: [
        '小发现：这里的每一颗星星，都是有人认真摆好的。',
        '再靠近一点看：最亮的那一颗，好像只朝你眨眼。'
      ],
      hint: '再点一下星星，它好像更亮了一点。',
      lastHint: '这是星星贴纸留下的小秘密。'
    },
    bow: {
      label: 'Bow Secret',
      title: '蝴蝶结里的悄悄话',
      icon: '#i-bow',
      messages: [
        '其实这个小玩意，是有人专门花时间做给你的。',
        '因为最近认识了一个喜欢洛丽塔和JK的女孩子。',
        '嗯，就是你。૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა'
      ],
      hint: '再碰一下蝴蝶结，它好像还有话想说。',
      lastHint: '蝴蝶结里的秘密，已经全部收好啦。'
    }
  };

  var whisperCloseTimer = null;

  function openWhisper(kind, messageIndex) {
    var config = WHISPERS[kind];
    if (!config) return;
    var safeIndex = Math.max(0, Math.min(config.messages.length - 1, messageIndex));
    window.clearTimeout(whisperCloseTimer);

    whisperCard.hidden = false;
    whisperCard.dataset.kind = kind;
    if (whisperIconUse) whisperIconUse.setAttribute('href', config.icon);
    whisperLabel.textContent = config.label;
    whisperTitle.textContent = config.title;
    whisperText.textContent = config.messages[safeIndex];

    whisperSteps.innerHTML = '';
    config.messages.forEach(function (_, index) {
      var step = document.createElement('i');
      if (index < safeIndex) step.className = 'is-done';
      if (index === safeIndex) step.className = 'is-active';
      whisperSteps.appendChild(step);
    });
    whisperHint.textContent = safeIndex >= config.messages.length - 1 ? config.lastHint : config.hint;

    whisperText.classList.remove('is-changing');
    void whisperText.offsetWidth;
    whisperText.classList.add('is-changing');

    window.requestAnimationFrame(function () {
      whisperCard.classList.add('is-visible');
    });
  }

  function closeWhisper() {
    if (whisperCard.hidden) return;
    whisperCard.classList.remove('is-visible');
    window.clearTimeout(whisperCloseTimer);
    whisperCloseTimer = window.setTimeout(function () {
      whisperCard.hidden = true;
    }, prefersReducedMotion() ? 20 : 300);
  }

  function centerOf(element) {
    var rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, rect: rect };
  }

  /* ---------- Discoveries ---------- */

  var DISCOVERY_DEFS = [
    {
      key: 'bunny',
      kind: 'bunny',
      name: '兔子研究员 · 柚柚',
      icon: '#i-bunny',
      hint: '它好像一直在手账旁边看着你。',
      foundText: function () { return '它把「今日好运正在派送中」的便签塞给了你。'; }
    },
    {
      key: 'star',
      kind: 'star',
      name: '角落的小星星',
      icon: '#i-star',
      hint: '日期旁边，有一点亮晶晶的光。',
      foundText: function () { return '每一颗星星，都是有人认真摆好的。'; }
    },
    {
      key: 'bow',
      kind: 'bow',
      name: '香槟金蝴蝶结',
      icon: '#i-bow',
      hint: '试着多碰它几次，它好像有话想说。',
      foundText: function (findings) {
        return findings.bowStage >= 3 ? '三句悄悄话，已经全部被你发现啦。' : '它好像还有话没说完，再回去碰碰它吧。';
      }
    },
    {
      key: 'envelope',
      kind: 'envelope',
      name: '夹层里的信封',
      icon: '#i-envelope',
      hint: '手账夹层里，露出一角奶油白。',
      foundText: function () { return '一封不着急被回应的信，已经轻轻拆开。'; }
    }
  ];

  function countDiscoveries() {
    var discoveries = state.discoveries;
    return [discoveries.bunny, discoveries.star, discoveries.bowFound, discoveries.envelope].filter(Boolean).length;
  }

  function renderDiscoveries() {
    if (!discoveryList) return;
    var findings = state.discoveries;
    var htmlParts = [];

    DISCOVERY_DEFS.forEach(function (item, index) {
      var found = item.key === 'bow' ? findings.bowFound : !!findings[item.key];
      htmlParts.push(
        '<article class="discovery-item' + (found ? ' is-found' : '') + '" data-kind="' + item.kind + '">' +
          '<div class="discovery-stamp" aria-hidden="true"><svg><use href="' + item.icon + '"></use></svg></div>' +
          '<div class="discovery-copy">' +
            '<h3>' + escapeHtml(item.name) + '</h3>' +
            '<p>' + escapeHtml(found ? item.foundText(findings) : item.hint) + '</p>' +
          '</div>' +
          '<div class="discovery-meta">' +
            '<span class="discovery-index">No.0' + (index + 1) + '</span>' +
            '<span class="discovery-status">' +
              '<svg aria-hidden="true"><use href="' + (found ? '#i-check' : '#i-lock') + '"></use></svg>' +
              (found ? '已发现' : '待发现') +
            '</span>' +
          '</div>' +
        '</article>'
      );
    });

    discoveryList.innerHTML = htmlParts.join('');
  }

  function updateLetterNookUI() {
    if (!letterNookCard) return;
    letterNookCard.classList.toggle('is-unlocked', !!state.discoveries.envelope);
    hiddenEnvelope.classList.toggle('is-opened', !!state.discoveries.envelope);
    if (openLetterBtnText) {
      openLetterBtnText.textContent = state.letterRead ? '再读一遍' : (state.discoveries.envelope ? '继续读这封信' : '拆开这封信');
    }
  }

  function updateDiscoveryUI() {
    var count = countDiscoveries();
    var total = DISCOVERY_DEFS.length;

    if (discoveryCount) discoveryCount.textContent = String(count);
    progressDots.forEach(function (dot, index) {
      dot.classList.toggle('is-found', index < count);
    });
    if (discoveryBtn) {
      discoveryBtn.setAttribute('aria-label', '打开彩蛋收集册，已发现 ' + count + ' 个，共 ' + total + ' 个');
    }
    if (discoveriesSub) {
      if (count === 0) discoveriesSub.textContent = '还有 4 个小秘密藏在手账屋的细节里。';
      else if (count === total) discoveriesSub.textContent = '四个小秘密都被你找到啦。';
      else discoveriesSub.textContent = '已经找到 ' + count + ' 个，还有 ' + (total - count) + ' 个藏在不经意的小地方。';
    }
    if (footerDiscoveryBtn) {
      footerDiscoveryBtn.textContent = count === total ? '四个彩蛋都找到啦 · 打开收集册' : '打开彩蛋收集册 · ' + count + '/' + total;
    }

    updateLetterNookUI();
    renderDiscoveries();
    return count;
  }

  function handleRabbitClick() {
    var before = countDiscoveries();
    var stages = WHISPERS.bunny.messages.length;
    state.discoveries.bunny = true;
    state.discoveries.bunnyStage = ((state.discoveries.bunnyStage || 0) % stages) + 1;
    saveState();
    var after = updateDiscoveryUI();

    rabbitButton.classList.remove('is-hopping');
    void rabbitButton.offsetWidth;
    rabbitButton.classList.add('is-hopping');
    window.setTimeout(function () { rabbitButton.classList.remove('is-hopping'); }, 720);

    rabbitBubble.textContent = '叫我吗？';
    rabbitBubble.classList.add('is-showing');
    window.setTimeout(function () { rabbitBubble.classList.remove('is-showing'); }, 1250);

    var point = centerOf(rabbitButton);
    spawnBurst(point.x, point.y - point.rect.height * 0.08, {
      count: 16,
      palette: ['#c9bbe6', '#e58aa8', '#d7b678', '#fff4f0'],
      shapes: ['petal', 'star', 'dot'],
      speed: 170,
      lift: 45,
      gravity: 190
    });

    openWhisper('bunny', state.discoveries.bunnyStage - 1);
    if (after > before) showToast('彩蛋 ' + after + '/4 · 找到了兔子研究员');
  }

  function handleStarClick() {
    var before = countDiscoveries();
    var stages = WHISPERS.star.messages.length;
    state.discoveries.star = true;
    state.discoveries.starStage = ((state.discoveries.starStage || 0) % stages) + 1;
    saveState();
    var after = updateDiscoveryUI();

    starSticker.classList.remove('is-celebrating');
    void starSticker.offsetWidth;
    starSticker.classList.add('is-celebrating');
    window.setTimeout(function () { starSticker.classList.remove('is-celebrating'); }, 780);

    var point = centerOf(starSticker);
    spawnBurst(point.x, point.y, {
      count: 22,
      palette: ['#d7b678', '#f3d48f', '#f2b6c7', '#fff5df', '#c9bbe6'],
      shapes: ['star', 'dot', 'petal'],
      speed: 200,
      lift: 50,
      gravity: 190
    });

    openWhisper('star', state.discoveries.starStage - 1);
    if (after > before) showToast('彩蛋 ' + after + '/4 · 找到了角落的小星星');
  }

  function handleBowClick() {
    var before = countDiscoveries();
    state.discoveries.bowFound = true;
    state.discoveries.bowStage = Math.min(3, (state.discoveries.bowStage || 0) + 1);
    if (state.discoveries.bowStage < 1) state.discoveries.bowStage = 1;
    saveState();
    var after = updateDiscoveryUI();

    bowSticker.classList.add('is-pressed');
    window.setTimeout(function () { bowSticker.classList.remove('is-pressed'); }, 380);

    var point = centerOf(bowSticker);
    if (state.discoveries.bowStage === 3) {
      spawnBurst(point.x, point.y, {
        count: 36,
        palette: ['#d7b678', '#f2b6c7', '#e58aa8', '#c9bbe6', '#fff6df'],
        shapes: ['petal', 'star', 'ribbon', 'dot'],
        speed: 245,
        lift: 68,
        gravity: 240
      });
    } else {
      spawnBurst(point.x, point.y, {
        count: 12,
        palette: ['#d7b678', '#f2b6c7', '#fff4df'],
        shapes: ['star', 'dot'],
        speed: 150,
        lift: 36,
        gravity: 190
      });
    }

    openWhisper('bow', state.discoveries.bowStage - 1);
    if (after > before) showToast('彩蛋 ' + after + '/4 · 找到了香槟金蝴蝶结');
  }

  /* ---------- Favorites ---------- */

  function isFavorite(cardId) {
    return state.favorites.indexOf(cardId) !== -1;
  }

  function toggleFavorite(cardId) {
    if (!CARD_BY_ID[cardId]) return false;
    var index = state.favorites.indexOf(cardId);
    var added;
    if (index === -1) {
      state.favorites.push(cardId);
      added = true;
    } else {
      state.favorites.splice(index, 1);
      added = false;
    }
    saveState();
    updateFavoriteSummary();
    updateFavoriteCurrentButton();
    updateDailyFavButton();
    if (!favoritesSheet.hidden) renderFavorites();
    return added;
  }

  function updateFavoriteSummary() {
    var count = state.favorites.length;
    if (favCount) favCount.textContent = String(count);
    if (favoritesBtn) {
      favoritesBtn.setAttribute('aria-label', '打开心动收藏册，当前 ' + count + ' 张');
    }
  }

  function updateFavoriteCurrentButton() {
    var card = CARD_BY_ID[state.currentCardId];
    if (!card) {
      favoriteCurrentBtn.disabled = true;
      favoriteCurrentBtn.setAttribute('aria-pressed', 'false');
      favoriteCurrentText.textContent = '收藏这张';
      var emptyUse = favoriteCurrentBtn.querySelector('use');
      if (emptyUse) emptyUse.setAttribute('href', '#i-heart-line');
      return;
    }

    favoriteCurrentBtn.disabled = false;
    var active = isFavorite(card.id);
    favoriteCurrentBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    favoriteCurrentText.textContent = active ? '已收藏' : '收藏这张';
    var use = favoriteCurrentBtn.querySelector('use');
    if (use) use.setAttribute('href', active ? '#i-heart' : '#i-heart-line');
  }

  function updateDailyFavButton() {
    var card = getDailyCard();
    if (!card || !dailyFavBtn) return;
    dailyFavBtn.dataset.cardId = card.id;
    var active = isFavorite(card.id);
    dailyFavBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    dailyFavText.textContent = active ? '已夹进收藏册' : '夹进收藏册';
    var use = dailyFavBtn.querySelector('use');
    if (use) use.setAttribute('href', active ? '#i-heart' : '#i-heart-line');
  }

  function renderFavorites() {
    if (!favoritesBody) return;
    var count = state.favorites.length;
    if (favoritesSub) {
      favoritesSub.textContent = count ? '收藏了 ' + count + ' 张手账纸片，只保存在这台设备。' : '还没有夹进任何一张纸片。';
    }

    if (!count) {
      favoritesBody.innerHTML =
        '<div class="fav-empty">' +
          '<div class="fav-empty__art" aria-hidden="true"><svg><use href="#i-album"></use></svg></div>' +
          '<h3>收藏册还是空空的</h3>' +
          '<p>遇到喜欢的纸片时，点一下「收藏这张」，它就会被轻轻夹进这里。</p>' +
          '<button class="btn btn--primary" type="button" data-go-oracle><span>去抽第一张</span><svg aria-hidden="true"><use href="#i-arrow-right"></use></svg></button>' +
        '</div>';
      return;
    }

    var parts = [];
    state.favorites.slice().reverse().forEach(function (cardId, reverseIndex) {
      var card = CARD_BY_ID[cardId];
      if (!card) return;
      var type = CARD_TYPES[card.type] || { name: '心动纸片', overline: '小纸片', tone: 'sakura' };
      var number = pad3(CARD_INDEX[cardId] + 1);
      parts.push(
        '<article class="fav-item" data-tone="' + escapeHtml(type.tone) + '" style="animation-delay:' + Math.min(reverseIndex * 35, 210) + 'ms">' +
          '<div class="fav-item__copy">' +
            '<div class="fav-item__meta"><span>' + escapeHtml(type.name) + '</span><span>No. ' + number + '</span></div>' +
            '<p class="fav-item__text">' + escapeHtml(card.text) + '</p>' +
          '</div>' +
          '<button class="fav-remove" type="button" data-fav-remove="' + escapeHtml(card.id) + '" aria-label="移除收藏：' + escapeHtml(card.text) + '">' +
            '<svg aria-hidden="true"><use href="#i-heart"></use></svg>' +
          '</button>' +
        '</article>'
      );
    });
    favoritesBody.innerHTML = '<div class="fav-list">' + parts.join('') + '</div>';
  }

  function pad3(number) {
    if (number < 10) return '00' + number;
    if (number < 100) return '0' + number;
    return String(number);
  }

  /* ---------- Oracle blind box ---------- */

  var isDrawing = false;

  function typeFor(card) {
    return CARD_TYPES[card.type] || { name: '心动纸片', overline: '小纸片', icon: '#i-star', note: '把这张小纸片收进今天的手账里。', tone: 'sakura' };
  }

  function buildCardMarkup(card, pop) {
    var type = typeFor(card);
    var number = pad3(CARD_INDEX[card.id] + 1);
    return (
      '<div class="card-face__inner' + (pop ? ' is-pop' : '') + '">' +
        '<div class="card-face__top">' +
          '<span class="card-type"><svg aria-hidden="true"><use href="' + type.icon + '"></use></svg><span>' + escapeHtml(type.name) + '</span></span>' +
          '<span class="card-no">NO. ' + number + ' / ' + pad3(CARDS.length) + '</span>' +
        '</div>' +
        '<div class="card-face__motif" aria-hidden="true"><svg><use href="' + type.icon + '"></use></svg></div>' +
        '<div class="card-face__copy">' +
          '<p class="card-overline">' + escapeHtml(type.overline) + '</p>' +
          '<p class="card-text">' + escapeHtml(card.text) + '</p>' +
        '</div>' +
        '<div class="card-face__foot">' +
          '<span class="card-note">' + escapeHtml(type.note) + '</span>' +
          '<span class="card-flourish" aria-hidden="true"><svg><use href="#i-flower"></use></svg></span>' +
        '</div>' +
      '</div>'
    );
  }

  function setCardSide(side) {
    var showContent = side === 'content';
    cardCover.setAttribute('aria-hidden', showContent ? 'true' : 'false');
    cardContent.setAttribute('aria-hidden', showContent ? 'false' : 'true');
  }

  function renderCardInto(card, animatePop) {
    var type = typeFor(card);
    cardContent.dataset.tone = type.tone;
    cardContent.dataset.type = card.type;
    cardContent.innerHTML = buildCardMarkup(card, animatePop);
    cardScene.style.setProperty('--scene-glow', 'var(--tone-glow)');
    var toneColor = {
      sakura: 'rgba(242, 182, 199, 0.56)',
      mint: 'rgba(189, 220, 210, 0.56)',
      champagne: 'rgba(225, 201, 149, 0.54)',
      lilac: 'rgba(201, 187, 230, 0.56)',
      berry: 'rgba(228, 163, 185, 0.54)'
    }[type.tone] || 'rgba(242, 182, 199, 0.56)';
    cardScene.style.setProperty('--scene-glow', toneColor);
  }

  function renderDailyCard(animate) {
    var card = getDailyCard();
    if (!card) {
      dailyContent.innerHTML = '<p class="daily-text">今日签语正在装进信封里，稍等一下下。</p>';
      return;
    }
    var type = typeFor(card);
    dailyCard.dataset.tone = type.tone;
    dailyContent.innerHTML =
      '<span class="daily-type"><svg aria-hidden="true"><use href="' + type.icon + '"></use></svg><span>' + escapeHtml(type.name) + '</span></span>' +
      '<p class="daily-overline">' + escapeHtml(type.overline) + '</p>' +
      '<p class="daily-text">' + escapeHtml(card.text) + '</p>' +
      '<p class="daily-note">' + escapeHtml(type.note) + '</p>';

    if (animate) {
      dailyContent.classList.remove('is-updating');
      void dailyContent.offsetWidth;
      dailyContent.classList.add('is-updating');
      window.setTimeout(function () { dailyContent.classList.remove('is-updating'); }, 580);
    }
    updateDailyFavButton();
  }

  function pickNextCard() {
    if (!CARDS.length) return null;
    var daily = getDailyCard();
    var dailyId = daily ? daily.id : null;
    var current = CARD_BY_ID[state.currentCardId];
    var recent = state.recentDraws || [];

    var pool = CARDS.filter(function (card) {
      return card.id !== dailyId && card.id !== state.currentCardId && recent.indexOf(card.id) === -1;
    });

    if (!pool.length) {
      pool = CARDS.filter(function (card) {
        return card.id !== dailyId && card.id !== state.currentCardId;
      });
    }
    if (!pool.length) {
      pool = CARDS.filter(function (card) { return card.id !== state.currentCardId; });
    }
    if (!pool.length) pool = CARDS.slice();

    if (current) {
      var differentType = pool.filter(function (card) { return card.type !== current.type; });
      if (differentType.length) pool = differentType;
    }

    var picked = pool[Math.floor(safeRandom() * pool.length)];
    state.recentDraws = state.recentDraws.filter(function (id) { return id !== picked.id; });
    state.recentDraws.push(picked.id);
    state.recentDraws = state.recentDraws.slice(-12);
    state.currentCardId = picked.id;
    saveState();
    return picked;
  }

  function finishDraw(card) {
    isDrawing = false;
    drawBtn.disabled = false;
    drawBtn.classList.remove('is-shuffling');
    drawBtnText.textContent = '再抽一张';
    oracleCard.classList.remove('is-spinning');
    favoriteCurrentBtn.disabled = false;
    updateFavoriteCurrentButton();

    var type = typeFor(card);
    oracleStatus.textContent = '抽到了「' + type.name + '」。喜欢的话，就把它夹进收藏册。';

    var rect = cardScene.getBoundingClientRect();
    var toneColor = {
      sakura: '#e58aa8',
      mint: '#7db8a8',
      champagne: '#d2af6e',
      lilac: '#a695d3',
      berry: '#cd6e8e'
    }[type.tone] || '#e58aa8';
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.42, {
      count: 30,
      palette: [toneColor, '#f2b6c7', '#d7b678', '#fff6ef', '#c9bbe6'],
      shapes: ['petal', 'star', 'ribbon', 'dot'],
      speed: 250,
      lift: 60,
      gravity: 260
    });
    music.chime();
  }

  function revealPickedCard() {
    var card = pickNextCard();
    if (!card) {
      isDrawing = false;
      drawBtn.disabled = false;
      drawBtnText.textContent = '抽取一张';
      oracleStatus.textContent = '纸片好像都藏起来了，刷新页面再试一次吧。';
      return;
    }
    renderCardInto(card, true);
    oracleCard.classList.remove('is-fast');
    void oracleCard.offsetWidth;
    oracleCard.classList.add('is-flipped');
    setCardSide('content');

    if (prefersReducedMotion()) {
      finishDraw(card);
    } else {
      window.setTimeout(function () { finishDraw(card); }, 760);
    }
  }

  function drawCard() {
    if (isDrawing) return;
    closeWhisper();
    isDrawing = true;
    drawBtn.disabled = true;
    favoriteCurrentBtn.disabled = true;
    drawBtnText.textContent = '正在洗牌…';
    oracleStatus.textContent = '纸片在指尖轻轻翻了个面…';
    oracleCard.classList.add('is-spinning');

    var wasRevealed = oracleCard.classList.contains('is-flipped');
    if (prefersReducedMotion()) {
      revealPickedCard();
      return;
    }

    if (wasRevealed) {
      oracleCard.classList.add('is-fast');
      oracleCard.classList.remove('is-flipped');
      setCardSide('cover');
      window.setTimeout(revealPickedCard, 450);
    } else {
      window.setTimeout(revealPickedCard, 90);
    }
  }

  function initCardState() {
    var card = CARD_BY_ID[state.currentCardId];
    if (card) {
      renderCardInto(card, false);
      oracleCard.classList.add('no-transition');
      oracleCard.classList.add('is-flipped');
      setCardSide('content');
      void oracleCard.offsetWidth;
      window.requestAnimationFrame(function () {
        oracleCard.classList.remove('no-transition');
      });
      favoriteCurrentBtn.disabled = false;
      drawBtnText.textContent = '再抽一张';
      oracleStatus.textContent = '这是你上次抽到的纸片，还可以再抽一张。';
    } else {
      drawBtnText.textContent = '抽取一张';
      favoriteCurrentBtn.disabled = true;
      setCardSide('cover');
    }
    updateFavoriteCurrentButton();
  }

  function onFavoriteCurrentClick() {
    var card = CARD_BY_ID[state.currentCardId];
    if (!card) return;
    var added = toggleFavorite(card.id);
    showToast(added ? '已夹进收藏册 · ' + typeFor(card).name : '已从收藏册轻轻取出');
    if (added) {
      var point = centerOf(favoriteCurrentBtn);
      spawnBurst(point.x, point.y, {
        count: 14,
        palette: ['#e58aa8', '#f2b6c7', '#d7b678', '#fff5ef'],
        shapes: ['petal', 'star', 'dot'],
        speed: 150,
        lift: 34,
        gravity: 180
      });
    }
  }

  function onDailyFavoriteClick() {
    var card = getDailyCard();
    if (!card) return;
    var added = toggleFavorite(card.id);
    showToast(added ? '今日限定签已夹进收藏册' : '今日限定签已从收藏册取出');
  }

  /* ---------- Mood color lab ---------- */

  var MOODS = {
    sakura: {
      name: '樱花粉',
      code: 'Sakura 01',
      number: '01',
      caption: '像一小片落在心上的花瓣',
      blessing: '收到！希望今天也有很多值得开心的小事。',
      sub: '像花瓣落在肩上，轻轻的，但刚好被看见。',
      colors: ['#f7b7ca', '#e27e9f', '#c65b80', '#fff2f5']
    },
    mint: {
      name: '薄荷绿',
      code: 'Mint 02',
      number: '02',
      caption: '像一阵刚刚好的清风',
      blessing: '收到！愿你今天像一阵清爽的风，呼吸都变得轻快。',
      sub: '不急不忙，所有事都刚刚好。',
      colors: ['#c6e6dc', '#83c0b0', '#4f9484', '#eff9f6']
    },
    galaxy: {
      name: '银河紫',
      code: 'Galaxy 03',
      number: '03',
      caption: '像把一小片星空装进口袋',
      blessing: '收到！愿今晚的星星替你把好心情延长一点。',
      sub: '偶尔发呆，也是在收集宇宙的浪漫。',
      colors: ['#d7caf4', '#9b89d2', '#6655a0', '#f2edff']
    },
    cream: {
      name: '奶油白',
      code: 'Cream 04',
      number: '04',
      caption: '像一杯温温的甜牛奶',
      blessing: '收到！愿今天有一杯温热的甜，和一段软绵绵的安心。',
      sub: '普通的一天，也值得被好好珍藏。',
      colors: ['#f7e7c7', '#e5c58e', '#c29a5a', '#fffaf0']
    }
  };

  var moodBloomTimer = null;
  var moodResultTimer = null;

  function renderMood(moodKey, animate, sourceElement) {
    var mood = MOODS[moodKey];
    window.clearTimeout(moodBloomTimer);
    window.clearTimeout(moodResultTimer);

    if (!mood) {
      body.dataset.mood = 'neutral';
      moodStage.dataset.mood = 'neutral';
      moodLayout.dataset.mood = 'neutral';
      moodOptions.forEach(function (button) { button.setAttribute('aria-pressed', 'false'); });
      moodCaptionEyebrow.textContent = 'Mood No. —';
      moodCaption.textContent = '选一个此刻最像你的颜色';
      moodResult.innerHTML =
        '<p class="mood-result__tag">Today\'s Color</p>' +
        '<h3>今天是什么颜色呢？</h3>' +
        '<p class="mood-result__blessing">选一个心里最先浮现的颜色，手账屋会回赠你一句小小的祝福。</p>' +
        '<p class="mood-result__sub">没有对错，也不用解释。</p>';
      return;
    }

    body.dataset.mood = moodKey;
    moodStage.dataset.mood = moodKey;
    moodLayout.dataset.mood = moodKey;
    moodOptions.forEach(function (button) {
      button.setAttribute('aria-pressed', button.dataset.mood === moodKey ? 'true' : 'false');
    });

    moodCaptionEyebrow.textContent = 'Mood No. ' + mood.number + ' · ' + mood.code.split(' ')[0];
    moodCaption.textContent = mood.caption;
    moodResult.innerHTML =
      '<p class="mood-result__tag">今日色号 · ' + escapeHtml(mood.code) + '</p>' +
      '<h3>' + escapeHtml(mood.name) + '</h3>' +
      '<p class="mood-result__blessing">' + escapeHtml(mood.blessing) + '</p>' +
      '<p class="mood-result__sub">' + escapeHtml(mood.sub) + '</p>';

    if (animate) {
      moodStage.classList.remove('is-blooming');
      moodResult.classList.remove('is-updating');
      void moodStage.offsetWidth;
      moodStage.classList.add('is-blooming');
      moodResult.classList.add('is-updating');
      moodBloomTimer = window.setTimeout(function () { moodStage.classList.remove('is-blooming'); }, 1050);
      moodResultTimer = window.setTimeout(function () { moodResult.classList.remove('is-updating'); }, 600);

      var stageRect = moodStage.getBoundingClientRect();
      var burstX = stageRect.left + stageRect.width / 2;
      var burstY = stageRect.top + stageRect.height * 0.42;
      if (sourceElement) {
        var sourceRect = sourceElement.getBoundingClientRect();
        if (sourceRect.top >= 0 && sourceRect.bottom <= window.innerHeight) {
          burstX = stageRect.left + stageRect.width / 2;
          burstY = stageRect.top + stageRect.height * 0.42;
        }
      }
      spawnBurst(burstX, burstY, {
        count: 26,
        palette: mood.colors,
        shapes: ['petal', 'star', 'dot'],
        speed: 210,
        lift: 72,
        gravity: 135
      });
      music.chime(['E5', 'G5', 'C6']);
    }
  }

  function selectMood(moodKey, button) {
    if (!MOODS[moodKey]) return;
    state.mood = moodKey;
    saveState();
    renderMood(moodKey, true, button);
  }

  /* ---------- Final letter ---------- */

  var LETTER_PARAGRAPHS = [
    { text: '嘿，展信愉快。' },
    { text: '其实一开始只是想做一个小小的东西，后来想着想着，就忍不住多加了一些细节。' },
    { text: '虽然认识的时间还不长，但今天认识你，是一件挺开心的事。' },
    { text: '希望你打开这个小玩意的时候，刚好心情不错。' },
    { text: '至于以后的故事嘛……' },
    { text: '不着急，慢慢来。' },
    { text: '—— 一个花了点心思的研究员 ♡', sign: true }
  ];

  var letterState = {
    token: 0,
    complete: false,
    typing: false,
    pendingEnvelopeToast: false,
    wasNewDiscovery: false,
    lastFocus: null,
    closeTimer: null
  };

  function wait(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function buildFullLetterDom() {
    var fragment = document.createDocumentFragment();
    LETTER_PARAGRAPHS.forEach(function (item) {
      var p = document.createElement('p');
      if (item.sign) p.className = 'letter-sign';
      p.textContent = item.text;
      fragment.appendChild(p);
    });
    return fragment;
  }

  function resetLetterTypingDom() {
    letterSheet.classList.remove('is-complete');
    letterBody.innerHTML = '';
    skipTypingBtn.disabled = false;
    skipTypingBtn.textContent = '展开全文';
  }

  function finishLetterTyping(rebuild) {
    letterState.typing = false;
    letterState.complete = true;
    if (rebuild) {
      letterBody.innerHTML = '';
      letterBody.appendChild(buildFullLetterDom());
    } else {
      var cursor = letterBody.querySelector('.type-cursor');
      if (cursor) cursor.parentNode.removeChild(cursor);
    }
    letterSheet.classList.add('is-complete');
    skipTypingBtn.disabled = true;
    state.letterRead = true;
    saveState();
    updateLetterNookUI();

    if (!prefersReducedMotion()) {
      window.setTimeout(function () {
        if (letterLayer.hidden) return;
        var point = centerOf(letterSheet.querySelector('.letter-heart'));
        spawnBurst(point.x, point.y, {
          count: 9,
          palette: ['#e58aa8', '#f2b6c7', '#d7b678'],
          shapes: ['star', 'dot'],
          speed: 95,
          lift: 24,
          gravity: 110
        });
      }, 520);
    }
  }

  async function typeLetter(token) {
    if (token !== letterState.token) return;
    if (prefersReducedMotion()) {
      finishLetterTyping(true);
      return;
    }
    letterState.typing = true;

    var paragraphs = LETTER_PARAGRAPHS.map(function (item) {
      var p = document.createElement('p');
      if (item.sign) p.className = 'letter-sign';
      letterBody.appendChild(p);
      return p;
    });
    var cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    cursor.setAttribute('aria-hidden', 'true');

    for (var pIndex = 0; pIndex < LETTER_PARAGRAPHS.length; pIndex += 1) {
      if (token !== letterState.token) return;
      var p = paragraphs[pIndex];
      var text = LETTER_PARAGRAPHS[pIndex].text;
      p.appendChild(cursor);

      for (var cIndex = 0; cIndex < text.length; cIndex += 1) {
        if (token !== letterState.token) return;
        var ch = text.charAt(cIndex);
        p.insertBefore(document.createTextNode(ch), cursor);

        var delay = 24;
        if (ch === '，' || ch === '、') delay += 78;
        else if (ch === '。' || ch === '！') delay += 145;
        else if (ch === '…') delay += 66;
        else if (ch === '—') delay += 35;
        else if (ch === '♡') delay += 120;

        await wait(delay);
        if (token !== letterState.token) return;
      }

      if (pIndex < LETTER_PARAGRAPHS.length - 1) {
        var paragraphDelay = 150;
        if (pIndex === 4) paragraphDelay += 320;
        if (pIndex === 5) paragraphDelay += 210;
        await wait(paragraphDelay);
      }
    }

    if (token !== letterState.token) return;
    if (cursor.parentNode) cursor.parentNode.removeChild(cursor);
    finishLetterTyping(false);
  }

  function startLetterTyping() {
    letterState.token += 1;
    var token = letterState.token;
    letterState.complete = false;
    letterState.typing = true;
    resetLetterTypingDom();
    var openDelay = prefersReducedMotion() ? 20 : 760;
    window.setTimeout(function () {
      if (token !== letterState.token || letterLayer.hidden) return;
      typeLetter(token);
    }, openDelay);
  }

  function openLetter(trigger, fromHiddenEnvelope) {
    if (!letterLayer.hidden) return;
    closeWhisper();
    if (!modalLayer.hidden) closeSheet(true);

    letterState.lastFocus = trigger || document.activeElement;
    letterState.wasNewDiscovery = !state.discoveries.envelope;
    letterState.pendingEnvelopeToast = letterState.wasNewDiscovery;
    state.discoveries.envelope = true;
    saveState();
    updateDiscoveryUI();
    updateLetterNookUI();

    window.clearTimeout(letterState.closeTimer);
    letterLayer.hidden = false;
    body.classList.add('is-locked');
    void letterLayer.offsetWidth;
    letterLayer.classList.add('is-visible');
    startLetterTyping();

    window.setTimeout(function () {
      if (!letterLayer.hidden) closeLetterBtn.focus({ preventScroll: true });
    }, prefersReducedMotion() ? 30 : 840);
  }

  function openLetterFromNook() {
    if (letterNookCard.classList.contains('is-opening-art')) return;
    closeWhisper();
    letterNookCard.classList.add('is-opening-art');
    var delay = prefersReducedMotion() ? 0 : 260;
    window.setTimeout(function () {
      openLetter(openLetterBtn, false);
      window.setTimeout(function () {
        letterNookCard.classList.remove('is-opening-art');
      }, 1100);
    }, delay);
  }

  function skipLetterTyping() {
    if (letterState.complete || !letterState.typing) return;
    letterState.token += 1;
    finishLetterTyping(true);
  }

  function closeLetter() {
    if (letterLayer.hidden) return;
    letterState.token += 1;
    letterState.typing = false;
    letterLayer.classList.remove('is-visible');
    body.classList.remove('is-locked');
    window.clearTimeout(letterState.closeTimer);
    letterState.closeTimer = window.setTimeout(function () {
      letterLayer.hidden = true;
      if (letterState.lastFocus && document.contains(letterState.lastFocus)) {
        try { letterState.lastFocus.focus({ preventScroll: true }); } catch (error) {}
      }
      if (letterState.pendingEnvelopeToast) {
        letterState.pendingEnvelopeToast = false;
        var count = countDiscoveries();
        showToast('彩蛋 ' + count + '/4 · 找到了夹层里的信封', 2800);
      }
    }, prefersReducedMotion() ? 30 : 410);
  }

  /* ---------- Sheets & focus management ---------- */

  var activeSheet = null;
  var sheetTrigger = null;
  var sheetCloseTimer = null;

  function focusableElements(root) {
    return all('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])', root).filter(function (element) {
      return element.offsetParent !== null && element.getAttribute('aria-hidden') !== 'true';
    });
  }

  function openSheet(sheet, trigger) {
    if (!sheet) return;
    closeWhisper();
    window.clearTimeout(sheetCloseTimer);
    sheetTrigger = trigger || document.activeElement;

    if (activeSheet && activeSheet !== sheet) {
      activeSheet.hidden = true;
    }
    activeSheet = sheet;
    favoritesSheet.hidden = sheet !== favoritesSheet;
    discoveriesSheet.hidden = sheet !== discoveriesSheet;

    if (sheet === favoritesSheet) renderFavorites();
    if (sheet === discoveriesSheet) renderDiscoveries();

    modalLayer.hidden = false;
    body.classList.add('is-locked');
    void modalLayer.offsetWidth;
    modalLayer.classList.add('is-visible');

    window.setTimeout(function () {
      var closeButton = sheet.querySelector('.sheet__close');
      if (closeButton) closeButton.focus({ preventScroll: true });
    }, prefersReducedMotion() ? 20 : 180);
  }

  function closeSheet(immediate) {
    if (!activeSheet || modalLayer.hidden) return;
    modalLayer.classList.remove('is-visible');
    body.classList.remove('is-locked');
    var closingSheet = activeSheet;
    activeSheet = null;
    window.clearTimeout(sheetCloseTimer);
    sheetCloseTimer = window.setTimeout(function () {
      modalLayer.hidden = true;
      favoritesSheet.hidden = true;
      discoveriesSheet.hidden = true;
      closingSheet.hidden = true;
      if (sheetTrigger && document.contains(sheetTrigger) && !app.classList.contains('is-covered')) {
        try { sheetTrigger.focus({ preventScroll: true }); } catch (error) {}
      }
    }, immediate ? 0 : (prefersReducedMotion() ? 30 : 380));
  }

  function trapFocus(event, container) {
    if (!container || event.key !== 'Tab') return;
    var focusables = focusableElements(container);
    if (!focusables.length) {
      event.preventDefault();
      return;
    }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !container.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !container.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      if (!letterLayer.hidden) {
        closeLetter();
      } else if (!modalLayer.hidden) {
        closeSheet();
      } else if (whisperCard.classList.contains('is-visible')) {
        closeWhisper();
      }
      return;
    }
    if (event.key === 'Tab') {
      if (!letterLayer.hidden) trapFocus(event, letterSheet);
      else if (!modalLayer.hidden && activeSheet) trapFocus(event, activeSheet);
    }
  }

  /* ---------- Entry and replay ---------- */

  var entryOpening = false;
  var entryTimerOne = null;
  var entryTimerTwo = null;

  function launchButterflies() {
    giftButterflies.innerHTML = '';
    if (prefersReducedMotion()) return;
    var vectors = [
      { tx: -134, ty: -112, rot: -42, delay: 0 },
      { tx: 128, ty: -98, rot: 46, delay: 45 },
      { tx: -72, ty: -148, rot: 28, delay: 95 },
      { tx: 86, ty: -144, rot: -34, delay: 140 }
    ];
    vectors.forEach(function (vector) {
      var butterfly = document.createElement('span');
      butterfly.className = 'bow-butterfly';
      butterfly.style.setProperty('--tx', vector.tx + 'px');
      butterfly.style.setProperty('--ty', vector.ty + 'px');
      butterfly.style.setProperty('--rot', vector.rot + 'deg');
      butterfly.style.setProperty('--delay', vector.delay + 'ms');
      giftButterflies.appendChild(butterfly);
    });
  }

  function openGift() {
    if (entryOpening) return;
    entryOpening = true;
    openGiftBtn.disabled = true;
    giftScene.classList.add('is-opening');
    launchButterflies();
    entry.setAttribute('aria-hidden', 'false');

    var rect = giftScene.getBoundingClientRect();
    var centerX = rect.left + rect.width / 2;
    var centerY = rect.top + rect.height * 0.48;
    var reduced = prefersReducedMotion();

    window.clearTimeout(entryTimerOne);
    window.clearTimeout(entryTimerTwo);

    entryTimerOne = window.setTimeout(function () {
      spawnBurst(centerX, centerY, {
        count: 58,
        palette: ['#e58aa8', '#f2b6c7', '#d7b678', '#c9bbe6', '#bddcd2', '#fff4ed'],
        shapes: ['petal', 'star', 'ribbon', 'dot'],
        speed: 330,
        lift: 82,
        gravity: 250
      });
      music.chime(['G5', 'C6', 'E6']);
    }, reduced ? 20 : 230);

    entryTimerTwo = window.setTimeout(function () {
      entry.classList.add('is-leaving');
      entry.setAttribute('aria-hidden', 'true');
      app.classList.remove('is-covered');
      body.classList.remove('is-entry-open');
      state.entered = true;
      saveState();
    }, reduced ? 120 : 930);

    window.setTimeout(function () {
      entry.hidden = true;
      html.classList.add('has-entered');
      entryOpening = false;
      openGiftBtn.disabled = false;
      showToast('秘密入口已开启 · 今日营业中');
    }, reduced ? 220 : 1500);
  }

  function replayEntry() {
    closeWhisper();
    if (!letterLayer.hidden) closeLetter();
    if (activeSheet) closeSheet(true);

    window.clearTimeout(entryTimerOne);
    window.clearTimeout(entryTimerTwo);
    entryOpening = false;
    giftButterflies.innerHTML = '';
    giftScene.classList.remove('is-opening');
    openGiftBtn.disabled = false;
    entry.classList.remove('is-leaving');
    entry.setAttribute('aria-hidden', 'false');
    html.classList.remove('has-entered');
    entry.hidden = false;
    app.classList.add('is-covered');
    body.classList.add('is-entry-open');
    state.entered = false;
    saveState();
    window.scrollTo(0, 0);
    window.setTimeout(function () { openGiftBtn.focus({ preventScroll: true }); }, 80);
  }

  /* ---------- Rabbit eye tracking ---------- */

  var pointerFrame = 0;
  var lastPointer = { x: 0, y: 0 };
  var finePointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;

  function applyRabbitLook(clientX, clientY) {
    if (app.classList.contains('is-covered')) return;
    var rect = rabbitButton.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight || rect.width === 0) return;
    var centerX = rect.left + rect.width * 0.5;
    var centerY = rect.top + rect.height * 0.43;
    var dx = clientX - centerX;
    var dy = clientY - centerY;
    var distance = Math.sqrt(dx * dx + dy * dy) || 1;
    var strength = Math.min(1, distance / 240);
    rabbitSvg.style.setProperty('--look-x', (dx / distance * strength).toFixed(2));
    rabbitSvg.style.setProperty('--look-y', (dy / distance * strength).toFixed(2));
  }

  function resetRabbitLook() {
    rabbitSvg.style.setProperty('--look-x', '0');
    rabbitSvg.style.setProperty('--look-y', '0');
  }

  function onPointerMove(event) {
    if (prefersReducedMotion()) return;
    if (finePointer && !finePointer.matches) return;
    lastPointer.x = event.clientX;
    lastPointer.y = event.clientY;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(function () {
      pointerFrame = 0;
      applyRabbitLook(lastPointer.x, lastPointer.y);
    });
  }

  /* ---------- Event wiring ---------- */

  function bindEvents() {
    entrySoundBtn.addEventListener('click', toggleMusic);
    musicBtn.addEventListener('click', toggleMusic);
    openGiftBtn.addEventListener('click', openGift);

    drawBtn.addEventListener('click', drawCard);
    favoriteCurrentBtn.addEventListener('click', onFavoriteCurrentClick);
    dailyFavBtn.addEventListener('click', onDailyFavoriteClick);

    rabbitButton.addEventListener('click', handleRabbitClick);
    starSticker.addEventListener('click', handleStarClick);
    bowSticker.addEventListener('click', handleBowClick);
    hiddenEnvelope.addEventListener('click', function () { openLetter(hiddenEnvelope, true); });
    openLetterBtn.addEventListener('click', openLetterFromNook);

    whisperCloseBtn.addEventListener('click', closeWhisper);

    favoritesBtn.addEventListener('click', function () { openSheet(favoritesSheet, favoritesBtn); });
    discoveryBtn.addEventListener('click', function () { openSheet(discoveriesSheet, discoveryBtn); });
    footerDiscoveryBtn.addEventListener('click', function () { openSheet(discoveriesSheet, footerDiscoveryBtn); });
    replayEntryBtn.addEventListener('click', replayEntry);

    favoritesBody.addEventListener('click', function (event) {
      var removeButton = event.target.closest('[data-fav-remove]');
      if (removeButton) {
        var cardId = removeButton.getAttribute('data-fav-remove');
        var card = CARD_BY_ID[cardId];
        toggleFavorite(cardId);
        showToast(card ? '已从收藏册轻轻取出 · ' + typeFor(card).name : '已从收藏册取出');
        return;
      }
      var goButton = event.target.closest('[data-go-oracle]');
      if (goButton) {
        closeSheet();
        window.setTimeout(function () {
          var target = byId('oracle');
          if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        }, prefersReducedMotion() ? 20 : 390);
      }
    });

    modalLayer.addEventListener('click', function (event) {
      if (event.target.closest('[data-close-modal]')) closeSheet();
    });
    closeLetterBtn.addEventListener('click', closeLetter);
    skipTypingBtn.addEventListener('click', skipLetterTyping);
    letterLayer.addEventListener('click', function (event) {
      if (event.target.closest('[data-close-letter]')) closeLetter();
    });

    moodOptions.forEach(function (button) {
      button.addEventListener('click', function () {
        selectMood(button.dataset.mood, button);
      });
    });

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', function () {
      resizeFx();
      if (whisperCard.classList.contains('is-visible')) {
        whisperCard.style.bottom = '';
      }
    }, { passive: true });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', resetRabbitLook);
  }

  /* ---------- Init ---------- */

  function init() {
    resizeFx();
    initDateText();
    bindEvents();

    renderDailyCard(false);
    initCardState();
    updateFavoriteSummary();
    renderMood(state.mood, false, null);
    updateDiscoveryUI();
    updateLetterNookUI();
    updateMusicUI();

    if (state.entered) {
      html.classList.add('has-entered');
      entry.hidden = true;
      entry.setAttribute('aria-hidden', 'true');
      app.classList.remove('is-covered');
      body.classList.remove('is-entry-open');
    } else {
      html.classList.remove('has-entered');
      entry.hidden = false;
      entry.setAttribute('aria-hidden', 'false');
      app.classList.add('is-covered');
      body.classList.add('is-entry-open');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
