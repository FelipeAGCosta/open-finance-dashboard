import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Select } from "@/components/ui/select";
import { formatMonth } from "@/lib/format";
import { MonthNav } from "./Shell";

// Virada de mês: hoje é dia 1º de dezembro de 2026, sem nenhuma transação em dezembro (dados sintéticos).
describe("seletores com valor fora da lista", () => {
  it("selecionar um mês anterior mantém o mês atual nas opções e permite voltar", async () => {
    const user = userEvent.setup();
    // a lista da API termina em novembro (sem transações em dezembro, ou servidor antigo)
    function Flow() {
      const [month, setMonth] = useState("2026-12");
      return <MonthNav month={month} current="2026-12" months={["2026-11", "2026-10"]} onChange={setMonth} />;
    }
    render(<Flow />);
    const nav = screen.getByRole("combobox", { name: "Mês" });
    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(nav).toHaveTextContent(formatMonth("2026-11", "title"));
    expect(screen.getByRole("button", { name: "Próximo mês" })).toBeEnabled(); // dezembro continua na lista
    await user.click(screen.getByRole("button", { name: "Próximo mês" }));
    expect(nav).toHaveTextContent(formatMonth("2026-12", "title"));
  });

  it("o seletor de mês mostra o mês atual mesmo que a lista termine no mês anterior", () => {
    render(<MonthNav month="2026-12" current="2026-12" months={["2026-11", "2026-10"]} onChange={vi.fn()} />);
    expect(screen.getByRole("combobox", { name: "Mês" })).toHaveTextContent(formatMonth("2026-12", "title"));
    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Próximo mês" })).toBeDisabled();
  });

  it("o Select nunca fica em branco quando o valor não está nas opções", () => {
    render(<Select label="Tipo" value="despesa" onValueChange={vi.fn()} options={[{ value: "todos", label: "Todos os tipos" }]} />);
    expect(screen.getByRole("combobox", { name: "Tipo" })).toHaveTextContent("despesa");
  });

  it("com o valor nas opções mostra o rótulo normal", () => {
    render(<Select label="Tipo" value="despesa" onValueChange={vi.fn()} options={[{ value: "despesa", label: "Despesa" }]} />);
    expect(screen.getByRole("combobox", { name: "Tipo" })).toHaveTextContent("Despesa");
  });
});
