import "../styles/Chat.css";
import { MyContext } from "../MyContext";
import { useContext, useEffect, useState } from "react";
import ReactMarkDown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

// material ui libraries
import * as React from "react";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import Collapse from "@mui/material/Collapse";
import CloseIcon from "@mui/icons-material/Close";

export default function Chat() {
  let {
    newChat,
    setNewChat,
    prevChats,
    setPrevChats,
    reply,
    error,
    setError,
    currentThreadMessages,
  } = useContext(MyContext);

  let [latestReply, setLatestReply] = useState(null);
  const [open, setOpen] = React.useState(true);

  useEffect(() => {
    if (!prevChats?.length) return;
    if (reply === null) {
      setLatestReply(null);
      return;
    }
    let content = reply.split(" ");
    let idx = 0;
    const interval = setInterval(() => {
      setLatestReply(content.slice(0, idx + 1).join(" "));
      idx++;
      if (idx >= content.length) clearInterval(interval);
    }, 40);
    setNewChat(false);
    return () => clearInterval(interval);
  }, [prevChats, reply]);
  return (
    <div className="chat">
      {newChat && (
        <h1 className="new-chat-msg">
          &nbsp; &nbsp; &nbsp; &nbsp;Start a new chat ! with SigmaGPT &nbsp;
          &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
        </h1>
      )}

      {prevChats?.slice(0, -1).map((chat, idx) => (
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
      {prevChats.length > 0 && latestReply != null && (
        <div className="GptDiv" key={"typing"}>
          <ReactMarkDown rehypePlugins={rehypeHighlight}>
            {latestReply}
          </ReactMarkDown>
        </div>
      )}
      {prevChats.length > 0 && latestReply === null && (
        <div className="GptDiv" key={"non-typing"}>
          <ReactMarkDown rehypePlugins={rehypeHighlight}>
            {prevChats[prevChats.length - 1].content}
          </ReactMarkDown>
        </div>
      )}

      {error && (
        <Box sx={{ width: "100%" }}>
          <Collapse in={open}>
            <Alert
              action={
                <IconButton
                  aria-label="close"
                  color="inherit"
                  size="small"
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  <CloseIcon fontSize="inherit" />
                </IconButton>
              }
              sx={{ mb: 2 }}
            >
              something went wrong !
            </Alert>
          </Collapse>
        </Box>
      )}
    </div>
  );
}
