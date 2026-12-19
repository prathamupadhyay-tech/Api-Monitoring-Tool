import config from "../../../shared/config/index.js";
import { APPLICATION_ROLES } from "../../../shared/constants/roles.js";
import ResponseFormatter from "../../../shared/utils/responseFormatter.js"
import UserRepository from "../repository/UserRepository.js";
export class AuthController{
    constructor(authService){
        if(!authService){
            throw new Error("UserService is required");
        }

        this.authService = authService;
    };

    async onboardSuperAdmin(req, res ,next){
        try{
            const {username , email , password} = req.body;
            const superAdminData = {
                username , email , password , role: APPLICATION_ROLES.SUPER_ADMIN 
            }
            console.log("CONTROLLER CALLED");
            console.log("next type:", typeof next);

            const {user , token} = await this.authService.onboardSuperAdmin(superAdminData);
            res.cookie('authToken', token ,{
                httpOnly:config.cookies.httpOnly,
                secure: config.cookies.secure,
                maxAge: config.cookies.expiresIn
            });

            res.status(201).json(ResponseFormatter.success(user , "super admin created successfully" , 201));

        }catch(err){
            next(err);
        }
    }

    async register(req, res,next){
        try {
            const {username , email , password , role} = req.body;
            const userData = {
                username , email ,password,
                role: role || APPLICATION_ROLES.CLIENT_VIEWER
            };
            const {token , user} = await this.authService.register(userData);
            res.cookie('authToken', token ,{
                httpOnly:config.cookies.httpOnly,
                secure: config.cookies.secure,
                maxAge: config.cookies.expiresIn
            });

            res.status(201).json(ResponseFormatter.success(user , "user created successfully" , 201));
        } catch (error) {
            next(error);
        }
    }
    async login(req, res,next){
        try {
            const { username , password } = req.body;
            const {user , token} = await this.authService.login(username , password);
          
            res.cookie('authToken', token ,{
                httpOnly:config.cookies.httpOnly,
                secure: config.cookies.secure,
                maxAge: config.cookies.expiresIn
            });

            res.status(200).json(ResponseFormatter.success(user , "user Logged in successfully" , 200));
        } catch (error) {
            next(error);
        }
    }

    async getProfile(req, res,next){
        try{
            const userId = req.user.userId;
            const data = await this.authService.getProfile(userId);
            res.status(200).json(ResponseFormatter.success(data, "profile fetched successfully" , 200))
        }catch(error){
            next(error);
        }
    }

    async logout(req,res,next){
        try {
            res.clearCookie('authToken');
            res.status(200).json(ResponseFormatter.success({} , "Logout Successfulle " , 200));
        } catch (error) {
            next(error)
        }
    }
}

