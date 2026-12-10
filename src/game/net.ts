/**
 * طبقة الشبكة لنظام الغرف (السيرفرات) والأونلاين.
 *
 * تدعم مسارين:
 *  1) مسار السحابة: إذا كانت اللعبة تعمل داخل iframe مع مرحّل (parent) يستقبل ويعيد رسائل
 *     بصيغة { source: 'samaana-cloud', ... }.
 *  2) مسار محلي عبر BroadcastChannel: يجعل الغرف تعمل بين تبويبات نفس المتصفح مباشرة
 *     (للمعاينة المحلية بدون سيرفر)، بنفس صيغة الرسائل تماماً.
 *
 * الرسائل الصادرة (incoming) للعبة:
 *  - { kind: 'connected', id, code }
 *  - { kind: 'roster', id, code, leader, members }
 *  - { kind: 'packet', id, packet }
 *  - { kind: 'error', text }
 */

export interface NetMember {
  id: string;
  name: string;
}

export type NetMessage =
  | { kind: 'connected'; id: string; code: string }
  | { kind: 'roster'; id: string; code: string; leader: string; members: NetMember[] }
  | { kind: 'packet'; id: string; packet: Record<string, unknown> }
  | { kind: 'error'; text: string };

const ROOM_LIMIT = 2;
const HB_MS = 1200;
const PRUNE_MS = 1600;
const PEER_TIMEOUT = 4600;
const RELAY_WAIT_MS = 1400;

