const Expense = require("../models/Expense");
const Group = require("../models/Group");

// Add Expense
const addExpense = async (req, res) => {
  try {
    const { groupId, amount, description } = req.body;

    // 1. Find group
    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // 2. Get all members
    const members = group.members;

    // 3. Split amount equally
    const splitAmount = amount / members.length;

    // 4. Create participants array
    const participants = members.map((member) => ({
      user: member,
      share: splitAmount,
    }));

    // 5. Create expense
    const expense = await Expense.create({
      group: groupId,
      paidBy: req.user._id,
      amount,
      participants,
      description,
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get balances for a group
const getBalances = async (req, res) => {
  try {
    const { groupId } = req.params;

    const expenses = await Expense.find({ group: groupId });

    const balances = {};

    expenses.forEach((expense) => {
      const paidBy = expense.paidBy.toString();

      expense.participants.forEach((p) => {
        const user = p.user.toString();

        if (user === paidBy) return;

        if (!balances[user]) balances[user] = 0;
        if (!balances[paidBy]) balances[paidBy] = 0;

        balances[user] -= p.share;
        balances[paidBy] += p.share;
      });
    });

    res.json(balances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get simplified debts (who owes whom)
const getSettlements = async (req, res) => {
  try {
    const { groupId } = req.params;

    const expenses = await Expense.find({ group: groupId });

    const balances = {};

    // Step 1: Calculate balances (same as before)
    expenses.forEach((expense) => {
      const splitAmount = expense.amount / expense.participants.length;

      expense.participants.forEach((userId) => {
        if (!balances[userId]) balances[userId] = 0;

        if (userId.toString() === expense.paidBy.toString()) {
          balances[userId] += expense.amount - splitAmount;
        } else {
          balances[userId] -= splitAmount;
        }
      });
    });

    // Step 2: Separate debtors & creditors
    const debtors = [];
    const creditors = [];

    for (let user in balances) {
      if (balances[user] < 0) {
        debtors.push({ user, amount: -balances[user] });
      } else if (balances[user] > 0) {
        creditors.push({ user, amount: balances[user] });
      }
    }

    // Step 3: Simplify debts
    const settlements = [];

    let i = 0, j = 0;

    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];

      const minAmount = Math.min(debtor.amount, creditor.amount);

      settlements.push({
        from: debtor.user,
        to: creditor.user,
        amount: minAmount,
      });

      debtor.amount -= minAmount;
      creditor.amount -= minAmount;

      if (debtor.amount === 0) i++;
      if (creditor.amount === 0) j++;
    }

    res.json(settlements);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addExpense, getBalances, getSettlements };