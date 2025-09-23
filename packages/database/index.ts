import mongoose, { type Mongoose } from "mongoose";
import { MongoClient, type Db } from "mongodb";
import { PrismaClient } from "./generated/prisma";

export * from "./generated/prisma";

declare global {
  var __DB__:
    | {
      prisma: PrismaClient;
      mongoose: Mongoose;
      mongoClient: MongoClient;
      db: Db;
    }
    | undefined;
}

let prismaClient: PrismaClient;
let mongooseClient: Mongoose;
let mongoClientInstance: MongoClient;
let dbInstance: Db;

async function initDB() {
  if (!global.__DB__) {
    prismaClient = new PrismaClient();
    mongoClientInstance = new MongoClient(process.env.DATABASE_URL || "");
    await mongoClientInstance.connect();
    dbInstance = mongoClientInstance.db("f8f");
    mongooseClient = await mongoose.connect(process.env.DATABASE_URL || "");

    global.__DB__ = {
      prisma: prismaClient,
      mongoose: mongooseClient,
      mongoClient: mongoClientInstance,
      db: dbInstance,
    };
  } else {
    prismaClient = global.__DB__.prisma;
    mongooseClient = global.__DB__.mongoose;
    mongoClientInstance = global.__DB__.mongoClient;
    dbInstance = global.__DB__.db;
  }

  return {
    prisma: prismaClient,
    mongoose: mongooseClient,
    mongoClient: mongoClientInstance,
    db: dbInstance,
  };
}

const { prisma, mongoose: connectedMongoose, mongoClient, db } = await initDB();

const client = db;

const schema = mongoose.Schema;
const model = mongoose.model;
const ObjectId = mongoose.Types.ObjectId;

export {
  prisma,
  client,
  db,
  mongoClient,
  schema,
  model,
  ObjectId,
  connectedMongoose as mongoose,
};
