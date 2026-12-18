import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CricketService } from './cricket.service';
import { Match, Tab } from './cricket.model';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  private api = inject(CricketService);
  private timer?: ReturnType<typeof setInterval>;

  readonly tabs: { k: Tab; label: string }[] = [
    { k: 'live', label: 'Live' },
    { k: 'done', label: 'Results' },
    { k: 'next', label: 'Upcoming' },
  ];
  cur = signal<Tab>('live');
  matches = signal<Match[]>([]);
  updated = signal('Not loaded yet');
  error = signal('');
  showKey = signal(false);
  keyInput = signal('');

  items = computed(() => this.matches().filter(m => this.state(m) === this.cur()));

  ngOnInit() {
    this.load();
    this.timer = setInterval(() => this.load(), environment.refreshMs);
  }
  ngOnDestroy() { clearInterval(this.timer); }

  state(m: Match): Tab {
    if (m.matchEnded) return 'done';
    if (m.matchStarted) return 'live';
    return 'next';
  }
  count(k: Tab) { return this.matches().filter(m => this.state(m) === k).length; }

  info(m: Match, name: string) { return (m.teamInfo ?? []).find(i => i.name === name); }
  inns(m: Match, name: string) {
    return (m.score ?? []).filter(s => (s.inning || '').toLowerCase().startsWith(name.toLowerCase()));
  }
  when(m: Match): string {
    if (this.state(m) !== 'next' || !m.dateTimeGMT) return '';
    const d = new Date(m.dateTimeGMT.endsWith('Z') ? m.dateTimeGMT : m.dateTimeGMT + 'Z');
    return ' · ' + d.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  }

  async load() {
    const key = this.api.getKey();
    if (!key) { this.showKey.set(true); return; }
    try {
      this.matches.set(await this.api.currentMatches(key));
      this.error.set('');
      this.updated.set('Updated ' + new Date().toLocaleTimeString());
    } catch (e) {
      this.error.set((e as Error).message || 'Request failed');
    }
  }
  save() {
    const v = this.keyInput().trim();
    if (v) { this.api.setKey(v); this.showKey.set(false); this.load(); }
  }
  changeKey(ev: Event) {
    ev.preventDefault();
    this.keyInput.set(this.api.getKey());
    this.showKey.set(true);
  }
  hideImg(ev: Event) { (ev.target as HTMLElement).remove(); }
}
