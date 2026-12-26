import MongoClientRepository from "../repository/ClientRepository.js";
import MongoApiKeyRepository from "../repository/ApiKeyRepository.js";
import MongoUserRepository from "../../auth/repository/UserRepository.js";
import { ClientService } from "../service/clientService.js";
import {ClientController} from "../controller/clientController.js";

import authContainer from "../../auth/Dependencies/dependencies.js";
class Container{
    static init(){
        const repositories ={
            clientRepository : MongoClientRepository,
            userRepository: MongoUserRepository,
            apiKeyRepository: MongoApiKeyRepository,
          
        }

        const services = {
            clientServices: new ClientService({
                clientRepository: repositories.clientRepository,
                userRepository: repositories.userRepository,
                apiKeyRepository: repositories.apiKeyRepository,
            }
        )}

        const controller ={clientController :new ClientController(authContainer.services.authService , services.clientServices)} ;

        return {repositories , services , controller};
    }
}
const initialized = Container.init();
export {Container}
export default initialized;