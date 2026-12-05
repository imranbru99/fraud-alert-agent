export function Article({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/).map((block) => block.trim()).filter(Boolean);
  return (
    <div className="prose-desk max-w-3xl">
      {blocks.map((block) => {
        if (block.startsWith("## ")) {
          return <h2 key={block}>{block.slice(3)}</h2>;
        }
        if (block.split("\n").every((line) => line.startsWith("- "))) {
          return (
            <ul key={block}>
              {block.split("\n").map((line) => (
                <li key={line}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={block}>{block}</p>;
      })}
    </div>
  );
}
