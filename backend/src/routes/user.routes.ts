
import {Router} from "express";

import { createUserController } from "../controllers/users.controller";



const router = Router();

router.post('/', createUserController);

//router.get('/', getAllUsersController); 

//router.get('/:id', getUserByIdController);

//router.delete('/:id', deleteUserByIdController);


export default router