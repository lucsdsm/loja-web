import { Link } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import { benefits } from "./Home.ts";
import "./Home.css";

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <section className="hero">
          <div className="container hero-content">

            <h1>
              O próximo capítulo
              <br />
              da sua jornada
              <br />
              <span>começa na estrada.</span>
            </h1>

            <p className="hero-description">
              Encontre o carro que combina com você.
              Uma experiência simples, transparente e
              feita para ajudar na sua próxima escolha.
            </p>

            <div className="hero-actions">
              <Link to="/veiculos" className="primary-button">
                Ver veículos
                <span aria-hidden="true">↗</span>
              </Link>

              <a href="#sobre" className="secondary-button">
                Conheça a web-auto
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="hero-bottom">
              <span>QUALIDADE EM CADA DETALHE</span>
              <span>EXPERIÊNCIA • CONFIANÇA • LIBERDADE</span>
            </div>
          </div>
        </section>

        <section id="sobre" className="about-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">
                  A EXPERIÊNCIA WEB-AUTO
                </span>
                <h2>Uma nova forma de encontrar seu carro.</h2>
              </div>

              <p>
                Da primeira pesquisa até o test drive,
                tudo pensado para facilitar sua escolha.
              </p>
            </div>

            <div className="benefits-grid">
              {benefits.map((benefit) => (
                <article
                  className="benefit-card"
                  key={benefit.number}
                >
                  <span className="benefit-number">
                    {benefit.number}
                  </span>
                  <div>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
