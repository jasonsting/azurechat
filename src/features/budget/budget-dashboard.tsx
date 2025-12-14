"use client";

import { FormEvent, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BudgetCategory,
  SavingsGoal,
  Transaction,
  UpcomingBill,
  initialBudgets,
  initialTransactions,
  savingsGoals,
  upcomingBills,
} from "./budget-data";

const currency = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

const percentage = (spent: number, planned: number) =>
  Math.min(Math.round((spent / planned) * 100), 999);

const ProgressBar = ({ value }: { value: number }) => (
  <div className="h-2 rounded-full bg-muted">
    <div
      className="h-2 rounded-full bg-primary transition-all"
      style={{ width: `${Math.min(value, 100)}%` }}
    />
  </div>
);

const Stat = ({ label, value, hint }: { label: string; value: string; hint: string }) => (
  <Card className="p-4 bg-card/70">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="text-2xl font-semibold">{value}</p>
    <p className="text-xs text-muted-foreground mt-1">{hint}</p>
  </Card>
);

const BillRow = ({ bill }: { bill: UpcomingBill }) => (
  <div className="flex items-center justify-between border-b last:border-0 border-border py-3">
    <div>
      <p className="font-medium">{bill.name}</p>
      <p className="text-xs text-muted-foreground">Due {new Date(bill.dueDate).toLocaleDateString()}</p>
    </div>
    <div className="text-right">
      <p className="font-semibold">{currency(bill.amount)}</p>
      <p className="text-xs text-muted-foreground">
        {bill.autoPay ? "Auto-pay scheduled" : "Manual payment"}
      </p>
    </div>
  </div>
);

const GoalRow = ({ goal }: { goal: SavingsGoal }) => {
  const progressValue = Math.min(Math.round((goal.progress / goal.target) * 100), 100);
  return (
    <div className="space-y-2 border-b last:border-0 border-border py-3">
      <div className="flex justify-between items-center">
        <div>
          <p className="font-medium">{goal.name}</p>
          <p className="text-xs text-muted-foreground">Target {currency(goal.target)} • due {goal.dueMonth}</p>
        </div>
        <p className="text-sm font-semibold">{currency(goal.progress)}</p>
      </div>
      <ProgressBar value={progressValue} />
      <p className="text-xs text-muted-foreground">{progressValue}% funded</p>
    </div>
  );
};

