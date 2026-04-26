const Group = require("../models/Group");

// Create Group
const createGroup = async (req, res) => {
  try {
    const { name } = req.body;
    let members = req.body.members || [];

    // Ensure creator is included (no duplicates)
    members = [...new Set([...members, req.user.id])];

    const group = await Group.create({
      name,
      members,
      createdBy: req.user.id,
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all groups of logged-in user
const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user._id,
    });

    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add members to group
const addMembers = async (req, res) => {
  try {
    const { groupId, members } = req.body;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // Avoid duplicates
    group.members = [...new Set([...group.members, ...members])];

    await group.save();

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createGroup, getGroups, addMembers };