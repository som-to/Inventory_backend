import { Router } from "express";

import { createBulkProductsController, createProductController, getAllProductsController } from "../controllers/products.controller";
import { createBulkProducts } from "../services/products.service";


const router = Router();

// router.post('/', createProductController);

router.get('/', getAllProductsController)

router.post('/', createBulkProductsController )

export default router;