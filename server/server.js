import "./src/Config/env.js";
import ConnectDB from "./src/Config/db.js";
import { app } from "./app.js";
import http from "node:http"
import { initSocket } from "./src/Sockets/socket.js";
import { rideSocketHandler } from "./src/Sockets/ride.socket.js";

const Server = http.createServer(app)

const io = initSocket(Server)

const Port = process.env.PORT || 3000;

ConnectDB()
  .then(() => {
    app.on("error", (error) => {
      console.log("ERR: ", error);
      throw error;
    });

    /*
  Global connection
*/
io.on("connection", (socket) => {

  console.log("Connected :", socket.id);

  /*
    Register ride events
  */
  rideSocketHandler(socket);

  socket.on("disconnect", () => {
    console.log("Disconnected :", socket.id);
  });

}); 

    Server.listen(Port, () => {
      console.log(`Server listen on http://localhost:${Port}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error: ", error);
  });

  
