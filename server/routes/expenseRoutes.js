const express = require("express");
const router = express.Router();
const { addExpense, getBalances, getSettlements } = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addExpense);

router.get("/balances/:groupId", protect, getBalances);
router.get("/settlements/:groupId", protect, getSettlements);

module.exports = router;