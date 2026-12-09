// Real Egyptian Radio Player:
// 1. إذاعة القرآن الكريم المصرية (Al-Husary, Al-Minshawi, Abdulbasit, Mustafa Ismail, Live Mix & Surah MP3s)
// 2. أغاني مصرية حديثة وشعبية (Sha3by FM 95.0 Egypt & Radio Hits 88.2 Cairo — real vocal streams, not synth music)

export type RadioCategory = 'quran' | 'songs';

export interface ClassicTrack {
  id: string;
  category: RadioCategory;
  title: string;
  artist: string;
  urls: string[];
}

export const CLASSIC_EGYPTIAN_TRACKS: ClassicTrack[] = [
  {
    id: 'quran_cairo_mix',
    category: 'quran',
    title: 'إذاعة القرآن الكريم',
    artist: 'تلاوات مصرية خاشعة — بث مباشر',
    urls: [
      'https://qurango.net/radio/mix',
      'https://server13.mp3quran.net/husr/018.mp3',
    ],
  },
  {
    id: 'shaaby_95_egypt',
    category: 'songs',
    title: 'شعبي إف إم ٩٥',
    artist: 'أغاني مصرية شعبية — بث مباشر',
    urls: [
      'https://radio95.radioca.st/stream',
      'https://radiohits882.radioca.st/stream',
    ],
  },
  {
    id: 'radio_hits_882',
    category: 'songs',
    title: 'راديو هيتس ٨٨.٢ القاهرة',
    artist: 'أغاني مصرية حديثة — بث مباشر',
    urls: [
      'https://radiohits882.radioca.st/stream',
      'https://radio95.radioca.st/stream',
    ],
  },
  {
    id: 'quran_hussary',
    category: 'quran',
    title: 'الشيخ محمود خليل الحصري',
    artist: 'إذاعة القرآن الكريم — المصحف المجود',
    urls: [
      'https://qurango.net/radio/mahmoud_khalil_alhussary_mojawwad',
      'https://server13.mp3quran.net/husr/036.mp3',
    ],
  },
  {
    id: 'quran_minshawi',
    category: 'quran',
    title: 'الشيخ محمد صديق المنشاوي',
    artist: 'إذاعة القرآن الكريم — المصحف المجود',
    urls: [
      'https://qurango.net/radio/mohammed_siddiq_alminshawi_mojawwad',
      'https://server10.mp3quran.net/minsh/036.mp3',
    ],
  },
  {
    id: 'quran_abdulbasit',
    category: 'quran',
    title: 'الشيخ عبد الباسط عبد الصمد',
    artist: 'إذاعة القرآن الكريم — تلاوة مجودة',
    urls: [
      'https://qurango.net/radio/abdulbasit_abdulsamad',
      'https://server7.mp3quran.net/abdulsamad/036.mp3',
    ],
  },
  {
    id: 'quran_mustafa',
    category: 'quran',
    title: 'الشيخ مصطفى إسماعيل',
    artist: 'إذاعة القرآن الكريم — القاهرة',
    urls: [
      'https://qurango.net/radio/mustafa_ismail',
      'https://server13.mp3quran.net/husr/055.mp3',
    ],
  },
  {
    id: 'quran_surahs_mp3',
    category: 'quran',
    title: 'سورة الكهف وياسين والرحمن',
    artist: 'الحصري · المنشاوي · عبد الباسط',
    urls: [
      'https://server13.mp3quran.net/husr/018.mp3',
      'https://server10.mp3quran.net/minsh/036.mp3',
      'https://server13.mp3quran.net/husr/055.mp3',
      'https://server7.mp3quran.net/abdulsamad/001.mp3',
    ],
  },
];

export interface RadioStateSnapshot {
  trackIndex: number;
  track: ClassicTrack;
  playing: boolean;
  volume: number;
}

export class EgyptianRadioEngine {
  private audio: HTMLAudioElement | null = null;
  private userUnlocked = false;
  private trackIndex = 0;
  private urlIdx = 0;
  private playing = true;
  private volume = 0.65;

  private listeners = new Set<(snap: RadioStateSnapshot) => void>();

