import ApiKeyBaseRepository from "./ApiKeyBaseRepository.js";
import apiKey from "../../../shared/models/ApiKey.js"
import logger from "../../../shared/config/logger.js";
class MongoApiKeyRepository extends ApiKeyBaseRepository{
    constructor(){
        super(apiKey);
    }

    async create(apiKeyData){
        try {
            const apiKey = new this.model(apiKeyData);
            await apiKey.save();
            logger.info("API key created in db" , {keyId : apiKey.keyId});
            return apiKey;

        } catch (error) {
            logger.error("Error creating API key in db" , error);
            throw error;
        }
    }
    /**
     * 
     * @param {string} keyValue 
     * @param {boolean} includeInactive 
     * @returns {Promise<Object | null>}
     */
    async findByKeyValue(keyValue , includeInactive = false){
        try {
            const filters = {keyValue};
            if(!includeInactive){
                filters.isActive = true;
            }

            const apiKey = this.model.findOne(filters).populate('clientId'); 
        } catch (error) {
            logger.error("Error finding API key by value" , error);
            throw error;
        }
    }
    /**
     * 
     * @param {string} clientId 
     * @param {Object} filters 
     * @returns {Promise<Object>}
     */
    async findByClientId(clientId , filters={}){
        try {
            const query = {clientId , ...filters};
            const apiKey = await this.model.find(query).populate('createdBy' , 'username email').sort({createdAt : -1});
            return apiKey;
        } catch (error) {
            logger.error("Error finding API key using client id" , error);
            throw error;
        }
    }

    /**
     * 
     * @param {string} clientId 
     * @param {Object} filters 
     * @returns {Promise<number>}
     */

    async countByClientId(clientId , filters ={}){
        try {
            const query = {clientId , ...filters};
            const count = await this.model.countDocuments(query);
            return count;
        } catch (error) {
            logger.error("Error counting API key " , error);
            throw error;
        }
    }
}

export default new MongoApiKeyRepository();