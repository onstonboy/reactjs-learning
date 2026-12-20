import { describe, expect, it } from "vitest";
import { parseTripSearchParams } from "../search-params";

describe("parseTripSearchParams()", () => {
  it("returns safe defaults for empty params", () => {
    expect(parseTripSearchParams({})).toEqual({
      q: "",
      status: "all",
      sort: "departureDate",
      order: "asc",
      page: 1,
      pageSize: 5,
    });
  });

  it("parses valid query params", () => {
    expect(
      parseTripSearchParams({
        q: "FNCZZY",
        status: "upcoming",
        sort: "bookingRef",
        order: "desc",
        page: "2",
      }),
    ).toEqual({
      q: "FNCZZY",
      status: "upcoming",
      sort: "bookingRef",
      order: "desc",
      page: 2,
      pageSize: 5,
    });
  });

  it("falls back to safe defaults on invalid values", () => {
    expect(
      parseTripSearchParams({
        status: "invalid_status",
        sort: "hack",
        order: "random",
        page: "-10",
      }),
    ).toEqual({
      q: "",
      status: "all",
      sort: "departureDate",
      order: "asc",
      page: 1,
      pageSize: 5,
    });
  });
});