export const BudgetDashboard = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [budgets, setBudgets] = useState<BudgetCategory[]>(initialBudgets);
  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: initialBudgets[0]?.name ?? "",
    type: "expense" as Transaction["type"],
  });

  const totals = useMemo(() => {
    const income = transactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = transactions
      .filter((tx) => tx.type === "expense")
      .reduce((sum, tx) => sum + tx.amount, 0);
    const essentials = transactions
      .filter((tx) => tx.type === "expense" && budgets.some((b) => b.essential && b.name === tx.category))
      .reduce((sum, tx) => sum + tx.amount, 0);
    return {
      income,
      expenses,
      net: income - expenses,
      essentials,
    };
  }, [transactions, budgets]);

  const totalPlanned = useMemo(
    () => budgets.reduce((sum, budget) => sum + budget.planned, 0),
    [budgets]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.description || !form.category || isNaN(amount) || amount <= 0) return;

    const newTransaction: Transaction = {
      id: `tx-${Date.now()}`,
      description: form.description,
      amount,
      category: form.category,
      type: form.type,
      date: new Date().toISOString(),
    };

    setTransactions((current) => [newTransaction, ...current]);
    if (newTransaction.type === "expense") {
      setBudgets((current) =>
        current.map((budget) =>
          budget.name === newTransaction.category
            ? { ...budget, spent: budget.spent + newTransaction.amount }
            : budget
        )
      );
    }

    setForm((state) => ({ ...state, description: "", amount: "" }));
  };

  const essentialCategories = budgets.filter((budget) => budget.essential);
  const lifestyleCategories = budgets.filter((budget) => !budget.essential);

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Home budget</h1>
        <p className="text-muted-foreground text-sm max-w-3xl">
          Track monthly cash flow, upcoming bills, and progress against the categories that matter most to your household.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Stat label="Monthly income" value={currency(totals.income)} hint="Paychecks + side income" />
        <Stat label="Planned expenses" value={currency(totalPlanned)} hint="Across all categories" />
        <Stat label="Current spend" value={currency(totals.expenses)} hint="Logged expenses this month" />
        <Stat
          label="Available to plan"
          value={currency(totals.income - totalPlanned)}
          hint="Income minus planned spending"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 space-y-4 bg-card/70 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Essential spending</p>
              <h2 className="text-xl font-semibold">{currency(totals.essentials)}</h2>
              <p className="text-xs text-muted-foreground">Housing, food, transportation, savings, wellness</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Net cash flow</p>
              <p className="text-xl font-semibold">{currency(totals.net)}</p>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {essentialCategories.map((budget) => {
              const percent = percentage(budget.spent, budget.planned);
              return (
                <div key={budget.name} className="border border-border rounded-md p-3 bg-background/40">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{budget.name}</span>
                    <span className={percent > 90 ? "text-destructive" : "text-muted-foreground"}>{percent}%</span>
                  </div>
                  <ProgressBar value={percent} />
                  <p className="text-xs text-muted-foreground mt-1">
                    {currency(budget.spent)} of {currency(budget.planned)} planned
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 space-y-3 bg-card/70">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Savings goals</p>
              <h2 className="text-lg font-semibold">Stay ahead of surprises</h2>
            </div>
            <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">Auto-transfer on payday</span>
          </div>
          <div className="space-y-2">
            {savingsGoals.map((goal) => (
              <GoalRow key={goal.name} goal={goal} />
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 space-y-4 bg-card/70 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Lifestyle & flex</p>
              <h2 className="text-lg font-semibold">Give every dollar a job</h2>
            </div>
            <span className="text-xs text-muted-foreground">Add spending as it happens</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {lifestyleCategories.map((budget) => {
              const percent = percentage(budget.spent, budget.planned);
              return (
                <div key={budget.name} className="border border-border rounded-md p-3 bg-background/40">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{budget.name}</span>
                    <span className={percent > 100 ? "text-destructive" : "text-muted-foreground"}>{percent}%</span>
                  </div>
                  <ProgressBar value={percent} />
                  <p className="text-xs text-muted-foreground mt-1">
                    {currency(budget.spent)} of {currency(budget.planned)} planned
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 space-y-3 bg-card/70">
          <div>
            <p className="text-sm text-muted-foreground">Upcoming bills</p>
            <h2 className="text-lg font-semibold">Keep utilities and cards current</h2>
          </div>
          <div>
            {upcomingBills.map((bill) => (
              <BillRow key={bill.name} bill={bill} />
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 space-y-4 bg-card/70 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Recent activity</p>
              <h2 className="text-lg font-semibold">Log income and expenses</h2>
            </div>
            <span className="text-xs text-muted-foreground">Latest 8 entries</span>
          </div>
          <div className="space-y-3">
            {transactions.slice(0, 8).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between border-b last:border-0 border-border pb-3"
              >
                <div>
                  <p className="font-medium">{tx.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(tx.date).toLocaleDateString()} • {tx.category}
                  </p>
                </div>
                <p className={`text-sm font-semibold ${tx.type === "income" ? "text-green-600" : "text-destructive"}`}>
                  {tx.type === "income" ? "+" : "-"}
                  {currency(tx.amount)}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4 bg-card/70">
          <div>
            <p className="text-sm text-muted-foreground">Quick add</p>
            <h2 className="text-lg font-semibold">Capture a transaction</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="type">Type</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={form.type === "expense" ? "default" : "outline"}
                  onClick={() =>
                    setForm((state) => ({
                      ...state,
                      type: "expense",
                      category: state.category === "Income" ? budgets[0]?.name ?? "" : state.category,
                    }))
                  }
                >
                  Expense
                </Button>
                <Button
                  type="button"
                  variant={form.type === "income" ? "default" : "outline"}
                  onClick={() => setForm((state) => ({ ...state, type: "income", category: "Income" }))}
                >
                  Income
                </Button>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={form.description}
                onChange={(event) => setForm((state) => ({ ...state, description: event.target.value }))}
                placeholder="e.g. Grocery run"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(event) => setForm((state) => ({ ...state, amount: event.target.value }))}
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={form.category}
                onChange={(event) => setForm((state) => ({ ...state, category: event.target.value }))}
                required
              >
                {budgets.map((budget) => (
                  <option key={budget.name} value={budget.name}>
                    {budget.name}
                  </option>
                ))}
                {form.type === "income" && <option value="Income">Income</option>}
              </select>
            </div>

            <Button type="submit" className="w-full">
              Add {form.type === "income" ? "income" : "expense"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
