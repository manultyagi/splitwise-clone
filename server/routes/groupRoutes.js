const express = require("express");
const router = express.Router();
const { createGroup, getGroups, addMembers } = require("../controllers/groupController");
const { protect } = require("../middleware/authMiddleware");

//protect - 👉 This ensures: 
// ❌ Only logged-out users blocked
// ✅ Only logged-in users allowed
router.post("/", protect, createGroup);
router.get("/", protect, getGroups);
router.put("/add-members", protect, addMembers);

module.exports = router;