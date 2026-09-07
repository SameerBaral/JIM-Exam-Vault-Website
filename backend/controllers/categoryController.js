const Category = require('../models/Category');

// @desc    Create a category / folder
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  const { name, description, parentCategory } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const category = await Category.create({
      name,
      description: description || '',
      parentCategory: parentCategory || null,
      createdBy: req.user._id,
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get categories (folder list by parentId or global search)
// @route   GET /api/categories
// @access  Private
const getCategories = async (req, res) => {
  try {
    const { parentId, search } = req.query;
    
    let query = {};
    if (search && search.trim() !== '') {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    } else {
      query.parentCategory = parentId || null;
    }

    const categories = await Category.find(query)
      .populate({
        path: 'parentCategory',
        select: 'name parentCategory',
        populate: {
          path: 'parentCategory',
          select: 'name',
        },
      })
      .sort({ name: 1 });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single category with full ancestor chain
// @route   GET /api/categories/:id/ancestors
// @access  Private
const getCategoryAncestors = async (req, res) => {
  try {
    let current = await Category.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    const chain = [];
    while (current) {
      chain.unshift(current);
      if (current.parentCategory) {
        current = await Category.findById(current.parentCategory);
      } else {
        current = null;
      }
    }

    res.json(chain);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a category (Rename / Edit)
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (name) category.name = name;
    if (description !== undefined) category.description = description;

    const updatedCategory = await category.save();
    res.json(updatedCategory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await category.deleteOne();
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryAncestors,
  updateCategory,
  deleteCategory,
};
