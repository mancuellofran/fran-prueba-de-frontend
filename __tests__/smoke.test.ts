import { test, expect } from "vitest";
import { generatePage } from "../app/actions";

test("generates html", async () => {
  expect(await generatePage("hat")).toContain("<section>");
});
