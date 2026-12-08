import { Module } from "@nestjs/common";
import { WorkspacesModule } from "@/modules/workspaces/workspaces.module";
import { LoansController } from "./loans.controller";
import { LoansService } from "./loans.service";

@Module({
  imports: [WorkspacesModule],
  controllers: [LoansController],
  providers: [LoansService],
  exports: [LoansService],
})
export class LoansModule {}
