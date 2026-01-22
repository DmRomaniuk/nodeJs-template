import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { validate } from '../middleware/validate';
import { validateId } from '../middleware/validateParams';
import { createProductSchema, updateProductSchema } from '../schemas/product.schema';

const router = Router();
const productController = new ProductController();

router.get('/', productController.getAllProducts);
router.get('/active', productController.getActiveProducts);
router.get('/:id', validateId, productController.getProductById);
router.post('/', validate(createProductSchema), productController.createProduct);
router.put('/:id', validateId, validate(updateProductSchema), productController.updateProduct);
router.delete('/:id', validateId, productController.deleteProduct);

export default router;
