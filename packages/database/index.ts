import { type Db, MongoClient } from "mongodb";
import mongoose, { type Mongoose } from "mongoose";
import { Account, Session, User, Verification } from "./models/auth.model";
import {
  AgentNodeResponse,
  AvailableActions,
  AvailableCredentialsApplications,
  AvailableTriggers,
  Credential,
  EmailWatchResponseList,
  Execution,
  Workflow,
} from "./models/workflow.modle";

declare global {
  var __DB__:
    | {
        mongoose: Mongoose;
        mongoClient: MongoClient;
        db: Db;
      }
    | undefined;
}

let mongooseClient: Mongoose;
let mongoClientInstance: MongoClient;
let dbInstance: Db;

async function initDB() {
  if (!global.__DB__) {
    mongoClientInstance = new MongoClient(process.env.DATABASE_URL || "");
    await mongoClientInstance.connect();
    dbInstance = mongoClientInstance.db("f8f");
    mongooseClient = await mongoose.connect(process.env.DATABASE_URL || "", {
      dbName: "f8f",
    });

    global.__DB__ = {
      mongoose: mongooseClient,
      mongoClient: mongoClientInstance,
      db: dbInstance,
    };
  } else {
    mongooseClient = global.__DB__.mongoose;
    mongoClientInstance = global.__DB__.mongoClient;
    dbInstance = global.__DB__.db;
  }

  return {
    mongoose: mongooseClient,
    mongoClient: mongoClientInstance,
    db: dbInstance,
  };
}

const { mongoose: connectedMongoose, mongoClient, db } = await initDB();

const client = db;

const schema = mongoose.Schema;
const model = mongoose.model;
const ObjectId = mongoose.Types.ObjectId;

export {
  client,
  db,
  mongoClient,
  schema,
  model,
  ObjectId,
  connectedMongoose as mongoose,
  User,
  Session,
  Account,
  Verification,
  Workflow,
  Credential,
  Execution,
  AvailableTriggers,
  AvailableActions,
  AvailableCredentialsApplications,
  EmailWatchResponseList,
  AgentNodeResponse,
};
