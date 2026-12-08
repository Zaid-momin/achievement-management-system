const mongoose = require("mongoose");

module.exports = async function connectDatabase() {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const server = await MongoMemoryServer.create();
    uri = server.getUri();
    console.log("Using a temporary in-memory database");
  }
  await mongoose.connect(uri);
};
