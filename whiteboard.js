const canvas =
new fabric.Canvas("board");

canvas.isDrawingMode = true;

canvas.freeDrawingBrush.width = 3;

canvas.on(
"path:created",
function(e){

socket.emit(
"draw",
canvas.toJSON()
);

}
);

socket.on(
"draw",
(data)=>{

canvas.loadFromJSON(
data,
canvas.renderAll.bind(canvas)
);

}
);

document
.getElementById(
"clearBoard"
)
.onclick = ()=>{

canvas.clear();

socket.emit(
"clear-board"
);

};

socket.on(
"clear-board",
()=>{

canvas.clear();

});