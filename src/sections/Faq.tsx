import { Icon } from "../components/Icon";
import { SplitText } from "../components/SplitText";
import { View } from "../components/View";
import { FAQS } from "../content/copy";

interface FaqState {
  open: number;
}

/** Accessible accordion. Answers stay in the DOM so crawlers always read them. */
export class Faq extends View<object, FaqState> {
  override state: FaqState = { open: 0 };

  private toggle(i: number): void {
    this.setState((s) => ({ open: s.open === i ? -1 : i }));
  }

  override render() {
    return (
      <section className="faq" id="faq">
        <div className="wrap faq__grid">
          <header className="faq__head">
            <p className="eyebrow">Questions</p>
            <h2 className="faq__title">
              <SplitText text="Good to know before we begin." />
            </h2>
          </header>

          <div className="faq__list">
            {FAQS.map((item, i) => {
              const open = this.state.open === i;
              return (
                <div className="qa" key={item.q} data-open={open} data-reveal style={{ ["--d" as string]: `${i * 50}ms` }}>
                  <h3 className="qa__q">
                    <button
                      type="button"
                      className="qa__btn"
                      aria-expanded={open}
                      aria-controls={`faq-${i}`}
                      id={`faq-btn-${i}`}
                      onClick={() => this.toggle(i)}
                    >
                      <span>{item.q}</span>
                      <span className="qa__icon" aria-hidden="true">
                        <Icon name={open ? "minus" : "plus"} size={20} />
                      </span>
                    </button>
                  </h3>
                  <div className="qa__panel" id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`}>
                    <div className="qa__inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }
}
