"use client";
import { useState } from "react";
import { generatePage, publishPage } from "./actions";

export default function Studio() {
  const [prompt, setPrompt] = useState("");
  const [html, setHtml] = useState("");
  return (
    <div style={{ maxWidth: 900, margin: "40px auto" }}>
      <h1>Storefront Studio</h1>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        style={{ width: "100%" }}
      />
      <button onClick={async () => setHtml(await generatePage(prompt))}>Generate</button>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <button
        onClick={async () => {
          await publishPage(html);
          alert("Published!");
        }}
      >
        Publish to live store
      </button>
    </div>
  );
}
