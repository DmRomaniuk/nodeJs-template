import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { validate } from '../middleware/validate';
import { validateId } from '../middleware/validateParams';
import { createUserSchema, updateUserSchema } from '../schemas/user.schema';

const router = Router();
const userController = new UserController();

router.get('/', userController.getAllUsers);
router.get('/:id', validateId, userController.getUserById);
router.post('/', validate(createUserSchema), userController.createUser);
router.put('/:id', validateId, validate(updateUserSchema), userController.updateUser);
router.delete('/:id', validateId, userController.deleteUser);

export default router;
