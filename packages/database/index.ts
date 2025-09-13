import mongoose, { Mongoose } from "mongoose";

await mongoose.connect(process.env.DATABASE_URL || "").catch((error) => {
  console.log("Error connecting to database:", error);
});

const client = mongoose.connection.getClient().db("myDB");

const schema = mongoose.Schema;

const model = mongoose.model;

const ObjectId = mongoose.Types.ObjectId;

export { client, schema, model, ObjectId, Mongoose };
