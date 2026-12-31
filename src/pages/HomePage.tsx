import { Component } from "react";

import { Marquee } from "../components/Marquee";
import { MARQUEE } from "../content/copy";
import { Closing } from "../sections/Closing";
import { Craft } from "../sections/Craft";
import { Faq } from "../sections/Faq";
import { Hero } from "../sections/Hero";
import { Lab } from "../sections/Lab";
import { Manifesto } from "../sections/Manifesto";
import { Process } from "../sections/Process";
import { Products } from "../sections/Products";
import { Sisters } from "../sections/Sisters";
import { Work } from "../sections/Work";

export class HomePage extends Component {
  override render() {
    return (
      <>
        <Hero />
        <Marquee items={MARQUEE} className="marquee--hero" />
        <Products />
        <Manifesto />
        <Work />
        <Craft />
        <Process />
        <Lab />
        <Sisters />
        <Faq />
        <Closing />
      </>
    );
  }
}
