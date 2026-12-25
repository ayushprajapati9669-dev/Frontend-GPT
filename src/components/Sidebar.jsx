import "../styles/Sidebar.css";
import sidebarLogo from "../assets/sidebar.png";
import { MyContext } from "../MyContext";
import { useContext, useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import Alert from "@mui/material/Alert";
import {
  deleteThread as deleteThreadRequest,
  fetchThreadMessages,
  fetchThreads,
} from "../api/threadApi";

export default function Sidebar() {
  const {
    allThreads,
    setAllThreads,
    setNewChat,
    setCurrentThreadId,
    setPrompt,
    setReply,
    setPrevChats,
    currentThreadId,
    setError,
  } = useContext(MyContext);
  const [threadsLoading, setThreadsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sidebarError, setSidebarError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchThreads()
      .then((threads) => {
        if (active) {
          setAllThreads(threads);
          setSidebarError(null);
        }
      })
      .catch((err) => {
        if (active) setSidebarError(err.message);
      })
      .finally(() => {
        if (active) setThreadsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [setAllThreads]);

  const getNewChat = () => {
    setNewChat(true);
    setPrompt("");
    setReply(null);
    setError(null);
    setPrevChats([]);
    setCurrentThreadId(uuidv4());
    setSidebarError(null);
  };

  const changeThread = async (newThreadId) => {
    setMessagesLoading(true);
    setSidebarError(null);
    try {
      const messages = await fetchThreadMessages(newThreadId);
      setCurrentThreadId(newThreadId);
      setPrevChats(messages);
      setNewChat(false);
      setReply(null);
      setPrompt("");
      setError(null);
    } catch (err) {
      setSidebarError(err.message);
    } finally {
      setMessagesLoading(false);
    }
  };

  const deleteThread = async (threadId) => {
    setSidebarError(null);
    try {
      await deleteThreadRequest(threadId);
      setAllThreads((threads) =>
        threads.filter((thread) => thread.threadId !== threadId),
      );
      if (threadId === currentThreadId) {
        getNewChat();
      }
    } catch (err) {
      setSidebarError(err.message);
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
        {threadsLoading && <li>Loading chats...</li>}
        {!threadsLoading && allThreads.length === 0 && !sidebarError && (
          <li>No previous chats</li>
        )}
        {allThreads.map((thread) => (
          <li
            key={thread.threadId}
            onClick={() => {
              if (!messagesLoading) void changeThread(thread.threadId);
            }}
            aria-busy={messagesLoading}
          >
            <span>{thread.title}</span>

            <i
              className="fa-solid fa-trash"
              role="button"
              aria-label={`Delete ${thread.title}`}
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation(); //stop event bubbling
                void deleteThread(thread.threadId);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void deleteThread(thread.threadId);
                }
              }}
            ></i>
          </li>
        ))}
      </ul>
      {sidebarError && (
        <Alert severity="error" role="alert">
          {sidebarError}
        </Alert>
      )}
      {messagesLoading && <p role="status">Loading chat...</p>}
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
