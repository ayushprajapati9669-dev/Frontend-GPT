import "../styles/Chat.css";
import { MyContext } from "../MyContext";
import { useContext, useEffect, useState } from "react";
import ReactMarkDown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

// material ui libraries
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

export default function Chat() {
  let {
    newChat,
    prevChats,
    reply,
    error,
    setError,
  } = useContext(MyContext);

  const [typingReply, setTypingReply] = useState({ message: null, text: "" });

  useEffect(() => {
    const lastMessage = prevChats.at(-1);
    if (reply === null || lastMessage?.role !== "assistant") return;

    const content = reply.split(" ");
    let idx = 0;
    const interval = setInterval(() => {
      setTypingReply({
        message: lastMessage,
        text: content.slice(0, idx + 1).join(" "),
      });
      idx++;
      if (idx >= content.length) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, [prevChats, reply]);

  const lastMessage = prevChats.at(-1);
  const latestReply =
    typingReply.message === lastMessage ? typingReply.text : null;
  const visibleChats =
    reply !== null && lastMessage?.role === "assistant"
      ? prevChats.slice(0, -1)
      : prevChats;

  return (
    <div className="chat">
      {newChat && (
        <h1 className="new-chat-msg">
          &nbsp; &nbsp; &nbsp; &nbsp;Start a new chat ! with SigmaGPT &nbsp;
          &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
        </h1>
      )}

      {visibleChats.map((chat, idx) => (
        <div className={chat.role === "user" ? "userDiv" : "GptDiv"} key={idx}>
          {chat.role === "user" ? (
            <p className="user-msg">{chat.content}</p>
          ) : (
            <ReactMarkDown rehypePlugins={rehypeHighlight}>
              {chat.content}
            </ReactMarkDown>
          )}
        </div>
      ))}
      {reply !== null && lastMessage?.role === "assistant" && (
        <div className="GptDiv" key={"typing"}>
          <ReactMarkDown rehypePlugins={rehypeHighlight}>
            {latestReply ?? ""}
          </ReactMarkDown>
        </div>
      )}
      {error && (
        <Box sx={{ width: "100%" }}>
          <Alert
            severity="error"
            role="alert"
            action={
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={() => setError(null)}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            }
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        </Box>
      )}
    </div>
  );
}
