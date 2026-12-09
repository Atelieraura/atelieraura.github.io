import { renderToString } from "react-dom/server";

import { App } from "./App";
import { PAGE, SITE } from "./config/site";
import { structuredData } from "./seo/structuredData";

/** Server entry used by scripts/prerender.mjs to emit static HTML. */
export function render(): string {
  return renderToString(<App />);
}

export { PAGE, SITE, structuredData };