  constructor() {
    try {
      const savedVol = localStorage.getItem('samaana_song_vol');
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (Number.isFinite(parsed)) this.volume = Math.max(0, Math.min(1, parsed));
      }
      const savedPlaying = localStorage.getItem('samaana_radio_on');
      if (savedPlaying === 'false') this.playing = false;
      const savedIdx = localStorage.getItem('samaana_radio_idx');
      if (savedIdx !== null) {
        const idx = parseInt(savedIdx, 10);
        if (Number.isInteger(idx) && idx >= 0 && idx < CLASSIC_EGYPTIAN_TRACKS.length) {
          this.trackIndex = idx;
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (this.audio) return this.audio;

    const a = new Audio();
    a.preload = 'none';
    a.volume = this.volume;

    a.addEventListener('ended', () => {
      if (!this.playing) return;
      const track = CLASSIC_EGYPTIAN_TRACKS[this.trackIndex];
      if (this.urlIdx + 1 < track.urls.length) {
        this.urlIdx++;
        this.loadAndPlayCurrent();
      } else {
        this.nextTrack(false);
      }
    });

    a.addEventListener('error', () => {
      if (!this.playing) return;
      const track = CLASSIC_EGYPTIAN_TRACKS[this.trackIndex];
      if (this.urlIdx + 1 < track.urls.length) {
        this.urlIdx++;
        this.loadAndPlayCurrent();
      } else {
        // Move cleanly to next reachable station without spamming console
        this.trackIndex = (this.trackIndex + 1) % CLASSIC_EGYPTIAN_TRACKS.length;
        this.urlIdx = 0;
        this.emit();
        this.loadAndPlayCurrent();
      }
    });

    this.audio = a;
    return a;
  }

  private loadAndPlayCurrent() {
    const a = this.ensureAudio();
    if (!a) return;
    const track = CLASSIC_EGYPTIAN_TRACKS[this.trackIndex];
    const url = track.urls[this.urlIdx] || track.urls[0];
    if (!url) return;
    a.volume = this.volume;
    if (a.src !== url) {
      a.src = url;
    }
    if (this.playing && this.userUnlocked) {
      a.play().catch(() => {
        // Autoplay policy will succeed on next user pointer/key gesture
      });
    }
  }

  subscribe(cb: (snap: RadioStateSnapshot) => void): () => void {
    this.listeners.add(cb);
    cb(this.getSnapshot());
    return () => this.listeners.delete(cb);
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  getSnapshot(): RadioStateSnapshot {
    return {
      trackIndex: this.trackIndex,
      track: CLASSIC_EGYPTIAN_TRACKS[this.trackIndex],
      playing: this.playing,
      volume: this.volume,
    };
  }

  // Called by gameAudio.start() on first user gesture
  attach(_ctx: AudioContext, _destination: AudioNode) {
    this.userUnlocked = true;
    const a = this.ensureAudio();
    if (!a) return;
    a.volume = this.volume;
    if (this.playing) {
      if (!a.src) {
        this.loadAndPlayCurrent();
      } else if (a.paused) {
        a.play().catch(() => {});
      }
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    try {
      localStorage.setItem('samaana_song_vol', String(this.volume));
    } catch {
      // ignore
    }
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.emit();
  }

  setPlaying(on: boolean) {
    this.playing = on;
    this.userUnlocked = true;
    try {
      localStorage.setItem('samaana_radio_on', String(this.playing));
    } catch {
      // ignore
    }
    const a = this.ensureAudio();
    if (a) {
      if (this.playing) {
        this.loadAndPlayCurrent();
      } else {
        a.pause();
      }
    }
    this.emit();
  }

  togglePlay() {
    this.setPlaying(!this.playing);
  }

  setCategory(category: RadioCategory) {
    this.userUnlocked = true;
    const current = CLASSIC_EGYPTIAN_TRACKS[this.trackIndex];
    if (current.category === category && this.playing) {
      // Cycle within same category if already active
      const matches = CLASSIC_EGYPTIAN_TRACKS.map((t, i) => ({ t, i })).filter((x) => x.t.category === category);
      const pos = matches.findIndex((x) => x.i === this.trackIndex);
      const next = matches[(pos + 1) % matches.length];
      if (next) this.setStation(next.i);
      return;
    }
    const idx = CLASSIC_EGYPTIAN_TRACKS.findIndex((t) => t.category === category);
    if (idx >= 0) {
      this.trackIndex = idx;
      this.urlIdx = 0;
      this.playing = true;
      try {
        localStorage.setItem('samaana_radio_idx', String(this.trackIndex));
        localStorage.setItem('samaana_radio_on', 'true');
      } catch {
        // ignore
      }
      this.loadAndPlayCurrent();
      this.emit();
    }
  }

  setStation(index: number) {
    this.userUnlocked = true;
    this.trackIndex = ((index % CLASSIC_EGYPTIAN_TRACKS.length) + CLASSIC_EGYPTIAN_TRACKS.length) % CLASSIC_EGYPTIAN_TRACKS.length;
    this.urlIdx = 0;
    this.playing = true;
    try {
      localStorage.setItem('samaana_radio_idx', String(this.trackIndex));
      localStorage.setItem('samaana_radio_on', 'true');
    } catch {
      // ignore
    }
    this.loadAndPlayCurrent();
    this.emit();
  }

  nextTrack(_manual = true) {
    this.userUnlocked = true;
    this.trackIndex = (this.trackIndex + 1) % CLASSIC_EGYPTIAN_TRACKS.length;
    this.urlIdx = 0;
    try {
      localStorage.setItem('samaana_radio_idx', String(this.trackIndex));
    } catch {
      // ignore
    }
    if (this.playing) this.loadAndPlayCurrent();
    this.emit();
  }

  prevTrack() {
    this.userUnlocked = true;
    this.trackIndex =
      (this.trackIndex - 1 + CLASSIC_EGYPTIAN_TRACKS.length) % CLASSIC_EGYPTIAN_TRACKS.length;
    this.urlIdx = 0;
    try {
      localStorage.setItem('samaana_radio_idx', String(this.trackIndex));
    } catch {
      // ignore
    }
    if (this.playing) this.loadAndPlayCurrent();
    this.emit();
  }

  stopLoop() {
    if (this.audio) {
      this.audio.pause();
    }
  }
}

export const egyptianRadio = new EgyptianRadioEngine();
