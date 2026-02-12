const socket = io();
const chess = new Chess();
const boardElement = document.querySelector('.chessboard');

let draggedPiece = null;
let sourceSquare = null;
let playerRole = 'w'; 

const renderBoard = () => {
  const board = chess.board();
  boardElement.innerHTML = ''; 

  board.forEach((row, rowIndex) => {
    row.forEach((square, colIndex) => {
      const squareElement = document.createElement('div');
      squareElement.classList.add(
        'square',
        (rowIndex + colIndex) % 2 === 0 ? 'light' : 'dark'
      );
      squareElement.dataset.row = rowIndex;
      squareElement.dataset.col = colIndex;

    
      if (square) {
        const pieceElement = document.createElement('div');
        pieceElement.classList.add(
          'piece',
          square.color === 'w' ? 'white' : 'black'
        );
        pieceElement.innerText = getPieceUnicode(square);

    
        pieceElement.draggable = playerRole === square.color;

        pieceElement.addEventListener('dragstart', (e) => {
          if (pieceElement.draggable) {
            draggedPiece = pieceElement;
            sourceSquare = { row: rowIndex, col: colIndex };
            e.dataTransfer.setData('text/plain', '');
          }
        });

        pieceElement.addEventListener('dragend', () => {
          draggedPiece = null;
          sourceSquare = null;
        });

        squareElement.appendChild(pieceElement);
      }

    
      squareElement.addEventListener('dragover', (e) => e.preventDefault());

      squareElement.addEventListener('drop', (e) => {
        e.preventDefault();
        if (draggedPiece) {
          const targetSquare = {
            row: parseInt(squareElement.dataset.row),
            col: parseInt(squareElement.dataset.col),
          };
          handleMove(sourceSquare, targetSquare);
        }
      });

      boardElement.appendChild(squareElement);
    });
  });
};

const handleMove = (source, target) => {
  const move = {
    from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
    to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
    promotion: 'q' 
  };
  chess.move(move);
  renderBoard();
  socket.emit('move', move);
}
 
const squareToAlgebraic = (row, col) => {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  return files[col] + (8 - row);
};

const getPieceUnicode = (piece) => {
  const unicodePieces = {
    w: {
      p: '♙',
      r: '♜',
      n: '♞',
      b: '♝',
      q: '♛',
      k: '♚',
    },
    b: {
      p: '♟',
      r: '♜',
      n: '♞',
      b: '♝',
      q: '♛',
      k: '♚',
    },
  };

  return unicodePieces[piece.color][piece.type] || '';
};

socket.on('playerRole', (role) => {
  playerRole = role;
  renderBoard();
});

socket.on("boardState" ,(fen) => {
  chess.load(fen)
  renderBoard()
})

socket.on("boardState" ,(move) => {
  chess.move(move)
  renderBoard()
})

renderBoard();
