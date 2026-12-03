import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AiController } from "./ai.controller";
import { AiModelService } from "./ai-model.service";
import { ContextBuilderService } from "./context-builder.service";
import { ConversationService } from "./conversation.service";
import { TransactionsModule } from "@/modules/transactions/transactions.module";

@Module({
  imports: [ConfigModule, TransactionsModule],
  controllers: [AiController],
  providers: [AiModelService, ContextBuilderService, ConversationService],
  exports: [AiModelService, ContextBuilderService, ConversationService],
})
export class AiModule {}
