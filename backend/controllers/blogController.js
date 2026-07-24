import Blog from '../models/Blog.js';
import ErrorHandler from '../utils/ErrorHandler.js';
import ApiFeatures from '../utils/apiFeatures.js';

export const createBlog = async (req, res, next) => {
  req.body.author = req.user.id;
  
  // Basic slug generation
  if (req.body.title) {
    req.body.slug = req.body.title.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-');
  }

  const blog = await Blog.create(req.body);

  res.status(201).json({
    success: true,
    blog,
  });
};

export const getAllBlogs = async (req, res, next) => {
  const resultPerPage = 10;
  
  const apiFeatures = new ApiFeatures(Blog.find({ status: 'published' }), req.query)
    .search()
    .filter()
    .sort()
    .paginate(resultPerPage);

  const blogs = await apiFeatures.query.populate('author', 'name');
  const count = await Blog.countDocuments({ status: 'published' });

  res.status(200).json({
    success: true,
    blogs,
    count,
  });
};

export const getBlogBySlug = async (req, res, next) => {
  const blog = await Blog.findOne({ slug: req.params.slug }).populate('author', 'name profilePhoto');

  if (!blog) {
    return next(new ErrorHandler('Blog not found', 404));
  }

  blog.views += 1;
  await blog.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    blog,
  });
};

export const updateBlog = async (req, res, next) => {
  let blog = await Blog.findById(req.params.id);

  if (!blog) {
    return next(new ErrorHandler('Blog not found', 404));
  }

  if (req.body.title) {
    req.body.slug = req.body.title.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-');
  }

  blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    blog,
  });
};

export const deleteBlog = async (req, res, next) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) {
    return next(new ErrorHandler('Blog not found', 404));
  }

  await blog.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Blog deleted successfully',
  });
};
