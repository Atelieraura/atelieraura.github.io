import { Icon } from "../components/Icon";
import { View } from "../components/View";
import kit from "../config/kit.json";
import prompt from "../content/chroma-atelier-prompt.txt?raw";

// The same file as GitHub's Code > Download ZIP, always the latest main branch.
const KIT_URL = "https://github.com/Atelieraura/Ultimate_Motion_Graphics_Kit/archive/refs/heads/main.zip";

interface ProductsState {
  copy: "idle" | "done" | "failed";
}

/** Studio tools: one prompt to copy, one kit to download. */
export class Products extends View<object, ProductsState> {
  override state: ProductsState = { copy: "idle" };
  private timer = 0;

  override componentDidMount(): void {
    this.bag.add(() => window.clearTimeout(this.timer));
  }

  private readonly copyPrompt = async (): Promise<void> => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const area = document.createElement("textarea");
      area.value = prompt;
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand("copy");
      area.remove();
    }
    this.setState({ copy: ok ? "done" : "failed" });
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.setState({ copy: "idle" }), 2400);
  };

  override render() {
    const label = { idle: "Copy prompt", done: "Prompt copied", failed: "Copy failed, try again" }[this.state.copy];
    return (
      <section className="products" id="products" aria-labelledby="products-title">
        <div className="wrap">
          <h2 className="products__title" id="products-title">
            Chroma, our studio tools
          </h2>

          <div className="products__grid">
            <article className="tool">
              <h3 className="tool__name">Brand colour prompt</h3>
              <p className="tool__text">Turns one image or colour code into a five-colour brand sheet.</p>
              <button type="button" className="btn btn--primary" onClick={this.copyPrompt}>
                <span className="btn__fill" aria-hidden="true" />
                <span className="btn__label" aria-live="polite">{label}</span>
                <Icon name="copy" size={18} className="btn__icon" />
              </button>
            </article>

            <article className="tool">
              <h3 className="tool__name">Motion graphics kit</h3>
              <p className="tool__text">Everything for 2D and 3D animation, in one zip.</p>
              <a className="btn btn--primary" href={KIT_URL}>
                <span className="btn__fill" aria-hidden="true" />
                <span className="btn__label">Download kit v{kit.version}</span>
                <Icon name="download" size={18} className="btn__icon" />
              </a>
            </article>
          </div>
        </div>
      </section>
    );
  }
}
