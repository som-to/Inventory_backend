import type{NextFunction, Request, Response} from 'express';

import { createUser, deleteUserById, getAllUsers, getUserById } from 
'../services/users.service';
import { Errors } from '../lib/AppError';
import { sendCreated } from '../lib/response';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


export async function getAllUsersController(_req: Request, res: Response){
    try{
        const users = await getAllUsers();
        res.json(users);
    } catch (error: any){
        console.error('Error fetching users:', error);
        res.status(500).json({error: 'Failed to fetch users'});
    }
}



export async function createUserController(req: Request, res: Response, next:NextFunction){
    try {
        const {email} = req.body as {email?: unknown}
        if(!email || typeof email !== 'string' || email.trim() === ''){
            throw Errors.badRequest('Email is required and must be a non-empty string', 'INVALID_EMAIL')

        }


        // validates that the string actually looks like an email address (e.g., contains @, vaild domain, etc.).
        if(!emailRegex.test(email.trim())) {
            throw Errors.badRequest('Invalid email format', 'INVALID_EMAIL')
    
        }



//   Normalizes the email before saving. this prevent duplicate accouts caused by "User@Example.com" vs "user@example.com", and removes accidental spaces.
        const user = await createUser(email.trim().toLowerCase());
        sendCreated(res, user, 'user created successfully');
 } catch (err){
    // if anything goes wrong (validation fails, database is down, duplicate email, the error is caught here and passed to next(err).
    next(err);
    } 
}


export async function getUserByIdController(req: Request, res: Response){
    try{
        const id = Number(req.params.id);

        if (isNaN(id) || id <= 0) {
            return res.status(400).json({ error: 'Invalid user ID. Must be a positive number'});
        
        }
        const user = await getUserById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    } catch (error: any) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
}


export async function deleteUserByIdController(req: Request, res: Response){
    try{
        const id = Number(req.params.id);

        if (isNaN(id) || id <= 0) {
            return res.status(400).json({error: 'Invalid user ID. Must be a positive number'});
        }

        const user = await deleteUserById(id);
        if (!user) {
            return res.status(404).json({error: 'User not found'});
        }

        res.json(user);
    
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({error: 'Failed to delete user'});
    
    }
}