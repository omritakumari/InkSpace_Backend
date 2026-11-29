const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
  createBlog,
  getAllBlogs,
  getMyBlogs,
  updateBlog,
  deleteBlog,
  getBlogsByCategory
} = require("../controllers/blogController");

// PUBLIC ROUTES
router.get("/", getAllBlogs);

router.get("/category/:category", getBlogsByCategory);

// PROTECTED ROUTES
router.post("/", verifyToken, createBlog);
router.get("/my", verifyToken, getMyBlogs);
router.put("/:id", verifyToken, updateBlog);
router.delete("/:id", verifyToken, deleteBlog);

module.exports = router;