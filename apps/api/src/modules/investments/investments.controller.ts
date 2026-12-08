import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { InvestmentsService } from "./investments.service";
import { JwtAuthGuard } from "@/common/guards/jwt-auth.guard";
import { WorkspaceGuard } from "@/common/guards/workspace.guard";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { CurrentWorkspace } from "@/common/decorators/current-workspace.decorator";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import { Logger } from "@yuva-devlab/logger";
import {
  createInvestmentSchema,
  updateInvestmentValueSchema,
  type CreateInvestmentInput,
  type UpdateInvestmentValueInput,
} from "@fin-ai/validation";

@ApiTags("Investments")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller("investments")
export class InvestmentsController {
  private readonly logger = new Logger(InvestmentsController.name);
  constructor(private readonly investmentsService: InvestmentsService) {}

  @Get()
  @ApiOperation({
    summary: "Get portfolio with total value and asset allocation for current workspace",
  })
  findAll(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @CurrentWorkspace("memberUserIds") memberUserIds: string[] | undefined,
  ) {
    this.logger.info(
      `[findAll] Fetching portfolio for user ${userId.slice(0, 8)} in workspace ${workspaceId.slice(0, 8)}`,
    );
    return this.investmentsService.findAll(userId, workspaceId, memberUserIds);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single investment" })
  findOne(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @CurrentWorkspace("memberUserIds") memberUserIds: string[] | undefined,
    @Param("id") id: string,
  ) {
    this.logger.info(
      `[findOne] Fetching investment ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`,
    );
    return this.investmentsService.findOne(id, userId, workspaceId, memberUserIds);
  }

  @Post()
  @ApiOperation({ summary: "Add an investment" })
  create(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Body(new ZodValidationPipe(createInvestmentSchema))
    body: CreateInvestmentInput,
  ) {
    this.logger.info(
      `[create] Adding investment "${body.name}" [${body.assetClass}] (workspace: ${workspaceId.slice(0, 8)})`,
    );
    return this.investmentsService.create(userId, body, workspaceId);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update an investment holding" })
  update(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Param("id") id: string,
    @Body(new ZodValidationPipe(createInvestmentSchema.partial()))
    body: Partial<CreateInvestmentInput>,
  ) {
    this.logger.info(
      `[update] Updating investment ${id.slice(0, 8)} (user: ${userId.slice(0, 8)})`,
    );
    return this.investmentsService.update(id, userId, body, workspaceId);
  }

  @Patch(":id/value")
  @ApiOperation({ summary: "Update the current market value of an investment" })
  updateValue(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Param("id") id: string,
    @Body(new ZodValidationPipe(updateInvestmentValueSchema)) body: UpdateInvestmentValueInput,
  ) {
    this.logger.info(
      `[updateValue] Updating investment ${id.slice(0, 8)} to ${body.currentValue} (user: ${userId.slice(0, 8)})`,
    );
    return this.investmentsService.updateValue(id, userId, body.currentValue, workspaceId);
  }

  @Post(":id/sync-nav")
  @ApiOperation({ summary: "Sync mutual fund NAV from AMFI MFAPI" })
  syncNav(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Param("id") id: string,
  ) {
    return this.investmentsService.syncNav(id, userId, workspaceId);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Remove an investment" })
  remove(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Param("id") id: string,
  ) {
    this.logger.info(
      `[remove] Removing investment ${id.slice(0, 8)} (user: ${userId.slice(0, 8)})`,
    );
    return this.investmentsService.remove(id, userId, workspaceId);
  }
}
