import { eq } from "drizzle-orm";
import { db } from "../db";
import { user } from "../db/schema";

// ============ Get ALL USERS ============
// Fetches and returns every row from the users table
export async function getAllUsers(){
    // SELECT * FROM users
    return db.select().from(user);
}



// =========== GET USER BY ID ===================
// Fetches and returns a single user by their ID
export async function getUserById(id: number){
    const result = await db.select().from(user).where(eq(user.id, id));
    return result[0] ?? null;
} 




// =========== CREATE USER ===================
// Inserts a new user with the provided email address
// Returns the newly created user object

export async function createUser(email: string, name?:string){
    const result  = await db.insert(user).values
    ({name:name ?? email, email, passwordHash: ''}).
    returning();
const row = result[0];
//if something went wrong and thr database returned an empty array, we gracefully return null instead of letting the app crash on the next line.

if(!row) return null;
const {passwordHash: _omit, ...safeuser} = row;
return safeuser;
}


// =========== DELETE USER ===================
// Deletes a user by their ID
// Return the deleted user object or null if not found
export async function deleteUserById(id: number){
    // DELETE FROM users WHERE id = ? RETURNING *
    const result = await db.delete(user).where(eq(user.id, id)).returning();
    // Return the deleted row, or null if no user matched the id
    return result[0] ?? null;

}