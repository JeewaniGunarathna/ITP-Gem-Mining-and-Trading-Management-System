const express = require("express");
const router = express.Router();
const messageController = require("../controller/messageController");

router.post("/addMassage", messageController.createMessage);
router.get("/getMassage", messageController.getMessages);
router.delete("/deleteMassage/:id", messageController.deleteMessage);

module.exports = router;
