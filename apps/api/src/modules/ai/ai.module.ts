import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AiController } from "./ai.controller";
import { ContextBuilderService } from "./context-builder.service";
import { ConversationService } from "./conversation.service";
import { StudioGatewayClientService } from "./studio-gateway-client.service";
import { TransactionsModule } from "@/modules/transactions/transactions.module";

@Module({
  imports: [ConfigModule, TransactionsModule],
  controllers: [AiController],
  providers: [StudioGatewayClientService, ContextBuilderService, ConversationService],
  exports: [StudioGatewayClientService, ContextBuilderService, ConversationService],
})
export class AiModule {}
