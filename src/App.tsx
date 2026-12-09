import { ConnectSheet } from "./components/ConnectSheet";
import { Cursor } from "./components/Cursor";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { Preloader } from "./components/Preloader";
import { TabBar } from "./components/TabBar";
import { View } from "./components/View";
import { Engine } from "./core/Engine";
import { PwaService } from "./core/PwaService";
import { HomePage } from "./pages/HomePage";

interface AppState {
  sheetOpen: boolean;
}

/** Application shell: global chrome, the connect sheet and the single page. */
export class App extends View<object, AppState> {
  override state: AppState = { sheetOpen: false };

  override componentDidMount(): void {
    Engine.shared.boot();
    PwaService.shared.start();
    window.addEventListener("aura:connect", this.openSheet);
    this.bag.add(() => window.removeEventListener("aura:connect", this.openSheet));
  }

  private readonly openSheet = (): void => this.setState({ sheetOpen: true });
  private readonly closeSheet = (): void => this.setState({ sheetOpen: false });

  override render() {
    const { sheetOpen } = this.state;
    return (
      <>
        <a className="skip-link" href="#main">Skip to content</a>
        <Preloader />
        <Cursor />
        <Nav onConnect={this.openSheet} />
        <main id="main">
          <HomePage />
        </main>
        <Footer />
        <TabBar onConnect={this.openSheet} sheetOpen={sheetOpen} />
        <ConnectSheet open={sheetOpen} onClose={this.closeSheet} />
      </>
    );
  }
}
