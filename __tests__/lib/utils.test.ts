import { describe, it, expect } from "vitest";
import { formatBedBath, formatPrice, buildWhatsAppUrl, timeAgo } from "@/lib/utils";

describe("formatBedBath", () => {
  it("formats bedrooms and bathrooms", () => {
    expect(formatBedBath(3, 3)).toBe("3B3B");
    expect(formatBedBath(2, 1)).toBe("2B1B");
  });
});

describe("formatPrice", () => {
  it("formats USD without decimals", () => {
    expect(formatPrice(850)).toBe("$850");
    expect(formatPrice(1200)).toBe("$1,200");
    expect(formatPrice(0)).toBe("$0");
  });
});

describe("buildWhatsAppUrl", () => {
  it("builds a correct WhatsApp deep link", () => {
    const url = buildWhatsAppUrl("+12131234567", "Rohita", "Private Room", "LZ-001");
    expect(url).toContain("https://wa.me/12131234567");
    expect(url).toContain("Rohita");
    expect(url).toContain("Private%20Room");
    expect(url).toContain("LZ-001");
  });
});

describe("timeAgo", () => {
  it("returns 'just now' for recent dates", () => {
    expect(timeAgo(new Date())).toBe("just now");
  });

  it("returns days for older dates", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    expect(timeAgo(threeDaysAgo)).toBe("3d ago");
  });
});
