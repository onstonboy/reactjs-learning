import { describe, expect, it } from "vitest";
import { can } from "../permissions";

describe("can()", () => {
  it("grants all permissions to admin", () => {
    expect(can("admin", "trip:read")).toBe(true);
    expect(can("admin", "trip:create")).toBe(true);
    expect(can("admin", "trip:update")).toBe(true);
    expect(can("admin", "trip:delete")).toBe(true);
    expect(can("admin", "trip:status")).toBe(true);
    expect(can("admin", "trip:export")).toBe(true);
  });

  it("grants only read permission to viewer", () => {
    expect(can("viewer", "trip:read")).toBe(true);
    expect(can("viewer", "trip:create")).toBe(false);
    expect(can("viewer", "trip:update")).toBe(false);
    expect(can("viewer", "trip:delete")).toBe(false);
    expect(can("viewer", "trip:status")).toBe(false);
    expect(can("viewer", "trip:export")).toBe(false);
  });

  it("denies everything when role is null or undefined", () => {
    expect(can(null, "trip:read")).toBe(false);
    expect(can(undefined, "trip:create")).toBe(false);
  });
});
