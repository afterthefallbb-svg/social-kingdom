import React, { useEffect, useRef } from "react";

/* A comment's words, held to four lines so a long one never swallows the page.
   Only text that is genuinely cut off offers the More toggle, and once it is
   opened the whole comment is readable and a Hide toggle puts it back. */
const CLAMP = {
  display: "-webkit-box",
  WebkitLineClamp: 4,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  whiteSpace: "pre-line",
};

const OPEN = { display: "block", whiteSpace: "pre-line" };

export default function CommentText({ text, expanded, onOverflow, className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (expanded) return undefined;
    const node = ref.current;
    if (!node) return undefined;
    const check = () => onOverflow(node.scrollHeight - node.clientHeight > 2);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text, expanded, onOverflow]);

  return (
    <p ref={ref} className={className} style={expanded ? OPEN : CLAMP}>
      {text}
    </p>
  );
}