import type { SqliteColumnType } from './csvParser';
import type { TableSchemaInfo } from './sqliteWorker';

export interface QueryResultPayload {
  columns: string[];
  values: (string | number | Uint8Array | null)[][];
  durationMs: number;
  rowsModified: number;
  tables: TableSchemaInfo[];
}

interface PendingCall {
  resolve: (data: Record<string, unknown>) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const DEFAULT_TIMEOUT_MS = 12_000;

export class SqliteWorkerClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingCall>();

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('./sqliteWorker.ts', import.meta.url), {
        type: 'module',
      });
      this.worker.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
        const data = event.data;
        const id = Number(data.id);
        const call = this.pending.get(id);
        if (!call) return;
        clearTimeout(call.timer);
        this.pending.delete(id);
        if (data.ok) {
          call.resolve(data);
        } else {
          call.reject(new Error(String(data.error || 'SQLite Worker Error')));
        }
      };
      this.worker.onerror = (err) => {
        this.rejectAll(new Error(err.message || 'SQLite Web Worker crashed'));
        this.terminate();
      };
    }
    return this.worker;
  }

  private rejectAll(err: Error) {
    for (const [, call] of this.pending) {
      clearTimeout(call.timer);
      call.reject(err);
    }
    this.pending.clear();
  }

  private send(payload: Record<string, unknown>, transfer?: Transferable[]): Promise<Record<string, unknown>> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.terminate();
        reject(new Error('Query timed out (exceeded 12s). Worker reset to keep browser responsive.'));
      }, DEFAULT_TIMEOUT_MS);
      this.pending.set(id, { resolve, reject, timer });
      if (transfer?.length) {
        worker.postMessage({ ...payload, id }, transfer);
      } else {
        worker.postMessage({ ...payload, id });
      }
    });
  }

  async init(): Promise<TableSchemaInfo[]> {
    const res = await this.send({ type: 'init' });
    return (res.tables as TableSchemaInfo[]) || [];
  }

  async reset(): Promise<TableSchemaInfo[]> {
    const res = await this.send({ type: 'reset' });
    return (res.tables as TableSchemaInfo[]) || [];
  }

  async loadSqlite(buffer: ArrayBuffer): Promise<TableSchemaInfo[]> {
    const copy = buffer.slice(0);
    const res = await this.send({ type: 'loadSqlite', buffer: copy }, [copy]);
    return (res.tables as TableSchemaInfo[]) || [];
  }

  async importTable(params: {
    tableName: string;
    columns: string[];
    types: SqliteColumnType[];
    rows: (string | number | null)[][];
    replace?: boolean;
  }): Promise<TableSchemaInfo[]> {
    const res = await this.send({ type: 'importTable', ...params });
    return (res.tables as TableSchemaInfo[]) || [];
  }

  async dropTable(tableName: string): Promise<TableSchemaInfo[]> {
    const res = await this.send({ type: 'dropTable', tableName });
    return (res.tables as TableSchemaInfo[]) || [];
  }

  async query(sql: string): Promise<QueryResultPayload> {
    const res = await this.send({ type: 'query', sql });
    return {
      columns: (res.columns as string[]) || [],
      values: (res.values as (string | number | Uint8Array | null)[][]) || [],
      durationMs: Number(res.durationMs || 0),
      rowsModified: Number(res.rowsModified || 0),
      tables: (res.tables as TableSchemaInfo[]) || [],
    };
  }

  async exportDb(): Promise<Uint8Array> {
    const res = await this.send({ type: 'exportDb' });
    return new Uint8Array(res.buffer as ArrayBuffer);
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.rejectAll(new Error('SQLite worker terminated'));
  }
}
