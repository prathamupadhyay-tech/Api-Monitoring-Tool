import jwt from "jsonwebtoken";
import AppError from "../../../shared/utils/AppError.js";
import logger from "../../../shared/config/logger.js";
import config from "../../../shared/config/index.js";
import bcrypt from "bcryptjs";
import { APPLICATION_ROLES } from "../../../shared/constants/roles.js";
export class AuthService{
    constructor(userRepository){
        if(!userRepository){
            throw new Error("UserRepository is Required");
        }
        this.userRepository = userRepository;
    }
    generateToken(user){
        const {_id , email , username , role , clientId} = user;
        const payload = {
            userId: _id,
            username,
            email,
            role,
            clientId
        }
        return jwt.sign(payload , config.jwt.secret , {
            expiresIn: config.jwt.expiresIn
        })
    }
    formateUserForResponse(user){
        const userObj = user.toObject ? user.toObject(): {...user};
        delete userObj.password;
        return userObj;
    }
    async comparePassword(password , hashPassword){
        return bcrypt.compare(password , hashPassword);
        }
    async onboardSuperAdmin(superAdminData){
        try {
            const existingUser = await this.userRepository.findAll();

            if(existingUser && existingUser.length >0){
                throw new AppError("Super admin onboarding is disabled" , 403);
            }

            const user = await this.userRepository.create(superAdminData);
            const token = this.generateToken(user);

            logger.info("Admin onboarded successfully",{
                username: user.username
            });

            return{
                user: this.formateUserForResponse(user),
                token
            }

        } catch (error) {
            logger.error("Error in onboarding super admin", error);
            throw error;
        }
    }

    async register(userData){
        try {
            const existingUser = await this.userRepository.findByUsername(userData.username)
            if(existingUser){
                throw new AppError("username already exists" , 409)
            }
            const existingEmail = await this.userRepository.findByEmail(userData.email)
            if(existingEmail){
                throw new AppError("email already exists" , 409)
            }
            const user = await this.userRepository.create(userData);
            const token = this.generateToken(user);

            logger.info("User registered successfully" ,{
                username: user.username
            })
            return{
                user: this.formateUserForResponse(user,
                    token
                )
            }
        } catch (error) {
            logger.error("error in Register Service" , error);
            throw error
        }
    }

    async login(username , password){
        try {
            const user = await this.userRepository.findByUsername(username);
            if(!user){
                throw new AppError("Invalid Credentials" , 401);

            }

            if(!user.isActive){
                throw new AppError("Account is deactivated" , 403);
            }

            const isPasswordValid = await this.comparePassword(password , user.password);
            if(!isPasswordValid){
                throw new AppError("Invalid Credentials" , 401);
            }
            const token = this.generateToken(user);
            logger.info("User logged in successfully ", {username : user.username});
            return {
                user: this.formateUserForResponse(user),
                token
            }
        } catch (error) {
            logger.error("error in Login Service" , error);
            throw error
        }
    }

    async getProfile(userId){
        try {
            const user = await this.userRepository.findById(userId);
            if(!user){
                throw AppError("User not found" , 404)
            }
            return this.formateUserForResponse(user);
        } catch (error) {
            logger.error("Get profile failed" , error);
            throw error
        }
    }

    async checkSuperAdminPermissions(userId){
        try {
            const user = await this.userRepository.findById(userId);

            if(!user){
                throw new AppError("User not found" , 404);
            }

            return user.role === APPLICATION_ROLES.SUPER_ADMIN;
        } catch (error) {
            logger.error("Error checking super admin profile " , error);
            throw error
        }
    }
}

