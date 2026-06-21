function checkWin(board, x, y, stone){

    const dirs = [
        [1,0],   // 가로
        [0,1],   // 세로
        [1,1],   // ↘ 대각선
        [1,-1]   // ↗ 대각선
    ];

    for(const [dx,dy] of dirs){

        let count = 1;

        let nx = x + dx;
        let ny = y + dy;

        while(
            nx >= 0 && nx < 15 &&
            ny >= 0 && ny < 15 &&
            board[ny][nx] === stone
        ){
            count++;
            nx += dx;
            ny += dy;
        }

        nx = x - dx;
        ny = y - dy;

        while(
            nx >= 0 && nx < 15 &&
            ny >= 0 && ny < 15 &&
            board[ny][nx] === stone
        ){
            count++;
            nx -= dx;
            ny -= dy;
        }

        if(count >= 5){
            return true;
        }
    }

    return false;
}
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    ref,
    set,
    get,
    update,
    onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const email = document.getElementById("email");
const password = document.getElementById("password");
const nickname = document.getElementById("nickname");

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const msg = document.getElementById("msg");

signupBtn.addEventListener("click", async () => {

    try {

        const userCredential =
        await createUserWithEmailAndPassword(
            auth,
            email.value,
            password.value
        );

       await set(
    ref(db, "rooms/" + roomId),
    {
        blackPlayer: "",
        whitePlayer: "",
        started: false,
        turn: "black",
        gameOver: false,
        winner: "",
        board: Array(15).fill().map(() => Array(15).fill(0))
    }
);

        msg.innerText = "회원가입 성공";

    } catch(error) {

        msg.innerText = error.message;

    }

});

loginBtn.addEventListener("click", async () => {

    try {

        await signInWithEmailAndPassword(
            auth,
            email.value,
            password.value
        );

    } catch(error) {

        msg.innerText = error.message;

    }

});

onAuthStateChanged(auth, async (user) => {

    onValue(ref(db, "rooms"), (snapshot) => {

    const rooms = snapshot.val();

    let html = "";

    for(const roomId in rooms){

    const room = rooms[roomId];

    if(room.started) continue;

    html += `
        <div>
            ${roomId}
            <button
                class="roomJoinBtn"
                data-room="${roomId}"
            >
                참가
            </button>
        </div>
    `;
}

   const roomList =
document.getElementById("roomList");

if(roomList){
    roomList.innerHTML = html;
}

});

    if(!user) return;

    const snapshot =
    await get(ref(db, "users/" + user.uid));

    const data = snapshot.val();

    document.body.innerHTML = `
        <div class="box">

            <h1>5mok Online</h1>

            <h2>${data.nickname}</h2>
            <p>승 : ${data.win}</p>
            <p>패 : ${data.lose}</p>

            <button id="createRoom">
                방 만들기
            </button>

            <br><br>

            <input
                id="roomIdInput"
                placeholder="방 번호"
            >

            <button id="joinRoom">
                방 참가하기
            </button>

            <div id="roomInfo"></div>

<div id="roomListArea">
    <h3>📋 방 목록</h3>
    <div id="roomList"></div>
</div>

<br><br>

<button id="logoutBtn">
    로그아웃
</button>

        </div>
    `;

    document
    .getElementById("logoutBtn")
    .addEventListener("click", async () => {

        await signOut(auth);
        location.reload();

    });

});

