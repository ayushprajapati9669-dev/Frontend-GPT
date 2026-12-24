import "../styles/Sidebar.css";
import sidebarLogo from "../assets/sidebar.png";
import { MyContext } from "../MyContext";
import { useContext, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
export default function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    setNewChat,
    setCurrentThreadId,
    setPrompt,
    setReply,
    setPrevChats,
    prevChats,
    currentThreadId,
  } = useContext(MyContext);
  const getAllThreads = async () => {
    try {
      let response = await fetch("http://localhost:3000/api/thread");
      let data = await response.json();
      //console.log(data);
      let filteredData = data.map((thread) => ({
        threadId: thread.threadId,
        title: thread.title,
      }));
      setAllThreads(filteredData);
      console.log(allThreads);
    } catch (err) {
      console.log("error in getAllThreads()=", err);
    }
  };
  useEffect(() => {
    getAllThreads();
  }, []);
  const getNewChat = () => {
    setNewChat(true);
    setPrompt("");
    setReply(null);
    setPrevChats([]);
    setCurrentThreadId(uuidv4());
  };
  const changeThread = async (newThreadId) => {
    setCurrentThreadId(newThreadId);
    try {
      let response = await fetch(
        `http://localhost:3000/api/thread/${newThreadId}`,
      );
      let data = await response.json();
      setPrevChats(data);
      setNewChat(false);
      setReply(null);
    } catch (err) {
      console.log("error in getAllMessage()", err);
    }
  };
  const deleteThread = async (threadId) => {
    setCurrentThreadId(threadId);

    try {
      const response = await fetch(
        `http://localhost:3000/api/thread/${threadId}`,
        {
          method: "DELETE",
        },
      );
      setPrevChats([]);
      let data = await response.json();
      console.log(data);
      setAllThreads((prev) =>
        prev.filter((thread) => thread.threadId != threadId),
      );
      if (threadId === currentThreadId) {
        getNewChat();
      }
    } catch (err) {
      console.log("error in deleteThread()=", err);
    }
  };
  return (
    <div className="sidebar">
      <div className="logo">
        <span>chatGPT</span>
        <div>
          <span className="search-logo">
            <i className="fa-solid fa-magnifying-glass"></i>
          </span>
          <img src={sidebarLogo} alt="sidebar-logo"></img>
        </div>
      </div>
      <button className="new-chat-btn" onClick={getNewChat}>
        <span>
          {" "}
          <i className="fa-solid fa-pen-to-square"></i>
        </span>
        <span className="new-chat"> New chat</span>
      </button>
      <ul className="history">
        {allThreads?.map((thread, idx) => (
          <li key={idx} onClick={() => changeThread(thread.threadId)}>
            {thread.title}

            <i
              className="fa-solid fa-trash"
              onClick={(e) => {
                e.stopPropagation(); //stop event bubbling
                deleteThread(thread.threadId);
              }}
            ></i>
          </li>
        ))}
      </ul>
      <div className="info">
        <div className="sign">
          <div className="user-name">
            <div className="circle">AP</div>
            <div className="user-info">
              <span>Ayush prajapati</span>
              <span>free</span>
            </div>
          </div>
          <button className="upgrade-btn">upgrade</button>
        </div>
      </div>
    </div>
  );
}
