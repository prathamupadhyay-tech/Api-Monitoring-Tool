import AppError from "../../../shared/utils/AppError.js";
import ResponseFormatter from "../../../shared/utils/responseFormatter.js";


export class ClientController{
    constructor(authService , clientService){

        if(!authService){
            throw new Error("authService is required");
        }
        if(!clientService){
            throw new Error("clientService. is required");
        }

        this.authService = authService;
        this.clientService = clientService;
    }


    async createClient(req,res,next){
        try {
            const userId = req.user.userId;
            const isSuperAdmin = this.authService.checkSuperAdminPermissions(userId);

            if(!isSuperAdmin){
                return res.status(403).json(ResponseFormatter.error("Access denied" , 403));
            }
            const client = await this.clientService.createClient(req.body , req.user)
            return res.status(201).json(ResponseFormatter.success(client, " Client created successfully" , 201));
        } catch (error) {
            next(error);
        }

    }

    /**
     * 
     * @param {Request} req 
     * @param {Response} res 
     * @param {*} next 
     */
    async createClientUser(req,res,next){
        try {
            const {clientId} = req.params;
            const user = await this.clientService.createClientUser(clientId , req.body , req.user);
            return  res.status(201).json(ResponseFormatter.success(user, " Client user created successfully" , 201));
        } catch (error) {
            next(error);
        }
    }
     /**
     * 
     * @param {Request} req 
     * @param {Response} res 
     * @param {*} next 
     */
    async createApiKeys(req,res,next){
        try {
            const {clientId} = req.params;
            const apiKey = await this.clientService.createApiKeys(clientId , req.body , req.user);
            return  res.status(201).json(ResponseFormatter.success(apiKey, " Client api key created successfully" , 201));
        } catch (error) {
            next(error);
        }
    }
    /**
     * 
     * @param {Request} req 
     * @param {Response} res 
     * @param {*} next 
     */
    async getClientApiKeys(req,res,next){
        try {
            const {clientId} = req.params;
            const apiKey = await this.clientService.getClientApiKeys(clientId  , req.user);
            return  res.status(200).json(ResponseFormatter.success(apiKey, " Client api key fetched successfully" , 200));
        } catch (error) {
            next(error);
        }
    }
    
}