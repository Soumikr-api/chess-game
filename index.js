const express = require('express')
const socket = require('socket.io')
const http = require('http')
const { Chess } = require("chess.js")
const path = require('path')
const { log } = require('console')
const { disconnect } = require('process')

const app = express()

const server = http.createServer(app)
const io = socket(server)

const chess = new Chess();
let player = {}
let currentPlayer = 'w'
app.set('view engine', 'ejs')
app.use(express.static(path.join(__dirname, "public")))

app.get('/', (req, res) => {
    res.render("index", { title: "Chess Game" })
})

io.on('connection', function (socket) {
    console.log("made socket connection", socket.id)

    if (!player.white) {
        player.white = socket.id
        socket.emit("playerrole", "w")
    }
    else if (!player.black) {
        player.black = socket.id
        socket.emit("playerrole", "b")
    }
    else {
        socket.emit("spectatorrole")
    }

    socket.on("disconnect", function () {
        if (socket.id === player.white) {
            delete player.white
        }
        else if (socket.id === player.black) {
            delete player.black
        }
    })

    socket.on("move", (move) => {
        try {
            if (chess.turn() === 'w' && socket.id !== player.white) return;
            if (chess.turn() === 'b' && socket.id !== player.black) return;
            let result = chess.move(move);
            if (result) {
                currentPlayer = chess.turn()
                io.emit("move", move);
                io.emit("boardState", chess.fen());
            } else {
               console.log("Invalid Move Attempted:", move);
               socket.emit("invalidMove", move);
            }
        } catch (err) {
            console.log(err);   
            socket.emit("error", "Invalid move or server error");
        }
    });
})

server.listen(3000, () => {
    console.log("it's running");
})
