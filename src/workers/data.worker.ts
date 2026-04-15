/**
 * data.worker.ts
 * Off-main-thread data processing for sorting and filtering large issuer datasets.
 * Communicates via structured message passing (no shared state).
 *
 * Message protocol:
 * → { type: 'SORT', payload: { data: T[], column: string, direction: 'asc'|'desc' } }
 * → { type: 'FILTER', payload: { data: T[], term: string, fields: string[] } }
 * ← { type: 'SORT_RESULT' | 'FILTER_RESULT', payload: T[], requestId: string }
 * ← { type: 'ERROR', requestId: string, error: string }
 */

export type WorkerMessageType = 'SORT' | 'FILTER';
export type WorkerResultType = 'SORT_RESULT' | 'FILTER_RESULT' | 'ERROR';

export interface WorkerMessage<T = unknown> {
  type: WorkerMessageType;
  requestId: string;
  payload: {
    data: T[];
    column?: string;
    direction?: 'asc' | 'desc';
    term?: string;
    fields?: string[];
  };
}

export interface WorkerResult<T = unknown> {
  type: WorkerResultType;
  requestId: string;
  payload?: T[];
  error?: string;
}

addEventListener('message', ({ data }: MessageEvent<WorkerMessage>) => {
  try {
    switch (data.type) {
      case 'SORT': {
        const { data: items, column, direction } = data.payload;
        if (!column) {
          postMessage({ type: 'SORT_RESULT', requestId: data.requestId, payload: items });
          return;
        }
        const sorted = [...items].sort((a: any, b: any) => {
          const aVal = a[column];
          const bVal = b[column];
          if (aVal == null && bVal == null) return 0;
          if (aVal == null) return 1;
          if (bVal == null) return -1;
          const cmp =
            typeof aVal === 'string'
              ? aVal.localeCompare(bVal, undefined, { sensitivity: 'base' })
              : aVal < bVal
                ? -1
                : aVal > bVal
                  ? 1
                  : 0;
          return direction === 'desc' ? -cmp : cmp;
        });
        postMessage({
          type: 'SORT_RESULT',
          requestId: data.requestId,
          payload: sorted,
        } satisfies WorkerResult);
        break;
      }

      case 'FILTER': {
        const { data: items, term, fields = [] } = data.payload;
        if (!term || term.trim() === '') {
          postMessage({ type: 'FILTER_RESULT', requestId: data.requestId, payload: items });
          return;
        }
        const lower = term.toLowerCase();
        const filtered = items.filter((item: any) =>
          fields.some((field) => {
            const val = item[field];
            return typeof val === 'string' && val.toLowerCase().includes(lower);
          }),
        );
        postMessage({
          type: 'FILTER_RESULT',
          requestId: data.requestId,
          payload: filtered,
        } satisfies WorkerResult);
        break;
      }

      default:
        postMessage({
          type: 'ERROR',
          requestId: data.requestId,
          error: `Unknown message type`,
        } satisfies WorkerResult);
    }
  } catch (err) {
    postMessage({
      type: 'ERROR',
      requestId: data.requestId,
      error: err instanceof Error ? err.message : 'Worker error',
    } satisfies WorkerResult);
  }
});
