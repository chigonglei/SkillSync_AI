require("dotenv").config();

const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");

const { Server } = require("socket.io");

const authRoutes = require("./routes/auth");

const app = express();

const server = http.createServer(app);

app.use(cors());

app.use(express.json());

app.use(morgan("dev"));

mongoose.connect(process.env.MONGO_URI)
.then(() => {

  console.log("MongoDB Connected");

})
.catch((err) => {

  console.log(err);

});

app.use("/api/auth", authRoutes);

const io = new Server(server, {

  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },

});

io.on("connection", (socket) => {

  console.log(
    "User Connected:",
    socket.id
  );

  socket.on("join_room", (room) => {

    socket.join(room);

    console.log(
      `User joined room: ${room}`
    );

  });

  socket.on("send_message", (data) => {

    console.log(
      "Message:",
      data
    );

    io.to(data.room).emit(
      "receive_message",
      data
    );

  });

  socket.on("disconnect", () => {

    console.log(
      "User Disconnected:",
      socket.id
    );

  });

});

app.get("/", (req, res) => {

  res.json({
    success: true,
    message: "SkillSync Backend Running"
  });

});

server.listen(process.env.PORT, () => {

  console.log(
    `Server running on port ${process.env.PORT}`
  );

});