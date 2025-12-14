export type BudgetCategory = {
  name: string;
  planned: number;
  spent: number;
  essential: boolean;
};

export type Transaction = {
  id: string;
  description: string;
  amount: number;
  category: string;
  type: "income" | "expense";
  date: string;
};

export type UpcomingBill = {
  name: string;
  amount: number;
  dueDate: string;
  autoPay: boolean;
};

export type SavingsGoal = {
  name: string;
  target: number;
  progress: number;
  dueMonth: string;
};

export const initialBudgets: BudgetCategory[] = [
  { name: "Housing", planned: 1500, spent: 1420, essential: true },
  { name: "Food", planned: 500, spent: 260, essential: true },
  { name: "Transportation", planned: 320, spent: 140, essential: true },
  { name: "Savings", planned: 450, spent: 220, essential: false },
  { name: "Wellness", planned: 180, spent: 60, essential: true },
  { name: "Lifestyle", planned: 240, spent: 110, essential: false },
];

export const initialTransactions: Transaction[] = [
  {
    id: "tx-1",
    description: "Paycheck",
    amount: 3250,
    category: "Income",
    type: "income",
    date: "2024-06-01T08:00:00Z",
  },
  {
    id: "tx-2",
    description: "Freelance writing",
    amount: 420,
    category: "Income",
    type: "income",
    date: "2024-06-05T13:00:00Z",
  },
  {
    id: "tx-3",
    description: "Groceries",
    amount: 82,
    category: "Food",
    type: "expense",
    date: "2024-06-06T11:30:00Z",
  },
  {
    id: "tx-4",
    description: "Gym membership",
    amount: 45,
    category: "Wellness",
    type: "expense",
    date: "2024-06-03T09:15:00Z",
  },
  {
    id: "tx-5",
    description: "Streaming subscriptions",
    amount: 28,
    category: "Lifestyle",
    type: "expense",
    date: "2024-06-02T07:30:00Z",
  },
  {
    id: "tx-6",
    description: "Fuel & parking",
    amount: 54,
    category: "Transportation",
    type: "expense",
    date: "2024-06-04T17:30:00Z",
  },
  {
    id: "tx-7",
    description: "Roth IRA transfer",
    amount: 150,
    category: "Savings",
    type: "expense",
    date: "2024-06-01T07:15:00Z",
  },
  {
    id: "tx-8",
    description: "Dinner with friends",
    amount: 64,
    category: "Lifestyle",
    type: "expense",
    date: "2024-06-07T20:00:00Z",
  },
];

export const upcomingBills: UpcomingBill[] = [
  { name: "Electric & gas", amount: 96, dueDate: "2024-06-12", autoPay: true },
  { name: "Internet", amount: 75, dueDate: "2024-06-15", autoPay: true },
  { name: "Car insurance", amount: 126, dueDate: "2024-06-20", autoPay: false },
  { name: "Credit card", amount: 240, dueDate: "2024-06-24", autoPay: false },
];

export const savingsGoals: SavingsGoal[] = [
  { name: "Emergency fund", target: 6000, progress: 3600, dueMonth: "Dec" },
  { name: "Summer travel", target: 1800, progress: 850, dueMonth: "Aug" },
  { name: "Home refresh fund", target: 1200, progress: 420, dueMonth: "Oct" },
];
