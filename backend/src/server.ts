import { createApp } from './app';
import { closeDriver } from './config/database';
import { env } from './config/env';

const bootstrap = async (): Promise<void> => {
  try {
    const app = createApp();
    const server = app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`TeamForge backend listening on port ${env.PORT}`);
    });

    const shutdown = async (): Promise<void> => {
      server.close();
      await closeDriver();
      process.exit(0);
    };

    process.on('SIGINT', () => {
      void shutdown();
    });

    process.on('SIGTERM', () => {
      void shutdown();
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
};

void bootstrap();
