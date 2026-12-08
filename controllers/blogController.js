const Blog = require("../models/Blog");
const User = require("../models/User");

// CREATE BLOG
exports.createBlog = async (req, res) => {
  try {
    const { title, description, category, image, content, status } = req.body;

    if (!title || !description || !category || !content) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const blog = await Blog.create({
      title,
      description,
      category,
      image: image || "",
      content,
      author: user.name,
      authorId: user._id,
      status: status === "Published" ? "Published" : "Draft"
    });

    res.status(201).json({
      success: true,
      message: "Blog created successfully",
      blog
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL PUBLISHED BLOGS
exports.getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ status: "Published" }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET BLOG BY ID
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate("authorId", "name");

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    res.status(200).json({ success: true, blog });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET MY BLOGS
exports.getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ authorId: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE BLOG
exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    if (blog.authorId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this blog"
      });
    }

    const allowedFields = ["title", "description", "category", "image", "content", "status"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        blog[field] = req.body[field];
      }
    });

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE BLOG
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    if (blog.authorId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this blog"
      });
    }

    await blog.deleteOne();

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET BLOGS BY CATEGORY
exports.getBlogsByCategory = async (req, res) => {
  try {
    const blogs = await Blog.find({
      category: { $regex: `^${req.params.category}$`, $options: "i" },
      status: "Published"
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
