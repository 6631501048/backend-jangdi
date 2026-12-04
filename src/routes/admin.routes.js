const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/auth.middleware");
const {
  getPendingJobs, getAllJobs, getAllServicePosts, approveJob, rejectJob, approveServicePost, rejectServicePost,
  getDashboard, getUsers, updateUserStatus,
  getEscrowPayments, decideRefund,
  getReports, resolveReport,
  getSosList, resolveSos,
} = require("../controllers/admin.controller");

router.use(protect, adminOnly); // NFR-SEC-04: ทุก route ในนี้ต้องเป็น Admin เท่านั้น

router.get('/financials', require('../controllers/finance.controller').getFinancials);
router.get("/dashboard", getDashboard);
router.get("/jobs/pending", getPendingJobs);
router.get("/jobs", getAllJobs); // full lifecycle view (Admin only) // FR-ADMIN-02
router.get("/service-posts", getAllServicePosts); // Worker listings, read-only
router.post("/jobs/:id/approve", approveJob);
router.post("/jobs/:id/reject", rejectJob);
router.post("/service-posts/:id/approve", approveServicePost);
router.post("/service-posts/:id/reject", rejectServicePost);
router.get("/users", getUsers);
router.post("/users/:id/suspend", updateUserStatus);
router.get("/payments/escrow", getEscrowPayments);
router.post('/payments/:id/slip-review', require('../controllers/slipPayment.controller').reviewInbound);
router.post('/payments/:id/slips/:direction', ...require('../controllers/slipPayment.controller').submitOutbound);
router.post("/payments/:id/refund-decision", require('../controllers/refund.controller').decideRefund);
router.get("/reports", getReports);
router.post("/reports/:id/resolve", resolveReport);
router.get("/sos", getSosList);
router.post("/sos/:id/resolve", resolveSos);

module.exports = router;
