import logger from "../../../shared/config/logger.js";
import { APPLICATION_ROLES, isValidClientRole } from "../../../shared/constants/roles.js";
import AppError from "../../../shared/utils/AppError.js";
import {v4 as uudiv4} from "uuid";
import crypto from 'node:crypto';

export class ClientService{
    constructor(dependencies){
        if(!dependencies){
            throw new Error("Dependencies are required");

        }

        if(!dependencies.clientRepository){
            throw new Error("ClientRepositroy is required");
        }
        if(!dependencies.apiKeyRepository){
            throw new Error("apiKeyRepository is required");
        }
        if(!dependencies.userRepository){
            throw new Error("userRepository is required");
        }
        this.clientRepository = dependencies.clientRepository;
        this.userRepository = dependencies.userRepository;
        this.apiKeyRepository = dependencies.apiKeyRepository;
    }

    formateClientForResponse(user){
        const userObj = user.toObject ? user.toObject(): {...user};
        delete userObj.password;
        return userObj;
    }

    /**
     * 
     * @param {string} name 
     * @returns {string}
     */
    generateSlug(name){
       return name
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g , '')
            .replace(/\s+/g , '-')
            .replace(/-+/g , '-')
            .trim()

        
    }
    async createClient(clientData , adminUser){
        try {
            const {name , email , description , website} = clientData;
            const slug = this.generateSlug(name);
            const existingClient = await this.clientRepository.findBySlug(slug);
            if(existingClient){
                throw new AppError(`Client with slug ${slug} already exists` , 400);

            }
            
            const client = await this.clientRepository.create({
                name,
                slug,
                description,
                website,
                email,
                createdBy: adminUser.userId
            });
            return client;
        } catch (error) {
            logger.error("Error creating client:" , error);
            throw error;
        }
    }
    canUserAccessClient(user, clientId){
        if(user.role === APPLICATION_ROLES.SUPER_ADMIN){
            return true;
        }

        return user.clientId && user.clientId.toString() === clientId.toString();
    }
    async createClientUser(clientId , userData , adminUser){
        try {

            const client = await this.clientRepository.findById(clientId);

            if(!client){
                throw new AppError("Client Not found" , 404);
            }

            if(!this.canUserAccessClient(adminUser , clientId)){
                throw new AppError("access denied" , 403);
            }

            const {username , email , password , role = APPLICATION_ROLES.CLIENT_VIEWER} = userData

            if(!isValidClientRole(role)){
                throw new AppError("Invalid role for client user", 400);
            }

            
            let permissions = {
                canCreateApiKeys :false,
                canManageUsers: false,
                canViewAnalytics: true,
                canExportData:false,
            }

            if(role === APPLICATION_ROLES.CLIENT_ADMIN){
                permissions = {
                    canCreateApiKeys: true,
                     canManageUsers: true,
                    canViewAnalytics: true,
                    canExportData:true,
                }
            }
            const user = await this.userRepository.create({
                username,
                email,
                password,
                role,
                clientId: client._id,
                permissions

            })

            logger.info("Client user created" , {
                clientId,
                userId: user._id,
                role
            })
            return this.formateClientForResponse(user);
        } catch (error) {
              console.log("Mongo Error:", error.message);
                console.log("Key Pattern:", error.keyPattern);
            console.log("Key Value:", error.keyValue);
            logger.error("Error creating client user", error);
            throw error;
        }
    }
    generateApiKey(){
        const prefix = "apim";
        const randomBytes = crypto.randomBytes(20).toString("hex");
        return prefix + "_"+randomBytes;
    }

    async createApiKeys(clientId , apiData , user){
        try {
            const client = await this.clientRepository.findById(clientId);
            
            if(!client){
                throw new AppError("Client Not found" , 404);
            }

            if(!user.role === APPLICATION_ROLES.CLIENT_ADMIN || !user.role === APPLICATION_ROLES.CLIENT_VIEWER){
                throw new AppError("access denied" , 403);
            }

            const {name , description , environment = "production"} = apiData;

            const keyId = uudiv4();
            const keyValue = this.generateApiKey();

            const apiKey = await this.apiKeyRepository.create({
                keyId,
                keyValue,
                clientId,
                name,
                description,
                environment,
                createdBy: user.userId
            })
            return apiKey
        } catch (error) {
            logger.error("Error creating api key ", error);
            throw error;
        }
    }
    async getClientApiKeys(clientId , user){

        try {
              if(!this.canUserAccessClient(user , clientId)){
                throw new AppError("access denied" , 403);
            }
        const apiKeys = await this.clientRepository.findByClientId(clientId);

        const formattedResponse = apiKeys.map(key=>{
            const keyObj = key.toObject ? key.toObject():key;
            delete keyObj.keyValue;
            return keyObj
        })
        return formattedResponse;
        } catch (error) {
            logger.error("Error getting client api keys ", error);
            throw error;
        }
      
    }
}