import { Router } from "express";

import {
  createBulkProductsController,
  createProductController,
  getAllProductsController,
  updateProductController,
} from "../controllers/products.controller";
import { createBulkProducts } from "../services/products.service";

const router = Router();

// router.post('/', createProductController);

router.get("/", getAllProductsController);

router.patch("/:id", updateProductController);

router.post("/", createBulkProductsController);

export default router;
