import "../styles/ChatWindow.css";
import upgradeIconImage from "../assets/Google-gemini-icon.svg.webp";
import Chat from "./Chat.jsx";
import { MyContext } from "../MyContext.jsx";
import { useContext, useLayoutEffect, useRef, useState } from "react";
import { ScaleLoader } from "react-spinners";
import { sendChatMessage } from "../api/threadApi";

export default function ChatWindow() {
  let {
    prompt,
    setPrompt,
    setReply,
    currentThreadId,
    setPrevChats,
    setError,
    setAllThreads,
  } = useContext(MyContext);
  const [loading, setLoading] = useState(false);
  const currentThreadIdRef = useRef(currentThreadId);
  useLayoutEffect(() => {
    currentThreadIdRef.current = currentThreadId;
  }, [currentThreadId]);

  const getReply = async () => {
    const message = prompt.trim();
    if (!message || loading) return;

    const requestThreadId = currentThreadId;
    setError(null);
    setLoading(true);
    try {
      const data = await sendChatMessage(requestThreadId, message);
      if (currentThreadIdRef.current !== requestThreadId) return;

      setAllThreads((threads) => [
        data.thread,
        ...threads.filter((thread) => thread.threadId !== data.thread.threadId),
      ]);
      setPrevChats((messages) => [
        ...messages,
        { role: "user", content: message },
        { role: "assistant", content: data.reply },
      ]);
      setReply(data.reply);
      setPrompt("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-window">
      <div className="navbar">
        <div className="navbar-content">
          <button>
            <img className="upgradeIconImage" src={upgradeIconImage}></img>
            <span>upgrade</span>
          </button>
          <button className="shareIcon">
            <span>
              <i className="fa-solid fa-download"></i>
            </span>
            <span>Share</span>
          </button>
          <button className="dotIcon">
            <span>
              <i className="fa-solid fa-ellipsis"></i>
            </span>
          </button>
        </div>
      </div>
      <Chat></Chat>
      <ScaleLoader loading={loading}></ScaleLoader>

      <div className="chat-input">
        <p>ChatGpt can mistakes. Check important info.</p>
        <div id="user-input">
          <div className="plus-icon">
            <span>
              <i className="fa-solid fa-plus"></i>
            </span>
          </div>
          <input
            placeholder="ask something"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void getReply();
            }}
          ></input>

          <button className="brain-icon">
            <span>
              <i className="fa-solid fa-brain"></i>
            </span>
            <span>Think</span>
          </button>

          <button
            className="send-icon"
            onClick={() => void getReply()}
            disabled={loading || !prompt.trim()}
            aria-label="Send message"
          >
            <span>
              <i className="fa-solid fa-paper-plane"></i>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
