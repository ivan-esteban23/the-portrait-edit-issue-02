// A-04 (Try this duplicado en el lector) y A-05 (la tecla F solo significa Focus).
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useState } from "react";
import { Study } from "../src/components/Study";
import { Reader } from "../src/components/Reader";
import { currentIssue, prompts } from "../src/content";

const study = prompts.find((p) => p.studyNumber === 5)!;

function experimentText(container: HTMLElement) {
  return container
    .querySelector(".study-experiment .preserve-text")!
    .textContent!.trim();
}

describe("A-04: Try this in the reader", () => {
  it("the source data still starts with the printed 'Try this:' prefix", () => {
    expect(study.tryThis).toMatch(/^Try this:\s*/);
  });

  it("reader context shows the 'Try this' heading once and strips the prefix", () => {
    const { container } = render(
      <MemoryRouter>
        <Study prompt={study} context="reader" />
      </MemoryRouter>,
    );
    const section = container.querySelector(".study-experiment")!;
    expect(section.querySelector("h2")).toHaveTextContent(/^Try this$/);
    const text = experimentText(container);
    expect(text).toBe(study.tryThis.replace(/^Try this:\s*/i, ""));
    expect(text).not.toMatch(/^Try this/i);
    expect(section.textContent!.match(/Try this/gi)).toHaveLength(1);
  });

  it("detail context is unchanged: its own heading and the full text", () => {
    const { container } = render(
      <MemoryRouter>
        <Study prompt={study} context="detail" />
      </MemoryRouter>,
    );
    const section = container.querySelector(".study-experiment")!;
    expect(section.querySelector("h2")).toHaveTextContent("Change one thing.");
    expect(experimentText(container)).toBe(study.tryThis.trim());
  });

  it("applies to every study in the reader", () => {
    for (const p of prompts) {
      const { container, unmount } = render(
        <MemoryRouter>
          <Study prompt={p} context="reader" />
        </MemoryRouter>,
      );
      expect(experimentText(container)).not.toMatch(/^Try this:/i);
      unmount();
    }
  });
});

function ReaderHarness() {
  const [focus, setFocus] = useState(false);
  return <Reader focus={focus} setFocus={setFocus} />;
}

describe("A-05: F means Focus only", () => {
  afterEach(() => {
    // jsdom no implementa la Fullscreen API: se limpia el stub.
    delete (document.documentElement as Partial<HTMLElement>)
      .requestFullscreen;
  });

  it("F toggles Focus without requesting fullscreen, Escape exits Focus", async () => {
    const requestFullscreen = vi.fn(() => Promise.resolve());
    document.documentElement.requestFullscreen = requestFullscreen;
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={[`/issues/${currentIssue.slug}/pages/10`]}>
        <Routes>
          <Route path="/issues/:slug/pages/:page" element={<ReaderHarness />} />
        </Routes>
      </MemoryRouter>,
    );
    const live = container.querySelector(".reader-announcer")!;

    await user.keyboard("f");
    expect(live).toHaveTextContent("Focus mode activated");
    expect(
      screen.getByRole("button", { name: "Exit Focus" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(requestFullscreen).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    expect(live).toHaveTextContent("Focus mode deactivated");
    expect(requestFullscreen).not.toHaveBeenCalled();
  });

  it("only the Focus control declares the F shortcut", () => {
    render(
      <MemoryRouter initialEntries={[`/issues/${currentIssue.slug}/pages/10`]}>
        <Routes>
          <Route path="/issues/:slug/pages/:page" element={<ReaderHarness />} />
        </Routes>
      </MemoryRouter>,
    );
    const owners = Array.from(
      document.querySelectorAll('[aria-keyshortcuts="F"]'),
    );
    expect(owners).toHaveLength(1);
    expect(owners[0]).toHaveClass("focus-button");
    const fullscreen = screen.getByRole("button", { name: "Toggle fullscreen" });
    expect(fullscreen).not.toHaveAttribute("aria-keyshortcuts");
    expect(fullscreen.getAttribute("title")).not.toMatch(/\(F\)/);
  });
});
