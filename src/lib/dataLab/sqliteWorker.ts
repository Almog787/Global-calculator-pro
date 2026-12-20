import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { quoteIdent, type SqliteColumnType } from './csvParser';

let sqlPromise: Promise<SqlJsStatic> | null = null;
let db: Database | null = null;

async function ensureSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => '/wasm/sql-wasm.wasm',
    });
  }
  return sqlPromise;
}

async function ensureDb(): Promise<Database> {
  if (!db) {
    const SQL = await ensureSql();
    db = new SQL.Database();
  }
  return db;
}

export interface TableSchemaInfo {
  name: string;
  rowCount: number;
  columns: Array<{ name: string; type: string }>;
}

function getTablesSchema(database: Database): TableSchemaInfo[] {
  const res = database.exec(
    `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;`
  );
  if (!res.length) return [];
  const tableNames = res[0].values.map((r) => String(r[0]));
  return tableNames.map((name) => {
    const colsRes = database.exec(`PRAGMA table_info(${quoteIdent(name)});`);
    const columns = colsRes.length
      ? colsRes[0].values.map((r) => ({
          name: String(r[1]),
          type: String(r[2] || 'TEXT'),
        }))
      : [];
    const countRes = database.exec(`SELECT COUNT(*) FROM ${quoteIdent(name)};`);
    const rowCount = countRes.length ? Number(countRes[0].values[0][0]) : 0;
    return { name, rowCount, columns };
  });
}

type WorkerRequest =
  | { id: number; type: 'init' }
  | { id: number; type: 'reset' }
  | { id: number; type: 'loadSqlite'; buffer: ArrayBuffer }
  | {
      id: number;
      type: 'importTable';
      tableName: string;
      columns: string[];
      types: SqliteColumnType[];
      rows: (string | number | null)[][];
      replace?: boolean;
    }
  | { id: number; type: 'dropTable'; tableName: string }
  | { id: number; type: 'listTables' }
  | { id: number; type: 'query'; sql: string }
  | { id: number; type: 'exportDb' };

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  try {
    switch (msg.type) {
      case 'init': {
        const database = await ensureDb();
        self.postMessage({ id: msg.id, ok: true, tables: getTablesSchema(database) });
        return;
      }
      case 'reset': {
        if (db) {
          db.close();
          db = null;
        }
        const database = await ensureDb();
        self.postMessage({ id: msg.id, ok: true, tables: getTablesSchema(database) });
        return;
      }
      case 'loadSqlite': {
        const SQL = await ensureSql();
        if (db) db.close();
        db = new SQL.Database(new Uint8Array(msg.buffer));
        self.postMessage({ id: msg.id, ok: true, tables: getTablesSchema(db) });
        return;
      }
      case 'importTable': {
        const database = await ensureDb();
        const tbl = quoteIdent(msg.tableName);
        if (msg.replace !== false) {
          database.run(`DROP TABLE IF EXISTS ${tbl};`);
        }
        const colDefs = msg.columns
          .map((col, idx) => `${quoteIdent(col)} ${msg.types[idx] || 'TEXT'}`)
          .join(', ');
        database.run(`CREATE TABLE ${tbl} (${colDefs});`);

        const placeholders = msg.columns.map(() => '?').join(', ');
        const insertSql = `INSERT INTO ${tbl} VALUES (${placeholders});`;
        database.run('BEGIN TRANSACTION;');
        try {
          const stmt = database.prepare(insertSql);
          for (const r of msg.rows) {
            stmt.run(r);
          }
          stmt.free();
          database.run('COMMIT;');
        } catch (e) {
          database.run('ROLLBACK;');
          throw e;
        }
        self.postMessage({ id: msg.id, ok: true, tables: getTablesSchema(database) });
        return;
      }
      case 'dropTable': {
        const database = await ensureDb();
        database.run(`DROP TABLE IF EXISTS ${quoteIdent(msg.tableName)};`);
        self.postMessage({ id: msg.id, ok: true, tables: getTablesSchema(database) });
        return;
      }
      case 'listTables': {
        const database = await ensureDb();
        self.postMessage({ id: msg.id, ok: true, tables: getTablesSchema(database) });
        return;
      }
      case 'query': {
        const database = await ensureDb();
        const start = performance.now();
        const results = database.exec(msg.sql);
        const durationMs = Math.round((performance.now() - start) * 100) / 100;
        const tables = getTablesSchema(database);
        if (!results.length) {
          self.postMessage({
            id: msg.id,
            ok: true,
            columns: [],
            values: [],
            durationMs,
            rowsModified: database.getRowsModified(),
            tables,
          });
          return;
        }
        const last = results[results.length - 1];
        self.postMessage({
          id: msg.id,
          ok: true,
          columns: last.columns,
          values: last.values,
          durationMs,
          rowsModified: database.getRowsModified(),
          tables,
        });
        return;
      }
      case 'exportDb': {
        const database = await ensureDb();
        const bytes = database.export();
        const copy = bytes.slice().buffer;
        (self as unknown as DedicatedWorkerGlobalScope).postMessage(
          { id: msg.id, ok: true, buffer: copy },
          [copy]
        );
        return;
      }
    }
  } catch (err) {
    self.postMessage({
      id: msg.id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
