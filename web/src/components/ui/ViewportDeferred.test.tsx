// @vitest-environment jsdom
import { render, screen, act, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ViewportDeferred } from "./ViewportDeferred";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('viewport-deferred modules', () => {
  it('does not mount the module until its reserved space approaches the viewport', () => {
    let intersect: (entries: {isIntersecting:boolean}[]) => void = () => {};
    const disconnect=vi.fn();
    vi.stubGlobal('IntersectionObserver',class {constructor(cb:typeof intersect){intersect=cb;}observe(){}disconnect=disconnect;});
    const mount=vi.fn();function Module(){mount();return <p>Forecast chart</p>;}
    render(<ViewportDeferred placeholder={<div>Reserved space</div>}><Module /></ViewportDeferred>);
    expect(mount).not.toHaveBeenCalled();expect(screen.getByText('Reserved space')).toBeTruthy();
    act(()=>intersect([{isIntersecting:false}]));expect(mount).not.toHaveBeenCalled();
    act(()=>intersect([{isIntersecting:true}]));expect(screen.getByText('Forecast chart')).toBeTruthy();
    expect(disconnect).toHaveBeenCalled();
    act(()=>intersect([{isIntersecting:false}]));expect(screen.getByText('Forecast chart')).toBeTruthy();
  });
  it('loads normally when intersection observers are unavailable', async () => {
    vi.stubGlobal('IntersectionObserver',undefined);
    render(<ViewportDeferred placeholder={<div>Loading</div>}><p>Forecast chart</p></ViewportDeferred>);
    expect(await screen.findByText('Forecast chart')).toBeTruthy();
  });
});
