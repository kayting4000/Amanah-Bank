import sql from 'mssql';
import { env } from './env';

const poolConfig: sql.config = {
  server:   env.DB_SERVER,
  port:     parseInt(env.DB_PORT, 10),
  database: env.DB_NAME,
  user:     env.DB_USER,
  password: env.DB_PASSWORD,
  options: {
    encrypt:                true,
    trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE === 'true',
    enableArithAbort:       true,
    connectTimeout:         30_000,
    requestTimeout:         30_000,
  },
  pool: {
    max:               10,
    min:               2,
    idleTimeoutMillis: 30_000,
  },
};

let pool: sql.ConnectionPool | null = null;

export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool?.connected) return pool;
  pool = await new sql.ConnectionPool(poolConfig).connect();
  pool.on('error', (err: Error) => console.error('[DB Pool Error]', err.message));
  return pool;
}

export async function healthCheck(): Promise<boolean> {
  try {
    const p = await getPool();
    await p.request().query('SELECT 1 AS ok');
    return true;
  } catch {
    return false;
  }
}

export async function executeProcedure<T>(
  procedureName: string,
  setup: (req: sql.Request) => void,
): Promise<sql.IResult<T>> {
  const p   = await getPool();
  const req = p.request();
  setup(req);
  return req.execute<T>(procedureName);
}

export { sql };
