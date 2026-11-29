const Blog = require("../models/Blog");
const User = require("../models/User");

// CREATE BLOG
exports.createBlog = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      image,
      content,
      status
    } = req.body;

    if (!title || !description || !category || !content) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields!"
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found!"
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
      status: status === "Draft" ? "Draft" : "Published"
    });

    res.status(201).json({
      success: true,
      message: "Blog Created Successfully!",
      blog
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create blog!",
      error: error.message
    });
  }
};


// GET ALL PUBLISHED BLOGS
exports.getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      status: "Published"
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch blogs!",
      error: error.message
    });
  }
};


// GET SINGLE BLOG
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found!"
      });
    }

    res.status(200).json({
      success: true,
      blog
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch blog!",
      error: error.message
    });
  }
};


// GET MY BLOGS
exports.getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      authorId: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch your blogs!",
      error: error.message
    });
  }
};


// UPDATE BLOG
exports.updateBlog = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "category",
      "image",
      "content",
      "status"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const blog = await Blog.findOneAndUpdate(
      {
        _id: req.params.id,
        authorId: req.user.id
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found!"
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog Updated Successfully!",
      blog
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update blog!",
      error: error.message
    });
  }
};


// DELETE BLOG
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findOneAndDelete({
      _id: req.params.id,
      authorId: req.user.id
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found!"
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog Deleted Successfully!"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete blog!",
      error: error.message
    });
  }
};


// GET BLOGS BY CATEGORY
exports.getBlogsByCategory = async (req, res) => {
  try {
    const category = req.params.category;

    const blogs = await Blog.find({
      category: {
        $regex: `^${category}$`,
        $options: "i"
      },
      status: "Published"
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to filter blogs!",
      error: error.message
    });
  }
};