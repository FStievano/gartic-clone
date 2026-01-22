import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:3001");

export default function App() {
  const canvasRef = useRef();
  const [isDrawer, setIsDrawer] = useState(false);
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");

    socket.on("draw", ({ x, y }) => {
      ctx.fillRect(x, y, 4, 4);
    });

    socket.on("drawer", (id) => {
      setIsDrawer(socket.id === id);
    });

    socket.on("word", (word) => {
      alert("Sua palavra: " + word);
    });

    socket.on("chat", (m) => {
      setChat(c => [...c, m]);
    });
  }, []);

  function draw(e) {
    if (!isDrawer) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    socket.emit("draw", { x, y });
  }

  function sendChat(e) {
    e.preventDefault();
    socket.emit("chat", msg);
    setMsg("");
  }

  return (
    <div style={{ display: "flex" }}>
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        onMouseMove={draw}
        style={{ border: "1px solid black" }}
      />

      <div>
        <div style={{ height: 300, overflowY: "auto" }}>
          {chat.map((c, i) => <div key={i}>{c}</div>)}
        </div>

        <form onSubmit={sendChat}>
          <input value={msg} onChange={e => setMsg(e.target.value)} />
          <button>Enviar</button>
        </form>
      </div>
    </div>
  );
}
