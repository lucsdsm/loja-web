export default function Footer() {
  return (
    <footer
      style={{
        padding: "28px 0",
        borderTop: "1px solid #eeeeee",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
          color: "#999",
          fontSize: "12px",
        }}
      >
        <span>© {new Date().getFullYear()} web-auto </span>
        <span>Seu próximo caminho começa aqui.</span>
      </div>
    </footer>
  );
}