import type { Request, Response } from "express";
import {
  createBulkProducts,
  createProduct,
  getAllProducts,
  updateProduct,
} from "../services/products.service";

export async function createProductController(req: Request, res: Response) {
  try {
    const { name, currentPrice, stockQuantity } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      return res
        .status(400)
        .json({ error: "Name is required and must be a non-empty string" });
    }

    if (
      currentPrice === undefined ||
      currentPrice === null ||
      currentPrice === ""
    ) {
      return res.status(400).json({ error: "currentPrice is required" });
    }

    if (isNaN(Number(currentPrice)) || Number(currentPrice) < 0) {
      return res
        .status(400)
        .json({ error: "currentPrice must be a valid non-negative number" });
    }

    if (stockQuantity !== undefined && stockQuantity !== null) {
      if (
        isNaN(Number(stockQuantity)) ||
        !Number.isInteger(Number(stockQuantity)) ||
        Number(stockQuantity) < 0
      ) {
        return res
          .status(400)
          .json({ error: "stockQuantity must be a non-negative integer" });
      }
    }

    const priceStr = String(currentPrice);
    const product =
      stockQuantity !== undefined
        ? await createProduct(name.trim(), priceStr, Number(stockQuantity))
        : await createProduct(name.trim(), priceStr);
    res.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Failed to create product" });
  }
}

export async function getAllProductsController(_req: Request, res: Response) {
  try {
    const products = await getAllProducts();
    res.json(products);
  } catch (error: any) {
    console.error("Error fetching Products:", error);
    res.status(500).json({ error: "Failed to fetch Products" });
  }
}

// ======= BULK CREATE PRODUCTS ======
export async function createBulkProductsController(
  req: Request,
  res: Response,
) {
  try {
    const productsData = req.body;
    // check if it's an array and not empty
    if (!Array.isArray(productsData) || productsData.length === 0) {
      return res
        .status(400)
        .json({ error: "Request body must be a non-empty array of products" });
    }

    const validatedProducts = [];
    const errors = [];

    for (let i = 0; i < productsData.length; i++) {
      const { name, currentPrice, stockQuantity } = productsData[i];

      let isValid = true;
      let errorMsg = null;

      // Validate Name
      if (!name || typeof name !== "string" || name.trim() === "") {
        isValid = false;
        errorMsg = "Name is required and must be a non-empty string";
      }
      // Validate currentPrice
      else if (
        currentPrice === undefined ||
        currentPrice === null ||
        currentPrice === ""
      ) {
        isValid = false;
        errorMsg = "currentPrice is required";
      } else if (isNaN(Number(currentPrice)) || Number(currentPrice) < 0) {
        isValid = false;
        errorMsg = "currentPrice must be a valid non-negative number";
      }
      // Validate stockQuantity (optional but must br valid if present)
      else if (stockQuantity !== undefined && stockQuantity !== null) {
        if (
          isNaN(Number(stockQuantity)) ||
          !Number.isInteger(Number(stockQuantity)) ||
          Number(stockQuantity) < 0
        ) {
          isValid = false;
          errorMsg = "stockQuantity must be a non-negative integer";
        }
      }
      if (!isValid) {
        errors.push({ index: i, product: productsData[i], error: errorMsg });
      } else {
        validatedProducts.push({
          name: name.trim(),
          currentPrice: String(currentPrice),
          stockQuantity:
            stockQuantity !== undefined && stockQuantity !== null
              ? Number(stockQuantity)
              : 0,
        });
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        error: "Validation failed for some products",
        failedItems: errors,
      });
    }

    const createdProducts = await createBulkProducts(validatedProducts);

    res.status(201).json({
      message: "Successfully created ${createdProducts.length} products",
      products: createdProducts,
    });
  } catch (error) {
    console.error("Error bulk creating products:", error);
    res.status(500).json({ error: "Failed to bulk create products" });
  }
}



export async function updateProductController(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product id" });
    }

    const { name, currentPrice, stockQuantity, categoryId } = req.body;
    const updated = await updateProduct(id, {
      name,
      currentPrice,
      stockQuantity,
      categoryId,
    });

    if (!updated) {
      return res.status(404).json({ error: "Product not found" });
    }
    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update product" });
  }
}
