import mongoose from "mongoose";

const ConnectDB = async ()=>{
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URL}/UberClone`);

        console.log('\nMongoDB Connected : ',connectionInstance.connection.host);
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
}

export default ConnectDB;