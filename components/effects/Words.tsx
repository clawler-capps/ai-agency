import { Fragment } from "react";

// Wraps each word of a headline in a mask so it can climb into view. The text
// and its line wrapping stay the same, and it reads normally in the raw HTML.
export default function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          {/* --line is set in the browser, before React hydrates */}
          <span className="word" suppressHydrationWarning>
            <span>{word}</span>
          </span>
        </Fragment>
      ))}
    </>
  );
}
