import config from "../../config/index.js";
import logger from "../../config/logger.js";
import rabbitmq from "../../config/rabbitmq.js";

import { CircuitBreaker } from "./CircuitBreaker.js";
import { ConfirmChannelManager } from "./ConfirmChannelManager.js";
import { RetryStrategy } from "./RetryStrategy.js";
import { EventProducer } from "./eventProducer.js";

export function createEventProducer(overrides={}){
    const log = overrides.logger ?? logger;
    const rmq = overrides.rabbitmq ?? rabbitmq;
    const queueName = overrides.queueName ?? config.rabbitmq.queue;

    if(!rmq)throw new Error('RabbitMQ connection manager is required');
     if(!queueName)throw new Error('queue name must be specified');
     if(!config.rabbitmq.retryAttempts || config.rabbitmq.retryAttempts<0){
        throw new Error('Invalid retry attempts configured');
     }

     const channelManager = overrides.channelManager ?? new ConfirmChannelManager({rabbitmq: rmq , logger: log});
     const circuitBreaker = overrides.circuitBreaker ?? new CircuitBreaker(
        {
            failureThreshold: 5,
            cooldownMs: 30_000,
            halfOpenMaxAttempts: 3,
            logger: log
        }
     )
     const retryStrategy = overrides.circuitBreaker ?? new RetryStrategy(
        {
            maxRetries: config.rabbitmq.retryAttempts,
            baseDelayMs: config.rabbitmq.retryDelays,
            maxDelayMs: 5_000,
            jitterFactor: 0.3
        }

        
     )

     return new EventProducer({channelManager , circuitBreaker , retryStrategy , logger:log , queueName})
}
