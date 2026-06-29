const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http")
const { Server } = require("socket.io")
const authRoutes = require("./routes/authRoutes")
const documentRoutes = require("./routes/documentRoutes")
const aiRoutes = require("./routes/aiRoutes");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: "https://houseofedutech.vercel.app"
  }
})

app.use(cors());

app.use(
  express.json({
    limit: "100kb",
  }),
);

app.use("/api/auth", authRoutes)
app.use("/api/documents", documentRoutes)
app.use("/api/ai", aiRoutes);


// Socket.io
io.on("connection", (socket)=>{
  console.log("User connected:", socket.id);

  socket.on("join-document", (documentId)=>{
    socket.join(documentId)
    console.log(`Joined ${documentId}`);
  })

  socket.on("send-changes", ({documentId, content})=>{
    socket.to(documentId).emit("receive-changes", content)
  })

  socket.on("disconnect", ()=>{
    console.log("User disconnected");
    
  })
  
})

app.get("/", (req, res) => {
  res.json({
    message: "API running",
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server Running On ${PORT}`);
});
