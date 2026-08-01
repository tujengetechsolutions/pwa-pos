import "reflect-metadata";

import cluster, { Worker } from "node:cluster";
import * as os from "node:os";
import { env } from "./src/lib/Env";
import { createApp } from "./src/lib/CreateApp";

const PORT = env.PORT;
const reserveCpus = Number(env.RESERVE) || 1;
const MAX_RESTARTS = env.ALLOWED_WORKER_RETRIES;
const restartTracker = new Map<number, number>();

if (cluster.isPrimary) {
  const numCpus = os.cpus().length;

  const numCpusToUse = Math.max(1, numCpus - reserveCpus);

  console.log(`Total CPUs: ${numCpus} will run ${numCpusToUse} workers.`);

  for (let i = 0; i < numCpusToUse; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker: Worker) => {
    console.log(`Worker ${worker.process.pid} down. Rollback..`);
    const crashes = restartTracker.get(worker.id) || 0;

    restartTracker.delete(worker.id);
    if (crashes >= MAX_RESTARTS) {
      console.error(
        `Worker ${worker.process.pid} exceeded max restart attempts`,
      );

      return;
    }

    const newWorker = cluster.fork();
    restartTracker.set(newWorker.id, crashes + 1);

    console.log(
      `Restarted worker as ${newWorker.process.pid} (attempt ${crashes + 1}/${MAX_RESTARTS})`,
    );
  });
} else {
  const BootStrapApp = async () => {
    try {
      const app = createApp();

      app.listen(PORT, () => {
        console.log(
          `Worker ${process.pid} started and  running on:http://localhost:${PORT}`,
        );
      });
    } catch (error) {
      console.error("Failed to bootstrap worker:", error);
      process.exit(1);
    }
  };
  BootStrapApp();
}
