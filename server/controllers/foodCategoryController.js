import FoodCategory from "../models/FoodCategory.js";

// Generate URL-friendly slug
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// CREATE FOOD CATEGORY
export const createFoodCategory = async (req, res) => {
  try {
    const { name, description, image } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Category name must contain at least 2 characters.",
      });
    }

    const slug = generateSlug(name);

    const existingCategory = await FoodCategory.findOne({
      $or: [
        { name: { $regex: `^${name.trim()}$`, $options: "i" } },
        { slug },
      ],
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "This food category already exists.",
      });
    }

    const category = await FoodCategory.create({
      name: name.trim(),
      slug,
      description: description || "",
      image: image || "",
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Food category created successfully.",
      data: category,
    });
  } catch (error) {
    console.error("Create food category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create food category.",
      error: error.message,
    });
  }
};

// GET ALL FOOD CATEGORIES
export const getFoodCategories = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    const categories = await FoodCategory.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    const total = await FoodCategory.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: categories,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
    });
  } catch (error) {
    console.error("Get food categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch food categories.",
    });
  }
};

// UPDATE FOOD CATEGORY
export const updateFoodCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, description, image, isActive } = req.body;

    const category = await FoodCategory.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Food category not found.",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Category name must contain at least 2 characters.",
        });
      }

      const newSlug = generateSlug(name);

      const duplicate = await FoodCategory.findOne({
        _id: { $ne: categoryId },
        $or: [
          { name: { $regex: `^${name.trim()}$`, $options: "i" } },
          { slug: newSlug },
        ],
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another category with this name already exists.",
        });
      }

      category.name = name.trim();
      category.slug = newSlug;
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (image !== undefined) {
      category.image = image;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false.",
        });
      }

      category.isActive = isActive;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Food category updated successfully.",
      data: category,
    });
  } catch (error) {
    console.error("Update food category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update food category.",
      error: error.message,
    });
  }
};

// DELETE FOOD CATEGORY
export const deleteFoodCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    const category = await FoodCategory.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Food category not found.",
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Food category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete food category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete food category.",
    });
  }
};