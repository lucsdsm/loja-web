import { anoAtual } from "./Footer.ts";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <span>© {anoAtual()} web-auto </span>
        <span>Seu próximo caminho começa aqui.</span>
      </div>
    </footer>
  );
}