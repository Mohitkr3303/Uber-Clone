import mongoose from "mongoose";
import { setServers } from "node:dns/promises";

setServers(["1.1.1.1", "8.8.8.8"]);

const ConnectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URL}/UberClone`
    );

    console.log("\nMongoDB Connected : ", connectionInstance.connection.host);
    console.log("Connected DB:", connectionInstance.connection.name);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

export default ConnectDB;
 