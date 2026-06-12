import { MongoClient, Db, Collection } from "mongodb";
import { Tarea } from "@/types/tarea";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://root:dev_password@localhost:27017/lista_tareas?authSource=admin";
const DB_NAME = "lista_tareas";

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db(DB_NAME);

    cachedClient = client;
    cachedDb = db;

    return { client, db };
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw new Error("Failed to connect to MongoDB");
  }
}

export async function getTareasCollection(): Promise<Collection<Tarea>> {
  const { db } = await connectToDatabase();
  return db.collection<Tarea>("tareas");
}

export async function closeDatabase() {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}
