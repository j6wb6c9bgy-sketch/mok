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
    update
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const email = document.getElementById("email");
const password = document.getElementById("password");
const nickname = document.getElementById("nickname");

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const msg = document.getElementById("msg");


// 회원가입
signupBtn.addEventListener("click", async () => {

    try {

        const userCredential =
        await createUserWithEmailAndPassword(
            auth,
            email.value,
            password.value
        );

        const user = userCredential.user;

        await set(ref(db, "users/" + user.uid), {
            nickname: nickname.value,
            win: 0,
            lose: 0
        });

        msg.innerText = "회원가입 성공 🎉";

    } catch(error) {

        msg.innerText = error.message;

    }

});


// 로그인
loginBtn.addEventListener("click", async () => {

    try {

        await signInWithEmailAndPassword(
            auth,
            email.value,
            password.value
        );

        msg.innerText = "로그인 성공 🎉";

    } catch(error) {

        msg.innerText = error.message;

    }

});


// 로그인 유지
onAuthStateChanged(auth, async (user) => {

    if(!user) return;

    const snapshot =
    await get(ref(db, "users/" + user.uid));

    const data = snapshot.val();

    document.body.innerHTML = `
        <div class="box">

            <h1>5mok Online</h1>

            <h2>${data.nickname}님 환영합니다</h2>

            <p>승 : ${data.win}</p>
            <p>패 : ${data.lose}</p>

            <hr>

            <button id="createRoom">
                방 만들기
            </button>

            <br><br>

            <input
                id="roomIdInput"
                placeholder="방 번호 입력"
            >

            <button id="joinRoom">
                방 참가하기
            </button>

            <div id="roomInfo"></div>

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


// 모든 버튼 처리
document.addEventListener("click", async (e) => {

    const user = auth.currentUser;

    if(!user) return;

    // 방 만들기
    if(e.target.id === "createRoom") {
        
        alert("방만들기 눌림");
        console.log(auth.currentUser);

        const roomId =
        Math.floor(1000 + Math.random() * 9000)
        .toString();

        await set(
            ref(db, "rooms/" + roomId),
            {
                blackPlayer: "",
                whitePlayer: "",
                started: false
            }
        );

        alert("방 생성 완료 : " + roomId);
    }


    // 방 참가
    if(e.target.id === "joinRoom") {

    const roomId =
    document.getElementById("roomIdInput")
    .value
    .trim();

    if(roomId === ""){
        alert("방 번호 입력");
        return;
    }

    const snapshot =
    await get(ref(db, "rooms/" + roomId));

    if(!snapshot.exists()){
        alert("방이 없음");
        return;
    }

    document.getElementById("roomInfo")
    .innerHTML = `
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
}


    // 흑 선택
   if(e.target.id === "joinBlack") {

    const roomId =
    document.getElementById("roomIdInput").value;

    const roomRef =
    ref(db, "rooms/" + roomId);

    const snapshot =
    await get(roomRef);

    const room = snapshot.val();

    // 이미 백 선택했으면 금지
    if(room.whitePlayer === user.uid){
        alert("이미 백을 선택했습니다.");
        return;
    }

    if(room.blackPlayer !== "") {
        alert("이미 흑 있음");
        return;
    }

    await update(roomRef, {
        blackPlayer: user.uid
    });

    document.getElementById("roomStatus")
    .innerText = "⚫ 흑 선택 완료";
}


    // 백 선택
   if(e.target.id === "joinWhite") {

    const roomId =
    document.getElementById("roomIdInput").value;

    const roomRef =
    ref(db, "rooms/" + roomId);

    const snapshot =
    await get(roomRef);

    const room = snapshot.val();
    console.log("내 UID:", user.uid);
console.log("흑 UID:", room.blackPlayer);
console.log("백 UID:", room.whitePlayer);

    // 이미 흑 선택했으면 금지
    if(room.blackPlayer === user.uid){
        alert("이미 흑을 선택했습니다.");
        return;
    }

    if(room.whitePlayer !== "") {
        alert("이미 백 있음");
        return;
    }

    await update(roomRef, {
        whitePlayer: user.uid
    });

    document.getElementById("roomStatus")
    .innerText = "⚪ 백 선택 완료";
}
// 게임 시작
if(e.target.id === "startGame") {

    const roomId =
    document.getElementById("roomIdInput").value;

    const roomRef =
    ref(db, "rooms/" + roomId);

    const snapshot =
    await get(roomRef);

    const room =
    snapshot.val();

    if(
        room.blackPlayer === "" ||
        room.whitePlayer === ""
    ){
        alert("흑과 백이 모두 있어야 시작 가능");
        return;
    }

    await update(roomRef,{
        started:true
    });

    document.getElementById("joinBlack").style.display = "none";
    document.getElementById("joinWhite").style.display = "none";
    document.getElementById("startGame").style.display = "none";

    document.getElementById("roomStatus").innerHTML =
    "🎮 게임 시작!";

    document.getElementById("gameArea").innerHTML = `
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
    const canvas =
document.getElementById("board");

const ctx =
canvas.getContext("2d");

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
}

});