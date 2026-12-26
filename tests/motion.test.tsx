import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MotionToggle } from "../src/components/MotionToggle";
import { hayMovimiento } from "../src/hooks/usarMovimiento";
import { installPressFeedback } from "../src/lib/pressFeedback";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-motion-off");
});
afterEach(() => vi.unstubAllGlobals());

function stubReducedMotion(reduce: boolean) {
  const media = Object.assign(new EventTarget(), { matches: reduce });
  vi.stubGlobal("matchMedia", () => media);
  return (next: boolean) => {
    media.matches = next;
    act(() => void media.dispatchEvent(new Event("change")));
  };
}

it("turns every animation off and on, and remembers the choice", () => {
  stubReducedMotion(false);
  render(<MotionToggle />);
  const button = screen.getByRole("button", { name: "Animations: On" });
  fireEvent.click(button);
  expect(button).toHaveAccessibleName("Animations: Off");
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(hayMovimiento()).toBe(false);
  expect(document.documentElement).toHaveAttribute("data-motion-off");
  expect(localStorage.getItem("portrait-edit-motion")).toBe("off");
  fireEvent.click(button);
  expect(hayMovimiento()).toBe(true);
  expect(document.documentElement).not.toHaveAttribute("data-motion-off");
});

it("reports the device setting, which the button cannot override", () => {
  const setReduced = stubReducedMotion(true);
  render(<MotionToggle />);
  const button = screen.getByRole("button", {
    name: "Animations: Off on your device",
  });
  fireEvent.click(button);
  expect(hayMovimiento()).toBe(false);
  expect(localStorage.getItem("portrait-edit-motion")).toBeNull();
  setReduced(false);
  expect(button).toHaveAccessibleName("Animations: On");
  expect(hayMovimiento()).toBe(true);
});

it("presses buttons only while animations are on", () => {
  stubReducedMotion(false);
  const uninstall = installPressFeedback();
  render(
    <>
      <MotionToggle />
      <button>Press me</button>
    </>,
  );
  const target = screen.getByRole("button", { name: "Press me" });
  const animate = vi.fn(() => ({ cancel: vi.fn() }));
  Object.assign(target, { animate });
  fireEvent.pointerDown(target, { button: 0 });
  expect(animate).toHaveBeenCalledTimes(1);
  fireEvent.pointerUp(target);
  expect(animate).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("button", { name: "Animations: On" }));
  fireEvent.pointerDown(target, { button: 0 });
  expect(animate).toHaveBeenCalledTimes(2);
  uninstall();
});
