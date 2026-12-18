import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sidebar } from "../Sidebar";

describe("Sidebar database navigation", () => {
  it("renders active database items and does not add built-in links", () => {
    render(
      <Sidebar
        pathname="/loans"
        menuItems={[
          {
            label: "Loans & Liabilities",
            href: "/loans",
            icon: "Wallet",
            group: "LENDING",
            order: 10,
            isActive: true,
          },
          {
            label: "Inactive item",
            href: "/inactive",
            icon: "Wallet",
            group: "OVERVIEW",
            order: 20,
            isActive: false,
          },
        ]}
      />,
    );

    const sidebar = screen.getByRole("complementary", { name: "Sidebar navigation" });
    const navigation = within(sidebar).getByRole("navigation", { name: "Main Navigation" });
    expect(within(navigation).getByRole("link", { name: "Loans & Liabilities" })).toHaveAttribute(
      "href",
      "/loans",
    );
    expect(within(sidebar).getByRole("link", { name: "FinAI" })).toHaveAttribute("href", "/loans");
    expect(within(sidebar).queryByRole("link", { name: /AI Advisor/ })).not.toBeInTheDocument();
    expect(within(navigation).queryByRole("link", { name: "Dashboard" })).not.toBeInTheDocument();
    expect(
      within(navigation).queryByRole("link", { name: "Inactive item" }),
    ).not.toBeInTheDocument();
  });

  it("does not render fallback menu links when the database returns no items", () => {
    render(<Sidebar pathname="/dashboard" menuItems={[]} />);

    const sidebar = screen.getByRole("complementary", { name: "Sidebar navigation" });
    const navigation = within(sidebar).getByRole("navigation", { name: "Main Navigation" });
    expect(within(sidebar).queryByRole("link")).not.toBeInTheDocument();
    expect(within(sidebar).getByRole("img", { name: "FinAI" })).toBeInTheDocument();
    expect(within(navigation).queryByRole("link")).not.toBeInTheDocument();
    expect(within(navigation).getByText("No navigation items are configured.")).toBeInTheDocument();
  });
});
