const router = require("express").Router();
const { protect, requireRole } = require("../middleware/auth.middleware");
const { createSos } = require("../controllers/sos.controller");

router.post("/", protect, requireRole("worker"), createSos);

module.exports = router;