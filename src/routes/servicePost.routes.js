const router = require("express").Router();
const { protect, requireRole, requireVerifiedEmail } = require("../middleware/auth.middleware");
const {
  getServicePosts, getServicePostById, createServicePost, getMyServicePosts, closeServicePost,
  sendServiceRequest, getMyIncomingRequests, getMyOutgoingRequests, getIncomingRequestById, respondToServiceRequest, acceptServiceRequestBatch,
} = require("../controllers/servicePost.controller");

// literal path ต้องมาก่อน "/:id" เสมอ (บทเรียนจาก job.routes.js)
router.get("/", getServicePosts);
router.get("/my", protect, requireRole("worker"), getMyServicePosts);
router.post("/", protect, requireRole("worker"), requireVerifiedEmail, createServicePost);
router.get("/requests/my-as-worker", protect, requireRole("worker"), getMyIncomingRequests);
router.get("/requests/my-as-hirer", protect, requireRole("hirer"), getMyOutgoingRequests);
router.get("/requests/:id", protect, requireRole("worker"), getIncomingRequestById);
router.patch("/requests/:id", protect, requireRole("worker"), requireVerifiedEmail, respondToServiceRequest);

router.post("/:id/requests/accept", protect, requireRole("worker"), requireVerifiedEmail, acceptServiceRequestBatch);

router.get("/:id", getServicePostById);
router.post("/:id/close", protect, requireRole("worker"), closeServicePost);
router.post("/:id/requests", protect, requireRole("hirer"), requireVerifiedEmail, sendServiceRequest);

module.exports = router;
