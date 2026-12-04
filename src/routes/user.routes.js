const router = require("express").Router();
const { protect } = require("../middleware/auth.middleware");
const { getProfile, getUserPosts, updateProfile, getReviews, uploadAvatar } = require("../controllers/user.controller");

router.post("/me/avatar", protect, ...uploadAvatar);
router.get("/:id", protect, getProfile);
router.patch("/:id", protect, updateProfile);
router.get("/:id/reviews", getReviews);
router.get("/:id/posts", protect, getUserPosts);

module.exports = router;