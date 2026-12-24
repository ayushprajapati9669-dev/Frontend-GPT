import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import { MyContext } from "./MyContext";
import "./App.css";
import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
function App() {
  let [prompt, setPrompt] = useState("");
  let [reply, setReply] = useState(null);
  let [currentThreadId, setCurrentThreadId] = useState(uuidv4());
  let [prevChats, setPrevChats] = useState([]); // stores all chats of current thread
  let [newChat, setNewChat] = useState(true);
  let [error, setError] = useState(false);
  let [allThreads, setAllThreads] = useState([]);

  const providerValues = {
    prompt,
    setPrompt,
    reply,
    setReply,
    currentThreadId,
    setCurrentThreadId,
    newChat,
    setNewChat,
    prevChats,
    setPrevChats,
    error,
    setError,
    allThreads,
    setAllThreads,
  }; // passing values
  return (
    <div className="app">
      <MyContext.Provider value={providerValues}>
        <Sidebar></Sidebar>
        <ChatWindow></ChatWindow>
      </MyContext.Provider>
    </div>
  );
}

export default App;
