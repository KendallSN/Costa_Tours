import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditLog, type AuditLogDocument } from './schemas/audit-log.schema';

export interface AuditEntry {
  actorId?: string;
  action: string;
  entity: string;
  entityId: string | Types.ObjectId;
  diff?: Record<string, unknown>;
}

/**
 * Audit writes must never break the business operation that triggered them: a
 * failed log is reported and swallowed. The alternative (failing a successful
 * booking because the log insert failed) is worse for the user.
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectModel(AuditLog.name) private readonly auditModel: Model<AuditLog>,
  ) {}

  async log(entry: AuditEntry): Promise<void> {
    try {
      await this.auditModel.create({
        actorId: entry.actorId ? new Types.ObjectId(entry.actorId) : undefined,
        action: entry.action,
        entity: entry.entity,
        entityId:
          entry.entityId instanceof Types.ObjectId
            ? entry.entityId
            : new Types.ObjectId(entry.entityId),
        diff: entry.diff ?? {},
      });
    } catch (error) {
      this.logger.warn(`No se pudo registrar la auditoría de ${entry.action}: ${String(error)}`);
    }
  }

  list(limit = 50): Promise<AuditLogDocument[]> {
    return this.auditModel.find().sort({ createdAt: -1 }).limit(Math.min(limit, 200)).exec();
  }
}
