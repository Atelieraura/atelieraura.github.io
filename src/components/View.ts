import { Component } from "react";

import { DisposableBag } from "../core/Disposable";

/**
 * Base class for every view. Owns a DisposableBag that is released on unmount
 * so listeners, observers and tickers can never leak.
 */
export abstract class View<P = object, S = object> extends Component<P, S> {
  protected readonly bag = new DisposableBag();

  override componentWillUnmount(): void {
    this.bag.dispose();
  }
}
