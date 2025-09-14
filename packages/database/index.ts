import mongoose, { type Mongoose } from "mongoose";
import { PrismaClient } from "./generated/prisma";
export * from "./generated/prisma";

declare global {
  var __DB__:
    | {
        prisma: PrismaClient;
        mongoose: Mongoose;
      }
    | undefined;
}

let prismaClient: PrismaClient;
2;
let mongooseClient: Mongoose;

async function initDB() {
  if (!global.__DB__) {
    prismaClient = new PrismaClient();

    mongooseClient = await mongoose.connect(process.env.DATABASE_URL || "");

    global.__DB__ = { prisma: prismaClient, mongoose: mongooseClient };
  } else {
    prismaClient = global.__DB__.prisma;
    mongooseClient = global.__DB__.mongoose;
  }

  return { prisma: prismaClient, mongoose: mongooseClient };
}

const { prisma, mongoose: connectedMongoose } = await initDB();

const client = connectedMongoose.connection.getClient().db("f8f");

const schema = mongoose.Schema;
const model = mongoose.model;
const ObjectId = mongoose.Types.ObjectId;

export {
  prisma,
  client,
  schema,
  model,
  ObjectId,
  connectedMongoose as mongoose,
};
