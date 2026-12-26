import ClientBaseRepository from "./ClientBaseRepository.js";
import Client from "../../../shared/models/Client.js";

import logger from "../../../shared/config/logger.js";
class MongoClientRepository extends ClientBaseRepository{
    constructor(){
        super(Client);
    }
    /**
     * Creates a new client
     * @param {Object} clientData 
     * @returns {Promise<Object>}
     */

    async create(clientData){
        try {
            const client = new this.model(clientData);
            await client.save();
            
            logger.info("Client created in MongoDB" , {
                mongoId: client._id,
                slug: client.slug
            })
            return client;
        } catch (error) {
            logger.error("Error creating client in db" , error);
            throw error;
        }
    }

    async findById(clientId){
        try {
            const client = await this.model.findById(clientId);
            logger.info("Client details from MongoDB" , client)
            return client;
        } catch (error) {
            logger.error("Error finding client in db by id" , error);
            throw error;
        }
    }
    async findBySlug(slug){
        try {
            const client = await this.model.findOne({slug});
          return client;
        } catch (error) {
            logger.error("Error finding client in db by slug " , error);
            throw error;
        }
    }

    /**
     * Find clients with filters and pagination
     * @param {Object} filters 
     * @param {Object} options 
     * @returns {Promise<Object>}
     */

    async find(filters = {} , options={}){
        try {
            const {limit = 50 , skip = 0 , sort = {createdAt :-1}} = options;

            const client = await this.model.find(filters).sort(sort).skip(skip).limit(limit).select('-__V');

          return client;
        } catch (error) {
            logger.error("Error finding clients  " , error);
            throw error;
        }
    }

    async count(filters={}){
        try {
            const count = await this.model.countDocuments(filters);
            return count;
        } catch (error) {
            logger.error("Error counting clients  " , error);
            throw error;
        }
    }

}

export default new MongoClientRepository();