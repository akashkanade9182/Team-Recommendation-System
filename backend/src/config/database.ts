import neo4j, { Driver, Session } from 'neo4j-driver';
import { env } from './env';
import { DatabaseUnavailableError } from '../utils/errors';

let driver: Driver | null = null;

export const getDriver = (): Driver => {
  if (!driver) {
    driver = neo4j.driver(
      env.COGNODB_URI,
      neo4j.auth.basic(env.COGNODB_USERNAME, env.COGNODB_PASSWORD),
      {
        maxConnectionLifetime: 60 * 60 * 1000,
        maxConnectionPoolSize: 50,
        connectionAcquisitionTimeout: 30_000,
        disableLosslessIntegers: true
      }
    );
  }

  return driver;
};

export const closeDriver = async (): Promise<void> => {
  if (driver) {
    await driver.close();
    driver = null;
  }
};

export const runRead = async <T>(work: (session: Session) => Promise<T>): Promise<T> => {
  const session = getDriver().session({ defaultAccessMode: neo4j.session.READ });

  try {
    return await work(session);
  } catch (error) {
    throw mapDatabaseError(error);
  } finally {
    await session.close();
  }
};

export const runWrite = async <T>(work: (session: Session) => Promise<T>): Promise<T> => {
  const session = getDriver().session({ defaultAccessMode: neo4j.session.WRITE });

  try {
    return await work(session);
  } catch (error) {
    throw mapDatabaseError(error);
  } finally {
    await session.close();
  }
};

export const verifyDatabaseConnection = async (): Promise<void> => {
  const session = getDriver().session({ defaultAccessMode: neo4j.session.READ });

  try {
    await session.run('RETURN 1 AS ok');
  } catch (error) {
    throw mapDatabaseError(error);
  } finally {
    await session.close();
  }
};

const mapDatabaseError = (error: unknown): Error => {
  const message = error instanceof Error ? error.message : String(error);
  const normalized = message.toLowerCase();

  if (
    normalized.includes('service unavailable') ||
    normalized.includes('connection') ||
    normalized.includes('socket') ||
    normalized.includes('timed out') ||
    normalized.includes('not reachable')
  ) {
    return new DatabaseUnavailableError();
  }

  return error instanceof Error ? error : new Error(message);
};

