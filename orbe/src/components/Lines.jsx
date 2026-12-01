/** Renders heading lines inside overflow masks so they can rise into view. */
export default function Lines({ lines, italic = [], indent = {} }) {
  return lines.map((text, i) => (
    <span className="line" key={i} style={indent[i] ? { paddingLeft: indent[i] } : undefined}>
      <span>{italic.includes(i) ? <em>{text}</em> : text}</span>
    </span>
  ));
}
