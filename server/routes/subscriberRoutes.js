const express = require("express");
const router = express.Router();
const subscriberController = require("../controllers/subscriberControllers");
const { authenticate } = require("../middleware/auth");

router.post("/subscribe", subscriberController.subscribe);

router.post(
  "/notify-subscribers",
  authenticate,
  subscriberController.sendNotification,
);

router.get("/unsubscribe", subscriberController.unsubscribe);

module.exports = router;
