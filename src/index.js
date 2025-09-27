import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { createRxDatabase, addRxPlugin } from "rxdb";
import { getRxStoragePouch, addPouchPlugin } from "rxdb/plugins/pouchdb";
import { RxDBReplicationCouchDBPlugin } from "rxdb/plugins/replication-couchdb";
import { RxDBQueryBuilderPlugin } from "rxdb/plugins/query-builder";
import { RxDBUpdatePlugin } from "rxdb/plugins/update";
import { RxDBMigrationPlugin } from "rxdb/plugins/migration";
import { RxDBLeaderElectionPlugin } from "rxdb/plugins/leader-election";
import { RxDBBackupPlugin } from "rxdb/plugins/backup";
import { RxDBJsonDumpPlugin } from "rxdb/plugins/json-dump";
import { RxDBDevModePlugin } from "rxdb/plugins/dev-mode";
import PouchAdapterMemory from "pouchdb-adapter-memory";
import PouchAdapterFilesystem from "pouchdb-adapter-filesystem";
import PouchAdapterHttp from "pouchdb-adapter-http";
import PouchCore from "pouchdb-core";
import PouchReplication from "pouchdb-replication";
import PouchMapReduce from "pouchdb-mapreduce";
import PouchFind from "pouchdb-find";

// Load environment variables
dotenv.config();

// Add PouchDB plugins
PouchCore.plugin(PouchAdapterMemory);
PouchCore.plugin(PouchAdapterFilesystem);
PouchCore.plugin(PouchAdapterHttp);
PouchCore.plugin(PouchReplication);
PouchCore.plugin(PouchMapReduce);
PouchCore.plugin(PouchFind);

// Add RxDB plugins
addRxPlugin(RxDBReplicationCouchDBPlugin);
addRxPlugin(RxDBQueryBuilderPlugin);
addRxPlugin(RxDBUpdatePlugin);
addRxPlugin(RxDBMigrationPlugin);
addRxPlugin(RxDBLeaderElectionPlugin);
addRxPlugin(RxDBBackupPlugin);
addRxPlugin(RxDBJsonDumpPlugin);

// Add dev mode plugin in development
if (process.env.NODE_ENV === "development") {
  addRxPlugin(RxDBDevModePlugin);
}

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Database instance
let db = null;

// Initialize RxDB
async function createDatabase() {
  try {
    console.log("Creating RxDB database...");

    // Choose storage adapter based on environment
    const storageAdapter =
      process.env.STORAGE_TYPE === "filesystem"
        ? getRxStoragePouch("filesystem", { prefix: "/data/rxdb/" })
        : getRxStoragePouch("memory");

    db = await createRxDatabase({
      name: process.env.DB_NAME || "railway_rxdb",
      storage: storageAdapter,
      multiInstance: false, // Set to true for multi-instance support
      eventBus: {
        on: () => {},
        off: () => {},
        emit: () => {},
      },
    });

    // Add collections (import from schemas)
    const { userSchema, todoSchema } = await import("./schemas/index.js");

    await db.addCollections({
      users: {
        schema: userSchema,
      },
      todos: {
        schema: todoSchema,
      },
    });

    console.log("Database created successfully");
    return db;
  } catch (error) {
    console.error("Error creating database:", error);
    throw error;
  }
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    database: db ? "connected" : "disconnected",
  });
});

// Get all documents from a collection
app.get("/api/:collection", async (req, res) => {
  try {
    const { collection } = req.params;
    if (!db || !db[collection]) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const docs = await db[collection].find().exec();
    res.json(docs);
  } catch (error) {
    console.error("Error fetching documents:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get document by ID
app.get("/api/:collection/:id", async (req, res) => {
  try {
    const { collection, id } = req.params;
    if (!db || !db[collection]) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const doc = await db[collection].findOne(id).exec();
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    res.json(doc);
  } catch (error) {
    console.error("Error fetching document:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create new document
app.post("/api/:collection", async (req, res) => {
  try {
    const { collection } = req.params;
    if (!db || !db[collection]) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const doc = await db[collection].insert(req.body);
    res.status(201).json(doc);
  } catch (error) {
    console.error("Error creating document:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update document
app.put("/api/:collection/:id", async (req, res) => {
  try {
    const { collection, id } = req.params;
    if (!db || !db[collection]) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const doc = await db[collection].findOne(id).exec();
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    await doc.update(req.body);
    res.json(doc);
  } catch (error) {
    console.error("Error updating document:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete document
app.delete("/api/:collection/:id", async (req, res) => {
  try {
    const { collection, id } = req.params;
    if (!db || !db[collection]) {
      return res.status(404).json({ error: "Collection not found" });
    }

    const doc = await db[collection].findOne(id).exec();
    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    await doc.remove();
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting document:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Start server
async function startServer() {
  try {
    await createDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`RxDB service running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`API endpoints: http://localhost:${PORT}/api/:collection`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  if (db) {
    await db.destroy();
  }
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully");
  if (db) {
    await db.destroy();
  }
  process.exit(0);
});

startServer();
