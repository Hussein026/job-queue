import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';
interface Job {
  _id: string;
  type: string;
  text: string;
  status: string;
  result: string;
  worker: string;
}
@Component({
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly columns = ['queued', 'running', 'done', 'failed'] as const;
  protected readonly jobs = signal<Job[]>([]);
  protected readonly stats = signal({ queued: 0, running: 0, done: 0, failed: 0 });
  protected readonly offline = signal(false);
  protected readonly type = signal('uppercase');
  protected readonly text = signal('');
  protected readonly search = signal('');
  private readonly http = inject(HttpClient);
  constructor() {
    this.load();
    setInterval(() => this.load(), 2000);
  }
  protected value(event: Event) {
    return (event.target as HTMLInputElement).value;
  }
  protected add() {
    const lines = this.text().split('\n').map((line) => line.trim()).filter(Boolean);
    for (const line of lines) {
      this.http.post('/api/jobs', { type: this.type(), text: line.slice(0, 500) }).subscribe({
        next: () => this.load(),
        error: () => this.offline.set(true),
      });
    }
    this.text.set('');
  }
  protected list(status: string) {
    const word = this.search().toLowerCase();
    return this.jobs().filter((j) => j.status === status && j.text.toLowerCase().includes(word));
  }
  protected progress() {
    const s = this.stats();
    const total = s.queued + s.running + s.done + s.failed;
    return total ? Math.round((100 * (s.done + s.failed)) / total) : 0;
  }  protected retry(job: Job) {
    this.http.post(`/api/jobs/${job._id}/retry`, {}).subscribe({
      next: () => this.load(),
      error: () => this.offline.set(true),
    });
  }
  private load() {
    this.http
      .get<Job[]>('/api/jobs')
      .pipe(timeout(4000))
      .subscribe({
        next: (list) => {
          this.jobs.set(list);
          this.offline.set(false);
        },
        error: () => this.offline.set(true),
      });
    this.http
      .get<{ queued: number; running: number; done: number; failed: number }>('/api/stats')
      .subscribe({ next: (s) => this.stats.set(s), error: () => {} });
  }
}


