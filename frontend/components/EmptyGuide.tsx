export function EmptyGuide() {
  return (
    <div className="empty-guide">
      <p className="empty-guide-title">Cómo empezar</p>
      <ol className="empty-guide-steps">
        <li>
          <span className="step-num">1</span>
          <span>Pega la URL del Reel</span>
        </li>
        <li>
          <span className="step-num">2</span>
          <span>Elige carpeta en Biblioteca</span>
        </li>
        <li>
          <span className="step-num">3</span>
          <span>Pulsa Transcribir Reel</span>
        </li>
      </ol>
    </div>
  );
}
