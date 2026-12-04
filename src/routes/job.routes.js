const router = require("express").Router();
const { protect, requireRole, requireVerifiedEmail } = require("../middleware/auth.middleware");
const {
  createJob, getMyJobs, getJobById, getJobTimeline, cancelJob,
  getFeed, applyToJob, getApplicants, selectWorker, getMyWorkerJobs, updateJobStatus, confirmCompletion, getCompletionProof, replaceCompletionProof,
} = require("../controllers/job.controller");
const { submitReview, getReviewStatus } = require("../controllers/review.controller");

// หมายเหตุ: route แบบ literal path (เช่น /my, /my-as-worker) ต้องมาก่อน /:id เสมอ
router.get("/", getFeed);
router.get("/my", protect, requireRole("hirer"), getMyJobs);
router.get("/my-as-worker", protect, requireRole("worker"), getMyWorkerJobs);
router.post("/", protect, requireRole("hirer"), requireVerifiedEmail, createJob);

router.get("/:id", protect, getJobById);
router.get("/:id/timeline", protect, getJobTimeline); // job status audit timestamps
router.post("/:id/apply", protect, requireRole("worker"), requireVerifiedEmail, applyToJob);
router.get("/:id/applicants", protect, requireRole("hirer"), getApplicants);
router.post("/:id/select-worker", protect, requireRole("hirer"), requireVerifiedEmail, selectWorker);
router.get("/:id/completion-proof", protect, getCompletionProof); // Authorized evidence image (Task 05)
router.patch("/:id/completion-proof", protect, requireRole("worker"), ...replaceCompletionProof); // Replace until Hirer confirms
router.patch("/:id/status", protect, requireRole("worker"), ...updateJobStatus);
router.post("/:id/confirm-completion", protect, requireRole("hirer"), confirmCompletion);
router.post("/:id/cancel", protect, cancelJob);
router.get("/:id/review-status", protect, getReviewStatus);
router.post("/:id/review", protect, submitReview);

module.exports = router;
