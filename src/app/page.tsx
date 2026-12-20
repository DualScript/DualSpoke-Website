import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { Contact, Navigation } from "./Controls";
import { Ribbon, Threads } from "./Artwork";

// Homepage canonical; set here rather than in layout so the privacy page does not inherit it
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <div className="home" id="top">
      <header>
        <div className="wrap bar">
          <a href="#top">
            <Wordmark />
          </a>
          <Navigation />
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap stage">
            <div className="intro">
              <div className="kicker">Independent software company</div>
              <h1>
                Built for
                <br />
                <span>professionals</span>
                <br />
                who need it
                <br />
                done right.
              </h1>
              <p>
                Purpose-built software tools for professionals with specific
                workflow problems. Not platforms. Not suites. One product, one
                problem, done well.
              </p>
              <a className="primary" href="#products">
                Explore products
              </a>
            </div>
            <Ribbon />
          </div>
        </section>
        <section
          className="wrap portfolio"
          id="products"
          aria-labelledby="portfolio-title"
        >
          <h2 id="portfolio-title">
            Our products<span>.</span>
          </h2>
          <div className="spotlight">
            <Threads />
            <div className="release">
              <small className="live">Available now</small>
              <h3>StencilMind</h3>
              <p>Turn photos and drawings into print-ready tattoo stencils.</p>
            </div>
            <a className="visit" href="https://www.stencilmind.com/">
              Visit StencilMind
            </a>
          </div>
          <div className="upcoming">
            <h3>In development</h3>
            <div className="next">
              <h4>Trading System</h4>
              <p>
                Infrastructure for systematic trading across multiple asset
                classes.
              </p>
            </div>
            <div className="next">
              <h4>Field Service</h4>
              <p>Coordinate daily work across job sites.</p>
            </div>
          </div>
        </section>
        <section id="approach">
          <div className="wrap split">
            <div>
              <div className="kicker">Our approach</div>
              <h2>
                One product.
                <br />
                One problem.
                <br />
                <span>Done well.</span>
              </h2>
            </div>
            <div>
              <p>
                What slows a professional down between starting a task and
                finishing it? That’s where we start.
              </p>
              <p>
                We look at the decisions people make, the tools they already use
                and the steps they repeat every day. Those details shape what we
                build.
              </p>
              <p>
                The goal is simple. A professional should be able to finish that
                task and get back to the rest of the job.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap bar">
          <a href="#top">
            <Wordmark />
          </a>
          <Contact />
        </div>
        <div className="wrap legal">
          <div>© 2026 DualScript LLC d/b/a DualSpoke</div>
          <Link href="/privacy-policy">Privacy policy</Link>
        </div>
      </footer>
    </div>
  );
}