document.addEventListener("click", async (e) => {

    if(e.target.classList.contains("roomJoinBtn")){

    const roomId = e.target.dataset.room;

    alert("방번호: " + roomId);

    document.getElementById("roomIdInput").value = roomId;

    document.getElementById("joinRoom").click();

}

    const user = auth.currentUser;

    if(!user) return;

    if(e.target.id === "createRoom") {

        const roomId =
        Math.floor(
            1000 + Math.random() * 9000
        ).toString();

        await set(
            ref(db, "rooms/" + roomId),
            {
                blackPlayer: "",
                whitePlayer: "",
                started: false,
                turn: "black",
                board: Array(15).fill().map(() => Array(15).fill(0))
            }
        );
    

        alert("방 번호 : " + roomId);

    }
     if(e.target.id === "rematchBtn"){

            alert("재대결 클릭됨");

    const roomId =
    document.getElementById("roomIdInput")
    .value;

    await update(
        ref(db, "rooms/" + roomId),
        {
            board: Array(15)
                .fill()
                .map(() => Array(15).fill(0)),
            gameOver: false,
            winner: "",
            turn: "black"
        }
    );

}

    if(e.target.id === "joinRoom") {

        const roomId =
        document.getElementById("roomIdInput")
        .value
        .trim();

        const snapshot =
        await get(ref(db, "rooms/" + roomId));

        if(!snapshot.exists()) {

            alert("방이 없습니다");
            return;

        }
        document.getElementById("roomListArea")
.style.display = "none";
        document.getElementById("roomInfo")
        .innerHTML = `
        document.getElementById("roomListArea").style.display = "none";
            <h3>방 번호 : ${roomId}</h3>

            <button id="joinBlack">
                ⚫ 흑 선택
            </button>

            <button id="joinWhite">
                ⚪ 백 선택
            </button>

            <button id="startGame">
                🎮 게임 시작
            </button>

            <p id="roomStatus"></p>

            <div id="gameArea"></div>
        `;

        const roomRef =
        ref(db, "rooms/" + roomId);

        onValue(roomRef, (snapshot) => {

            const room = snapshot.val();
if(room.gameOver){

    document.getElementById("roomStatus")
    .innerText =
        room.winner === "black"
        ? "⚫ 흑 승리!"
        : "⚪ 백 승리!";

}else{

    document.getElementById("roomStatus")
    .innerText =
        room.turn === "black"
        ? "⚫ 흑 차례"
        : "⚪ 백 차례";

}
if(room.gameOver){

    if(!document.getElementById("rematchBtn")){

        document.getElementById("roomInfo")
        .insertAdjacentHTML(
            "beforeend",
            `
            <br>
            <button id="rematchBtn">
                🔄 재대결
            </button>
            `
        );

    }

}

            if(room.started) {
                if(!room.gameOver){
                document
                .getElementById("roomStatus")
                .innerText = "🎮 게임 시작!";
                }
                document
                .getElementById("gameArea")
                .innerHTML = `
                    <canvas
                        id="board"
                        width="600"
                        height="600"
                        style="
                            border:1px solid black;
                            background:#d8a45d;
                        "
                    ></canvas>
                `;
                const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

for(let i=0;i<15;i++){

    ctx.beginPath();
    ctx.moveTo(20+i*40,20);
    ctx.lineTo(20+i*40,580);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(20,20+i*40);
    ctx.lineTo(580,20+i*40);
    ctx.stroke();
}
for(let y=0; y<15; y++){

    for(let x=0; x<15; x++){

        if(room.board[y][x] === 0) continue;

        ctx.beginPath();

        ctx.arc(
            20 + x * 40,
            20 + y * 40,
            15,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            room.board[y][x] === 1
            ? "black"
            : "white";

        ctx.fill();
        ctx.stroke();

    }

}
let current = 1;

canvas.addEventListener("click", async (e) => {
    const room = (await get(roomRef)).val();
    if(room.gameOver){
    alert("이미 게임이 끝났습니다");
    return;
}
    const board = room.board;
const myColor = localStorage.getItem("myColor");

if(room.turn !== myColor){
    alert(myColor === "black"
        ? "흑 차례가 아닙니다"
        : "백 차례가 아닙니다");
    return;
}
    

    const rect = canvas.getBoundingClientRect();

    const x = Math.round((e.clientX - rect.left - 20) / 40);
    const y = Math.round((e.clientY - rect.top - 20) / 40);

    if(x < 0 || x >= 15 || y < 0 || y >= 15) return;

    if(board[y][x] !== 0) return;

    board[y][x] = myColor === "black" ? 1 : 2;
    await update(roomRef,{
    board: board
});
const stone =
    myColor === "black"
    ? 1
    : 2;

if(checkWin(board, x, y, stone)){

    await update(roomRef,{
        gameOver: true,
        winner: myColor
    });
    const blackData =
(await get(
    ref(db, "users/" + room.blackPlayer)
)).val();

const whiteData =
(await get(
    ref(db, "users/" + room.whitePlayer)
)).val();

if(myColor === "black"){

    await update(
        ref(db, "users/" + room.blackPlayer),
        {
            win: (blackData.win || 0) + 1
        }
    );

    await update(
        ref(db, "users/" + room.whitePlayer),
        {
            lose: (whiteData.lose || 0) + 1
        }
    );

}else{

    await update(
        ref(db, "users/" + room.whitePlayer),
        {
            win: (whiteData.win || 0) + 1
        }
    );

    await update(
        ref(db, "users/" + room.blackPlayer),
        {
            lose: (blackData.lose || 0) + 1
        }
    );

}
    

    alert(
        myColor === "black"
        ? "⚫ 흑 승리!"
        : "⚪ 백 승리!"
    );

    return;
}


    ctx.beginPath();
    ctx.arc(
        20 + x * 40,
        20 + y * 40,
        15,
        0,
        Math.PI * 2
    );

    ctx.fillStyle =
         myColor === "black" ? "black" : "white";

    ctx.fill();
    ctx.stroke();

   await update(roomRef,{
    turn: myColor === "black"
        ? "white"
        : "black"
});

});
            }

        });

    }

    if(e.target.id === "joinBlack") {

        const roomId =
        document.getElementById("roomIdInput")
        .value;

        const roomRef =
        ref(db, "rooms/" + roomId);

        const room =
        (await get(roomRef)).val();

        if(room.blackPlayer !== "") {

            alert("이미 흑 있음");
            return;

        }

        await update(roomRef,{
            blackPlayer:user.uid
        });

        localStorage.setItem("myColor", "black");

        document
        .getElementById("roomStatus")
        .innerText = "⚫ 흑 선택";

    }

    if(e.target.id === "joinWhite") {

        const roomId =
        document.getElementById("roomIdInput")
        .value;

        const roomRef =
        ref(db, "rooms/" + roomId);

        const room =
        (await get(roomRef)).val();

        if(room.whitePlayer !== "") {

            alert("이미 백 있음");
            return;

        }

        await update(roomRef,{
            whitePlayer:user.uid
        });

        localStorage.setItem("myColor", "white");

        document
        .getElementById("roomStatus")
        .innerText = "⚪ 백 선택";

    }

    if(e.target.id === "startGame") {

        const roomId =
        document.getElementById("roomIdInput")
        .value;

        const roomRef =
        ref(db, "rooms/" + roomId);

        const room =
        (await get(roomRef)).val();

        if(
            room.blackPlayer === "" ||
            room.whitePlayer === ""
        ){
            alert("흑과 백이 모두 필요");
            return;
        }

        await update(roomRef,{
            started:true
        });

    }

});
