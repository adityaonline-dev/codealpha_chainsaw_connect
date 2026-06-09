require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const authRoutes =
require("./routes/authRoutes");

const app = express();

const server =
http.createServer(app);

const io = new Server(server,{
    cors:{
        origin:"*",
        methods:["GET","POST"]
    }
});

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended:true
}));

// ===============================
// DATABASE
// ===============================

mongoose.connect(
process.env.MONGO_URI
)
.then(()=>{

    console.log(
    "MongoDB Connected"
    );

})
.catch((err)=>{

    console.log(
    "Mongo Error:",
    err.message
    );

});

// ===============================
// ROUTES
// ===============================

app.use(
"/api/auth",
authRoutes
);

// ===============================
// STATIC CLIENT
// ===============================

app.use(
express.static(
path.join(
__dirname,
"../client"
)
)
);

app.get(
"*",
(req,res)=>{

    res.sendFile(
    path.join(
    __dirname,
    "../client/index.html"
    )
    );

}
);

// ===============================
// SOCKET.IO
// ===============================

const activeUsers = {};

io.on(
"connection",
(socket)=>{

    console.log(
    `Connected: ${socket.id}`
    );

    // ==========================
    // JOIN ROOM
    // ==========================

    socket.on(
    "join-room",
    (roomId,userId)=>{

        socket.join(roomId);

        activeUsers[socket.id] = {
            roomId,
            userId
        };

        socket.to(roomId)
        .emit(
            "user-connected",
            userId
        );

        console.log(
        `${userId} joined ${roomId}`
        );

    });

    // ==========================
    // CHAT
    // ==========================

    socket.on(
    "message",
    (data)=>{

        io.emit(
        "createMessage",
        data
        );

    });

    // ==========================
    // WHITEBOARD DRAW
    // ==========================

    socket.on(
    "draw",
    (canvasData)=>{

        socket.broadcast.emit(
        "draw",
        canvasData
        );

    });

    // ==========================
    // CLEAR BOARD
    // ==========================

    socket.on(
    "clear-board",
    ()=>{

        socket.broadcast.emit(
        "clear-board"
        );

    });

    // ==========================
    // FILE SHARE
    // ==========================

    socket.on(
    "file-share",
    (fileData)=>{

        io.emit(
        "file-share",
        fileData
        );

    });

    // ==========================
    // SCREEN SHARE
    // ==========================

    socket.on(
    "screen-share",
    (data)=>{

        socket.broadcast.emit(
        "screen-share",
        data
        );

    });

    // ==========================
    // USER DISCONNECT
    // ==========================

    socket.on(
    "disconnect",
    ()=>{

        const user =
        activeUsers[
        socket.id
        ];

        if(user){

            socket.to(
            user.roomId
            ).emit(
            "user-disconnected",
            user.userId
            );

            console.log(
            `${user.userId} disconnected`
            );

            delete activeUsers[
            socket.id
            ];

        }

    });

});

// ===============================
// SERVER START
// ===============================

const PORT =
process.env.PORT || 5000;

server.listen(
PORT,
()=>{

    console.log(
    `Server running on port ${PORT}`
    );

}
);