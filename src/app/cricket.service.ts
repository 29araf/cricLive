import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ApiResponse, Match } from './cricket.model';
import { environment } from '../environments/environment';

const KEY_STORAGE = 'cricapi_key';

@Injectable({ providedIn: 'root' })
export class CricketService {
  private http = inject(HttpClient);

  getKey(): string {
    try { return localStorage.getItem(KEY_STORAGE) || environment.apiKey; }
    catch { return environment.apiKey; }
  }
  setKey(v: string): void {
    try { localStorage.setItem(KEY_STORAGE, v); } catch { /* ignore */ }
  }

  async currentMatches(key: string): Promise<Match[]> {
    const url = `${environment.apiUrl}?apikey=${encodeURIComponent(key)}&offset=0`;
    const j = await firstValueFrom(this.http.get<ApiResponse>(url));
    if (j.status !== 'success') throw new Error(j.reason || 'API returned an error');
    return j.data ?? [];
  }
}
