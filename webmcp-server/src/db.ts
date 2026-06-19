import { MongoClient, Db, Collection, ObjectId } from "mongodb";

interface Tarea {
  _id?: ObjectId;
  titulo: string;
  descripcion: string;
  completada: boolean;
  prioridad: "baja" | "media" | "alta";
  fechaVencimiento?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const host = process.env.MONGO_HOST ?? "mongodb";
const port = process.env.MONGO_PORT ?? "27017";
const user = encodeURIComponent(process.env.MONGO_USER ?? "lista_tareas");
const pass = encodeURIComponent(process.env.MONGO_PASSWORD ?? "1234");
const dbName = process.env.MONGO_DB ?? "lista_tareas";

const MONGODB_URI =
  process.env.MONGODB_URI ??
  `mongodb://${user}:${pass}@${host}:${port}/${dbName}?authSource=${dbName}`;

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(dbName);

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

export type { Tarea };
