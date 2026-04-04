import dotenv from "dotenv"
import ConnectDB from "./src/Config/db.js";
import { app } from "./app.js";

dotenv.config({
    path: ".env"
})


const Port = process.env.PORT || 3000

ConnectDB().then(()=>{
    app.on("error",(error)=>{
        console.log("ERR: ",error);
        throw error
    })
    app.get('/',(req,res)=>{
        res.send("<h1>Test</h1>")
    })
    app.listen(Port,()=>{
        console.log(`Server listen on http://localhost:${Port}`)
    })
}).catch((error)=>{
    console.log("MongoDB Connection Error: ",error)
})
 