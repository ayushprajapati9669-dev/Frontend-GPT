import "../styles/ChatWindow.css";
import upgradeIconImage from "../assets/Google-gemini-icon.svg.webp";
import Chat from "./Chat.jsx";
import { MyContext } from "../MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import { ScaleLoader } from "react-spinners";
export default function ChatWindow() {
  let {
    prompt,
    setPrompt,
    reply,
    setReply,
    currentThreadId,
    setCurrentThreadId,
    prevChats,
    setPrevChats,
    error,
    setError,
    setAllThreads,
  } = useContext(MyContext);
  let [loading, setLoading] = useState(false);

  let getReply = async () => {
    setLoading(true);
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: prompt,
        threadId: currentThreadId,
      }),
    };
    try {
      let response = await fetch("http://ec2-32-237-103-154.ap-southeast-2.compute.amazonaws.com:3000/api/chat", options);
      let data = await response.json();
      console.log(data);
      if (data.thread) {
        // re-rendering of 
        // threads so current thread title is appearing on sidebar
        setAllThreads((prev) => {
          // prevent duplicate
          let alreadyExist = prev.some(
            (thread) => thread.threadId === data.thread.threadId,
          );

          if (alreadyExist) {
            return prev;
          }
          return [
            ...prev,
            { threadId: data.thread.threadId, title: data.thread.title },
          ];
        });
      }
      if (!data.reply) {
        setError(true);
        setLoading(false);

        return;
      }
      setReply(data.reply);
      setLoading(false);
    } catch (err) {
      console.log("error in getReply()=", err);
    }
  };
  useEffect(() => {
    if (prompt && reply) {
      setPrevChats((prevChats) => [
        ...prevChats,
        {
          role: "user",
          content: prompt,
        },
        {
          role: "assistant",
          content: reply,
        },
      ]);
    }
    setPrompt("");
  }, [reply]);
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
          ></input>

          <button className="brain-icon">
            <span>
              <i className="fa-solid fa-brain"></i>
            </span>
            <span>Think</span>
          </button>

          <button className="send-icon" onClick={getReply}>
            <span>
              <i className="fa-solid fa-paper-plane"></i>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