const genId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export class GameNet {
  id = '';
  code = '';
  name = '';

  private onMsg: (m: NetMessage) => void;
  private ch: BroadcastChannel | null = null;
  private peers = new Map<string, { name: string; code: string; last: number }>();
  private members: NetMember[] = [];
  private lastRosterKey = '';
  private hbTimer = 0;
  private pruneTimer = 0;
  private relayTimer = 0;
  private mode: 'idle' | 'waiting' | 'cloud' | 'local' = 'idle';
  private disposed = false;

  constructor(onMsg: (m: NetMessage) => void) {
    this.onMsg = onMsg;
    window.addEventListener('message', this.onWindowMessage);
  }

  private get hasRelay(): boolean {
    return typeof window !== 'undefined' && window.parent !== window;
  }

  join(code: string, name: string) {
    this.leave(true);
    this.code = code;
    this.name = name;
    this.id = genId();
    this.members = [{ id: this.id, name }];
    this.mode = 'waiting';

    // محاولة استخدام مرحّل السحابة إن وُجد
    if (this.hasRelay) {
      window.parent.postMessage({ source: 'samaana-game', kind: 'join', code, name }, window.location.origin);
      this.relayTimer = window.setTimeout(() => {
        if (this.mode === 'waiting' && !this.disposed) this.startLocal();
      }, RELAY_WAIT_MS);
    } else {
      this.startLocal();
    }
  }

  leave(silent = false) {
    window.clearTimeout(this.relayTimer);
    window.clearInterval(this.hbTimer);
    window.clearInterval(this.pruneTimer);
    this.relayTimer = 0;
    this.hbTimer = 0;
    this.pruneTimer = 0;
    if (this.ch) {
      try {
        if (!silent && this.code) this.ch.postMessage({ t: 'bye', id: this.id, code: this.code });
        this.ch.close();
      } catch {
        // ignore
      }
      this.ch = null;
    }
    if (!silent && this.hasRelay) {
      window.parent.postMessage({ source: 'samaana-game', kind: 'leave' }, window.location.origin);
    }
    this.peers.clear();
    this.members = [];
    this.lastRosterKey = '';
    this.mode = 'idle';
  }

  send(packet: Record<string, unknown>) {
    if (this.mode === 'cloud') {
      window.parent.postMessage(
        { source: 'samaana-game', kind: 'send', packet },
        window.location.origin
      );
      return;
    }
    if (this.mode === 'local' && this.ch) {
      try {
        this.ch.postMessage({ t: 'pkt', id: this.id, code: this.code, packet: { ...packet, id: this.id } });
      } catch {
        // ignore
      }
    }
  }

  private startLocal() {
    if (this.disposed) return;
    this.mode = 'local';
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.ch = new BroadcastChannel('samaana-net');
        this.ch.onmessage = (e) => this.onLocal(e.data);
        this.ch.postMessage({ t: 'hb', id: this.id, code: this.code, name: this.name });
      } catch {
        this.ch = null;
      }
    }
    this.emitConnected();
    this.emitRoster();
    this.hbTimer = window.setInterval(() => {
      if (this.ch) {
        try {
          this.ch.postMessage({ t: 'hb', id: this.id, code: this.code, name: this.name });
        } catch {
          // ignore
        }
      }
    }, HB_MS);
    this.pruneTimer = window.setInterval(() => this.prune(), PRUNE_MS);
  }

  private prune() {
    const now = performance.now();
    let changed = false;
    this.peers.forEach((p, pid) => {
      if (now - p.last > PEER_TIMEOUT) {
        this.peers.delete(pid);
        changed = true;
      }
    });
    if (changed) this.emitRoster();
  }

  private onLocal(data: unknown) {
    if (!data || typeof data !== 'object') return;
    const d = data as { t?: string; id?: string; code?: string; name?: string; packet?: Record<string, unknown> };
    if (!d.id || d.id === this.id || d.code !== this.code) return;
    if (this.mode === 'cloud') return;

    const prev = this.peers.get(d.id);
    const isNew = !prev;
    this.peers.set(d.id, { name: d.name || prev?.name || 'لاعب', code: d.code, last: performance.now() });

    if (d.t === 'hb') {
      if (isNew) {
        // أعلن عن نفسي فوراً ليتعرّف عليّ الوافد الجديد بسرعة
        if (this.ch) {
          try {
            this.ch.postMessage({ t: 'hb', id: this.id, code: this.code, name: this.name });
          } catch {
            // ignore
          }
        }
        this.emitRoster();
      }
      return;
    }
    if (d.t === 'bye') {
      this.peers.delete(d.id);
      this.emitRoster();
      return;
    }
    if (d.t === 'pkt' && d.packet && !isNew) {
      this.onMsg({ kind: 'packet', id: d.id, packet: d.packet });
    }
  }

  private computeRoster(): { leader: string; members: NetMember[] } {
    const self: NetMember = { id: this.id, name: this.name };
    const others = [...this.peers.entries()]
      .map(([id, p]) => ({ id, name: p.name }))
      .sort((a, b) => (a.id < b.id ? -1 : 1));
    const list = [self, ...others].slice(0, ROOM_LIMIT);
    const leader = list.reduce((a, b) => (a.id < b.id ? a : b)).id;
    return { leader, members: list };
  }

  private emitConnected() {
    this.onMsg({ kind: 'connected', id: this.id, code: this.code });
  }

  private emitRoster() {
    const { leader, members } = this.computeRoster();
    this.members = members;
    const key = `${leader}|${members.map((m) => m.id).join(',')}`;
    if (key === this.lastRosterKey) return;
    this.lastRosterKey = key;
    this.onMsg({ kind: 'roster', id: this.id, code: this.code, leader, members });
  }

  private onWindowMessage = (event: MessageEvent) => {
    if (event.data?.source !== 'samaana-cloud') return;
    if (event.source !== window.parent && event.source !== window) return;
    const m = event.data as { kind?: string; id?: string; code?: string; leader?: string; members?: NetMember[]; text?: string; packet?: Record<string, unknown> };
    if (m.kind === 'connected') {
      if (this.mode === 'local') this.stopLocal();
      this.mode = 'cloud';
      window.clearTimeout(this.relayTimer);
      this.id = m.id || this.id;
      this.code = m.code || this.code;
      this.members = [{ id: this.id, name: this.name }];
      this.onMsg({ kind: 'connected', id: this.id, code: this.code });
      return;
    }
    if (m.kind === 'roster') {
      this.mode = 'cloud';
      window.clearTimeout(this.relayTimer);
      this.onMsg({
        kind: 'roster',
        id: m.id || this.id,
        code: m.code || this.code,
        leader: m.leader || this.id,
        members: m.members || [],
      });
      return;
    }
    if (m.kind === 'error') {
      this.onMsg({ kind: 'error', text: m.text || 'تعذر الاتصال' });
      return;
    }
    if (m.kind === 'packet' && m.packet) {
      const pid = typeof m.packet.id === 'string' ? (m.packet.id as string) : '';
      this.onMsg({ kind: 'packet', id: pid, packet: m.packet });
    }
  };

  private stopLocal() {
    window.clearInterval(this.hbTimer);
    window.clearInterval(this.pruneTimer);
    this.hbTimer = 0;
    this.pruneTimer = 0;
    if (this.ch) {
      try {
        this.ch.close();
      } catch {
        // ignore
      }
      this.ch = null;
    }
    this.peers.clear();
  }

  dispose() {
    this.disposed = true;
    this.leave(true);
    window.removeEventListener('message', this.onWindowMessage);
  }
}
