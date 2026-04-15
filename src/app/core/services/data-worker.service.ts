import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, from, of } from 'rxjs';
import { filter, take, map, timeout, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { WorkerMessage, WorkerResult } from '../../../workers/data.worker';

/**
 * DataWorkerService
 * Manages a single SharedWorker instance per app lifecycle.
 * Falls back to synchronous main-thread execution if workers are unavailable
 * (SSR, unsupported browsers, or worker initialization failure).
 */
@Injectable({ providedIn: 'root' })
export class DataWorkerService implements OnDestroy {
  private worker: Worker | null = null;
  private messages$ = new Subject<WorkerResult>();
  private workerAvailable = false;

  constructor() {
    this.initWorker();
  }

  /** Sort array off-thread; falls back synchronously on error */
  sort<T>(data: T[], column: keyof T, direction: 'asc' | 'desc'): Observable<T[]> {
    if (!this.workerAvailable || !this.worker) {
      return of(this.sortSync(data, column, direction));
    }
    return this.sendMessage<T>({
      type: 'SORT',
      requestId: this.generateId(),
      payload: { data, column: column as string, direction },
    });
  }

  /** Filter array off-thread; falls back synchronously on error */
  filterData<T>(data: T[], term: string, fields: (keyof T)[]): Observable<T[]> {
    if (!this.workerAvailable || !this.worker) {
      return of(this.filterSync(data, term, fields as string[]));
    }
    return this.sendMessage<T>({
      type: 'FILTER',
      requestId: this.generateId(),
      payload: { data, term, fields: fields as string[] },
    });
  }

  ngOnDestroy(): void {
    this.worker?.terminate();
    this.messages$.complete();
  }

  private initWorker(): void {
    if (!environment.workerEnabled) return;
    try {
      this.worker = this.createWorker();
      this.worker.onmessage = ({ data }: MessageEvent<WorkerResult>) => {
        this.messages$.next(data);
      };
      this.worker.onerror = (err) => {
        console.warn('[DataWorker] Worker error — falling back to main thread', err);
        this.workerAvailable = false;
      };
      this.workerAvailable = true;
    } catch {
      console.warn('[DataWorker] Worker init failed — falling back to main thread');
      this.workerAvailable = false;
    }
  }

  /** Factory method — override in tests to avoid import.meta.url */
  protected createWorker(): Worker {
    return new Worker(new URL('../../../workers/data.worker', import.meta.url), {
      type: 'module',
    });
  }

  private sendMessage<T>(msg: WorkerMessage): Observable<T[]> {
    this.worker!.postMessage(msg);
    return this.messages$.pipe(
      filter((r) => r.requestId === msg.requestId),
      take(1),
      timeout(5000), // safety timeout — fallback if worker hangs
      map((r) => {
        if (r.type === 'ERROR') throw new Error(r.error);
        return r.payload as T[];
      }),
      catchError((err) => {
        console.warn('[DataWorker] Message timeout/error — falling back', err);
        // Fallback inline for the specific operation
        const { data, column, direction, term, fields } = msg.payload;
        if (msg.type === 'SORT' && column) {
          return of(this.sortSync(data as T[], column as keyof T, direction ?? 'asc'));
        }
        return of(this.filterSync(data as T[], term ?? '', fields ?? []) as T[]);
      }),
    );
  }

  private sortSync<T>(data: T[], column: keyof T, direction: 'asc' | 'desc'): T[] {
    return [...data].sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp =
        typeof aVal === 'string'
          ? (aVal as string).localeCompare(bVal as string, undefined, { sensitivity: 'base' })
          : aVal < bVal
            ? -1
            : aVal > bVal
              ? 1
              : 0;
      return direction === 'desc' ? -cmp : cmp;
    });
  }

  private filterSync<T>(data: T[], term: string, fields: string[]): T[] {
    if (!term.trim()) return data;
    const lower = term.toLowerCase();
    return data.filter((item) =>
      fields.some((f) => {
        const val = (item as Record<string, unknown>)[f];
        return typeof val === 'string' && val.toLowerCase().includes(lower);
      }),
    );
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
