import mongoose, { ClientSession } from "mongoose";

/**
 * Executes work inside a MongoDB ACID transaction.
 * Requires a MongoDB replica set (e.g. Atlas, or local rs0).
 */
export const runInTransaction = async <T>(
  fn: (session: ClientSession) => Promise<T>
): Promise<T> => {
  const session = await mongoose.startSession();
  let result!: T;

  try {
    await session.withTransaction(async () => {
      result = await fn(session);
    });

    return result;
  } finally {
    await session.endSession();
  }
};

