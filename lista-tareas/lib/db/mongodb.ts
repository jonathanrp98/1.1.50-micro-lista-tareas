import { MongoClient, Db, Collection } from "mongodb";
import { Tarea } from "@/types/tarea";

// La plataforma de CI/CD inyecta estas variables en producción (provision-mongo.yml).
// En local las define docker-compose; los defaults sirven para `npm run dev` sin Docker.
const host = process.env.MONGO_HOST ?? "localhost";
const port = process.env.MONGO_PORT ?? "27017";
const user = encodeURIComponent(process.env.MONGO_USER ?? "lista_tareas");
const pass = encodeURIComponent(process.env.MONGO_PASSWORD ?? "1234");
const dbName = process.env.MONGO_DB ?? "lista_tareas";

// El usuario de la app vive en su propia base de datos, por eso authSource es la misma BD.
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
