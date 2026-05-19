import "./src/Config/env.js";
import ConnectDB from "./src/Config/db.js";
import { app } from "./app.js";
import { Server } from "socket.io";
import { createServer } from 'node:http';
import { initializeSocket } from "./src/Sockets/socket.js";

const server = createServer(app)

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// initialize io globally
initializeSocket(io);


const Port = process.env.PORT || 3000;

ConnectDB()
  .then(() => {
    app.on("error", (error) => {
      console.log("ERR: ", error);
      throw error;
    })
 
    app.get("/",(req,res)=>{
      res.sendFile("index.html")
    }) 

    

    server.listen(Port, () => {
      console.log(`Server listen on http://localhost:${Port}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error: ", error);
  });

  
